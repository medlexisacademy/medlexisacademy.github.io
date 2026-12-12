/* أزرار عائمة ثابتة في كل صفحة: الدفع + اتصل الآن */
(function () {
  if (document.getElementById("mdx-float")) return;
  var base = (location.pathname.indexOf("/s/") > -1) ? "../" : "";
  var wrap = document.createElement("div");
  wrap.id = "mdx-float";
  wrap.className = "float-actions";
  wrap.innerHTML =
    '<a class="fa fa-pay" href="' + base + 'payment.html" aria-label="الدفع">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M2.5 10h19" stroke="currentColor" stroke-width="1.9"/></svg>' +
      '<span>الدفع</span></a>' +
    '<a class="fa fa-wa" href="https://wa.me/201289499878" target="_blank" rel="noopener" aria-label="اتصل الآن">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6a9.3 9.3 0 0 0-7.9 14.2L3 21.4l4.8-1.1A9.3 9.3 0 1 0 12 2.6z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.6 7.9c.3-.1.6 0 .8.3l.9 1.4c.1.2.1.4 0 .6l-.5.6c.5 1 1.4 1.9 2.4 2.4l.6-.5c.2-.1.4-.1.6 0l1.4.9c.2.2.3.5.2.8-.2.7-.9 1.2-1.6 1.2-2.8 0-5-2.2-5-5 0-.7.5-1.4 1.2-1.6z" fill="currentColor"/></svg>' +
      '<span>اتصل الآن</span></a>';
  document.body.appendChild(wrap);
})();
