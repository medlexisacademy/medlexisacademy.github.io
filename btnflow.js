/* ألوان الزراير: أي زرار بيتداس بيبقى أزرق وبعدها أخضر — وزرار الدفع لوحده أصفر ثم أخضر ثم أحمر */
(function () {
  if (document.getElementById('mdx-btnflow')) return;
  var st = document.createElement('style');
  st.id = 'mdx-btnflow';
  st.appendChild(document.createTextNode(
    'button,.btn,a.btn,.book-tab,.btn-send{transition:background-color .18s ease,color .18s ease,border-color .18s ease;}' +
    '.mdx-st-blue{background:#1d5fd0!important;color:#fff!important;border-color:#1d5fd0!important;}' +
    '.mdx-st-green{background:#0f7d4f!important;color:#fff!important;border-color:#0f7d4f!important;}' +
    '.mdx-st-yellow{background:#f2c400!important;color:#3b2c00!important;border-color:#e0b400!important;}' +
    '.mdx-st-red{background:#b81313!important;color:#fff!important;border-color:#b81313!important;}'
  ));
  document.head.appendChild(st);
  function isPay(el) {
    if (!el) return false;
    if (el.id === 'f-send' || el.classList.contains('btn-send') || el.classList.contains('book-tab')) return true;
    if (el.hasAttribute('data-pay-tile')) return true;
    var h = el.getAttribute && (el.getAttribute('href') || '');
    if (h && h.indexOf('pay.html') > -1) return true;
    var t = (el.textContent || '');
    return /اشترك|ادفع|الدفع|ابعت بياناتي/.test(t);
  }
  function set(el, cls) { el.classList.remove('mdx-st-blue', 'mdx-st-green', 'mdx-st-yellow', 'mdx-st-red'); if (cls) el.classList.add(cls); }
  document.addEventListener('click', function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('button,.btn,a.btn,.book-tab,.btn-send,[data-pay-tile],a[href*="pay.html"]') : null;
    if (!el) return;
    if (isPay(el)) {
      set(el, 'mdx-st-yellow');
      setTimeout(function () { set(el, 'mdx-st-green'); }, 180);
      setTimeout(function () { set(el, 'mdx-st-red'); }, 620);
      setTimeout(function () { set(el, ''); }, 1250);
    } else {
      set(el, 'mdx-st-blue');
      setTimeout(function () { set(el, 'mdx-st-green'); }, 220);
      setTimeout(function () { set(el, ''); }, 950);
    }
  }, true);
})();
