import "fake-indexeddb/auto";
import test from "node:test";
import assert from "node:assert/strict";
import { createDatabase } from "../src/infrastructure/database/database.ts";
import { createProgressRepository } from "../src/infrastructure/database/dexie-progress-repository.ts";
import { createPlaylistRepository } from "../src/infrastructure/database/dexie-playlist-repository.ts";
import { createSongRepository } from "../src/infrastructure/database/dexie-song-repository.ts";
import { createVersionRepository } from "../src/infrastructure/database/dexie-version-repository.ts";

async function setup(t) {
  const owner = crypto.randomUUID();
  const db = createDatabase(owner);
  t.after(() => db.delete());
  const lists = createPlaylistRepository(db, owner);
  const songs = createSongRepository(db, owner);
  const versions = createVersionRepository(db, owner);
  const repo = createProgressRepository(db, owner);
  const { id } = await lists.create("Culto");
  const { id: other } = await lists.create("Ensaio");
  const { song: a } = await songs.create({ content: "B\nE/B\nB/D#", key: "B" });
  const { song: b } = await songs.create({ content: "D\nA\nG", key: "D" });
  await lists.addSong(id, a.id);
  await lists.addSong(id, b.id);
  await lists.addSong(other, a.id);
  const first = await repo.get(id, a.id);
  const second = await repo.get(id, b.id);
  return { db, owner, lists, songs, versions, repo, id, other, first, second };
}

test("abrir sem progresso e consultar uma faixa não cria marcador", async t => {
  const { repo, id, first } = await setup(t);
  assert.equal(await repo.resume(id), undefined);
  assert.deepEqual([first.line, first.offset, first.personalKey], [0, 0, undefined]);
});

test("CA-25: reabre na segunda faixa e recupera o trecho da primeira ao voltar", async t => {
  const { db, repo, id, first, second } = await setup(t);
  const a = { ...first, line: 1, offset: 6, personalKey: "C" };
  const b = { ...second, line: 2, offset: 3.5, personalKey: "Eb" };
  await repo.save(a);
  await repo.save(b);
  db.close();
  await db.open();
  assert.deepEqual(await repo.resume(id), b);
  assert.deepEqual(await repo.get(id, first.songId), a);
});

test("CA-25: reinicia só a lista escolhida, respeita a nova ordem e preserva tons", async t => {
  const { repo, lists, id, other, first, second } = await setup(t);
  const rehearsal = { ...first, playlistId: other, personalKey: "F", line: 2 };
  await repo.save(rehearsal);
  await repo.save({ ...first, line: 1, personalKey: "C" });
  await repo.save({ ...second, offset: 7, personalKey: "D" });
  await lists.reorder(id, [second.songId, first.songId]);
  assert.equal((await repo.resume(id)).offset, 7);
  assert.deepEqual(await repo.restart(id), { ...second, personalKey: "D" });
  assert.deepEqual(await repo.get(id, first.songId), { ...first, personalKey: "C" });
  assert.equal(await repo.resume(id), undefined);
  assert.deepEqual(await repo.resume(other), rehearsal);
});

test("lista vazia pode reiniciar sem criar marcador", async t => {
  const { repo, lists } = await setup(t);
  const { id } = await lists.create("Vazia");
  assert.equal(await repo.restart(id), undefined);
  assert.equal(await repo.resume(id), undefined);
});

test("rolagem preserva o tom pessoal e null volta ao tom da cifra intacta", async t => {
  const { repo, songs, first, id } = await setup(t);
  const before = await songs.get(first.songId);
  await repo.save({ ...first, personalKey: "C#" });
  await repo.save({ ...first, line: 1 });
  assert.equal((await repo.resume(id)).personalKey, "C#");
  await repo.save({ ...first, personalKey: null });
  assert.equal((await repo.resume(id)).personalKey, undefined);
  assert.deepEqual(await songs.get(first.songId), before);
});

test("recusa posições inválidas e mantém o marcador anterior", async t => {
  const { repo, id, first, second } = await setup(t);
  await repo.save(first);
  for (const invalid of [{ line: -1 }, { line: 1.1 }, { offset: -1 }, { offset: NaN }, { offset: Infinity }]) {
    await assert.rejects(repo.save({ ...second, ...invalid }), /inválida/);
  }
  assert.deepEqual(await repo.resume(id), first);
});

test("troca de versão descarta gravação atrasada do arranjo anterior", async t => {
  const { repo, lists, versions, first, id } = await setup(t);
  await repo.save({ ...first, personalKey: "G", line: 2 });
  const alt = await versions.create(first.songId, first.versionId, { name: "Banda" });
  await lists.setVersion(id, first.songId, alt.id);
  await assert.rejects(repo.save({ ...first, offset: 9 }), /versão/);
  assert.deepEqual(await repo.resume(id), { ...first, versionId: alt.id, personalKey: "G" });
});

test("remoção e arquivamento não deixam marcadores ou gravações órfãs", async t => {
  const { repo, lists, songs, id, first, second } = await setup(t);
  await repo.save(second);
  await lists.removeSong(id, second.songId);
  assert.equal(await repo.resume(id), undefined);
  await assert.rejects(repo.save(second), /indisponível/);
  await repo.save(first);
  await songs.archive(first.songId, { confirmed: true });
  assert.equal(await repo.resume(id), undefined);
  await assert.rejects(repo.get(id, first.songId), /indisponível/);
});

test("dois perfis locais com os mesmos IDs mantêm progresso independente", async t => {
  const { repo, db, first, id } = await setup(t);
  const other = crypto.randomUUID();
  const copy = createDatabase(other);
  t.after(() => copy.delete());
  const reader = createProgressRepository(copy, other);
  await copy.playlists.add({ id, ownerId: other, name: "Culto" });
  await copy.songs.add({ ...await db.songs.get(first.songId), ownerId: other });
  await copy.versions.add(await db.versions.get(first.versionId));
  await copy.items.add(await db.items.get([id, first.songId]));
  await reader.save(first);
  await repo.save({ ...first, line: 2, personalKey: "C" });
  assert.deepEqual(await reader.resume(id), first);
  await reader.restart(id);
  assert.equal((await repo.resume(id)).line, 2);
});

test("perfil divergente ou playlist alheia não pode consultar nem sobrescrever progresso", async t => {
  const { repo, db, first, id } = await setup(t);
  assert.throws(() => createProgressRepository(db, "outro"), /perfil/);
  await repo.save(first);
  await db.playlists.update(id, { ownerId: "outro" });
  await assert.rejects(repo.resume(id), /indisponível/);
  await assert.rejects(repo.save(first), /indisponível/);
  await assert.rejects(repo.restart(id), /indisponível/);
});

test("falha ao atualizar o marcador desfaz a gravação da posição", async t => {
  const { repo, db, first, second, id } = await setup(t);
  await repo.save(first);
  db.resume.hook("updating", () => { throw new Error("falha simulada"); });
  await assert.rejects(repo.save({ ...second, line: 1 }), /falha simulada/);
  assert.deepEqual(await repo.resume(id), first);
  assert.deepEqual(await repo.get(id, second.songId), second);
});
