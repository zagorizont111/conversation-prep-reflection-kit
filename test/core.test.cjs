"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("../core.js");

const NOW = "2026-01-01T10:00:00.000Z";
const LATER = "2026-01-01T10:02:00.000Z";
const sample = { title: "Team check-in", situation: "Plan the next conversation", thoughts: "", needs: "", next: "Ask for a timeline", mood: "uncertain" };
const entry = (id = "entry-1") => core.newEntry(sample, id, NOW);

test("new note stores selected fields and validates required content", () => {
  const item = entry();
  assert.equal(item.id, "entry-1");
  assert.equal(item.createdAt, NOW);
  assert.equal(item.updatedAt, NOW);
  assert.equal(item.next, sample.next);
  assert.throws(() => core.newEntry({ ...sample, title: "" }, "bad", NOW), /TITLE_REQUIRED/);
  assert.throws(() => core.newEntry({ title: "Only a title" }, "bad", NOW), /BODY_REQUIRED/);
});
test("fields, mood and timestamps are bounded", () => {
  assert.throws(() => core.newEntry({ ...sample, title: "x".repeat(121) }, "bad", NOW), /FIELD_TOO_LONG/);
  assert.throws(() => core.newEntry({ ...sample, mood: "fake" }, "bad", NOW), /INVALID_MOOD/);
  assert.throws(() => core.newEntry(sample, "!wrong", NOW), /INVALID_ID/);
  assert.throws(() => core.newEntry(sample, "good", "2026-02-31T12:00:00.000Z"), /INVALID_DATE/);
  assert.throws(() => core.editEntry(entry(), sample, "2025-01-01T00:00:00.000Z"), /INVALID_DATE/);
});
test("editing preserves ID/creation and replaces rather than duplicates", () => {
  const original = entry();
  const updated = core.editEntry(original, { ...sample, title: "Updated" }, LATER);
  assert.equal(updated.id, original.id);
  assert.equal(updated.createdAt, NOW);
  assert.equal(updated.updatedAt, LATER);
  assert.equal(core.upsert([original], updated).length, 1);
  assert.equal(core.upsert([original], updated)[0].title, "Updated");
  assert.equal(original.title, sample.title);
});
test("upsert and delete sort deterministically without mutating input", () => {
  const original = [entry("a")];
  const next = core.upsert(original, core.newEntry(sample, "b", LATER));
  assert.deepEqual(next.map(x => x.id), ["b", "a"]);
  assert.equal(original.length, 1);
  assert.deepEqual(core.removeEntry(next, "b"), original);
});
test("valid backups round-trip and strip extra fields", () => {
  const source = [{ ...entry(), unknown: "not stored" }];
  const raw = core.exportBackup(source);
  assert.equal(JSON.parse(raw).version, 1);
  assert.deepEqual(core.parseBackup(raw), [entry()]);
  assert.ok(!raw.includes("not stored"));
});
test("malformed, unsupported, oversized and duplicate backups are rejected", () => {
  assert.throws(() => core.parseBackup("{"), /INVALID_JSON/);
  assert.throws(() => core.parseBackup('{"version":2,"entries":[]}'), /UNSUPPORTED_VERSION/);
  assert.throws(() => core.parseBackup("x".repeat(core.MAX_BACKUP_BYTES + 1)), /BACKUP_TOO_LARGE/);
  assert.throws(() => core.parseBackup(JSON.stringify({version:1, entries:[entry(),entry()]})), /DUPLICATE_ID/);
});
test("merges distinct backups and refuses conflicting IDs without partial mutation", () => {
  assert.equal(core.mergeEntries([entry("a")], [entry("b")]).length, 2);
  assert.equal(core.mergeEntries([entry()], [entry()]).length, 1);
  const old = [entry()];
  const altered = core.editEntry(entry(), { ...sample, title: "different" }, LATER);
  assert.throws(() => core.mergeEntries(old, [entry("new"), altered]), /IMPORT_CONFLICT/);
  assert.equal(old.length, 1);
  assert.equal(old[0].title, sample.title);
});
test("entry limit cannot be bypassed by upsert or merge", () => {
  const full = Array.from({ length: core.MAX_ENTRIES }, (_, i) => entry("id-" + i));
  assert.throws(() => core.upsert(full, entry("overflow")), /LIMIT/);
  assert.throws(() => core.mergeEntries(full, [entry("overflow")]), /LIMIT/);
});
test("text export contains only chosen entry fields and localized labels", () => {
  const result = core.toText(entry(), { mood: "Mood", uncertain: "Not sure", situation: "Context", next: "Question" });
  assert.match(result, /Team check-in/);
  assert.match(result, /Mood: Not sure/);
  assert.match(result, /Question\nAsk for a timeline/);
  assert.doesNotMatch(result, /entry-1/);
});
test("memory storage save, browser reload and deletion round-trip", () => {
  const map = new Map(), storage = {
    getItem: key => map.get(key) ?? null,
    setItem: (key, value) => map.set(key, value),
    removeItem: key => map.delete(key)
  };
  assert.deepEqual(core.readStorage(storage), { entries: [], ok: true });
  assert.equal(core.writeStorage(storage, [entry()]), true);
  assert.deepEqual(core.readStorage(storage), { entries: [entry()], ok: true });
  assert.equal(core.clearStorage(storage), true);
  assert.deepEqual(core.readStorage(storage), { entries: [], ok: true });
});
test("storage corruption, quota/denial and failed deletion are explicit", () => {
  assert.deepEqual(core.readStorage({ getItem: () => "{broken" }), { entries: [], ok: false });
  assert.equal(core.writeStorage({ setItem() { throw new Error("quota"); } }, [entry()]), false);
  assert.equal(core.clearStorage({ removeItem() {}, getItem() { return "still-present"; } }), false);
});
