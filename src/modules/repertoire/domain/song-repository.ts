import type { ChartVersion, Id, Song } from "./entities";

export type SongMetadata = Pick<Song, "title" | "artist" | "bpm" | "sourceUrl">;
export type NewSong = SongMetadata & { content: string; key?: string };
export type SongDetails = { song: Song; versions: ChartVersion[] };
export type SaveResult =
  | { status: "saved"; song: Song }
  | { status: "duplicate"; existingId: Id };

export interface SongRepository {
  create(input: NewSong, options?: { allowDuplicate?: boolean }): Promise<SaveResult>;
  get(id: Id): Promise<SongDetails | undefined>;
  list(filter?: { query?: string; artist?: string; archived?: boolean }): Promise<Song[]>;
  update(id: Id, changes: SongMetadata, options?: { allowDuplicate?: boolean }): Promise<SaveResult>;
  archive(id: Id, options: { confirmed: true }): Promise<void>;
  restore(id: Id): Promise<void>;
}