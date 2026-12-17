// node site/build.mjs [outdir] — renders content.mjs into the static site (default: dist/).
// Started life as the throwaway levels prototype; shipped as-is while the real rebuild happens.
import { writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./content.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const out = process.argv[2] || join(here, "..", "dist");
const fontDir = join(dirname(createRequire(import.meta.url).resolve("@fontsource-variable/source-serif-4/package.json")), "files");
const fonts = { normal: "source-serif-4-latin-opsz-normal.woff2", italic: "source-serif-4-latin-opsz-italic.woff2" };
let noteNo = 0, letterNo = 0;
const esc = (s) => s.replace(/&(?!\w+;)/g, "&amp;");

function inl(parts, deep = false) {
  return parts.map((p) => {
    if (typeof p === "string") return esc(p);
    if (p.tbd) throw new Error("unresolved [TBD] can't ship: " + p.tbd);
    if (p.a) return `<a href="${p.href}">${p.a}</a>`;
    if (p.s) return `<span class="stretch" data-layer="stretch">${p.s}</span><span class="stretch-x">${esc(p.x)}</span>`;
    if (p.n) {
      const note = C.notes[p.n]; const n = deep ? "abcdefgh"[letterNo++] : ++noteNo;
      return `<label class="sn-ref" for="sn-${p.n}" aria-label="Note ${n}">${n}</label>` +
        `<input type="checkbox" class="sn-toggle" id="sn-${p.n}">` +
        `<small class="sidenote" data-n="${n}" data-layer="aside" data-src="${note.src}">${inl(note.body, deep)}</small>`;
    }
    throw new Error("bad inline " + JSON.stringify(p));
  }).join("");
}

const sec = (id, label, body, extra = "") =>
  `<section class="sec" id="${id}"><h2 class="rail">${label}${extra}</h2><div class="main">${body}</div></section>`;

const role = (r) => {
  const count = (r.groups || []).reduce((n, g) => n + g.bullets.length, 0);
  const full = r.groups ? `
      <details class="full" data-layer="bullets" data-src="pdf">
        <summary>All ${count} points</summary>
        ${r.groups.map((g) => `${g.h ? `<h4>${g.h}</h4>` : ""}<ul>${g.bullets.map((b) => `<li>${inl(b, true)}</li>`).join("")}</ul>`).join("\n")}
      </details>` : "";
  return `
    <article class="role${r.full ? " role-full" : ""}">
      <div class="rail dates">${r.dates}</div>
      <div class="main">
        <h3 data-layer="headline" data-src="pdf"><span class="org">${r.org}</span> <span class="sep">·</span> <span class="title">${r.title}</span><span class="dates-inline"> · ${r.dates}</span></h3>
        <p class="short" data-layer="short" data-src="${r.short.src}">${inl(r.short.body)}</p>${full}
      </div>
    </article>`;
};

const h = C.header;
const contacts = h.contacts.map((c) => c.kind === "email"
  ? `<li class="email"><a href="${c.href}">${c.text}</a> <button class="copy" type="button" data-copy="${c.text}" aria-label="Copy email address" title="Copy email address"><svg class="i-copy" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg><svg class="i-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button></li>`
  : `<li${c.noPrint ? ' class="no-print"' : ""}><a href="${c.href}" data-print="${c.print || ""}">${c.text}</a></li>`).join("");

const body = `
<header class="sec masthead">
  <div class="main">
    <h1>${h.name}</h1>
    <p class="role-line">${h.role}</p>
    <p class="avail" data-layer="availability" data-src="${h.availability.src}">${inl(h.availability.body)}</p>
    <ul class="contacts">${contacts}</ul>
  </div>
  <!-- page chrome, not document: sits in the masthead's spare cell, baseline-aligned to the h1 -->
  <div class="theme" role="group" aria-label="Theme"><button type="button" data-theme="dark" aria-label="Dark" title="Dark"><svg viewBox="0 0 24 24"><mask id="mm"><rect width="24" height="24" fill="#fff"/><circle cx="16.6" cy="7.4" r="6.6" fill="#000"/></mask><circle cx="12.6" cy="11.4" r="8.6" mask="url(#mm)"/></svg></button><button type="button" data-theme="auto" aria-label="Auto" title="Auto (follows system)"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 3a9 9 0 0 1 0 18z"/></svg></button><button type="button" data-theme="light" aria-label="Light" title="Light"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="18.60" y1="12.00" x2="21.20" y2="12.00"/><line x1="16.67" y1="16.67" x2="18.51" y2="18.51"/><line x1="12.00" y1="18.60" x2="12.00" y2="21.20"/><line x1="7.33" y1="16.67" x2="5.49" y2="18.51"/><line x1="5.40" y1="12.00" x2="2.80" y2="12.00"/><line x1="7.33" y1="7.33" x2="5.49" y2="5.49"/><line x1="12.00" y1="5.40" x2="12.00" y2="2.80"/><line x1="16.67" y1="7.33" x2="18.51" y2="5.49"/></g></svg></button></div>
</header>
${sec("summary", "Summary", `<p data-layer="summary" data-src="${C.summary.src}">${inl(C.summary.body)}</p>`)}
${sec("experience", "Experience", `<div class="exp-tools"><button class="expand-all" type="button">expand all</button></div>` + C.roles.map(role).join("") + `<p class="omitted">Earlier, non-engineering roles left out.</p>`)}
${sec("skills", "Skills", `<dl class="skills">${C.skills.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>`)}
${sec("projects", "Projects", `<ul class="plain">${C.projects.map((p) => `<li>${inl(p)}</li>`).join("")}</ul>`)}
${sec("mentoring", "Mentoring", C.mentoring.map((p) => `<p>${inl(p)}</p>`).join(""))}
${sec("hobbies", "Outside work", `<p>${inl(C.hobbies)}</p>`)}
${sec("education", "Education", `<p>${inl(C.education)}</p>`)}
`;

const css = String.raw`
@font-face { font-family:"Source Serif 4"; font-style:normal; font-weight:200 900; font-display:swap; src:url("/fonts/${fonts.normal}") format("woff2"); }
@font-face { font-family:"Source Serif 4"; font-style:italic; font-weight:200 900; font-display:swap; src:url("/fonts/${fonts.italic}") format("woff2"); }
:root { --accent:#97341a; --ink:#1c1b19; --muted:#6b675f; --paper:#ffffff; --rule:#e3dfd5; --tbd-bg:#fff2b3; --tbd-ink:#6b5300; --map:url("/map.svg");
  --body:"Source Serif 4", Georgia, serif; --label:var(--body); --rail:10rem; --col:36rem; --margin:16rem; --gap:2.5rem; }
:root.dark-mode { --ink:#e9e6df; --muted:#a29e94; --paper:#242424; --rule:#3d3c39; --tbd-bg:#5a4a10; --tbd-ink:#ffe48a; --accent:#e8875f; color-scheme:dark; }
@media (prefers-color-scheme:dark) { :root.no-js { --ink:#e9e6df; --muted:#a29e94; --paper:#242424; --rule:#3d3c39; --tbd-bg:#5a4a10; --tbd-ink:#ffe48a; --accent:#e8875f; color-scheme:dark; } }
* { box-sizing:border-box; }
.map-strip { height:16px; width:min(100% - 4rem, var(--rail) + var(--col) + var(--margin) + 2*var(--gap)); margin:0 auto; background:var(--paper); position:relative; overflow:hidden; }
@media (max-width:1100px) { .map-strip { width:min(100% - 4rem, var(--rail) + var(--col) + var(--gap)); } }
@media (max-width:720px) { .map-strip { width:100%; } }
.map-strip::before { content:""; position:absolute; inset:0; background:var(--map) center / 1400px auto no-repeat; }
:root.dark-mode .map-strip::before { filter:invert(1); }
@media (prefers-color-scheme:dark) { :root.no-js .map-strip::before { filter:invert(1); } }
.sec.masthead { margin-top:0; padding-top:1rem; --tw:98px; }
.masthead > .main { display:contents; }
.masthead > .main > * { grid-column:2; }
.masthead h1 { grid-row:1; align-self:last baseline; }
.masthead .contacts { margin-top:0; }
.theme { grid-row:1; grid-column:3; justify-self:end; align-self:last baseline; width:var(--tw); contain:layout; display:flex; align-items:center; gap:2px; border:1px solid var(--rule); border-radius:999px; padding:2px; }
.theme button { background:none; border:0; color:var(--muted); cursor:pointer; padding:0; width:28px; height:28px; border-radius:50%; display:grid; place-items:center; }
.theme button:hover { color:var(--accent); } .theme button[aria-pressed="true"] { background:var(--rule); color:var(--ink); }
.theme svg { width:18px; height:18px; display:block; fill:currentColor; overflow:visible; }
.no-js .theme { display:none; }
body { margin:0; background:var(--paper); color:var(--ink); font:18px/1.55 var(--body); -webkit-text-size-adjust:100%; }
.page { max-width:calc(var(--rail) + var(--col) + var(--margin) + 2*var(--gap) + 4rem); margin:0 auto; padding:0 2rem 7rem; }
.sec { display:grid; grid-template-columns:var(--rail) minmax(0,var(--col)) var(--margin); column-gap:var(--gap); justify-content:center; margin-top:2.6rem; }
.sec > .rail { grid-column:1; } .sec > .main { grid-column:2; }
h1 { font-size:2.3rem; line-height:1.1; margin:0; font-weight:600; letter-spacing:-.01em; }
.role-line { margin:.2rem 0 1rem; color:var(--muted); font-family:var(--label); font-size:.95rem; letter-spacing:.02em; }
h2.rail { font:600 .78rem/1.6 var(--label); text-transform:uppercase; letter-spacing:.12em; color:var(--muted); margin:.35rem 0 0; text-align:right; }
h3 { font-size:1.08rem; margin:0 0 .25rem; font-weight:600; }
h3 .sep, h3 .title { font-weight:400; } h3 .sep { color:var(--muted); }
h4 { font:600 .78rem/1.4 var(--label); text-transform:uppercase; letter-spacing:.08em; color:var(--muted); margin:1.1rem 0 .3rem; }
p { margin:0 0 .7rem; }
a { color:var(--accent); text-decoration-thickness:1px; text-underline-offset:.18em; }
a:hover { text-decoration-thickness:2px; }
a[href^="http"]::after { content:"↗"; font-size:.7em; margin-left:.12em; vertical-align:.25em; text-decoration:none; display:inline-block; }
.avail { font-size:1rem; }
.contacts { list-style:none; padding:0; margin:.4rem 0 0; display:flex; flex-wrap:wrap; gap:.3rem 1.1rem; font-family:var(--label); font-size:.92rem; }
.contacts .email a { font-weight:600; }
button { font:inherit; }
.expand-all { font:.72rem/1 var(--label); border:1px solid var(--rule); background:transparent; color:var(--muted); border-radius:3px; padding:.2rem .4rem; cursor:pointer; vertical-align:.1em; }
.copy { background:none; border:0; padding:.15rem; margin-left:.1rem; color:var(--muted); cursor:pointer; vertical-align:-.15em; border-radius:3px; }
.copy svg { width:15px; height:15px; display:block; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; }
.copy .i-ok, .copy.done .i-copy { display:none; } .copy.done .i-ok { display:block; } .copy.done { color:var(--accent); }
.copy:hover { color:var(--accent); }
.expand-all:hover, .expand-all:hover { color:var(--accent); border-color:var(--accent); }
.expand-all { margin:.3rem 0 .4rem; }
.no-js .copy, .no-js .expand-all { display:none; }
/* roles */
.role { display:grid; grid-template-columns:subgrid; grid-column:1 / -1; margin:0 0 1.6rem; }
#experience > .main { display:contents; }
#experience > .rail { grid-row:1; } .exp-tools { grid-column:2; grid-row:1; text-align:right; }
.role > .rail { grid-column:1; } .role > .main { grid-column:2; }
.dates { font:.85rem/1.9 var(--label); color:var(--muted); text-align:right; font-variant-numeric:tabular-nums; }
.dates-inline { display:none; color:var(--muted); font-weight:400; font-size:.85em; }
#experience .omitted { grid-column:2; color:var(--muted); font-size:.9rem; font-style:italic; }
.short { margin-bottom:.4rem; }
details.full { margin:.2rem 0 0; }
details.full > summary { cursor:pointer; font:.85rem/1.6 var(--label); color:var(--accent); width:max-content; list-style:none; }
details.full > summary::before { content:"▸ "; } details.full[open] > summary::before { content:"▾ "; }
details.full > summary::-webkit-details-marker { display:none; }
details.full ul { margin:.2rem 0 0; padding-left:1.1rem; } details.full li { margin:0 0 .45rem; font-size:.95rem; }
details.full li::marker { color:var(--muted); }
.skills { display:grid; grid-template-columns:max-content 1fr; gap:.2rem 1rem; margin:0; font-size:.95rem; }
.skills dt { font-family:var(--label); font-size:.85rem; color:var(--muted); padding-top:.1rem; }
.skills dd { margin:0; }
ul.plain { list-style:none; padding:0; margin:0; } ul.plain li { margin:0 0 .5rem; }
/* stretch phrases */
.stretch { text-decoration:underline dotted var(--accent) 1.5px; text-underline-offset:.22em; cursor:pointer; }
.stretch::after { content:"+"; font:600 .7em/1 var(--label); color:var(--accent); margin-left:.12em; vertical-align:.35em; }
.stretch.open { text-decoration-style:solid; text-decoration-color:color-mix(in srgb, var(--accent) 40%, transparent); }
.stretch.open::after { content:"−"; }
.js .stretch-x { display:none; } .js .stretch-x.open { display:inline; color:color-mix(in srgb, var(--ink) 78%, var(--accent)); animation:fade .25s; }
.no-js .stretch { text-decoration:none; cursor:auto; } .no-js .stretch::after { content:none; }
@keyframes fade { from { opacity:0 } }
/* sidenotes */
.sn-toggle { display:none; }
.sn-ref { font:600 .68em/1 var(--label); color:var(--accent); vertical-align:.45em; margin-left:.08em; cursor:pointer; }
.sidenote { float:right; clear:right; width:var(--margin); margin-right:calc(-1 * (var(--margin) + var(--gap))); margin-bottom:.8rem; font:.84rem/1.45 var(--body); color:var(--muted); position:relative; }
.sidenote::before { content:attr(data-n) "  "; font:600 .75rem var(--label); color:var(--accent); white-space:pre; }
.tbd { font-family:var(--label); font-size:.78em; background:var(--tbd-bg); color:var(--tbd-ink); padding:0 .25em; border-radius:2px; }
/* medium: no right margin, notes toggle inline */
@media (max-width:1100px) {
  .sec { grid-template-columns:var(--rail) minmax(0,var(--col)); }
  .sidenote { display:none; float:none; width:auto; margin:.4rem 0 .6rem; padding:.3rem 0 .3rem .7rem; border-left:2px solid var(--accent); }
  .sn-toggle:checked + .sidenote { display:block; }
  .theme { grid-column:2; } .masthead h1 { padding-right:calc(var(--tw) + .75rem); }
  .sn-ref { border:1px solid color-mix(in srgb, var(--accent) 50%, transparent); border-radius:1em; padding:.1em .35em; }
}
/* phone */
@media (max-width:720px) {
  body { font-size:17px; }
  .page { padding:0 1.15rem 6rem; }
  .sec { grid-template-columns:minmax(0,1fr); margin-top:2rem; }
  .sec > .main, .sec > .rail, .role > .main, .masthead > .main > *, .theme { grid-column:1; }
  .masthead { padding-top:1rem; margin-top:0; }
  /* optical: centre the toggle on the h1's cap height instead of sitting its bottom on the baseline */
  .theme { font:600 1.9rem/1 var(--body); position:relative; top:calc((34px - 1cap) / 2); }
  .role { grid-template-columns:minmax(0,1fr); grid-column:1; }
  #experience > .rail, .exp-tools { grid-row:auto; grid-column:1; }
  #experience .omitted { grid-column:1; }
  h2.rail { text-align:left; margin-bottom:.6rem; border-bottom:1px solid var(--rule); padding-bottom:.2rem; display:flex; justify-content:space-between; align-items:center; }
  .exp-tools { margin-top:-.4rem; }
  .role > .rail { display:none; }
  .dates-inline { display:inline; }
  h1 { font-size:1.9rem; }
}
/* narrow screens with JS: notes open in a bottom sheet, one at a time */
.sn-sheet { display:none; }
@media (max-width:1100px) {
  .js .sn-sheet { position:fixed; left:0; right:0; bottom:var(--tbh, 0px); z-index:9; }
  .js .sn-sheet.open { display:block; animation:sheet-up .18s ease-out; }
  .sn-sheet::before { content:""; position:absolute; left:0; right:0; bottom:100%; height:2.5rem; background:linear-gradient(to bottom, transparent, var(--paper)); pointer-events:none; }
  .sn-sheet .sheet-in { background:var(--paper); box-shadow:0 -1px 0 var(--rule), 0 -10px 24px -12px rgba(0,0,0,.25); padding:1rem 3.2rem 1.4rem 1.15rem; max-width:calc(var(--rail) + var(--col) + var(--gap) + 2rem); margin:0 auto; position:relative; font:.95rem/1.5 var(--body); color:var(--ink); max-height:45vh; overflow:auto; }
  .sn-sheet .n { font:600 .75rem var(--label); color:var(--accent); margin-right:.4em; }
  .sn-sheet .x { position:absolute; top:.6rem; right:.6rem; width:32px; height:32px; border:0; background:none; color:var(--muted); cursor:pointer; display:grid; place-items:center; border-radius:50%; }
  .sn-sheet .x:hover { color:var(--accent); background:var(--rule); }
  .sn-sheet .x svg { width:16px; height:16px; stroke:currentColor; stroke-width:2; stroke-linecap:round; fill:none; }
  .js .sn-ref.active { background:var(--accent); color:var(--paper); border-color:var(--accent); }
  .js .page { padding-bottom:50vh; }
}
@keyframes sheet-up { from { transform:translateY(100%); } }
/* print */
@media print {
  @page { size:A4; margin:13mm 14mm 13mm 22mm; }
  body { font-size:10pt; line-height:1.36; background:#fff; }
  .sn-sheet, .theme, .map-strip, .sn-ref, .sn-toggle, .sidenote, .copy, .expand-all, details.full > summary, .no-print { display:none !important; }
  .masthead { padding-top:0; } .masthead h1 { padding-right:0; }
  .page { max-width:none; padding:0 !important; display:block !important; }
  .sec { grid-template-columns:6.2rem minmax(0,1fr); column-gap:1.1rem; margin-top:1rem; }
  h1 { font-size:20pt; } .role-line { margin-bottom:.4rem; }
  .role { margin-bottom:.7rem; break-inside:auto; }
  .dates { font-size:8.5pt; line-height:1.9; } .exp-tools { display:none; }
  details.full::details-content { content-visibility:visible; display:block; }
  details.full li { font-size:inherit; margin-bottom:.2rem; } h4 { margin:.5rem 0 .15rem; font-size:7.5pt; }
  .stretch { text-decoration:none; } .stretch::after, .stretch.open::after { content:none !important; }
  .js .stretch-x { display:inline !important; color:inherit !important; }
  a { color:inherit; text-decoration:none; } a[href^="http"]::after { content:none; }
  .contacts a[data-print]:not([data-print=""]) { font-size:0; } .contacts a[data-print]:not([data-print=""])::after { content:attr(data-print); font-size:9pt; }
  .skills { font-size:inherit; } .sec { margin-top:.8rem; } p { margin-bottom:.45rem; }
  #projects a::after { content:" " attr(href); font-size:8pt; color:#555; }
}
`;

// runs in <head> so the right theme paints first (no flash)
const headJs = String.raw`
(function () {
  var root = document.documentElement;
  root.classList.replace("no-js", "js");
  var mode = "auto"; try { mode = localStorage.getItem("theme") || "auto"; } catch (e) {}
  root.dataset.mode = mode;
  if (mode === "dark" || (mode === "auto" && matchMedia("(prefers-color-scheme: dark)").matches)) root.classList.add("dark-mode");
})();
`;

const js = String.raw`
(function () {
  var root = document.documentElement;
  var mq = matchMedia("(prefers-color-scheme: dark)");
  var mode = root.dataset.mode || "auto";
  function applyTheme(printing) {
    root.classList.toggle("dark-mode", !printing && (mode === "dark" || (mode === "auto" && mq.matches)));
    document.querySelectorAll("[data-theme]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.theme === mode); });
  }
  mq.addEventListener("change", function () { applyTheme(); });
  document.querySelector(".theme").addEventListener("click", function (e) {
    var b = e.target.closest("[data-theme]"); if (!b) return;
    mode = b.dataset.theme; try { localStorage.setItem("theme", mode); } catch (e) {} applyTheme();
  });
  addEventListener("beforeprint", function () { applyTheme(true); });
  addEventListener("afterprint", function () { applyTheme(); });
  applyTheme();

  document.querySelectorAll(".stretch").forEach(function (s) {
    s.tabIndex = 0; s.setAttribute("role", "button"); s.setAttribute("aria-expanded", "false");
    function t() { var o = s.classList.toggle("open"); s.nextElementSibling.classList.toggle("open", o); s.setAttribute("aria-expanded", o); }
    s.addEventListener("click", t);
    s.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); t(); } });
  });
  document.querySelectorAll(".copy").forEach(function (b) {
    b.addEventListener("click", function () {
      navigator.clipboard.writeText(b.dataset.copy).then(function () { b.classList.add("done"); setTimeout(function () { b.classList.remove("done"); }, 1500); });
    });
  });
  document.querySelectorAll(".expand-all").forEach(function (b) {
    b.addEventListener("click", function () {
      var all = document.querySelectorAll("details.full"), open = [].some.call(all, function (d) { return !d.open; });
      all.forEach(function (d) { d.open = open; });
      document.querySelectorAll(".expand-all").forEach(function (x) { x.textContent = open ? "collapse all" : "expand all"; });
    });
  });
  // bottom-sheet notes where there is no margin column
  var narrow = matchMedia("(max-width:1100px)"), sheet = document.querySelector(".sn-sheet"), current = null;
  function closeSheet() { sheet.classList.remove("open"); if (current) current.classList.remove("active"); current = null; }
  document.querySelectorAll(".sn-ref").forEach(function (ref) {
    ref.tabIndex = 0; ref.setAttribute("role", "button");
    function open(e) {
      if (!narrow.matches) return;
      e.preventDefault();
      if (current === ref) return closeSheet();
      closeSheet();
      var note = document.getElementById(ref.htmlFor).nextElementSibling;
      sheet.querySelector(".n").textContent = note.dataset.n;
      sheet.querySelector(".body").innerHTML = note.innerHTML;
      sheet.classList.add("open"); ref.classList.add("active"); current = ref;
    }
    ref.addEventListener("click", open);
    ref.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") open(e); });
  });
  sheet.querySelector(".x").addEventListener("click", closeSheet);
  addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });
  narrow.addEventListener("change", closeSheet);
  var opened = [];
  addEventListener("beforeprint", function () { document.querySelectorAll("details.full:not([open])").forEach(function (d) { d.open = true; opened.push(d); }); });
  addEventListener("afterprint", function () { opened.forEach(function (d) { d.open = false; }); opened = []; });
})();
`;

const site = "https://zhukov.page/";
const desc = "Dmitriy Zhukov, frontend engineer: React and TypeScript, design systems and frontend infrastructure. Remote from Yerevan (UTC+4), open to relocation.";
const shell = (title, main, extraHead = "") => `<!DOCTYPE html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="color-scheme" content="light dark">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/${fonts.normal}" as="font" type="font/woff2" crossorigin>
${extraHead}<script>${headJs}</script>
<style>${css}</style>
</head>
<body>
<div class="map-strip" aria-hidden="true"></div>
${main}
<div class="sn-sheet" role="dialog" aria-label="Note"><div class="sheet-in"><span class="n"></span><span class="body"></span><button class="x" type="button" aria-label="Close note"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div></div>
<script>${js}</script>
<script data-goatcounter="https://dzh.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>
</body>
</html>`;

const title = `${h.name} · ${h.role}`;
const html = shell(title, `<main class="page">${body}</main>`, `<link rel="canonical" href="${site}">
<meta property="og:type" content="profile">
<meta property="og:url" content="${site}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
`);
const notFound = shell(`Not found · ${h.name}`, `<main class="page"><header class="sec masthead"><div class="main"><h1>Not found</h1><p class="role-line">There's nothing at this address.</p><p><a href="/">${h.name}'s CV is here.</a></p></div><div class="theme" hidden style="display:none"></div></header></main>`, `<meta name="robots" content="noindex">
`);

mkdirSync(join(out, "fonts"), { recursive: true });
writeFileSync(join(out, "index.html"), html);
writeFileSync(join(out, "404.html"), notFound);
for (const f of Object.values(fonts)) copyFileSync(join(fontDir, f), join(out, "fonts", f));
for (const f of ["map.svg", "favicon.svg"]) copyFileSync(join(here, f), join(out, f));
console.log("wrote", out, html.length, "bytes,", noteNo, "sidenotes");
