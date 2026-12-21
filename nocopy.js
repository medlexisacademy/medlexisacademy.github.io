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
  function strip(root) {
    var nodes = (root || document).querySelectorAll('button, a, [role="button"]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.closest && el.closest(KEEP)) continue;
      if (isPayNumber(el)) continue;
      if (el.hasAttribute('data-copy') || el.hasAttribute('data-codecopy') || el.hasAttribute('data-copynum')) { el.remove(); continue; }
      if (isCopyLabel(el.textContent)) { el.remove(); continue; }
    }
  }
  function run() { try { strip(document); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  setTimeout(run, 600);
  setTimeout(run, 1800);
  if (window.MutationObserver) {
    try {
      new MutationObserver(function () { run(); }).observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
  }
})();
