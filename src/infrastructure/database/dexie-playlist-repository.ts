import type { createDatabase } from "./database";
import type { Id, PlaylistItem } from "../../modules/repertoire/domain/entities";
import type { PlaylistRepository } from "../../modules/repertoire/domain/playlist-repository";

type Database = ReturnType<typeof createDatabase>;

function cleanName(name: string) {
  if (!name.trim()) throw new Error("Informe o nome da playlist.");
  return name.trim();
}

// Gerencia somente listas pessoais. Compartilhamentos exigirão regras próprias.
export function createPlaylistRepository(db: Database, ownerId: Id): PlaylistRepository {
  if (!ownerId.trim() || db.name !== "setflow:" + ownerId) {
    throw new Error("O banco não corresponde ao perfil.");
  }
  async function owned(id: Id) {
    const playlist = await db.playlists.get(id);
    if (!playlist || playlist.ownerId !== ownerId) throw new Error("Playlist indisponível.");
    return playlist;
  }
  function items(id: Id) {
    return db.items.where("playlistId").equals(id).sortBy("position");
  }
  async function versionFor(songId: Id, requested?: Id) {
    const song = await db.songs.get(songId);
    if (!song || song.ownerId !== ownerId || song.archivedAt !== undefined) {
      throw new Error("Música indisponível.");
    }
    const version = await db.versions.get(requested ?? song.defaultVersionId);
    if (version?.songId !== songId) throw new Error("Versão incompatível.");
    return version.id;
  }
  // Dentro de uma transação: libera as posições antes de reutilizar o índice único.
  async function replaceOrder(id: Id, ordered: PlaylistItem[]) {
    await db.items.where("playlistId").equals(id).delete();
    if (ordered.length) {
      await db.items.bulkAdd(ordered.map((item, position) => ({ ...item, position })));
    }
  }
  const cleanupTables = [db.playlists, db.items, db.progress, db.resume];
  const versionTables = [db.playlists, db.items, db.songs, db.versions];
  return {
    async create(name) {
      const playlist = { id: crypto.randomUUID(), ownerId, name: cleanName(name) };
      await db.playlists.add(playlist);
      return playlist;
    },
    async list() {
      const all = await db.playlists.where("ownerId").equals(ownerId).toArray();
      return all.sort((a,b) => (b.lastOpenedAt ?? 0) - (a.lastOpenedAt ?? 0)
        || a.name.localeCompare(b.name, "pt-BR"));
    },
    async open(id) {
      return db.transaction("rw", db.playlists, db.items, async () => {
        const playlist = await owned(id);
        const lastOpenedAt = Date.now();
        await db.playlists.update(id, { lastOpenedAt });
        return { ...playlist, lastOpenedAt, items: await items(id) };
      });
    },
    async rename(id, name) {
      await db.transaction("rw", db.playlists, async () => {
        await owned(id);
        await db.playlists.update(id, { name: cleanName(name) });
      });
    },
    async addSong(id, songId, versionId) {
      await db.transaction("rw", versionTables, async () => {
        await owned(id);
        if (await db.items.get([id, songId])) throw new Error("Música já incluída.");
        const selected = await versionFor(songId, versionId);
        const position = await db.items.where("playlistId").equals(id).count();
        await db.items.add({ playlistId: id, songId, versionId: selected, position });
      });
    },
    async setVersion(id, songId, versionId) {
      await db.transaction("rw", [...versionTables, db.progress], async () => {
        await owned(id);
        const item = await db.items.get([id, songId]);
        if (!item) throw new Error("Item ausente.");
        const selected = await versionFor(songId, versionId);
        if (item.versionId === selected) return;
        await db.items.update([id, songId], { versionId: selected });
        // A estrutura do arranjo pode mudar. Reinicia apenas a leitura desse item.
        await db.progress.update([id, songId], { line: 0, offset: 0 });
      });
    },
    async reorder(id, songIds) {
      const order = [...songIds];
      await db.transaction("rw", db.playlists, db.items, async () => {
        await owned(id);
        const current = await items(id);
        const lookup = new Map(current.map(item => [item.songId, item]));
        if (order.length !== current.length || new Set(order).size !== order.length) {
          throw new Error("Ordem inválida.");
        }
        const ordered = order.map(songId => {
          const item = lookup.get(songId);
          if (!item) throw new Error("Ordem inválida.");
          return item;
        });
        await replaceOrder(id, ordered);
      });
    },
    async removeSong(id, songId) {
      await db.transaction("rw", cleanupTables, async () => {
        await owned(id);
        const current = await items(id);
        if (!current.some(item => item.songId === songId)) throw new Error("Item ausente.");
        await replaceOrder(id, current.filter(item => item.songId !== songId));
        await db.progress.delete([id, songId]);
        if ((await db.resume.get(id))?.lastSongId === songId) await db.resume.delete(id);
      });
    },
    async deletePlaylist(id, options) {
      if (options?.confirmed !== true) throw new Error("Confirme a exclusão.");
      await db.transaction("rw", cleanupTables, async () => {
        await owned(id);
        await db.items.where("playlistId").equals(id).delete();
        await db.progress.where("playlistId").equals(id).delete();
        await db.resume.delete(id);
        await db.playlists.delete(id);
      });
    }
  };
}
