/* Logika halaman. Data tiap lecture ada di folder data/ (lecture13.js, ...).
   Menambah lecture: buat data/lectureN.js dengan bentuk yang sama, lalu tambahkan <script> di index.html. */

const STATUS = { dibahas: "Dibahas", sekilas: "Sekilas", slide: "Hanya di slide" };
const PILL = { dibahas: "terlihat", sekilas: "sulit", slide: "tidak" };
const LECTURES = (window.LECTURES || []).slice().sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));

/* ---------- helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const meta = (sl, w) => `<div class="meta">${sl ? `<span>Slide ${esc(sl)}</span>` : ""}${w && w !== "—" ? `<span class="mono">${esc(w)}</span>` : ""}</div>`;
const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

let L, GROUPS, ALL;
let done = new Set();
const store = {
  get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }
};
const key = () => "lecture-done-" + L.id;
const save = () => store.set(key(), JSON.stringify([...done]));

function renderStatic() {
  $("#extras").innerHTML = L.extras.map(([t, d, w]) => `
    <article class="clin"><h3>${esc(t)}</h3><p>${esc(d)}</p>${meta("", w)}</article>`).join("");
  $("#checks").innerHTML = L.checks.map(([t, rek, ref, adv, w, link]) => `
    <article class="chk">
      <h3>${esc(t)}</h3>
      <div class="vs${rek === "—" ? " one" : ""}">
        ${rek === "—" ? "" : `<div><b>Di rekaman</b>${esc(rek)}</div>`}
        <div class="ppt"><b>Slide / rujukan</b>${esc(ref)}</div>
      </div>
      <p class="advice">${esc(adv)}</p>
      <div class="meta">${w !== "—" ? `<span class="mono">${esc(w)}</span>` : ""}${link ? `<a href="${esc(link[1])}" target="_blank" rel="noopener">${esc(link[0])}</a>` : ""}</div>
    </article>`).join("");
  $("#unclear").textContent = L.unclear;
  const counts = { materi: ALL.length, tambahan: L.extras.length, cek: L.checks.length };
  document.querySelectorAll(".toc [data-count]").forEach(el => { el.textContent = counts[el.dataset.count]; });
}

/* ---------- materi: filter, search, checklist ---------- */
let filter = "semua";
let query = "";
let openGroups = new Set();

function updateToggleAll() {
  const btn = $("#toggle-all");
  btn.disabled = Boolean(query) || filter !== "semua"; // pencarian dan filter sudah membuka semuanya
  btn.textContent = openGroups.size === GROUPS.length ? "Tutup semua" : "Buka semua";
}

function highlight(text) {
  const safe = esc(text);
  if (!query) return safe;
  const q = esc(query).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return safe.replace(new RegExp(q, "gi"), m => `<mark>${m}</mark>`);
}

function renderGroups() {
  const q = norm(query);
  let shown = 0;
  $("#groups").innerHTML = GROUPS.map(g => {
    const rows = g.items.filter(([n, st, d]) => {
      const id = g.id + "|" + n;
      if (filter === "sisa" && done.has(id)) return false;
      if (!["semua", "sisa"].includes(filter) && st !== filter) return false;
      return !q || norm(n + " " + d).includes(q);
    });
    if (!rows.length) return "";
    shown += rows.length;
    const groupDone = g.items.filter(i => done.has(g.id + "|" + i[0])).length;
    const forced = q || filter !== "semua";
    const open = forced || openGroups.has(g.id);
    return `
      <div class="group${open ? " open" : ""}" data-g="${g.id}">
        <button type="button" class="group-head" aria-expanded="${open}"${forced ? " disabled" : ""}>
          <span class="gh-text"><span class="gh-title">${esc(g.t)}</span><span class="slides">${esc(g.sl)} &middot; ${rows.length} poin</span></span>
          <span class="count">${groupDone}/${g.items.length}</span>
          <span class="caret" aria-hidden="true"></span>
        </button>
        <div class="group-body">
        ${rows.map(([n, st, d, sl, w]) => {
          const id = g.id + "|" + n;
          const on = done.has(id);
          const cid = "c-" + norm(id).replace(/[^a-z0-9]+/g, "-");
          return `
          <div class="item${on ? " done" : ""}">
            <input type="checkbox" id="${cid}" data-id="${esc(id)}"${on ? " checked" : ""} aria-label="Tandai ${esc(n)} sudah dikuasai">
            <div>
              <div class="item-top"><label class="name" for="${cid}">${highlight(n)}</label><span class="pill ${PILL[st]}">${STATUS[st]}</span></div>
              <p class="desc">${highlight(d)}</p>
              ${meta(sl, w)}
            </div>
          </div>`;
        }).join("")}
        </div>
      </div>`;
  }).join("");
  $("#empty").hidden = shown > 0;
  updateToggleAll();
  updateProgress();
}

