// Interaksi situs: ganti tema, menu, animasi muncul-saat-scroll, pencarian repositori.
(function () {
  var root = document.documentElement;

  // 1. Ganti tema terang/gelap (tema awal dipasang oleh theme.js)
  var themeBtn = document.querySelector(".theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      root.classList.add("theme-anim");
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) {}
      setTimeout(function () { root.classList.remove("theme-anim"); }, 500);
    });
  }

  // 2. Menu: buka-tutup, tutup dengan Esc atau klik di luar
  var nav = document.querySelector(".site-nav");
  var toggle = document.querySelector(".site-nav__toggle");
  var panel = document.getElementById("menu-utama");
  if (nav && toggle && panel) {
    var label = toggle.querySelector("[data-menu-label]");
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      panel.hidden = !open;
      if (label) label.textContent = open ? "Tutup" : "Menu";
    };
    toggle.addEventListener("click", function () { setOpen(panel.hidden); });
    document.addEventListener("mousedown", function (e) { if (!panel.hidden && !nav.contains(e.target)) setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) setOpen(false); });
  }

  // 3. Elemen ber-atribut data-reveal muncul (blur ke jelas, naik pelan) saat masuk layar
  root.dataset.revealReady = "1";
  var targets = document.querySelectorAll("[data-reveal]");
  if (!("IntersectionObserver" in window)) {
    targets.forEach(function (el) { el.dataset.in = ""; });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.dataset.in = "";
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach(function (el) { io.observe(el); });
  }

  // 4. Pencarian di halaman repositori
  var search = document.getElementById("repo-search");
  if (search) {
    var items = document.querySelectorAll("[data-search]");
    var status = document.getElementById("repo-status");
    var empty = document.getElementById("repo-empty");
    var queryOut = document.getElementById("repo-query");
    search.addEventListener("input", function () {
      var q = search.value.trim().toLowerCase();
      var shown = 0;
      items.forEach(function (li) {
        var hit = !q || li.dataset.search.indexOf(q) !== -1;
        li.hidden = !hit;
        if (hit) shown++;
      });
      if (status) status.textContent = q ? "Menampilkan " + shown + " dari " + items.length + " artikel" : items.length + " artikel";
      if (empty) empty.hidden = shown > 0;
      if (queryOut) queryOut.textContent = search.value.trim();
    });
  }
})();
