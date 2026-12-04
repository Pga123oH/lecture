/* Centang langkah OSCE (disimpan di peramban) + progres + jumlah tiap bagian. */
(function () {
  var key = "osce-done-" + location.pathname.split("/").pop();
  var boxes = Array.prototype.slice.call(document.querySelectorAll(".step input"));
  var done = {};
  try { done = JSON.parse(localStorage.getItem(key) || "{}"); } catch (e) {}
  function paint() {
    var n = 0;
    boxes.forEach(function (b) { if (b.checked) n++; b.closest(".step").classList.toggle("done", b.checked); });
    document.getElementById("progress-text").textContent = n + "/" + boxes.length + " langkah";
    document.getElementById("bar-fill").style.transform = "scaleX(" + (boxes.length ? n / boxes.length : 0) + ")";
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
  var counts = { alur: ".step", teknik: ".clin", tips: ".clin", cek: ".chk" };
  Object.keys(counts).forEach(function (id) {
    var el = document.querySelector('.toc [data-count="' + id + '"]');
    if (el) el.textContent = document.querySelectorAll("#" + id + " " + counts[id]).length;
  });
})();