function updateProgress() {
  const n = ALL.filter(id => done.has(id)).length;
  $("#bar-fill").style.transform = `scaleX(${n / ALL.length})`;
  $("#progress-text").textContent = `${n}/${ALL.length} dikuasai`;
}

$("#groups").addEventListener("change", e => {
  const id = e.target.dataset.id;
  if (!id) return;
  e.target.checked ? done.add(id) : done.delete(id);
  save();
  if (filter === "sisa") renderGroups();
  else {
    e.target.closest(".item").classList.toggle("done", e.target.checked);
    if (navigator.vibrate && e.target.checked) { try { navigator.vibrate(8); } catch (_) {} }
    const head = e.target.closest(".group").querySelector(".count");
    const g = GROUPS.find(g => id.startsWith(g.id + "|"));
    head.textContent = `${g.items.filter(i => done.has(g.id + "|" + i[0])).length}/${g.items.length}`;
    updateProgress();
  }
});

// Tap anywhere on a row to tick it; tap a group header to fold it.
$("#groups").addEventListener("click", e => {
  const head = e.target.closest(".group-head");
  if (head) {
    if (head.disabled) return;
    const g = head.closest(".group");
    const open = g.classList.toggle("open");
    head.setAttribute("aria-expanded", open);
    open ? openGroups.add(g.dataset.g) : openGroups.delete(g.dataset.g);
    updateToggleAll();
    if (!open && head.getBoundingClientRect().top < 0) g.scrollIntoView({ block: "start" });
    return;
  }
  const item = e.target.closest(".item");
  if (!item || e.target.closest("input, label")) return;
  if (window.getSelection && String(window.getSelection())) return; // user is selecting text
  item.querySelector("input").click();
});

$("#chips").addEventListener("click", e => {
  const b = e.target.closest(".chip");
  if (!b) return;
  filter = b.dataset.f;
  document.querySelectorAll(".chip").forEach(c => c.classList.toggle("on", c === b));
  b.scrollIntoView({ block: "nearest", inline: "center" });
  renderGroups();
});

$("#toggle-all").addEventListener("click", () => {
  openGroups = new Set(openGroups.size === GROUPS.length ? [] : GROUPS.map(g => g.id));
  renderGroups();
});

let t;
$("#q").addEventListener("input", e => {
  clearTimeout(t);
  t = setTimeout(() => { query = e.target.value.trim(); renderGroups(); }, 120);
});

/* ---------- lecture switching ---------- */
function setLecture(id, { scroll } = {}) {
  L = LECTURES.find(l => l.id === id) || LECTURES[0];
  GROUPS = L.groups;
  ALL = GROUPS.flatMap(g => g.items.map(i => g.id + "|" + i[0]));
  try { done = new Set(JSON.parse(store.get(key()) || "[]")); } catch (e) { done = new Set(); }
  // Hanya kelompok pertama yang terbuka, jadi semua judul kelompok mudah dijangkau.
  openGroups = new Set([GROUPS[0].id]);
  filter = "semua";
  query = "";
  $("#q").value = "";
  document.querySelectorAll(".chip").forEach(c => c.classList.toggle("on", c.dataset.f === "semua"));
  $("#kicker").textContent = L.kicker;
  $("#title").textContent = L.title;
  $("#lede").textContent = L.lede;
  document.title = `${L.tab} · ${L.title} · Anggota Gelap Asisten`;
  document.querySelectorAll("#lectures button").forEach(b => {
    const on = b.dataset.s === L.id;
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", on);
  });
  renderStatic();
  renderGroups();
  const url = new URL(location.href);
  url.searchParams.set("lecture", L.id);
  history.replaceState(null, "", url);
  store.set("lecture-last", L.id);
  if (scroll) window.scrollTo(0, 0);
}

$("#lectures").innerHTML = LECTURES.map(l => `
  <button type="button" data-s="${esc(l.id)}" aria-pressed="false">
    <b>${esc(l.tab)}</b><span>${esc(l.tabSub)}</span>
  </button>`).join("");
$("#lectures").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (b && b.dataset.s !== L.id) setLecture(b.dataset.s, { scroll: true });
});

{
  const fromUrl = new URLSearchParams(location.search).get("lecture");
  const start = [fromUrl, store.get("lecture-last")].find(id => id && LECTURES.some(l => l.id === id));
  setLecture(start || LECTURES[0].id);
}

// Enter on the search box closes the phone keyboard so results are visible.
$("#q").addEventListener("keydown", e => { if (e.key === "Enter") e.target.blur(); });
