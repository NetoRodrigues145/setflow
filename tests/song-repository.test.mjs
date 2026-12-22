import "fake-indexeddb/auto";
import test from "node:test";
import assert from "node:assert/strict";
import { createDatabase } from "../src/infrastructure/database/database.ts";
import { createSongRepository } from "../src/infrastructure/database/dexie-song-repository.ts";

function setup(t) {
  const ownerId = crypto.randomUUID();
  const db = createDatabase(ownerId);
  t.after(() => db.delete());
  return { db, ownerId, repo: createSongRepository(db, ownerId) };
}

const content = "  [Intro] B  E/B\r\n\u200bB/D#\u00a0   F#7(4/9)  \n";
const input = { title: "Primeira luz", artist: "Horizonte", content };

test("preserva a colagem e permite preencher a ficha depois", async t => {
  const { repo } = setup(t);
  const { song } = await repo.create({content});
  await repo.update(song.id, {...input, content:"substituição", ownerId:"outro", bpm:74});
  const detail = await repo.get(song.id);
  assert.equal(detail.versions[0].content, content);
  assert.equal(detail.song.ownerId, song.ownerId);
  assert.equal(detail.song.bpm, 74);
  assert.equal(detail.versions[0].id, song.defaultVersionId);
});

test("recusa cifra vazia e BPM inválido", async t => {
  const { repo } = setup(t);
  await assert.rejects(repo.create({content:"  "}), /vazia/);
  await assert.rejects(repo.create({...input,bpm:0}), /BPM/);
  assert.equal((await repo.list()).length, 0);
});

test("avisa sobre duplicatas e aceita confirmação explícita", async t => {
  const { repo, db } = setup(t);
  const { song } = await repo.create(input);
  const other = {...input, title:" PRIMEIRA   luz ",content:"C G"};
  assert.deepEqual(await repo.create(other), {status:"duplicate",existingId:song.id});
  assert.equal(await db.versions.count(), 1);
  const copy = await repo.create(other, { allowDuplicate:true });
  assert.notEqual(copy.song.id, song.id);
  assert.equal((await repo.update(copy.song.id,{bpm:80})).status, "saved");
});

test("a edição em conflito mantém os metadados anteriores", async t => {
  const { repo } = setup(t);
  await repo.create(input);
  const { song } = await repo.create({content});
  assert.equal((await repo.update(song.id,input)).status,"duplicate");
  assert.equal((await repo.get(song.id)).song.title,undefined);
});

test("pesquisa por título ou artista e filtra por artista", async t => {
  const { repo } = setup(t);
  await repo.create(input);
  await repo.create({...input,artist:"Outra banda"});
  assert.equal((await repo.list({query:"luz"})).length,2);
  assert.equal((await repo.list({query:"hori"})).length,1);
  assert.equal((await repo.list({query:"luz",artist:"Outra banda"})).length,1);
});

test("não expõe registros de outro titular", async t => {
  const { repo, db } = setup(t);
  assert.throws(() => createSongRepository(db,"outro"), /perfil/);
  await db.songs.add({id:"alheia", ownerId:"outro",defaultVersionId:"v"});
  assert.equal(await repo.get("alheia"),undefined);
  const before = await db.songs.get("alheia");
  await assert.rejects(repo.update("alheia", input), /n\u00e3o encontrada/);
  assert.deepEqual(await db.songs.get("alheia"), before);
  assert.equal((await repo.list()).length,0);
});

async function repertory(t) {
  const { repo, db, ownerId } = setup(t);
  const songs = [];
  for (const title of ["A","B","C"]) songs.push((await repo.create({title,content})).song);
  for (const playlistId of ["culto","ensaio"]) {
    await db.playlists.add({id:playlistId, name:playlistId, ownerId});
    await db.items.bulkAdd(songs.map((s, position) => ({
      playlistId, songId:s.id, versionId:s.defaultVersionId, position
    })));
    await db.progress.add({playlistId,songId:songs[1].id,line:12,offset:0});
    await db.resume.add({playlistId,lastSongId:songs[playlistId==="culto"?1:2].id});
  }
  return { repo, db, songs, id:songs[1].id };
}

test("arquiva com confirmação, compacta a ordem e restaura as versões", async t => {
  const { repo, db, songs, id } = await repertory(t);
  await db.versions.add({id:"acustica",name:"Acústica",songId:id,kind:"custom",content:"Em"});
  await assert.rejects(repo.archive(id), /Confirme/);
  assert.equal(await db.items.count(),6);
  await repo.archive(id,{confirmed:true});
  assert.equal((await repo.list()).length,2);
  assert.equal((await repo.list({archived:true}))[0].id,id);
  for (const p of ["culto","ensaio"]) {
    const items = await db.items.where("playlistId").equals(p).sortBy("position");
    assert.deepEqual(items.map(i=>[i.songId,i.position]),[[songs[0].id,0],[songs[2].id,1]]);
  }
  assert.equal(await db.progress.count(),0);
  assert.equal(await db.resume.get("culto"),undefined);
  assert.equal((await db.resume.get("ensaio")).lastSongId,songs[2].id);
  await repo.restore(id);
  assert.equal((await repo.get(id)).versions.length,2);
  assert.equal((await repo.list()).length,3);
  assert.equal(await db.items.count(),4);
});

test("erro ao arquivar desfaz as remoções nas duas playlists", async t => {
  const {repo,db,id} = await repertory(t);
  db.songs.hook("updating", () => { throw new Error("falha simulada"); });
  await assert.rejects(repo.archive(id,{confirmed:true}), /falha simulada/);
  assert.equal(await db.items.count(),6);
  assert.equal(await db.progress.count(),2);
  assert.equal(await db.resume.count(),2);
  assert.equal((await repo.get(id)).song.archivedAt,undefined);
});
