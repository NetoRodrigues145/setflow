import Dexie, { type Table } from "dexie";
import type {
  ChartVersion, Id, Playlist, PlaylistItem, PlaylistResume, ReadingProgress, Song,
} from "../../modules/repertoire/domain/entities";

type ItemKey = [playlistId: Id, songId: Id];

class SetFlowDatabase extends Dexie {
  declare songs: Table<Song, Id>;
  declare versions: Table<ChartVersion, Id>;
  declare playlists: Table<Playlist, Id>;
  declare items: Table<PlaylistItem, ItemKey>;
  declare progress: Table<ReadingProgress, ItemKey>;
  declare resume: Table<PlaylistResume, Id>;

  constructor(profileId: Id) {
    super("setflow:" + profileId);
    // Só as chaves e os campos usados em consultas precisam ser declarados.
    this.version(1).stores({
      songs: "id, ownerId, title, artist, [title+artist], archivedAt",
      versions: "id, songId, [songId+kind]",
      playlists: "id, ownerId, lastOpenedAt",
      items: "[playlistId+songId], playlistId, songId, &[playlistId+position]",
      progress: "[playlistId+songId], playlistId, songId",
      resume: "playlistId",
    });
  }
}

// Chamar em um evento ou efeito no cliente. Fechar a conexão ao trocar de conta.
// A separação local por perfil não substitui a autorização no servidor.
export function createDatabase(profileId: Id) {
  if (!profileId.trim()) throw new Error("Informe o identificador do perfil.");
  if (typeof indexedDB === "undefined") throw new Error("IndexedDB indisponível.");
  return new SetFlowDatabase(profileId);
}
