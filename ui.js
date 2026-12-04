/* Dipakai semua halaman: tab bagian, mode gelap, tombol ke atas. */
(function () {
  const $ = s => document.querySelector(s);

  /* ---------- tab bagian: satu bagian di layar ---------- */
  const links = [...document.querySelectorAll(".toc a")];
  const sections = [...document.querySelectorAll("main .sec")];

  // Di layar lebar jangan mendorong pembaca ke bawah; di ponsel kepala halaman
  // memenuhi layar, jadi langsung loncat ke bagiannya.
  function scrollToContent() {
    const top = $("#shell").getBoundingClientRect().top + window.scrollY;
    const phone = window.matchMedia("(max-width: 899px)").matches;
    if (phone || window.scrollY > top) window.scrollTo({ top, behavior: "instant" });
  }

  function showSection() {
    const wanted = location.hash.slice(1);
    const id = sections.some(s => s.id === wanted) ? wanted : sections[0].id;
    sections.forEach(s => { s.hidden = s.id !== id; });
    links.forEach(a => {
      if (a.getAttribute("href") === "#" + id) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  $(".toc").addEventListener("click", e => {
    const a = e.target.closest("a");
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const hash = a.getAttribute("href");
    if (location.hash !== hash) history.pushState(null, "", hash);
    showSection();
    scrollToContent();
  });
  window.addEventListener("popstate", showSection);
  window.addEventListener("hashchange", showSection);
  showSection();

  /* ---------- mode gelap: ikut perangkat sampai tombolnya dipakai ---------- */
  // Kunci yang sama dengan situs Anatomi, jadi pilihannya terbawa antarhalaman.
  const KEY = "tentamen-theme";
  const store = {
    get: () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
    set: v => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch (e) {} }
  };
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  function applyTheme(theme) {
    const dark = theme === "dark";
    document.documentElement.setAttribute("data-theme", theme);
    $("#theme").setAttribute("aria-pressed", dark);
    $("#theme").setAttribute("aria-label", dark ? "Ganti ke mode terang" : "Ganti ke mode gelap");
    $(".theme-label").textContent = dark ? "Terang" : "Gelap";
    $('meta[name="theme-color"]').content = dark ? "#161513" : "#f7f4ee";
  }
  $("#theme").addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    // Memilih yang sama dengan perangkat berarti kembali mengikuti perangkat.
    store.set((next === "dark") === systemDark.matches ? null : next);
    applyTheme(next);
  });
  systemDark.addEventListener?.("change", e => {
    if (!store.get()) applyTheme(e.matches ? "dark" : "light");
  });
  applyTheme(document.documentElement.getAttribute("data-theme"));

  /* ---------- tombol ke atas ---------- */
  const topBtn = $("#to-top");
  window.addEventListener("scroll", () => topBtn.classList.toggle("show", window.scrollY > 900), { passive: true });
  topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
})();
