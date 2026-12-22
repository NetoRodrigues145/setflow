import "fake-indexeddb/auto";
import test from "node:test";
import assert from "node:assert/strict";
import { createDatabase } from "../src/infrastructure/database/database.ts";

function fixture(t) {
  const db = createDatabase(crypto.randomUUID());
  t.after(() => db.delete());
  return db;
}

const item = { playlistId: "culto", songId: "luz", versionId: "original", position: 0 };

test("recusa perfil vazio", () => {
  assert.throws(() => createDatabase(" "), /perfil/);
});

test("reabertura preserva mÃºsica sem tÃ­tulo e texto exato", async t => {
  const db = fixture(t);
  const content = "[Intro]  B  E/B\n\u200bB/D#\u00a0    F#7(4/9)\n  Primeira luz";
  await db.transaction("rw", db.songs, db.versions, async () => {
    await db.songs.add({id:"luz", ownerId:"autor", defaultVersionId:"original"});
    await db.versions.add({id:"original", songId:"luz", name:"Original", kind:"original", content});
  });
  db.close();
  await db.open();
  assert.equal((await db.songs.get("luz")).title, undefined);
  assert.equal((await db.versions.get("original")).content, content);
});

test("mesma mÃºsica em duas playlists, sem repetiÃ§Ã£o dentro da mesma lista", async t => {
  const db = fixture(t);
  await db.items.add(item);
  await db.items.add({...item, playlistId:"ensaio"});
  await assert.rejects(db.items.add({...item, versionId:"outra", position:1}), {name:"ConstraintError"});
  assert.equal(await db.items.count(), 2);
});

test("colisÃ£o de posiÃ§Ãµes desfaz toda a transaÃ§Ã£o", async t => {
  const db = fixture(t);
  await assert.rejects(db.transaction("rw", db.items, async () => {
    await db.items.add(item);
    await db.items.add({...item, songId:"outra"});
  }), {name:"ConstraintError"});
  assert.equal(await db.items.count(), 0);
});

test("progresso independente por playlist e perfil", async t => {
  const a = fixture(t), b = fixture(t);
  await a.progress.add({playlistId:"culto", songId:"luz", line:20, offset:0});
  await a.progress.add({playlistId:"ensaio", songId:"luz", line:3, offset:0});
  await a.resume.put({playlistId:"culto", lastSongId:"luz"});
  assert.equal((await a.progress.get(["culto","luz"])).line, 20);
  assert.equal((await a.progress.get(["ensaio","luz"])).line, 3);
  assert.equal(await b.progress.count(), 0);
  assert.equal(await b.resume.get("culto"), undefined);
});