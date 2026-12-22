import test from "node:test";
import assert from "node:assert/strict";
import { allows } from "../src/modules/sharing/permissions.ts";

const actions = ["read", "transposePersonal", "reorder", "addSong", "removeSong",
  "editSharedChart", "manageAccess", "deletePlaylist"];
for (const [role, permitted] of [["owner", 8], ["editor", 6], ["reader", 2], [null, 0]]) {
  actions.forEach((action, i) => test(String(role) + " / " + action,
    () => assert.equal(allows(role, action), i < permitted)));
}
test("O compartilhamento não autoriza edição da biblioteca privada", () => {
  assert.equal(allows("editor", "editPrivateChart"), false);
});
