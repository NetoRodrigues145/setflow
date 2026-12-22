import type { createDatabase } from "./database";
import type { ChartVersion, Id } from "../../modules/repertoire/domain/entities";
import type {
  CustomVersion, VersionChanges, VersionRepository,
} from "../../modules/repertoire/domain/version-repository";

type Database = ReturnType<typeof createDatabase>;

function adapt(source: ChartVersion, id: Id, input: VersionChanges): CustomVersion {
  const name = (input.name ?? source.name).trim();
  const content = input.content ?? source.content;
  if (!name) throw new Error("Informe o nome da versão.");
  if (!content.trim()) throw new Error("Cifra vazia.");
  const key = input.key === undefined ? source.key : input.key?.trim() || undefined;
  // Nunca aplicar trim ou normalização ao texto salvo.
  return { id, songId: source.songId, kind: "custom", name, content, key };
}

export function createVersionRepository(db: Database, ownerId: Id): VersionRepository {
  if (!ownerId.trim() || db.name !== "setflow:" + ownerId) {
    throw new Error("O banco não corresponde ao perfil.");
  }

  async function owned(songId: Id) {
    const song = await db.songs.get(songId);
    if (!song || song.ownerId !== ownerId) throw new Error("Música não encontrada.");
    return song;
  }

  async function target(songId: Id, versionId: Id) {
    const song = await owned(songId);
    if (song.archivedAt !== undefined) throw new Error("Restaure a música antes de alterar versões.");
    const version = await db.versions.get(versionId);
    if (!version || version.songId !== songId) throw new Error("Versão não encontrada.");
    return { song, version };
  }

  return {
    async list(songId) {
      return db.transaction("r", db.songs, db.versions, async () => {
        await owned(songId);
        const versions = await db.versions.where("songId").equals(songId).toArray();
        return versions.sort((a, b) => a.kind === b.kind
          ? a.name.localeCompare(b.name, "pt-BR") : a.kind === "original" ? -1 : 1);
      });
    },
    async create(songId, sourceId, input) {
      return db.transaction("rw", db.songs, db.versions, async () => {
        const { version } = await target(songId, sourceId);
        if (!input.name?.trim()) throw new Error("Informe o nome da versão.");
        const copy = adapt(version, crypto.randomUUID(), input);
        await db.versions.add(copy);
        return copy;
      });
    },
    async update(songId, versionId, changes) {
      return db.transaction("rw", db.songs, db.versions, async () => {
        const { version } = await target(songId, versionId);
        if (version.kind === "original") throw new Error("A versão original é protegida.");
        const edited = adapt(version, versionId, changes);
        await db.versions.put(edited);
        return edited;
      });
    },
    async setDefault(songId, versionId) {
      return db.transaction("rw", db.songs, db.versions, async () => {
        await target(songId, versionId);
        // Cada item já incluído conserva sua própria referência.
        await db.songs.update(songId, { defaultVersionId: versionId });
      });
    },
    async remove(songId, versionId, options) {
      if (options?.confirmed !== true) throw new Error("Confirme a exclusão da versão.");
      return db.transaction("rw", db.songs, db.versions, db.items, async () => {
        const { song, version } = await target(songId, versionId);
        if (version.kind === "original") throw new Error("A versão original é protegida.");
        if (song.defaultVersionId === versionId) throw new Error("Escolha outra versão padrão.");
        const used = await db.items.where("songId").equals(songId)
          .filter(item => item.versionId === versionId).first();
        if (used) throw new Error("Versão em uso em uma playlist.");
        await db.versions.delete(versionId);
      });
    },
  };
}
