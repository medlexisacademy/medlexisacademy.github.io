/* مفيش نسخ في الموقع غير زرار واحد فوق في شريط لينك الصفحة */
(function () {
  if (window.__mdxNoCopy) return; window.__mdxNoCopy = 1;
  var KEEP = '#mdx-toplink';
  function isCopyLabel(t) {
    t = (t || '').replace(/\s+/g, ' ').trim();
    return t === 'نسخ' || t === 'اتنسخ' || t === 'تم النسخ' || /^انسخ(\s|$)/.test(t);
  }
  /* أرقام المحفظة/إنستاباي هي الاستثناء الوحيد: زرار نسخها بيفضل شغال */
  function isPayNumber(el) {
    if (!el || !el.getAttribute) return false;
    if (el.closest && (el.closest('[data-pay-tile]') || el.closest('[data-pay-tiles]') || el.closest('.num') || el.closest('.pay-nums'))) return true;
    if (el.classList && el.classList.contains('pay-copy-btn')) return true;
    var v = (el.getAttribute('data-copy') || '').replace(/[^0-9]/g, '');
    return /^01\d{9}$/.test(v) || /^20\d{10}$/.test(v);
  }
  /* المسموح: لينك، مسلسل، كود تفعيل، أرقام الدفع */
  function isAllowedValue(v) {
    v = String(v == null ? "" : v).trim();
    if (!v) return false;
    if (/^https?:\/\//i.test(v)) return true;
    if (/^01[0-9]{9}$/.test(v.replace(/\D/g, ""))) return true;
    if (/^[A-Za-z]{2,}[-–]?[0-9]{1,4}$/.test(v)) return true;
    if (/^[A-Za-z0-9]{4,12}$/.test(v) && /[0-9]/.test(v) && /[A-Za-z]/.test(v)) return true;
    if (/(السيريال|الكود|لينك|serial|code)/i.test(v)) return true;
    return false;
  }
  function strip(root) {
    var nodes = (root || document).querySelectorAll('button, a, [role="button"]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.closest && el.closest(KEEP)) continue;
      if (isPayNumber(el)) continue;
      var v = el.getAttribute("data-copy") || el.getAttribute("data-codecopy") || el.getAttribute("data-link") || "";
      if (v && isAllowedValue(v)) continue;
      if (el.hasAttribute('data-copy') || el.hasAttribute('data-codecopy') || el.hasAttribute('data-copynum')) { el.remove(); continue; }
      if (isCopyLabel(el.textContent)) { el.remove(); continue; }
    }
  }
  /* أي قيمة مخفية: الضغط عليها ينسخ القيمة الكاملة ويظهر «تم النسخ» من غير ما تبان */
  function toast(msg) {
    var t = document.getElementById("mdx-copy-toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "mdx-copy-toast";
      t.style.cssText = "position:fixed;left:50%;bottom:26px;transform:translateX(-50%);background:#0d2f4f;color:#fff;font-family:inherit;font-size:14px;font-weight:700;padding:10px 18px;border-radius:12px;box-shadow:0 8px 24px rgba(12,42,72,.28);z-index:99999;opacity:0;transition:opacity .18s;pointer-events:none;";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = "1";
    clearTimeout(t.__h);
    t.__h = setTimeout(function () { t.style.opacity = "0"; }, 1800);
  }
  function copyText(v) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(v); return; }
    } catch (e) {}
    try {
      var ta = document.createElement("textarea");
      ta.value = v; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:-1000px;opacity:0";
      document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
    } catch (e2) {}
  }
  document.addEventListener("click", function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest("[data-masked-full]") : null;
    if (!el) return;
    ev.preventDefault(); ev.stopPropagation();
    var v = el.getAttribute("data-masked-full") || "";
    if (!v) return;
    copyText(v);

  }, true);
  function run() { try { strip(document); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  setTimeout(run, 600);
  setTimeout(run, 1800);
  /* تنظيف أي أثر قديم: شريط نسخ تحت على الشمال أو بالونة «اتنسخ» */
  function killStale() {
    ["mdx-dl-chip", "mdx-dl-toast", "mdx-copy-toast"].forEach(function (id) {
      var e = document.getElementById(id);
      if (e && e.parentNode) e.parentNode.removeChild(e);
    });
    var nodes = document.querySelectorAll("div,span,button");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || el.closest && el.closest("#mdx-toplink")) continue;
      var t = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (t !== "اتنسخ" && t !== "تم النسخ" && t !== "نسخ") continue;
      var cs = null;
      try { cs = getComputedStyle(el); } catch (e) { cs = null; }
      if (!cs || cs.position !== "fixed") continue;
      if (t === "نسخ" && !(parseInt(cs.left, 10) <= 40 || parseInt(cs.right, 10) <= 40)) continue;
      if (el.parentNode) el.parentNode.removeChild(el);
    }
  }
  try { killStale(); } catch (e) {}
  var ks = 0, kiv = setInterval(function () { try { killStale(); } catch (e) {} if (ks++ > 30) clearInterval(kiv); }, 500);
  if (window.MutationObserver) {
    try { new MutationObserver(function () { try { killStale(); } catch (e) {} }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  }

  if (window.MutationObserver) {
    try {
      new MutationObserver(function () { run(); }).observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
  }
})();

/* Google Analytics — محمّل واحد للصفحات اللي مش شايلة التاج في الهيد.
   الصفحات اللي فيها gtag أصلاً مبتتلمسش، فمفيش عدّ مزدوج. */
(function () {
  try {
    if (window.gtag || window.__mdxGA) return;
    window.__mdxGA = 1;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", "G-9GB6H92V43", { page_location: location.origin + location.pathname });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=G-9GB6H92V43";
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {}
})();
