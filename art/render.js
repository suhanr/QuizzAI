/*
  3D ছবি নতুন করে বানাতে (শুধু মডেল বদলালে লাগে):
    npm i --no-save three playwright sharp && node art/render.js
*/
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright"), sharp = require("sharp");
const three = path.dirname(require.resolve("three")) + "/..", out = path.join(__dirname, "../img");
const page = `<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module">import{draw,MODELS}from"/models.js";window.draw=draw;window.names=Object.keys(MODELS)</script>`;
const srv = http.createServer((q, r) => {
  if (q.url === "/") { r.setHeader("content-type", "text/html"); return r.end(page); }
  const f = q.url.startsWith("/three/") ? path.join(three, q.url.slice(6)) : path.join(__dirname, q.url);
  fs.readFile(f, (e, b) => { r.statusCode = e ? 404 : 200; r.setHeader("content-type", "text/javascript"); r.end(b); });
}).listen(0, async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), p = await b.newPage();
  p.on("pageerror", e => console.error(e.message)); p.on("console", m => m.type() === "error" && console.error(m.text()));
  await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction("window.names");
  fs.mkdirSync(out, { recursive: true });
  const want = process.argv.slice(2);
  for (const n of await p.evaluate("names")) {
    if (want.length && !want.includes(n)) continue;
    const png = Buffer.from((await p.evaluate(n => draw(n), n)).split(",")[1], "base64"), { width } = await sharp(png).metadata();
    await sharp(png).resize(width / 2).webp({ quality: 84, alphaQuality: 90 }).toFile(path.join(out, n + ".webp"));
    console.log(n, fs.statSync(path.join(out, n + ".webp")).size);
  }
  await b.close(); srv.close();
});
