import "fake-indexeddb/auto";
import test from "node:test";
import assert from "node:assert/strict";
import { createDatabase } from "../src/infrastructure/database/database.ts";
import { createSongRepository } from "../src/infrastructure/database/dexie-song-repository.ts";
import { createPlaylistRepository } from "../src/infrastructure/database/dexie-playlist-repository.ts";
import { createVersionRepository } from "../src/infrastructure/database/dexie-version-repository.ts";

const raw = "  [Intro]\u00a0B\tE/B  \r\n\u200bB/D#   F#7(4/9)\r\n";
const yes = { confirmed: true };

async function setup(t) {
  const owner = crypto.randomUUID();
  const db = createDatabase(owner);
  t.after(() => db.delete());
  const songs = createSongRepository(db, owner);
  const lists = createPlaylistRepository(db, owner);
  const repo = createVersionRepository(db, owner);
  const { song } = await songs.create({ content: raw, key: "B" });
  const { id, defaultVersionId: original } = song;
  const alt = await repo.create(id, original, { name: " Acústica " });
  return { db, songs, lists, repo, id, original, alt };
}

test("CA-05: edição preserva a colagem e a versão Banda após reabrir", async t => {
  const { db, repo, id, original, alt } = await setup(t);
  assert.equal(alt.content, raw);
  assert.equal(alt.name, "Acústica");
  const band = await repo.create(id, alt.id, { name: "Banda" });
  const edited = await repo.update(id, alt.id, { content: "  C  F/C\n", key: "C" });
  db.close();
  await db.open();
  const versions = await repo.list(id);
  assert.deepEqual(versions[0], { id: original, songId: id, kind: "original",
    name: "Original", content: raw, key: "B" });
  assert.deepEqual(versions.slice(1), [edited, band]);
  assert.equal(edited.content, "  C  F/C\n");
  assert.equal(band.content, raw);
  assert.equal(band.key, "B");
});

test("protege o original mesmo após trocar o padrão", async t => {
  const { repo, id, original, alt } = await setup(t);
  await repo.setDefault(id, alt.id);
  await assert.rejects(repo.update(id, original, { content: "D" }), /original/);
  await assert.rejects(repo.remove(id, original, yes), /original/);
});

test("recusa nome e conteúdo vazios sem gravar alterações", async t => {
  const { repo, id, original, alt } = await setup(t);
  await assert.rejects(repo.create(id, original, { name: " " }), /nome/);
  await assert.rejects(repo.update(id, alt.id, { content: "\t " }), /vazia/);
  assert.deepEqual((await repo.list(id)).slice(1), [alt]);
});

test("renomeia e limpa o tom sem aceitar alteração de identidade", async t => {
  const { repo, id, original, alt } = await setup(t);
  const updated = await repo.update(id, alt.id, {
    name: "Ensaio", key: null, id: original, kind: "original", songId: "outra",
  });
  assert.deepEqual(updated, { ...alt, name: "Ensaio", key: undefined });
});

test("CA-17 e CA-18: novo padrão só afeta novas inclusões", async t => {
  const { repo, lists, id, original, alt } = await setup(t);
  const a = await lists.create("Culto");
  const b = await lists.create("Ensaio");
  await lists.addSong(a.id, id);
  await repo.setDefault(id, alt.id);
  await lists.addSong(b.id, id);
  await repo.setDefault(id, original);
  assert.equal((await lists.open(a.id)).items[0].versionId, original);
  assert.equal((await lists.open(b.id)).items[0].versionId, alt.id);
});

test("recusa versões de outra música em todas as operações de escrita", async t => {
  const { repo, songs, alt } = await setup(t);
  const { song } = await songs.create({ content: "Am" });
  await assert.rejects(repo.create(song.id, alt.id, { name: "X" }), /não encontrada/);
  await assert.rejects(repo.setDefault(song.id, alt.id), /não encontrada/);
  await assert.rejects(repo.update(song.id, alt.id, { key: "A" }), /não encontrada/);
  await assert.rejects(repo.remove(song.id, alt.id, yes), /não encontrada/);
  assert.deepEqual((await songs.get(song.id)).song, song);
});

test("isola o perfil e impede leitura e edição de registros de outro titular", async t => {
  const { repo, db, id, alt } = await setup(t);
  assert.throws(() => createVersionRepository(db, "outro"), /perfil/);
  await db.songs.update(id, { ownerId: "outro" });
  await assert.rejects(repo.list(id), /Música não encontrada/);
  await assert.rejects(repo.update(id, alt.id, { name: "X" }), /Música não encontrada/);
});

test("permite consulta no arquivo e volta a editar após restaurar", async t => {
  const { repo, songs, id, alt } = await setup(t);
  await songs.archive(id, yes);
  assert.equal((await repo.list(id)).length, 2);
  await assert.rejects(repo.update(id, alt.id, { key: "A" }), /Restaure/);
  await songs.restore(id);
  assert.equal((await repo.update(id, alt.id, { key: "A" })).key, "A");
});

test("exige confirmação e impede remover o padrão", async t => {
  const { repo, id, alt } = await setup(t);
  await assert.rejects(repo.remove(id, alt.id), /Confirme/);
  await repo.setDefault(id, alt.id);
  await assert.rejects(repo.remove(id, alt.id, yes), /padrão/);
  assert.equal((await repo.list(id)).length, 2);
});

test("só remove a adaptação depois de desvinculada da playlist", async t => {
  const { repo, lists, id, original, alt } = await setup(t);
  const a = await lists.create("Culto");
  await lists.addSong(a.id, id, alt.id);
  await assert.rejects(repo.remove(id, alt.id, yes), /playlist/);
  await lists.setVersion(a.id, id, original);
  await repo.remove(id, alt.id, yes);
  assert.deepEqual((await repo.list(id)).map(v => v.id), [original]);
});
