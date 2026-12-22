import "fake-indexeddb/auto";
import test from "node:test";
import assert from "node:assert/strict";
import { createDatabase } from "../src/infrastructure/database/database.ts";
import { createSongRepository } from "../src/infrastructure/database/dexie-song-repository.ts";
import { createPlaylistRepository } from "../src/infrastructure/database/dexie-playlist-repository.ts";

async function setup(t) {
  const owner = crypto.randomUUID();
  const db = createDatabase(owner);
  t.after(() => db.delete());
  const repo = createPlaylistRepository(db, owner);
  const library = createSongRepository(db, owner);
  const { id } = await repo.create("Culto");
  const ids = [];
  for (const title of ["A", "B", "C"]) {
    const { song } = await library.create({title, content:"[Intro] B  E/B"});
    ids.push(song.id);
    await repo.addSong(id, song.id);
  }
  const [a,b,c] = ids;
  await db.versions.add({ id:"alt", name:"Acústica", kind:"custom", content:"G D", songId:b });
  await db.progress.put({playlistId:id, songId:b, line:20, offset:3, personalKey:"E"});
  await db.resume.put({playlistId:id, lastSongId:b});
  return {db, repo, library, id, a, b, c};
}

test("cria, renomeia, lista recentes e rejeita nome vazio", async t => {
  const { repo,id } = await setup(t);
  await assert.rejects(repo.create("  "), /nome/);
  await assert.rejects(repo.rename(id, " "), /nome/);
  await repo.create("Abertura");
  await repo.rename(id," Domingo ");
  await repo.open(id);
  assert.deepEqual((await repo.list()).map(p => p.name), ["Domingo","Abertura"]);
});

test("impede repetição mesmo com outra versão, mas aceita em outra lista", async t => {
  const {repo,id,b,library} = await setup(t);
  await assert.rejects(repo.addSong(id,b,"alt"), /inclu/);
  const second = await repo.create("Ensaio");
  await repo.addSong(second.id,b);
  assert.equal((await repo.open(second.id)).items[0].versionId,(await library.get(b)).song.defaultVersionId);
});

test("troca a versão só na lista escolhida e mantém a tonalidade pessoal", async t => {
  const {repo,id,b,a,db} = await setup(t);
  const other = await repo.create("Ensaio");
  await repo.addSong(other.id,b);
  await assert.rejects(repo.setVersion(id,a,"alt"), /incompat/);
  await repo.setVersion(id,b,"alt");
  assert.equal((await repo.open(id)).items[1].versionId,"alt");
  assert.notEqual((await repo.open(other.id)).items[0].versionId,"alt");
  const pos = await db.progress.get([id,b]);
  assert.deepEqual([pos.line,pos.offset,pos.personalKey],[0,0,"E"]);
});

test("reordena e preserva versão, leitura e retomada ao reabrir", async t => {
  const {repo,id,db,a,b,c} = await setup(t);
  const initial = (await repo.open(id)).items[1];
  await repo.reorder(id,[b,c,a]);
  db.close();
  await db.open();
  const items = (await repo.open(id)).items;
  assert.deepEqual(items.map(i=>i.songId),[b,c,a]);
  assert.deepEqual(items[0],{...initial, position:0});
  assert.equal((await db.progress.get([id,b])).line,20);
  assert.equal((await db.resume.get(id)).lastSongId,b);
});

test("rejeita ordens incompletas, repetidas ou com IDs desconhecidos", async t => {
  const {repo,id,a,b,c} = await setup(t);
  for (const order of [[a,b],[a,b,b],[a,b,"x"]]) {
    await assert.rejects(repo.reorder(id,order),/Ordem/);
  }
  assert.deepEqual((await repo.open(id)).items.map(i=>i.songId),[a,b,c]);
});

test("reverte a reordenação se a gravação falhar", async t => {
  const {repo,id,db,a,b,c} = await setup(t);
  db.items.hook("creating", () => { throw new Error("falha simulada"); });
  await assert.rejects(repo.reorder(id,[c,b,a]),/falha simulada/);
  assert.deepEqual((await repo.open(id)).items.map(i=>i.songId),[a,b,c]);
});

test("remove da lista e limpa o progresso sem excluir a música", async t => {
  const {repo,id,db,library,a,b,c} = await setup(t);
  await repo.removeSong(id,b);
  assert.deepEqual((await repo.open(id)).items.map(i=>[i.songId,i.position]),[[a,0],[c,1]]);
  assert.equal(await db.progress.get([id,b]),undefined);
  assert.equal(await db.resume.get(id),undefined);
  assert.ok(await library.get(b));
});

test("exclusão exige confirmação e preserva a biblioteca", async t => {
  const {repo,id,db,library} = await setup(t);
  await assert.rejects(repo.deletePlaylist(id),/Confirme/);
  await repo.deletePlaylist(id,{confirmed:true});
  for (const table of [db.playlists,db.items,db.progress,db.resume]) assert.equal(await table.count(),0);
  assert.equal((await library.list()).length,3);
});

test("impede incluir música arquivada", async t => {
  const {repo,id,b,library} = await setup(t);
  await library.archive(b,{confirmed:true});
  await assert.rejects(repo.addSong(id,b),/indispon/);
});

test("recusa acesso pessoal à playlist de outro titular", async t => {
  const {repo,db} = await setup(t);
  await db.playlists.add({id:"externa",ownerId:"outra",name:"Externa"});
  await assert.rejects(repo.open("externa"),/indispon/);
  await assert.rejects(repo.deletePlaylist("externa",{confirmed:true}),/indispon/);
  assert.equal((await repo.list()).length,1);
});
