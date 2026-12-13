/* بيملا الأسعار في الصفحات من prices.js — مفيش رقم مكتوب في صفحة */
(function () {
  function price(cell, course) {
    if (!window.MDX_PRICE) return null;
    var parts = String(cell || "").split("|");
    return window.MDX_PRICE(course, parts[0], parts[1]);
  }
  function courseOf(el) {
    return el.getAttribute("data-pcourse") || "medical-translation";
  }
  function fill() {
    var els = document.querySelectorAll("[data-pcell]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var p = price(el.getAttribute("data-pcell"), courseOf(el));
      var kind = el.getAttribute("data-pkind") || "now";
      if (!p || p.soon) { el.textContent = "قريباً"; continue; }
      if (kind === "was") el.textContent = "بدل " + p.was;
      else if (kind === "now") el.textContent = String(p.now);
      else if (kind === "nowg") el.textContent = p.now + " جنيه";
    }
    /* الخطط اللي فيها خلية قريباً: تتقفل بالكامل */
    var plans = document.querySelectorAll(".plan");
    for (var j = 0; j < plans.length; j++) {
      var plan = plans[j];
      var cellEl = plan.querySelector("[data-pcell]");
      if (!cellEl) continue;
      var pp = price(cellEl.getAttribute("data-pcell"), courseOf(cellEl));
      if (pp && pp.soon) {
        plan.setAttribute("data-soon", "1");
        var cb = plan.querySelector(".cert-box"); if (cb) cb.style.display = "none";
        var ct = plan.querySelector(".cert-total"); if (ct) ct.style.display = "none";
        var book = plan.querySelector(".btn-book");
        if (book) { book.removeAttribute("href"); book.textContent = "قريباً"; book.style.opacity = ".55"; book.style.pointerEvents = "none"; }
        var head = plan.querySelector(".plan-head");
        if (head && !head.querySelector(".soon-badge")) {
          var b = document.createElement("span");
          b.className = "badge soon-badge";
          b.textContent = "قريباً";
          head.appendChild(b);
        }
      } else if (pp) {
        var cbx = plan.querySelector(".cert-box");
        if (cbx) cbx.setAttribute("data-price", String(pp.now));
      }
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fill);
  else fill();
})();
