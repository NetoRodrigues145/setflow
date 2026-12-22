import type { createDatabase } from "./database";
import type { Id, ReadingProgress } from "../../modules/repertoire/domain/entities";
import type { ProgressRepository, ReadingState } from "../../modules/repertoire/domain/progress-repository";

// Listas pessoais locais. O acesso a listas compartilhadas exige autorização própria.
export function createProgressRepository(
  db: ReturnType<typeof createDatabase>, ownerId: Id
): ProgressRepository {
  if (!ownerId.trim() || db.name !== "setflow:" + ownerId) {
    throw new Error("O banco não corresponde ao perfil.");
  }
  const tables = [db.playlists, db.items, db.songs, db.progress, db.resume];

  async function requirePlaylist(playlistId: Id) {
    const playlist = await db.playlists.get(playlistId);
    if (playlist?.ownerId !== ownerId) throw new Error("Playlist indisponível.");
  }

  async function readItem(playlistId: Id, songId: Id): Promise<ReadingState> {
    const item = await db.items.get([playlistId, songId]);
    const song = await db.songs.get(songId);
    if (!item || song?.ownerId !== ownerId || song.archivedAt !== undefined) {
      throw new Error("Item indisponível.");
    }
    const saved = await db.progress.get([playlistId, songId]);
    return {
      playlistId, songId, versionId: item.versionId,
      line: saved?.line ?? 0, offset: saved?.offset ?? 0, personalKey: saved?.personalKey,
    };
  }

  return {
    async get(playlistId, songId) {
      return db.transaction("r", tables, async () => {
        await requirePlaylist(playlistId);
        return readItem(playlistId, songId);
      });
    },
    async save({ playlistId, songId, versionId, line, offset, personalKey }) {
      if (!Number.isSafeInteger(line) || line < 0 || !Number.isFinite(offset) || offset < 0) {
        throw new Error("Posição de leitura inválida.");
      }
      await db.transaction("rw", tables, async () => {
        await requirePlaylist(playlistId);
        const current = await readItem(playlistId, songId);
        // Um evento de rolagem atrasado não deve desfazer a troca de versão.
        if (current.versionId !== versionId) throw new Error("A versão da playlist mudou.");
        const progress: ReadingProgress = { playlistId, songId, line, offset };
        const key = personalKey === undefined ? current.personalKey : personalKey?.trim();
        if (key) progress.personalKey = key;
        await db.progress.put(progress);
        await db.resume.put({ playlistId, lastSongId: songId });
      });
    },
    async resume(playlistId) {
      return db.transaction("r", tables, async () => {
        await requirePlaylist(playlistId);
        const marker = await db.resume.get(playlistId);
        if (!marker || !await db.items.get([playlistId, marker.lastSongId])) return;
        return readItem(playlistId, marker.lastSongId);
      });
    },
    async restart(playlistId) {
      return db.transaction("rw", tables, async () => {
        await requirePlaylist(playlistId);
        await db.progress.where("playlistId").equals(playlistId).modify({ line: 0, offset: 0 });
        await db.resume.delete(playlistId);
        const first = await db.items.where("[playlistId+position]").equals([playlistId, 0]).first();
        if (first) return readItem(playlistId, first.songId);
      });
    },
  };
}
