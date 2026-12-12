/* أزرار عائمة ثابتة في كل صفحة: الدفع + اتصل الآن */
(function () {
  if (document.getElementById("mdx-float")) return;
  var base = "/";
  var wrap = document.createElement("div");
  wrap.id = "mdx-float";
  wrap.className = "float-actions";
  wrap.innerHTML =
    '<a class="fa fa-pay" href="' + base + 'payment.html" aria-label="الدفع">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M2.5 10h19" stroke="currentColor" stroke-width="1.9"/></svg>' +
      '<span>الدفع</span></a>' +
    '<a class="fa fa-support" href="https://wa.me/201289499878" target="_blank" rel="noopener" aria-label="الدعم الفني">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13v-1a8 8 0 0 1 16 0v1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><rect x="2.5" y="12.5" width="4" height="6" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="17.5" y="12.5" width="4" height="6" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M19.5 18.5v.5a2.5 2.5 0 0 1-2.5 2.5h-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' +
      '<span>الدعم الفني</span></a>';
  document.body.appendChild(wrap);
})();
