import type { ChartVersion, Id } from "./entities";

export type CustomVersion = Extract<ChartVersion, { kind: "custom" }>;
// O tom é um metadado. null limpa o campo, omissão preserva o valor.
export type VersionChanges = { name?: string; content?: string; key?: string | null };

export interface VersionRepository {
  list(songId: Id): Promise<ChartVersion[]>;
  create(songId: Id, sourceId: Id, input: VersionChanges & { name: string }): Promise<CustomVersion>;
  update(songId: Id, versionId: Id, changes: VersionChanges): Promise<CustomVersion>;
  setDefault(songId: Id, versionId: Id): Promise<void>;
  remove(songId: Id, versionId: Id, options: { confirmed: true }): Promise<void>;
}
