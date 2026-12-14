// Renders scripts/og/og.html to src/app/opengraph-image.png (1200 × 630), the link-preview image.
// Usage: node scripts/og/render.mjs
// Needs google-chrome (headless, driven over the DevTools protocol). photocraft-cli, when installed,
// writes the final PNG; otherwise Chrome's PNG is used as it is.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const html = path.join(here, "og.html");
const out = path.join(here, "../../src/app/opengraph-image.png");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "og-"));
const raw = path.join(tmp, "raw.png");
const W = 1200;
const H = 630;

const port = 9600 + Math.floor(Math.random() * 300);
const chrome = spawn("google-chrome", ["--headless=new", `--remote-debugging-port=${port}`, "--no-first-run", "--hide-scrollbars", `--user-data-dir=${tmp}/profile`, "about:blank"], { stdio: "ignore" });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  let ws;
  for (let i = 0; i < 50 && !ws; i++) {
    try {
      const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page");
      if (page) ws = new WebSocket(page.webSocketDebuggerUrl);
    } catch {
      /* Chrome not ready yet */
    }
    if (!ws) await wait(200);
  }
  if (!ws) throw new Error("Chrome did not start");
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const pending = new Map();
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) {
      pending.get(d.id)(d.result ?? d);
      pending.delete(d.id);
    }
  };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

  await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await send("Page.enable");
  await send("Page.navigate", { url: pathToFileURL(html).href });
  await wait(800);
  const check = await send("Runtime.evaluate", {
    expression: `document.fonts.ready.then(() => JSON.stringify({ fonts: [...document.fonts].filter(f => f.status === "loaded").map(f => f.family), w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight }))`,
    awaitPromise: true,
    returnByValue: true,
  });
  const info = JSON.parse(check.result.value);
  if (!info.fonts.includes("Geist") || !info.fonts.includes("Geist Mono")) throw new Error(`fonts not loaded: ${info.fonts}`);
  if (info.w > W || info.h > H) throw new Error(`content overflows ${W}×${H}: ${info.w}×${info.h}`);
  const shot = await send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
  fs.writeFileSync(raw, Buffer.from(shot.data, "base64"));
  ws.close();
} finally {
  chrome.kill();
}

const pc = spawnSync("photocraft-cli", ["convert", raw, out], { encoding: "utf8" });
if (pc.error) fs.copyFileSync(raw, out);
else if (pc.status !== 0) throw new Error(`photocraft-cli convert failed: ${pc.stderr || pc.stdout}`);
console.log(`${path.relative(process.cwd(), out)}  ${(fs.statSync(out).size / 1024).toFixed(0)} KB${pc.error ? " (photocraft-cli not found: Chrome PNG)" : ""}`);
fs.rmSync(tmp, { recursive: true, force: true });
