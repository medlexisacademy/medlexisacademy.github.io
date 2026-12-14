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


/* عدد المحاضرات لكل كورس — بييجي من السيرفر، وبيظهر جنب السعر */
(function () {
  function words(n) {
    if (n === 1) return 'محاضرة واحدة';
    if (n === 2) return 'محاضرتين';
    if (n <= 10) return n + ' محاضرات';
    return n + ' محاضرة';
  }
  function annotate(ls) {
    var map = {};
    (ls || []).forEach(function (l) { if (Number(l.lectures || 0) > 0) map[String(l.subject) + '|' + String(l.level)] = Number(l.lectures); });
    var els = document.querySelectorAll('[data-pcell]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if ((el.getAttribute('data-pkind') || 'now') !== 'now') continue;
      var parts = String(el.getAttribute('data-pcell') || '').split('|');
      var course = el.getAttribute('data-pcourse') || 'medical-translation';
      var n = map[course + '|' + parts[0]];
      if (!n || !el.parentNode) continue;
      if (el.parentNode.querySelector('.mdx-lecbadge')) continue;
      var sp = document.createElement('span');
      sp.className = 'mdx-lecbadge';
      sp.style.cssText = 'display:inline-block;margin-inline-start:6px;font-size:12px;color:#1d5fd0;font-weight:800;';
      sp.textContent = words(n);
      el.parentNode.insertBefore(sp, el.nextSibling);
    }
  }
  function go() {
    var api = window.MEDLEXIS_API || '';
    if (!api) return;
    fetch(api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, cache: 'no-store', body: JSON.stringify({ action: 'levels', data: {} }) })
      .then(function (r) { return r.text(); })
      .then(function (t) { var res; try { res = JSON.parse(t); } catch (e) { return; } annotate(res && res.levels); })
      .catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
