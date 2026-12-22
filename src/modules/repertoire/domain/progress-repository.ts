import type { Id, ReadingProgress } from "./entities";

export type ReadingState = ReadingProgress & { versionId: Id };
// Linha começa em zero. O deslocamento em pixels pode ser fracionário.
// Omitir personalKey preserva o tom pessoal. null volta ao tom da versão.
export type ReadingUpdate = Omit<ReadingState, "personalKey"> & { personalKey?: string | null };

export interface ProgressRepository {
  get(playlistId: Id, songId: Id): Promise<ReadingState>;
  save(input: ReadingUpdate): Promise<void>;
  // Sem marcador, não há motivo para oferecer "Continuar".
  resume(playlistId: Id): Promise<ReadingState | undefined>;
  // Limpa posições e marcador, preserva tons e retorna o primeiro item se houver.
  restart(playlistId: Id): Promise<ReadingState | undefined>;
}
