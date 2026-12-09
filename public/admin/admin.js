(() => {
  "use strict";

  const SECTIONS = [
    { key: "paintings", name: "Paintings" },
    { key: "drawings", name: "Drawings" },
    { key: "printmaking", name: "Printmaking" },
    { key: "archive", name: "Archive" },
  ];
  const TABS = [{ key: "home", name: "Home picture" }, ...SECTIONS, { key: "info", name: "Info" }, { key: "settings", name: "Settings" }];

  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ICON = {
    up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0-5 5m5-5 5 5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    grip: '<svg viewBox="0 0 20 20" aria-hidden="true"><g fill="currentColor"><circle cx="7" cy="5" r="1.4"/><circle cx="13" cy="5" r="1.4"/><circle cx="7" cy="10" r="1.4"/><circle cx="13" cy="10" r="1.4"/><circle cx="7" cy="15" r="1.4"/><circle cx="13" cy="15" r="1.4"/></g></svg>',
    x: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  };

  const touch = matchMedia("(hover: none)").matches;
  const CLICK = touch ? "Tap" : "Click";
  let doc = null;
  let starter = false;
  let tab = "home";
  let dragging = false;

  // ---------- Talking to the server ----------
  async function api(path, opts = {}) {
    const res = await fetch(path, { credentials: "same-origin", ...opts });
    let body = {};
    try { body = await res.json(); } catch {}
    if (res.status === 401) { showLogin("You were signed out. Sign in again and keep going."); throw new Error("signed out"); }
    if (!res.ok) throw new Error(body.error || `Something went wrong (${res.status})`);
    return body;
  }

  function toast(msg) {
    document.querySelectorAll(".toast").forEach((t) => t.remove());
    const t = document.createElement("div");
    t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 4200);
  }

  // ---------- Saving: every change saves itself ----------
  const state = $("#save-state");
  let saveTimer = null, saving = false, again = false, dirty = false;
  function changed() {
    dirty = true;
    state.textContent = "Saving…"; state.className = "save-state busy";
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 900);
  }
  async function save() {
    if (saving) { again = true; return; }
    saving = true; again = false;
    try {
      await api("/api/site", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(doc) });
      dirty = again;
      state.textContent = again ? "Saving…" : "Saved"; state.className = "save-state";
    } catch (e) {
      if (e.message !== "signed out") { state.textContent = "Not saved. Retrying…"; state.className = "save-state error"; setTimeout(save, 4000); }
    } finally {
      saving = false;
      if (again) save();
    }
  }
  window.addEventListener("beforeunload", (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

  // ---------- Photos: resized in the browser before upload ----------
  async function prepare(file) {
    let bmp;
    try { bmp = await createImageBitmap(file, { imageOrientation: "from-image" }); }
    catch { throw new Error(`Couldn't open "${file.name}". Save it as a JPG and try again.`); }
    const draw = (max, q) => {
      const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas");
      c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(bmp, 0, 0, c.width, c.height);
      return new Promise((r) => c.toBlob(r, "image/jpeg", q));
    };
    const [full, thumb] = [await draw(2400, 0.86), await draw(900, 0.8)];
    return { full, thumb, ratio: +(bmp.width / bmp.height).toFixed(4) };
  }
  const put = (blob) => api("/api/upload", { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: blob }).then((r) => r.url);
  async function uploadOne(file) {
    const p = await prepare(file);
    const [image, thumb] = await Promise.all([put(p.full), put(p.thumb)]);
    return { image, thumb, ratio: p.ratio };
  }

  // ---------- Small helpers ----------
  const worksIn = (key) => doc.works.filter((w) => w.section === key);
  const isCover = (id) => doc.cover && doc.cover.id === id;
  const yearLabel = (w) => (String(w.date || "").match(/\d{4}/) || ["Undated"])[0];
  const yearOf = (d) => (String(d || "").match(/\d{4}/) || [String(new Date().getFullYear())])[0];
  function nextId(date) {
    const y = yearOf(date);
    const used = doc.works.map((w) => w.id).filter((id) => id.startsWith(`DOD.${y}.`)).map((id) => Number(id.split(".")[2]) || 0);
    return `DOD.${y}.${String((used.length ? Math.max(...used) : 0) + 1).padStart(2, "0")}`;
  }
  const thumbHTML = (w) => (w.thumb || w.image ? `<img src="${esc(w.thumb || w.image)}" alt="" loading="lazy">` : `<span class="ph">${w.placeholder ? "Sample" : "No photo"}</span>`);
  const caption = (w) => [w.date, w.medium].filter(Boolean).join(" · ");

  // ---------- Tabs ----------
  function renderTabs() {
    $("#tabs").innerHTML = TABS.map((t) => {
      const n = SECTIONS.some((s) => s.key === t.key) ? worksIn(t.key).length : null;
      return `<button type="button" role="tab" data-tab="${t.key}" aria-selected="${t.key === tab}">${t.name}${n !== null ? `<span class="n">${n}</span>` : ""}</button>`;
    }).join("");
  }
  $("#tabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]");
    if (b) { tab = b.dataset.tab; render(); }
  });

  function render() {
    renderTabs();
    let warn = $("#starter-warn");
    if (starter && tab !== "settings") {
      if (!warn) {
        warn = document.createElement("div");
        warn.id = "starter-warn"; warn.className = "notice notice-pw";
        warn.innerHTML = '<p>You are still using the starter password. Choose your own so only you can change your website.</p><button type="button" class="btn">Choose a password</button>';
        warn.querySelector("button").addEventListener("click", () => { tab = "settings"; render(); $("#pw-current")?.focus(); });
        $("#tabs").after(warn);
      }
    } else warn?.remove();
    document.querySelectorAll("[data-name]").forEach((el) => (el.textContent = doc.site.name || "Studio"));
    if (tab === "home") renderHome();
    else if (tab === "info") renderInfo();
    else if (tab === "settings") renderSettings();
    else renderSection(tab);
  }

  // ---------- Drop zones ----------
  function dropZone(label, hint) {
    return `<button type="button" class="drop" data-drop>${ICON.up}<strong>${esc(label)}</strong><span>${esc(hint)}</span></button>`;
  }
  let pickTarget = null;
  function wireDrop(target) {
    const z = $("[data-drop]");
    if (!z) return;
    z.addEventListener("click", () => { pickTarget = target; $("#file-pick").click(); });
    z.addEventListener("dragover", (e) => { e.preventDefault(); z.classList.add("over"); });
    z.addEventListener("dragleave", () => z.classList.remove("over"));
    z.addEventListener("drop", (e) => {
      e.preventDefault(); z.classList.remove("over");
      addPhotos([...e.dataTransfer.files].filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name)), target);
    });
  }
  $("#file-pick").addEventListener("change", (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    if (files.length && pickTarget) addPhotos(files, pickTarget);
  });
  // Dropping anywhere on the page counts too.
  document.addEventListener("dragover", (e) => { if (e.dataTransfer?.types?.includes("Files")) e.preventDefault(); });
  document.addEventListener("drop", (e) => {
    if (!e.dataTransfer?.files?.length || e.target.closest("[data-drop]") || tab === "info" || tab === "settings") return;
    e.preventDefault();
    addPhotos([...e.dataTransfer.files].filter((f) => f.type.startsWith("image/")), tab);
  });

  async function addPhotos(files, target) {
    if (!files.length) return;
    if (target === "home") files = files.slice(0, 1);
    const list = target === "home" ? $(".cover-now") : $(".cards");
    const made = [];
    for (let i = 0; i < files.length; i++) {
      const temp = document.createElement("li");
      temp.className = target === "home" ? "uploading-note" : "card uploading";
      temp.innerHTML = target === "home"
        ? "Adding photo…"
        : `<div class="thumb">Adding ${i + 1} of ${files.length}…</div><div class="meta"><span class="d">${esc(files[i].name)}</span></div>`;
      list?.appendChild(temp);
      try {
        const p = await uploadOne(files[i]);
        if (target === "home") {
          doc.cover = { image: p.image, thumb: p.thumb, ratio: p.ratio };
        } else {
          const year = String(new Date().getFullYear());
          const w = { id: nextId(year), section: target, title: "Untitled", date: year, medium: "", dimensions: "", note: "", ...p };
          doc.works.push(w);
          made.push(w);
        }
        changed();
      } catch (e) {
        if (e.message !== "signed out") toast(e.message);
      }
      temp.remove();
    }
    render();
    if (made.length === 1) openSheet(made[0].id);
    else if (made.length > 1) toast(`${made.length} photos added. ${CLICK} each one to give it a title.`);
  }

  // ---------- A section: grouped by year, as on the website ----------
  function renderSection(key) {
    const name = SECTIONS.find((s) => s.key === key).name;
    const list = worksIn(key);
    const groups = [...new Set(list.map(yearLabel))].sort((a, b) => (a === "Undated") - (b === "Undated") || b.localeCompare(a));
    const samples = doc.works.filter((w) => w.placeholder).length;
    $("#view").innerHTML = `
      ${samples ? `<div class="notice"><p>The website still shows <strong>${samples} sample works</strong> that stand in until your own are added.</p>
        <button type="button" class="btn" data-clear-samples>Remove all samples</button></div>` : ""}
      <div class="view-head"><div><h1>${name}</h1><p>${touch
        ? "The website shows these by year. Press and hold a work, then drag it to change the order. Tap one to edit it."
        : "The website shows these by year. Drag works to change the order. Click one to edit it."}</p></div></div>
      ${dropZone(`Add photos to ${name}`, touch ? "Tap to choose photos" : "Drop photos here, or click to choose them")}
      ${list.length ? "" : `<p class="empty-note">No ${name.toLowerCase()} yet.</p>`}
      ${groups.map((y) => `<h2 class="year">${y}</h2><ul class="cards" data-year="${y}">${list.filter((w) => yearLabel(w) === y).map((w) => `
        <li class="card" data-id="${esc(w.id)}">
          ${isCover(w.id) ? '<span class="badge">Home picture</span>' : ""}
          <div class="thumb">${thumbHTML(w)}</div>
          <div class="meta"><div class="t">${esc(w.title || "Untitled")}</div><div class="d">${esc(caption(w))}</div></div>
          <button type="button" class="edit" aria-label="Edit ${esc(w.title || "Untitled")}, ${esc(w.date)}"></button>
        </li>`).join("")}</ul>`).join("")}`;
    wireDrop(key);
    wireSamples();
    $("#view").querySelectorAll(".cards").forEach((ul) => {
      ul.addEventListener("click", (e) => {
        if (dragging) return;
        const c = e.target.closest(".card[data-id]");
        if (c) openSheet(c.dataset.id);
      });
      Sortable.create(ul, {
        animation: 180, delay: 160, delayOnTouchOnly: true, forceFallback: true, fallbackTolerance: 4,
        ghostClass: "sortable-ghost", chosenClass: "sortable-chosen",
        onStart: () => (dragging = true),
        onEnd: () => {
          setTimeout(() => (dragging = false), 50);
          const ids = [...$("#view").querySelectorAll(".card[data-id]")].map((c) => c.dataset.id);
          doc.works = doc.works.filter((w) => w.section !== key).concat(ids.map((id) => doc.works.find((w) => w.id === id)));
          changed();
        },
      });
    });
  }

  function wireSamples() {
    const b = $("[data-clear-samples]");
    if (!b) return;
    b.addEventListener("click", () => {
      if (!b.classList.contains("really")) {
        b.classList.add("btn-danger", "really"); b.textContent = "Yes, remove them";
        return;
      }
      const gone = new Set(doc.works.filter((w) => w.placeholder).map((w) => w.id));
      doc.works = doc.works.filter((w) => !w.placeholder);
      if (doc.cover && (doc.cover.placeholder || gone.has(doc.cover.id))) doc.cover = null;
      changed(); render(); toast("Samples removed.");
    });
  }

  // ---------- Home: one picture ----------
  function coverWork() { return doc.cover && doc.cover.id ? doc.works.find((w) => w.id === doc.cover.id) : null; }
  function renderHome() {
    const c = doc.cover, w = coverWork();
    const now = w ? (w.image ? `<img src="${esc(w.image)}" alt="">` : '<span class="ph">This work has no photo yet</span>')
      : c && c.image ? `<img src="${esc(c.image)}" alt="">` : '<span class="ph">No home picture yet</span>';
    const others = doc.works.filter((x) => !isCover(x.id));
    $("#view").innerHTML = `
      <div class="view-head"><div><h1>Home picture</h1><p>The one picture people see first. ${touch ? "Tap" : "Click"} any work below to use it instead.</p></div></div>
      <div class="cover-now">${now}</div>
      ${w ? `<p class="cover-cap"><em>${esc(w.title || "Untitled")}</em> · ${esc(caption(w))}</p>` : ""}
      <h2 class="subhead">Use a photo that isn't one of your works</h2>
      ${dropZone("Add a photo for the home page", touch ? "Tap to choose a photo" : "Drop a photo here, or click to choose one")}
      <h2 class="subhead">Or pick one of your works</h2>
      <ul class="cards pick">${others.map((x) => `
        <li class="card" data-use="${esc(x.id)}"><div class="thumb">${thumbHTML(x)}</div>
          <div class="meta"><div class="t">${esc(x.title || "Untitled")}</div><div class="d">${esc(caption(x))}</div></div>
          <span class="add">Use</span><button type="button" class="edit" aria-label="Use ${esc(x.title || "Untitled")} as the home picture"></button></li>`).join("")}</ul>`;
    wireDrop("home");
    $(".pick").addEventListener("click", (e) => {
      const k = e.target.closest("[data-use]");
      if (k) { doc.cover = { id: k.dataset.use }; changed(); render(); window.scrollTo({ top: 0, behavior: "smooth" }); toast("Home picture changed."); }
    });
  }

  // ---------- Info ----------
  function renderInfo() {
    const s = doc.site;
    $("#view").innerHTML = `
      <div class="view-head"><div><h1>Info page</h1><p>Everything here saves as you type.</p></div></div>
      <div class="form">
        <div class="field"><label for="f-name">Name, as it shows at the top</label><input id="f-name" type="text" data-site="name" value="${esc(s.name)}"></div>
        <div class="pair">
          <div class="field"><label for="f-born">Born</label><input id="f-born" type="text" data-site="born" value="${esc(s.born)}" placeholder="2005"></div>
          <div class="field"><label for="f-based">Based in</label><input id="f-based" type="text" data-site="based" value="${esc(s.based)}" placeholder="Queens, New York"></div>
        </div>
        <div class="field"><label for="f-email">Email</label><input id="f-email" type="email" data-site="email" value="${esc(s.email)}" placeholder="name@example.com"></div>
        <div class="field"><label for="f-statement">Statement</label><textarea id="f-statement" data-site="statement" rows="8" placeholder="A few sentences about your work.">${esc(s.statement)}</textarea>
          <p class="help">Leave an empty line between paragraphs.</p></div>
        <div class="field"><label for="f-cv">CV</label><textarea id="f-cv" data-site="cv" rows="12" placeholder="Education:&#10;2027  BFA, School, City&#10;&#10;Exhibitions:&#10;2026  Show title, Gallery, New York">${esc(s.cv)}</textarea>
          <p class="help">Put each heading on its own line ending with a colon, like <em>Exhibitions:</em>, then one entry per line under it.</p></div>
      </div>`;
    $("#view").addEventListener("input", onInfoInput);
  }
  function renderSettings() {
    $("#view").innerHTML = `
      <div class="view-head"><div><h1>Settings</h1><p>Change your studio password whenever you like.</p></div></div>
      <form class="form pw-form" id="pw-form" autocomplete="on">
        <h2 class="subhead">Change password</h2>
        ${starter ? '<p class="help pw-note">You are using the starter password. Pick one only you know.</p>' : ""}
        <input type="text" name="username" autocomplete="username" value="studio" hidden>
        <div class="field"><label for="pw-current">Current password</label><input id="pw-current" type="password" autocomplete="current-password" required></div>
        <div class="field"><label for="pw-new">New password</label><input id="pw-new" type="password" autocomplete="new-password" minlength="6" required>
          <p class="help">At least 6 characters.</p></div>
        <label class="check"><input type="checkbox" id="pw-show"> Show passwords</label>
        <p class="pw-msg" id="pw-msg" role="status"></p>
        <div><button type="submit" class="btn btn-main">Change password</button></div>
      </form>`;
    $("#pw-show").addEventListener("change", (e) => { ["#pw-current", "#pw-new"].forEach((id) => ($(id).type = e.target.checked ? "text" : "password")); });
    $("#pw-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const msg = $("#pw-msg"), btn = e.submitter;
      btn.disabled = true; msg.className = "pw-msg"; msg.textContent = "Changing…";
      try {
        await api("/api/password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ current: $("#pw-current").value, next: $("#pw-new").value }) });
        starter = false;
        $("#pw-current").value = ""; $("#pw-new").value = "";
        msg.className = "pw-msg ok"; msg.textContent = "Password changed. Use the new one next time you sign in.";
        $(".pw-note")?.remove();
      } catch (err) {
        if (err.message !== "signed out") { msg.className = "pw-msg error"; msg.textContent = err.message; }
      } finally { btn.disabled = false; }
    });
  }
  function onInfoInput(e) {
    const f = e.target.closest("[data-site]");
    if (!f || tab !== "info") return;
    doc.site[f.dataset.site] = f.value;
    if (f.dataset.site === "name") document.querySelectorAll("[data-name]").forEach((el) => (el.textContent = f.value || "Studio"));
    changed();
  }

  // ---------- Edit sheet ----------
  let sheetId = null, lastFocus = null;
  function openSheet(id) {
    const w = doc.works.find((x) => x.id === id);
    if (!w) return;
    sheetId = id; lastFocus = document.activeElement;
    const sheet = $("#sheet");
    sheet.innerHTML = `
      <div class="sheet-head"><h2 id="sheet-title">Edit work</h2><button type="button" class="icon-btn" data-close aria-label="Close">${ICON.x}</button></div>
      <div class="sheet-body">
        <div class="preview">${w.image ? `<img src="${esc(w.image)}" alt="">` : `<span class="ph">${w.placeholder ? "Sample work, no photo" : "No photo yet"}</span>`}</div>
        <div class="field"><label for="e-title">Title</label><input id="e-title" type="text" data-f="title" value="${esc(w.title)}" placeholder="Untitled"></div>
        <div class="field"><label for="e-date">Year made</label><input id="e-date" type="text" inputmode="numeric" data-f="date" value="${esc(w.date)}" placeholder="2026"></div>
        <div class="field"><label for="e-medium">Medium</label><input id="e-medium" type="text" data-f="medium" value="${esc(w.medium)}" placeholder="Oil on linen"></div>
        <div class="field"><label for="e-dim">Size</label><input id="e-dim" type="text" data-f="dimensions" value="${esc(w.dimensions)}" placeholder="48 × 36 in."></div>
        <div class="field"><label for="e-note">Note <span style="font-weight:400;color:var(--ink-2)">(optional)</span></label><input id="e-note" type="text" data-f="note" value="${esc(w.note)}" placeholder="Edition of 10, series name, collection…"></div>
        <div class="field"><label for="e-section">Shown under</label><select id="e-section" data-f="section">${SECTIONS.map((s) => `<option value="${s.key}" ${s.key === w.section ? "selected" : ""}>${s.name}</option>`).join("")}</select></div>
        <button type="button" class="btn" data-cover ${isCover(w.id) ? "disabled" : ""}>${isCover(w.id) ? "This is the home picture" : "Use as the home picture"}</button>
        <div class="sheet-actions">
          <button type="button" class="btn" data-replace>${w.image ? "Replace photo" : "Add photo"}</button>
          <button type="button" class="btn btn-danger" data-delete>Delete</button>
          <button type="button" class="btn btn-main" data-close>Done</button>
        </div>
      </div>`;
    $("#sheet-back").hidden = false; sheet.hidden = false;
    $("#e-title").focus();
  }
  function closeSheet() {
    if ($("#sheet").hidden) return;
    $("#sheet").hidden = true; $("#sheet-back").hidden = true; sheetId = null;
    render();
    lastFocus?.focus?.();
  }
  $("#sheet-back").addEventListener("click", closeSheet);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });
  $("#sheet").addEventListener("input", (e) => {
    const w = doc.works.find((x) => x.id === sheetId);
    const f = e.target.closest("[data-f]");
    if (!w || !f) return;
    w[f.dataset.f] = f.value;
    if (f.dataset.f !== "section") w.placeholder = false;
    changed();
  });
  $("#sheet").addEventListener("change", (e) => {
    const w = doc.works.find((x) => x.id === sheetId);
    if (!w) return;
    if (e.target.matches("[data-f='section']")) { tab = w.section; }

  });
  $("#sheet").addEventListener("click", async (e) => {
    if (e.target.closest("[data-close]")) return closeSheet();
    const del = e.target.closest("[data-delete]");
    if (del) {
      if (!del.classList.contains("really")) { del.classList.add("really"); del.textContent = "Yes, delete it"; return; }
      doc.works = doc.works.filter((w) => w.id !== sheetId);
      if (isCover(sheetId)) doc.cover = null;
      changed(); closeSheet(); toast("Work deleted.");
      return;
    }
    if (e.target.closest("[data-replace]")) $("#file-replace").click();
    const cv = e.target.closest("[data-cover]");
    if (cv && !cv.disabled) { doc.cover = { id: sheetId }; changed(); cv.disabled = true; cv.textContent = "This is the home picture"; }
  });
  $("#file-replace").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    const w = doc.works.find((x) => x.id === sheetId);
    if (!file || !w) return;
    const prev = $(".sheet .preview");
    prev.innerHTML = '<span class="ph">Adding photo…</span>';
    try {
      Object.assign(w, await uploadOne(file), { placeholder: false });
      changed();
      prev.innerHTML = `<img src="${esc(w.image)}" alt="">`;
      $("[data-replace]").textContent = "Replace photo";
    } catch (err) {
      prev.innerHTML = w.image ? `<img src="${esc(w.image)}" alt="">` : '<span class="ph">No photo yet</span>';
      if (err.message !== "signed out") toast(err.message);
    }
  });

  // ---------- Sign in / out ----------
  function showLogin(msg = "") {
    $("#studio").hidden = true; $("#login").hidden = false;
    $("#login-error").textContent = msg;
    $("#pw").value = ""; $("#pw").focus();
  }
  $("#login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.submitter || $("#login-form button");
    btn.disabled = true; btn.textContent = "Opening…";
    try {
      const res = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: $("#pw").value }) });
      if (!res.ok) { $("#login-error").textContent = (await res.json().catch(() => ({}))).error || "That password isn't right."; return; }
      const me = await fetch("/api/me", { cache: "no-store" }).then((r) => r.json()).catch(() => ({}));
      starter = !!me.starter;
      await start();
      if (dirty) save();
    } finally { btn.disabled = false; btn.textContent = "Open studio"; }
  });
  $("#sign-out").addEventListener("click", async () => {
    if (dirty) await save();
    await fetch("/api/login", { method: "DELETE" });
    showLogin();
  });

  async function start() {
    if (!doc) {
      const res = await fetch("/api/site", { cache: "no-store" });
      doc = res.ok ? await res.json() : { version: 1, site: { name: "Daniel Onofreichuk Demyan" }, works: [], home: [] };
    }
    doc.site ||= {}; doc.works ||= [];
    if (doc.cover === undefined) doc.cover = (doc.home || [])[0] || null;
    doc.home = [];
    $("#login").hidden = true; $("#studio").hidden = false;
    render();
  }

  fetch("/api/me", { cache: "no-store" }).then((r) => r.json()).then((m) => { starter = !!m.starter; return m.signedIn ? start() : showLogin(); }).catch(() => showLogin("The studio can't be reached right now."));
})();
