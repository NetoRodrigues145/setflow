import type { createDatabase } from "./database";
import type { Id, Song } from "../../modules/repertoire/domain/entities";
import type {
  NewSong, SaveResult, SongMetadata, SongRepository
} from "../../modules/repertoire/domain/song-repository";

type Database = ReturnType<typeof createDatabase>;
const normalize = (s = "") => s.trim().replace(/\s+/g, " ").toLocaleLowerCase("pt-BR");

function metadata(input: SongMetadata, previous?: SongMetadata): SongMetadata {
  const bpm = "bpm" in input ? input.bpm : previous?.bpm;
  if (bpm !== undefined && (!Number.isFinite(bpm) || bpm <= 0)) {
    throw new Error("BPM inválido.");
  }
  // Aceita somente campos da ficha. IDs e versão padrão ficam protegidos.
  return {
    title: "title" in input ? input.title?.trim() || undefined : previous?.title,
    artist: "artist" in input ? input.artist?.trim() || undefined : previous?.artist,
    sourceUrl: "sourceUrl" in input ? input.sourceUrl?.trim() || undefined : previous?.sourceUrl,
    bpm,
  };
}

export function createSongRepository(db: Database, ownerId: Id): SongRepository {
  if (!ownerId.trim() || db.name !== "setflow:" + ownerId) {
    throw new Error("O banco não corresponde ao perfil.");
  }
  async function owned(id: Id) {
    const song = await db.songs.get(id);
    return song?.ownerId === ownerId ? song : undefined;
  }
  async function requireSong(id: Id) {
    const song = await owned(id);
    if (!song) throw new Error("Música não encontrada.");
    return song;
  }
  async function duplicate(song: Song): Promise<SaveResult | undefined> {
    if (!song.title || !song.artist) return;
    const match = await db.songs.where("ownerId").equals(ownerId)
      .filter(s => s.id !== song.id && normalize(s.title) === normalize(song.title)
        && normalize(s.artist) === normalize(song.artist)).first();
    if (match) return { status: "duplicate", existingId: match.id };
  }
  return {
    async create(input: NewSong, options = {}): Promise<SaveResult> {
      const { content, key } = input;
      if (!content.trim()) throw new Error("Cifra vazia.");
      const song: Song = {
        ...metadata(input), ownerId, id: crypto.randomUUID(), defaultVersionId: crypto.randomUUID()
      };
      return db.transaction("rw", db.songs, db.versions, async (): Promise<SaveResult> => {
        const conflict = !options.allowDuplicate && await duplicate(song);
        if (conflict) return conflict;
        await db.songs.add(song);
        await db.versions.add({
          id: song.defaultVersionId, songId: song.id, name: "Original",
          content, key, kind: "original"
        });
        return { status: "saved", song };
      });
    },
    async get(id) {
      return db.transaction("r", db.songs, db.versions, async () => {
        const song = await owned(id);
        if (!song) return;
        const versions = await db.versions.where("songId").equals(id).toArray();
        return { song, versions };
      });
    },
    async list({ query = "", artist, archived = false } = {}) {
      const term = normalize(query);
      return db.songs.where("ownerId").equals(ownerId)
        .filter(s => (s.archivedAt !== undefined) === archived
          && (!artist || normalize(s.artist) === normalize(artist))
          && (normalize(s.title).includes(term) || normalize(s.artist).includes(term)))
        .toArray();
    },
    async update(id, changes, options = {}) {
      return db.transaction("rw", db.songs, async (): Promise<SaveResult> => {
        const old = await requireSong(id);
        const song = { ...old, ...metadata(changes, old) };
        if (!options.allowDuplicate &&
          (normalize(old.title) !== normalize(song.title) || normalize(old.artist) !== normalize(song.artist))) {
          const conflict = await duplicate(song);
          if (conflict) return conflict;
        }
        await db.songs.put(song);
        return { status: "saved", song };
      });
    },
    async archive(id, options) {
      if (options?.confirmed !== true) throw new Error("Confirme o arquivamento.");
      await db.transaction("rw", [db.songs, db.playlists, db.items, db.progress, db.resume], async () => {
        const song = await requireSong(id);
        if (song.archivedAt !== undefined) return;
        const links = await db.items.where("songId").equals(id).toArray();
        for (const {playlistId} of links) {
          const list = await db.playlists.get(playlistId);
          // Uma lista recebida de outro titular é gerenciada separadamente.
          if (list && list.ownerId !== ownerId) continue;
          await db.items.delete([playlistId, id]);
          await db.progress.delete([playlistId, id]);
          if ((await db.resume.get(playlistId))?.lastSongId === id) {
            await db.resume.delete(playlistId);
          }
          // Compacta na ordem crescente para respeitar o índice único por posição.
          const items = await db.items.where("playlistId").equals(playlistId).sortBy("position");
          for (const [position, item] of items.entries()) {
            if (item.position !== position) await db.items.put({ ...item, position });
          }
        }
        await db.songs.update(id, { archivedAt: Date.now() });
      });
    },
    async restore(id) {
      await db.transaction("rw", db.songs, async () => {
        const song = await requireSong(id);
        await db.songs.update(song.id, { archivedAt: undefined });
      });
    }
  };
}
