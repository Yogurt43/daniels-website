(() => {
  "use strict";

  const SECTIONS = [
    { key: "paintings", name: "Paintings" },
    { key: "drawings", name: "Drawings" },
    { key: "printmaking", name: "Printmaking" },
    { key: "archive", name: "Archive" },
    { key: "info", name: "Info" },
  ];
  const SITE = window.SITE || {};
  const WORKS = (window.WORKS || []).filter((w) => w && w.id && w.section);
  const main = document.getElementById("main");
  const name = SITE.name || "Daniel Onofreichuk Demyan";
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

  // A registrar's "photograph pending" plate, drawn at the work's true proportion.
  function placeholder(w) {
    const r = ratioOf(w);
    const W = 1000, H = Math.round(W / r);
    const fills = { paintings: "#e4d9c1", drawings: "#efe8d9", printmaking: "#ece4d3", archive: "#e1d8c5" };
    const fill = fills[w.section] || "#e6ddca";
    const m = 44, k = 26; // crop-mark inset and length
    const crop = [
      [m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1],
    ].map(([x, y, dx, dy]) => `<path d="M${x} ${y + dy * k}V${y}H${x + dx * k}"/>`).join("");
    const plateMark = w.section === "printmaking"
      ? `<rect x="${W * 0.12}" y="${H * 0.12}" width="${W * 0.76}" height="${H * 0.76}" fill="#f4efe3" stroke="#08306b" stroke-opacity=".22" stroke-width="2"/>`
      : "";
    const fs = 40;
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Image to come" preserveAspectRatio="xMidYMid slice">
      <rect width="${W}" height="${H}" fill="${fill}"/>${plateMark}
      <g fill="none" stroke="#08306b" stroke-opacity=".45" stroke-width="2">${crop}</g>
      <text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="#08306b" fill-opacity=".55"
        font-family="Libre Franklin, sans-serif" font-size="${fs}" font-weight="500" letter-spacing="1.5">${esc(w.id)}</text>
      <text x="${W / 2}" y="${H / 2 + fs * 1.4}" text-anchor="middle" fill="#08306b" fill-opacity=".4"
        font-family="Libre Franklin, sans-serif" font-size="${fs * 0.55}" letter-spacing="3">IMAGE TO COME</text>
    </svg>`;
  }

  function plate(w, { eager = false } = {}) {
    if (!w.image) return placeholder(w);
    const alt = `${w.title || "Untitled"}, ${w.date || ""}, ${w.medium || ""}`.replace(/, ,|, $/g, "");
    return `<img src="${esc(w.image)}" alt="${esc(alt)}" data-id="${esc(w.id)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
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
          <div class="plate" style="--r:${ratioOf(w)}" data-r-for="${esc(w.id)}">${plate(w, { eager: i < 4 })}</div>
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
    const paras = (SITE.statement || []).filter(Boolean);
    const cv = (SITE.cv || []).filter((s) => s && s.heading);
    const pending = !SITE.email && !cv.length;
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

  let lastKey = null;
  let lastWorkId = null;
  function route() {
    const [, key = "paintings", id] = (location.hash || "#/paintings").split("/");
    const known = SECTIONS.some((s) => s.key === key);
    const k = known ? key : "paintings";
    const fromWork = lastWorkId;

    if (k === "info") renderInfo();
    else if (id) renderWork(k, id);
    else renderWall(k);

    document.querySelectorAll(".tabs a").forEach((a) => {
      if (a.dataset.section === k) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    const w = id && WORKS.find((x) => slug(x.id) === id);
    document.title = w ? `${w.title || "Untitled"}, ${w.date} · ${name}` : `${sectionName(k)} · ${name}`;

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

  // Counts on the tabs.
  document.querySelectorAll(".tabs a[data-section]").forEach((a) => {
    const n = inSection(a.dataset.section).length;
    const c = a.querySelector(".count");
    if (c) c.textContent = n ? String(n) : "";
  });
  document.querySelector("[data-year]").textContent = new Date().getFullYear();

  // Keyboard: arrows step, Esc returns to the wall, 1–5 jump sections.
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea|select/i.test(e.target.tagName)) return;
    const inWork = main.querySelector(".work");
    if (inWork && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      const a = main.querySelector(e.key === "ArrowRight" ? '[rel="next"]' : '[rel="prev"]');
      if (a) { e.preventDefault(); location.hash = a.getAttribute("href"); }
    } else if (inWork && e.key === "Escape") {
      const a = main.querySelector("[data-back]");
      if (a) location.hash = a.getAttribute("href");
    } else if (/^[1-5]$/.test(e.key)) {
      location.hash = `#/${SECTIONS[Number(e.key) - 1].key}`;
    }
  });

  window.addEventListener("hashchange", route);
  route();
})();
