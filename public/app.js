(() => {
  "use strict";

  const SECTIONS = [
    { key: "paintings", name: "Paintings" },
    { key: "drawings", name: "Drawings" },
    { key: "printmaking", name: "Printmaking" },
    { key: "archive", name: "Archive" },
  ];
  const main = document.getElementById("main");
  const yearsNav = document.getElementById("years");
  let SITE = {}, WORKS = [], COVER = null;
  let name = "Daniel Onofreichuk Demyan";

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const yearOf = (w) => (String(w.date || "").match(/\d{4}/) || ["Undated"])[0];

  function load(doc) {
    SITE = doc.site || {};
    WORKS = (doc.works || []).filter((w) => w && w.id && w.section);
    // The home picture: doc.cover, or the first home entry from older content.
    const c = doc.cover || (doc.home || [])[0] || null;
    COVER = c && c.id ? WORKS.find((w) => w.id === c.id) || null : c;
    name = SITE.name || name;
    document.querySelectorAll("[data-name]").forEach((el) => (el.textContent = name));
  }

  // Years that have work in a section, newest first.
  function years(key) {
    const ys = [...new Set(WORKS.filter((w) => w.section === key).map(yearOf))];
    return ys.sort((a, b) => (a === "Undated") - (b === "Undated") || b.localeCompare(a));
  }

  // Tabs on top; the chosen section's years appear in a row underneath.
  function renderNav(cur) {
    const active = cur.info ? "info" : cur.section || "";
    document.querySelectorAll(".tabs a").forEach((a) => {
      if (a.dataset.section === active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
      a.hidden = a.dataset.section !== "info" && !years(a.dataset.section).length;
    });
    if (!cur.section) { yearsNav.hidden = true; yearsNav.innerHTML = ""; return; }
    yearsNav.hidden = false;
    yearsNav.innerHTML = years(cur.section).map((y) =>
      `<a href="#/${cur.section}/${y}"${y === cur.year ? ' aria-current="page"' : ""}>${y}</a>`).join("");
  }

  // A work's picture, or a plain stand-in until the photo exists.
  function picture(w, eager) {
    const r = w.ratio > 0 ? w.ratio : 0.8;
    const alt = [w.title || "Untitled", w.date, w.medium].filter(Boolean).join(", ");
    const inner = w.image
      ? `<img src="${esc(w.image)}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`
      : `<span class="ph">Image to come</span>`;
    return `<div class="pic" style="--r:${r}">${inner}</div>`;
  }
  const caption = (w) => `<figcaption><span class="t">${esc(w.title || "Untitled")}</span>${
    [w.date, w.medium, w.dimensions, w.note].filter(Boolean).map((l) => `<span>${esc(l)}</span>`).join("")}</figcaption>`;

  function renderHome() {
    if (!COVER) { main.innerHTML = `<h1 class="visually-hidden">${esc(name)}</h1>`; return; }
    main.innerHTML = `<h1 class="visually-hidden">${esc(name)}</h1>
      <figure class="cover" style="--r:${COVER.ratio > 0 ? COVER.ratio : 0.8}">${picture(COVER, true)}${COVER.id ? caption(COVER) : COVER.text ? `<figcaption><span>${esc(COVER.text)}</span></figcaption>` : ""}</figure>`;
  }

  function renderYear(key, year) {
    const list = WORKS.filter((w) => w.section === key && yearOf(w) === year);
    const s = SECTIONS.find((x) => x.key === key);
    main.innerHTML = `<h1 class="visually-hidden">${esc(s.name)}, ${esc(year)}</h1>
      <div class="column">${list.map((w, i) => `<figure class="work" style="--r:${w.ratio > 0 ? w.ratio : 0.8}">${picture(w, i === 0)}${caption(w)}</figure>`).join("")}</div>`;
  }

  function renderInfo() {
    const paras = String(SITE.statement || "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    const facts = [SITE.born && `Born ${SITE.born}`, SITE.based && `Based in ${SITE.based}`].filter(Boolean);
    const cv = [];
    String(SITE.cv || "").split("\n").map((l) => l.trim()).filter(Boolean).forEach((l) => {
      if (/:$/.test(l)) cv.push({ h: l.slice(0, -1), items: [] });
      else (cv[cv.length - 1] || cv[cv.push({ h: "", items: [] }) - 1]).items.push(l);
    });
    main.innerHTML = `<div class="info">
      <h1 class="visually-hidden">Info</h1>
      ${paras.map((p) => `<p>${esc(p)}</p>`).join("")}
      ${facts.length ? `<p class="facts">${facts.map(esc).join("<br>")}</p>` : ""}
      ${SITE.email ? `<p><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></p>` : ""}
      ${cv.map((g) => `<section class="cv">${g.h ? `<h2>${esc(g.h)}</h2>` : ""}${g.items.map((it) => `<p>${esc(it)}</p>`).join("")}</section>`).join("")}
    </div>`;
  }

  function route() {
    const [, key = "", year] = (location.hash || "#/").split("/");
    const sec = SECTIONS.find((s) => s.key === key);
    let cur = {};
    if (key === "info") { cur = { info: true }; renderInfo(); }
    else if (sec && years(key).length) {
      const y = years(key).includes(year) ? year : years(key)[0];
      cur = { section: key, year: y };
      renderYear(key, y);
    } else renderHome();
    renderNav(cur);
    document.title = cur.info ? `Info · ${name}` : cur.section ? `${SECTIONS.find((s) => s.key === cur.section).name} ${cur.year} · ${name}` : name;
    document.body.dataset.view = cur.info ? "info" : cur.section ? "year" : "home";
    window.scrollTo(0, 0);
  }

  window.addEventListener("hashchange", route);
  fetch("/api/site", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .catch(() => window.SEED || {})
    .then((doc) => { load(doc); route(); });
})();
