/* أكاديمية ميدليكسيس — site script
   - mailto submissions for booking / activation forms
   - live order summary on the booking page
   - sticky bottom action bar on mobile
   - subtle reveal-on-scroll (respects reduced motion)
   No external services, no tracking. */

(function () {
  var EMAIL = "medlexisacademy@gmail.com";

  var PRICES = {
    "1|online":   { now: 1500, was: 2000, level: "المستوى الأول", mode: "أونلاين (زوم مباشر)" },
    "1|recorded": { now: 1000, was: 2000, level: "المستوى الأول", mode: "مسجل (دروس محمّلة على يوتيوب)" },
    "2|online":   { now: 3000, was: 4000, level: "المستوى الثاني — التفصيلي الكامل", mode: "أونلاين (زوم مباشر)" },
    "2|recorded": { now: 2000, was: 4000, level: "المستوى الثاني — التفصيلي الكامل", mode: "مسجل (دروس محمّلة على يوتيوب)" }
  };
  var CERT = 500;

  function mailto(subject, lines) {
    return "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(lines.join("\n"));
  }

  function collect(form) {
    var lines = [];
    form.querySelectorAll("[data-label]").forEach(function (el) {
      var v = (el.value || "").trim();
      if (el.tagName === "SELECT" && el.selectedIndex >= 0) v = el.options[el.selectedIndex].text;
      if (el.type === "checkbox") v = el.checked ? "نعم" : "لا";
      if (!v) return;
      lines.push(el.getAttribute("data-label") + ": " + v);
    });
    return lines;
  }

  document.querySelectorAll("form[data-mailto]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var subject = form.getAttribute("data-subject") || "رسالة من موقع أكاديمية ميدليكسيس";
      window.location.href = mailto(subject, collect(form));
      var status = form.querySelector(".form-status");
      if (status) status.classList.add("show");
    });
  });

  /* booking summary */
  var bookForm = document.getElementById("booking-form");
  if (bookForm) {
    var levelEl = bookForm.querySelector('[name="level"]');
    var modeEl = bookForm.querySelector('[name="mode"]');
    var certEl = bookForm.querySelector('[name="certificate"]');
    var out = {
      level: document.getElementById("sum-level"),
      mode: document.getElementById("sum-mode"),
      price: document.getElementById("sum-price"),
      cert: document.getElementById("sum-cert"),
      total: document.getElementById("sum-total")
    };
    var update = function () {
      var p = PRICES[(levelEl.value || "1") + "|" + (modeEl.value || "online")] || PRICES["1|online"];
      var total = p.now + (certEl.checked ? CERT : 0);
      if (out.level) out.level.textContent = p.level;
      if (out.mode) out.mode.textContent = p.mode;
      if (out.price) out.price.textContent = p.now + " جنيه";
      if (out.cert) out.cert.textContent = certEl.checked ? CERT + " جنيه" : "بدون";
      if (out.total) out.total.textContent = total + " جنيه";
    };
    [levelEl, modeEl, certEl].forEach(function (el) { if (el) el.addEventListener("change", update); });
    update();
  }

  /* sticky bottom bar (mobile only, appears after the top buttons scroll away) */
  if (!document.querySelector(".bottom-bar")) {
    var bar = document.createElement("div");
    bar.className = "bottom-bar";
    bar.setAttribute("aria-hidden", "true");
    bar.innerHTML =
      '<a class="btn btn-book" href="buy.html#book">احجز مكانك</a>' +
      '<a class="btn btn-wa" href="https://wa.me/201289499878" target="_blank" rel="noopener">واتساب</a>';
    document.body.appendChild(bar);
    var toggle = function () {
      if (window.scrollY > 420) { bar.classList.add("show"); bar.setAttribute("aria-hidden", "false"); }
      else { bar.classList.remove("show"); bar.setAttribute("aria-hidden", "true"); }
    };
    window.addEventListener("scroll", toggle, { passive: true });
    toggle();
  }

  /* reveal on scroll (with a safety net: content is never left hidden) */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var sections = document.querySelectorAll("main section");
  var revealAll = function () {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
  };
  if (!reduce && "IntersectionObserver" in window && sections.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.04 });
    sections.forEach(function (s) {
      if (s.classList.contains("hero")) return;
      s.classList.add("reveal");
      io.observe(s);
    });
    /* anything already on screen at load shows immediately */
    setTimeout(function () {
      document.querySelectorAll(".reveal").forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight) el.classList.add("in");
      });
    }, 120);
    /* hard fallback: never leave the page blank if the observer misbehaves */
    window.addEventListener("load", function () { setTimeout(revealAll, 2500); });
    setTimeout(revealAll, 4000);
  } else {
    revealAll();
  }

  /* certificate add-on: live total */
  document.querySelectorAll(".cert-box").forEach(function (box) {
    var price = parseInt(box.getAttribute("data-price"), 10) || 0;
    var btn = box.querySelector(".cert-toggle");
    var totalEl = box.parentElement.querySelector(".cert-total strong");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var on = btn.getAttribute("aria-pressed") !== "true";
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.textContent = on ? "إزالة" : "أضف";
      btn.classList.toggle("btn-book", on);
      btn.classList.toggle("btn-outline", !on);
      if (totalEl) totalEl.textContent = price + (on ? 500 : 0);
    });
  });

  /* year */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
