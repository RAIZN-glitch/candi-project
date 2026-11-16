// Dimuat di <head> dan berjalan sebelum halaman tampil, supaya tema langsung benar (tanpa kedip).
(function () {
  var d = document.documentElement;
  try {
    var t = localStorage.getItem("theme");
    if (t !== "dark" && t !== "light") t = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    d.dataset.theme = t;
  } catch (e) {}
  d.classList.add("js"); // animasi muncul-saat-scroll hanya aktif bila JavaScript jalan
  if (!("CSSViewTransitionRule" in window)) d.classList.add("no-vt"); // peramban tanpa transisi antarhalaman
  // Jika site.js gagal dimuat dalam 4 detik, tampilkan semua konten apa adanya.
  setTimeout(function () {
    if (!d.dataset.revealReady) d.classList.add("reveal-fallback");
  }, 4000);
})();
