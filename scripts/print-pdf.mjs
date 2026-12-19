// node scripts/print-pdf.mjs [distDir] [outFile] — prints the built site to the public PDF.
// The PDF is the site's own print view, nothing else: same page, same @media print rules.
// It only exists so a visitor can download the CV without going through the browser's print dialog.
// Run after `npm run build`. Fails if the print is not exactly 2 A4 pages.
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";

const dist = resolve(process.argv[2] || "dist");
const outFile = resolve(process.argv[3] || "dzhukov.pdf");
const PAGES = 2;

const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
// Served over http, not file://, so the absolute /fonts/ URLs resolve and the font gets embedded.
const server = createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (path.endsWith("/")) path += "index.html";
  try {
    const body = await readFile(join(dist, path));
    res.writeHead(200, { "content-type": types[extname(path)] || "application/octet-stream" }).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: "networkidle" });
  // page.pdf() switches to print media but fires no beforeprint, and the page opens its
  // collapsed bullets and drops dark mode in that handler. Fire it the way a browser would.
  await page.emulateMedia({ media: "print", colorScheme: "light" });
  await page.evaluate(() => { dispatchEvent(new Event("beforeprint")); return document.fonts.ready; });
  const pdf = await page.pdf({ preferCSSPageSize: true, tagged: true, outline: false });

  // Chromium stamps the print time into the file. Pin it to the last commit's time (same
  // length, so offsets stay valid): an unchanged CV then gives a byte-identical PDF and no commit.
  const stamp = pinnedStamp();
  const fixed = Buffer.from(pdf.toString("latin1").replace(/\(D:\d{14}[^)]*\)/g, `(D:${stamp})`), "latin1");
  await writeFile(outFile, fixed);

  const pages = Number(/Pages:\s+(\d+)/.exec(execFileSync("pdfinfo", [outFile], { encoding: "utf8" }))[1]);
  console.log(`${outFile}: ${pages} pages, ${fixed.length} bytes`);
  if (pages !== PAGES) { console.error(`expected ${PAGES} pages: cut content until the print fits`); process.exitCode = 1; }
} finally {
  await browser.close();
  server.close();
}

function pinnedStamp() {
  let iso;
  try { iso = execFileSync("git", ["log", "-1", "--format=%cI"], { encoding: "utf8" }).trim(); } catch { iso = new Date().toISOString(); }
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}+00'00'`;
}
