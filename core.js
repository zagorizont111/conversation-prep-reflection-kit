(function (global, factory) {
  "use strict";
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else global.ReflectionCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const VERSION = 1;
  const MAX_ENTRIES = 100;
  const MAX_BACKUP_BYTES = 4 * 1024 * 1024;
  const STORAGE_KEY = "reflection-kit:v1";
  const MOODS = ["", "calm", "tense", "tired", "uncertain", "hopeful", "other"];
  const FIELDS = Object.freeze({ title: 120, situation: 1000, thoughts: 1000, needs: 1000, next: 1000 });
  const clean = (value, max, field) => {
    if (typeof value !== "string") throw new Error("INVALID_FIELD:" + field);
    if (value.length > max) throw new Error("FIELD_TOO_LONG:" + field);
    return value.trim();
  };
  function validIso(value) {
    return typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) &&
      Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
  }
  function normalizeFields(input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("INVALID_FIELDS");
    const result = {};
    for (const [key, max] of Object.entries(FIELDS)) result[key] = clean(input[key] ?? "", max, key);
    if (!result.title) throw new Error("TITLE_REQUIRED");
    if (!Object.keys(FIELDS).slice(1).some(key => result[key])) throw new Error("BODY_REQUIRED");
    result.mood = input.mood ?? "";
    if (!MOODS.includes(result.mood)) throw new Error("INVALID_MOOD");
    return result;
  }
  function normalizeEntry(input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("INVALID_ENTRY");
    if (typeof input.id !== "string" || !/^[A-Za-z0-9_-]{1,80}$/.test(input.id)) throw new Error("INVALID_ID");
    if (!validIso(input.createdAt) || !validIso(input.updatedAt) || input.updatedAt < input.createdAt)
      throw new Error("INVALID_DATE");
    return { id: input.id, createdAt: input.createdAt, updatedAt: input.updatedAt, ...normalizeFields(input) };
  }
  function newEntry(fields, id, now = new Date().toISOString()) {
    if (!id) {
      // Prefer browser/Node secure randomness. IDs are local, not authentication tokens.
      id = globalThis.crypto?.randomUUID?.();
      if (!id) id = "local-" + Date.now().toString(36) + "-" +
        Math.random().toString(36).slice(2);
    }
    return normalizeEntry({ ...normalizeFields(fields), id, createdAt: now, updatedAt: now });
  }
  function editEntry(entry, fields, now = new Date().toISOString()) {
    const old = normalizeEntry(entry);
    return normalizeEntry({ ...old, ...normalizeFields(fields), updatedAt: now });
  }
  function normalizeEntries(items) {
    if (!Array.isArray(items)) throw new Error("INVALID_ENTRIES");
    if (items.length > MAX_ENTRIES) throw new Error("LIMIT");
    const seen = new Set();
    return items.map(item => {
      const entry = normalizeEntry(item);
      if (seen.has(entry.id)) throw new Error("DUPLICATE_ID");
      seen.add(entry.id);
      return entry;
    }).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id));
  }
  function upsert(items, entry) {
    const current = normalizeEntries(items);
    const next = normalizeEntry(entry);
    const index = current.findIndex(item => item.id === next.id);
    if (index >= 0) current[index] = next;
    else current.push(next);
    return normalizeEntries(current);
  }
  function removeEntry(items, id) { return normalizeEntries(items).filter(item => item.id !== id); }
  function exportBackup(items) {
    return JSON.stringify({ version: VERSION, entries: normalizeEntries(items) }, null, 2);
  }
  function parseBackup(text) {
    if (typeof text !== "string") throw new Error("INVALID_BACKUP");
    // Prevent expensive parsing; encoded byte cap also enforced before reading in the UI.
    if (text.length > MAX_BACKUP_BYTES || new TextEncoder().encode(text).length > MAX_BACKUP_BYTES)
      throw new Error("BACKUP_TOO_LARGE");
    let payload;
    try { payload = JSON.parse(text); } catch { throw new Error("INVALID_JSON"); }
    if (!payload || payload.version !== VERSION) throw new Error("UNSUPPORTED_VERSION");
    return normalizeEntries(payload.entries);
  }
  function mergeEntries(items, imported) {
    const combined = new Map(normalizeEntries(items).map(item => [item.id, item]));
    for (const item of normalizeEntries(imported)) {
      if (combined.has(item.id)) {
        const original = combined.get(item.id);
        // Never silently overwrite conflicting content or accept partial import.
        if (JSON.stringify(original) !== JSON.stringify(item)) throw new Error("IMPORT_CONFLICT");
      } else combined.set(item.id, item);
    }
    return normalizeEntries(Array.from(combined.values()));
  }
  function toText(entry, labels) {
    const item = normalizeEntry(entry);
    const values = [item.title];
    if (item.mood) values.push((labels.mood || "Mood") + ": " + (labels[item.mood] || item.mood));
    for (const key of ["situation", "thoughts", "needs", "next"])
      if (item[key]) values.push((labels[key] || key) + "\n" + item[key]);
    return values.join("\n\n");
  }
  function readStorage(storage) {
    try {
      const raw = storage.getItem(STORAGE_KEY);
      return { entries: raw === null ? [] : parseBackup(raw), ok: true };
    } catch { return { entries: [], ok: false }; }
  }
  function writeStorage(storage, entries) {
    try { storage.setItem(STORAGE_KEY, exportBackup(entries)); return true; }
    catch { return false; }
  }
  function clearStorage(storage) {
    try { storage.removeItem(STORAGE_KEY); return storage.getItem(STORAGE_KEY) === null; }
    catch { return false; }
  }
  return Object.freeze({ VERSION, MAX_ENTRIES, MAX_BACKUP_BYTES, STORAGE_KEY, MOODS, FIELDS,
    normalizeEntry, normalizeEntries, newEntry, editEntry, upsert, removeEntry, exportBackup,
    parseBackup, mergeEntries, toText, readStorage, writeStorage, clearStorage });
});
