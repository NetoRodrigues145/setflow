import type { Id, Playlist, PlaylistItem } from "./entities";

export type PlaylistDetails = Playlist & { items: PlaylistItem[] };

export interface PlaylistRepository {
  create(name: string): Promise<Playlist>;
  list(): Promise<Playlist[]>;
  open(id: Id): Promise<PlaylistDetails>;
  rename(id: Id, name: string): Promise<void>;
  addSong(id: Id, songId: Id, versionId?: Id): Promise<void>;
  setVersion(id: Id, songId: Id, versionId: Id): Promise<void>;
  // A sequência deve incluir exatamente as músicas atuais, sem repetições.
  reorder(id: Id, songIds: readonly Id[]): Promise<void>;
  removeSong(id: Id, songId: Id): Promise<void>;
  deletePlaylist(id: Id, options: { confirmed: true }): Promise<void>;
}
