(() => {
  "use strict";

  const SECTIONS = [
    { key: "home", name: "Home" },
    { key: "paintings", name: "Paintings" },
    { key: "drawings", name: "Drawings" },
    { key: "printmaking", name: "Printmaking" },
    { key: "archive", name: "Archive" },
    { key: "info", name: "Info" },
  ];
  // Content comes from the studio (/admin) through /api/site; seed.js is the
  // fallback when that cannot be reached (for example opening the files directly).
  let SITE = {};
  let WORKS = [];
  let HOME = [];
  const main = document.getElementById("main");
  let name = "Daniel Onofreichuk Demyan";
  function load(doc) {
    SITE = doc.site || {};
    WORKS = (doc.works || []).filter((w) => w && w.id && w.section);
    HOME = doc.home || [];
    name = SITE.name || name;
  }
  const ratios = new Map(); // measured from real images

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = (id) => id.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const inSection = (key) => WORKS.filter((w) => w.section === key);
  const ratioOf = (w) => ratios.get(w.id) || (w.ratio > 0 ? w.ratio : 0.8);
  const sectionName = (key) => (SECTIONS.find((s) => s.key === key) || {}).name || key;

  const ICON = {
    prev: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
    next: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
    grid: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 2.5h4v4h-4zM9.5 2.5h4v4h-4zM2.5 9.5h4v4h-4zM9.5 9.5h4v4h-4z" fill="none" stroke="currentColor" stroke-width="1.25"/></svg>',
  };

  // A registrar's "photograph pending" plate. Labels and crop marks keep one
  // on-screen size whatever the work's proportions.
  function placeholder(w) {
    return `<div class="ph ph-${esc(w.section)}" role="img" aria-label="Image to come">
      <i class="cm tl"></i><i class="cm tr"></i><i class="cm bl"></i><i class="cm br"></i>
      <span class="ph-id num">${esc(w.id)}</span><span class="ph-note">Image to come</span>
    </div>`;
  }

  function plate(w, { eager = false, small = false } = {}) {
    if (!w.image) return placeholder(w);
    const src = small && w.thumb ? w.thumb : w.image;
    const alt = `${w.title || "Untitled"}, ${w.date || ""}, ${w.medium || ""}`.replace(/, ,|, $/g, "");
    return `<img src="${esc(src)}" alt="${esc(alt)}" data-id="${esc(w.id)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  }

  // Real images report their own proportions; the wall reflows once they do.
  function measure(root) {
    root.querySelectorAll("img[data-id]").forEach((img) => {
      const set = () => {
        if (!img.naturalWidth) return;
        const r = img.naturalWidth / img.naturalHeight;
        const id = img.dataset.id;
        if (Math.abs((ratios.get(id) || 0) - r) < 0.001) return;
        ratios.set(id, r);
        document.querySelectorAll(`[data-r-for="${CSS.escape(id)}"]`).forEach((el) => el.style.setProperty("--r", r));
      };
      img.complete ? set() : img.addEventListener("load", set, { once: true });
    });
  }

  function years(list) {
    const ys = list.flatMap((w) => String(w.date || "").match(/\d{4}/g) || []).map(Number);
    if (!ys.length) return "";
    const lo = Math.min(...ys), hi = Math.max(...ys);
    return lo === hi ? String(lo) : `${lo}–${hi}`;
  }

  function renderWall(key) {
    const list = inSection(key);
    const span = years(list);
    const head = `<div class="index-line"><h1>${esc(sectionName(key))}</h1>
      <span class="num">${list.length} ${list.length === 1 ? "work" : "works"}${span ? ` · ${span}` : ""}</span></div>`;
    if (!list.length) {
      main.innerHTML = head + `<p class="empty">No works filed under ${esc(sectionName(key))} yet.</p>`;
      return;
    }
    const tiles = list.map((w, i) => `
      <li class="tile" style="--r:${ratioOf(w)}" data-r-for="${esc(w.id)}">
        <a href="#/${key}/${slug(w.id)}" aria-label="${esc(w.title || "Untitled")}, ${esc(w.date)}">
          <div class="plate" style="--r:${ratioOf(w)}" data-r-for="${esc(w.id)}">${plate(w, { eager: i < 4, small: true })}</div>
          <div class="label">
            <span class="acc num">${esc(w.id)}</span>
            <span class="t">${esc(w.title || "Untitled")}</span>
            <span class="d num">${esc(w.date)}</span>
          </div>
        </a>
      </li>`).join("");
    main.innerHTML = head + `<ul class="wall">${tiles}</ul>`;
    measure(main);
  }

  function renderWork(key, id) {
    const list = inSection(key);
    const i = list.findIndex((w) => slug(w.id) === id);
    if (i < 0) return renderWall(key);
    const w = list[i];
    const prev = list[(i - 1 + list.length) % list.length];
    const next = list[(i + 1) % list.length];
    const r = ratioOf(w);
    const field = (label, value) => (value ? `<div class="field"><dt>${label}</dt><dd>${esc(value)}</dd></div>` : "");
    main.innerHTML = `
      <article class="work" style="--r:${r}" data-r-for="${esc(w.id)}">
        <div class="stage">
          <div class="plate" style="--r:${r}" data-r-for="${esc(w.id)}">${plate(w, { eager: true })}</div>
        </div>
        <aside class="record" aria-label="Object record">
          <header><span>Object record</span><span class="pos num">${i + 1} / ${list.length}</span></header>
          <h1>${esc(w.title || "Untitled")}</h1>
          <dl>
            ${field("Date", w.date)}
            ${field("Medium", w.medium)}
            ${field("Dimensions", w.dimensions)}
            ${field("Note", w.note)}
            <div class="field"><dt>Accession</dt><dd class="num">${esc(w.id)}</dd></div>
            <div class="field"><dt>Section</dt><dd>${esc(sectionName(key))}</dd></div>
          </dl>
          ${w.placeholder ? '<p class="stamp">Placeholder record. Image and details to come.</p>' : ""}
          <nav aria-label="Step through ${esc(sectionName(key))}">
            <a class="step" href="#/${key}/${slug(prev.id)}" rel="prev">${ICON.prev}Previous</a>
            <a class="step" href="#/${key}/${slug(next.id)}" rel="next">Next${ICON.next}</a>
          </nav>
          <a class="back" href="#/${key}" data-back>${ICON.grid}All ${esc(sectionName(key).toLowerCase())}</a>
        </aside>
      </article>`;
    measure(main);
    // Preload neighbours so stepping is instant.
    [prev, next].forEach((n) => { if (n.image) { const im = new Image(); im.src = n.image; } });
  }

  function renderInfo() {
    const paras = String(SITE.statement || "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    if (!paras.length) paras.push("Artist statement to come.");
    // CV: a line ending in ":" starts a heading; the lines under it are its entries.
    const cv = [];
    String(SITE.cv || "").split("\n").map((l) => l.trim()).filter(Boolean).forEach((l) => {
      if (/:$/.test(l)) cv.push({ heading: l.slice(0, -1), items: [] });
      else (cv[cv.length - 1] || cv[cv.push({ heading: "CV", items: [] }) - 1]).items.push(l);
    });
    const pending = !cv.length;
    main.innerHTML = `
      <div class="index-line"><h1>Info</h1><span></span></div>
      <section class="info" aria-label="About ${esc(name)}">
        <div class="statement">
          ${paras.map((p) => `<p class="${/to come/i.test(p) ? "pending" : ""}">${esc(p)}</p>`).join("")}
        </div>
        <aside class="record" aria-label="Contact and CV">
          <header><span>${esc(name)}</span></header>
          <dl>
            ${SITE.born ? `<div class="field"><dt>Born</dt><dd class="num">${esc(SITE.born)}</dd></div>` : ""}
            ${SITE.based ? `<div class="field"><dt>Based</dt><dd>${esc(SITE.based)}</dd></div>` : ""}
            <div class="field"><dt>Contact</dt><dd>${SITE.email ? `<a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>` : "Email to come"}</dd></div>
            ${cv.map((s) => `<div class="field"><dt>${esc(s.heading)}</dt><dd>${(s.items || []).map((it) => `<span class="cv-item">${esc(it)}</span>`).join("")}</dd></div>`).join("")}
          </dl>
          ${pending ? '<p class="stamp">CV to come.</p>' : ""}
        </aside>
      </section>`;
  }

  // Home: a few selected works in one quiet column, each with its caption.
  function renderHome() {
    const items = HOME.map((h) => {
      const w = h.id ? WORKS.find((x) => x.id === h.id) : null;
      if (h.id && !w) return "";
      if (w) {
        const r = ratioOf(w);
        const lines = [w.date, w.medium, w.dimensions].filter(Boolean).map((l) => `<span class="num">${esc(l)}</span>`).join("");
        return `<figure class="sel">
          <a class="sel-plate" style="--r:${r}" data-r-for="${esc(w.id)}" href="#/${w.section}/${slug(w.id)}" aria-label="${esc(w.title || "Untitled")}, ${esc(w.date)}">
            <div class="plate" style="--r:${r}" data-r-for="${esc(w.id)}">${plate(w)}</div>
          </a>
          <figcaption>
            <span class="t">${esc(w.title || "Untitled")}</span>${lines}
            ${h.text ? `<p class="sel-text">${esc(h.text)}</p>` : ""}
          </figcaption>
        </figure>`;
      }
      // A free entry: an installation view or anything outside the catalogue.
      const pseudo = { id: h.key || "view", section: "archive", ratio: h.ratio || 1.5, image: h.image, title: h.text };
      return `<figure class="sel">
        <div class="sel-plate" style="--r:${pseudo.ratio}"><div class="plate" style="--r:${pseudo.ratio}">${plate(pseudo)}</div></div>
        ${h.text ? `<figcaption><p class="sel-text sel-text-only">${esc(h.text)}</p></figcaption>` : ""}
      </figure>`;
    }).join("");
    main.innerHTML = `<h1 class="visually-hidden">${esc(name)}, selected work</h1><div class="selected">${items}</div>`;
    measure(main);
  }

  let lastKey = null;
  let lastWorkId = null;
  function route() {
    const [, key = "", id] = (location.hash || "#/").split("/");
    const known = SECTIONS.some((s) => s.key === key && key !== "home");
    const k = known ? key : "home";
    const fromWork = lastWorkId;

    document.body.dataset.view = k === "home" ? "home" : k === "info" ? "info" : id ? "work" : "wall";
    if (k === "home") renderHome();
    else if (k === "info") renderInfo();
    else if (id) renderWork(k, id);
    else renderWall(k);

    document.querySelectorAll(".tabs a").forEach((a) => {
      if (a.dataset.section === k) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    const w = id && WORKS.find((x) => slug(x.id) === id);
    document.title = w ? `${w.title || "Untitled"}, ${w.date} · ${name}` : k === "home" ? name : `${sectionName(k)} · ${name}`;

    // Returning from a work puts you back at that work on the wall.
    if (!id && fromWork && k === lastKey) {
      const tile = main.querySelector(`a[href="#/${k}/${fromWork}"]`);
      if (tile) { tile.scrollIntoView({ block: "center" }); tile.focus({ preventScroll: true }); }
    } else {
      window.scrollTo(0, 0);
      if (id) main.querySelector(".record h1")?.setAttribute("tabindex", "-1");
    }
    lastKey = k;
    lastWorkId = id || null;
  }

  function counts() {
    document.querySelectorAll(".tabs a[data-section]").forEach((a) => {
      const n = inSection(a.dataset.section).length;
      const c = a.querySelector(".count");
      if (c) c.textContent = n ? String(n) : "";
    });
    document.querySelector(".wordmark").textContent = name;
    document.querySelectorAll("[data-name]").forEach((el) => (el.textContent = name));
  }
  document.querySelector("[data-year]").textContent = new Date().getFullYear();

  // Keyboard: arrows step, Esc returns to the wall, 1–6 jump sections.
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea|select/i.test(e.target.tagName)) return;
    const inWork = main.querySelector(".work");
    if (inWork && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      const a = main.querySelector(e.key === "ArrowRight" ? '[rel="next"]' : '[rel="prev"]');
      if (a) { e.preventDefault(); location.hash = a.getAttribute("href"); }
    } else if (inWork && e.key === "Escape") {
      const a = main.querySelector("[data-back]");
      if (a) location.hash = a.getAttribute("href");
    } else if (/^[1-6]$/.test(e.key)) {
      const key = SECTIONS[Number(e.key) - 1].key;
      location.hash = key === "home" ? "#/" : `#/${key}`;
    }
  });

  window.addEventListener("hashchange", route);
  fetch("/api/site", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .catch(() => window.SEED || {})
    .then((doc) => { load(doc); counts(); route(); });
})();
