// Identificadores gerados no dispositivo para permitir cadastro offline.
export type Id = string;

export interface Song {
  id: Id;
  ownerId: Id;
  title?: string;
  artist?: string;
  bpm?: number;
  sourceUrl?: string;
  defaultVersionId: Id;
  archivedAt?: number;
}

interface VersionBase {
  id: Id;
  songId: Id;
  name: string;
  key?: string;
}

// O original conserva a colagem sem normalizar espaços ou quebras de linha.
export type ChartVersion =
  | (VersionBase & { kind: "original"; readonly content: string })
  | (VersionBase & { kind: "custom"; content: string });

export interface Playlist {
  id: Id;
  ownerId: Id;
  name: string;
  lastOpenedAt?: number;
}

export interface PlaylistItem {
  playlistId: Id;
  songId: Id;
  versionId: Id;
  position: number;
}

// O banco pertence ao perfil local. O progresso é pessoal, inclusive em listas recebidas.
export interface ReadingProgress {
  playlistId: Id;
  songId: Id;
  line: number;
  offset: number;
  personalKey?: string;
}

export interface PlaylistResume {
  playlistId: Id;
  lastSongId: Id;
}
