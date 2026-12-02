/* Centang langkah OSCE (disimpan di peramban) + progres + tombol ke atas. */
(function () {
  var key = "osce-done-" + location.pathname.split("/").pop();
  var boxes = Array.prototype.slice.call(document.querySelectorAll(".step input"));
  var done = {};
  try { done = JSON.parse(localStorage.getItem(key) || "{}"); } catch (e) {}
  function paint() {
    var n = 0;
    boxes.forEach(function (b) { if (b.checked) n++; b.closest(".step").classList.toggle("done", b.checked); });
    document.getElementById("progress-text").textContent = n + "/" + boxes.length + " langkah";
    document.getElementById("bar-fill").style.width = (boxes.length ? n / boxes.length * 100 : 0) + "%";
  }
  boxes.forEach(function (b) {
    b.checked = !!done[b.dataset.i];
    b.addEventListener("change", function () {
      done[b.dataset.i] = b.checked;
      try { localStorage.setItem(key, JSON.stringify(done)); } catch (e) {}
      paint();
    });
  });
  paint();
  var top = document.getElementById("to-top");
  addEventListener("scroll", function () { top.classList.toggle("show", scrollY > 600); }, { passive: true });
  top.addEventListener("click", function () { scrollTo({ top: 0 }); });
})();
