"use strict";
const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

const assets = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/index.html", ["index.html", "text/html; charset=utf-8"]],
  ["/style.css", ["style.css", "text/css; charset=utf-8"]],
  ["/core.js", ["core.js", "text/javascript; charset=utf-8"]],
  ["/app.js", ["app.js", "text/javascript; charset=utf-8"]],
]);
function createServer() {
  return http.createServer(async (req, res) => {
    const headers = { "cache-control": "no-store", "x-content-type-options": "nosniff",
      "referrer-policy": "no-referrer",
      "content-security-policy": "default-src 'self'; connect-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'" };
    if (!["GET", "HEAD"].includes(req.method)) { res.writeHead(405, { ...headers, allow: "GET, HEAD" }); res.end(); return; }
    const asset = assets.get(req.url?.split("?")[0]);
    if (!asset) { res.writeHead(404, headers); res.end(); return; }
    try {
      const data = await fs.readFile(path.join(__dirname, asset[0]));
      res.writeHead(200, { ...headers, "content-type": asset[1], "content-length": data.length });
      res.end(req.method === "HEAD" ? undefined : data);
    } catch { res.writeHead(500, headers); res.end(); }
  });
}
if (require.main === module) {
  const port = Number(process.env.PORT || 4321);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  createServer().listen(port, "127.0.0.1", () => console.log("Reflection Kit at http://127.0.0.1:" + port));
}
module.exports = { createServer };
