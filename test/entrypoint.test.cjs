"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { readFile } = require("node:fs/promises");
const { once } = require("node:events");
const { createServer } = require("../server.cjs");

test("entry point references only local assets and includes labeled keyboard controls", async () => {
  const html = await readFile(require("node:path").join(__dirname, "..", "index.html"), "utf8");
  assert.match(html, /<html lang="en">/);
  assert.match(html, /href="#editor"/);
  assert.match(html, /name="viewport"/);
  assert.match(html, /role="status" aria-live="polite"/);
  assert.match(html, /<fieldset id="editor-fields" disabled>/);
  for (const id of ["language","note-title","mood","situation","thoughts","needs","next","share-text"]) {
    assert.match(html, new RegExp('for="' + id + '"'));
    assert.match(html, new RegExp('id="' + id + '"'));
  }
  assert.doesNotMatch(html, /(?:src|href)\s*=\s*["'](?:https?:|\/\/)/i);
  const app = await readFile(require("node:path").join(__dirname, "..", "app.js"), "utf8");
  assert.doesNotMatch(app, /innerHTML|outerHTML|insertAdjacentHTML|fetch\s*\(|XMLHttpRequest|sendBeacon/);
});
test("actual localhost entry point and all assets serve with restrictive headers", async t => {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = "http://127.0.0.1:" + server.address().port;
  const cases = { "/":"text/html", "/index.html":"text/html", "/style.css":"text/css", "/core.js":"text/javascript", "/app.js":"text/javascript" };
  for (const [pathname, mime] of Object.entries(cases)) {
    const response = await fetch(base + pathname);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), new RegExp("^" + mime));
    assert.match(response.headers.get("content-security-policy"), /connect-src 'none'/);
    assert.match(response.headers.get("content-security-policy"), /form-action 'none'/);
    assert.ok((await response.text()).length > 100);
  }
  assert.equal((await fetch(base + "/package.json")).status, 404);
  assert.equal((await fetch(base + "/%2e%2e/%2e%2e/windows/win.ini")).status, 404);
  assert.equal((await fetch(base + "/", { method:"POST" })).status, 405);
  const head = await fetch(base + "/", { method:"HEAD" });
  assert.equal(head.status,200); assert.equal(await head.text(),"");
});
