/* شريط أيقونات صغير ثابت على شمال كل صفحة: الدعم الفني + تواصل مع الإدارة + احجز مكانك
   في ممر فاضي مخصص له (مش فوق المحتوى)، ويتطوى لتاب صغير بضغطة السهم. */
(function () {
  if (document.getElementById("mdx-float")) return;
  var base = "/";
  var ico = {
    help: '<path d="M4 13v-1a8 8 0 0 1 16 0v1" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><rect x="2.5" y="12.5" width="4" height="6" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/><rect x="17.5" y="12.5" width="4" height="6" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M19.5 18.5v.5a2.5 2.5 0 0 1-2.5 2.5h-3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
    wa: '<path d="M12 2.6a9.3 9.3 0 0 0-7.9 14.2L3 21.4l4.8-1.1A9.3 9.3 0 1 0 12 2.6z" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M8.6 7.9c.3-.1.6 0 .8.3l.9 1.4c.1.2.1.4 0 .6l-.5.6c.5 1 1.4 1.9 2.4 2.4l.6-.5c.2-.1.4-.1.6 0l1.4.9c.2.2.3.5.2.8-.2.7-.9 1.2-1.6 1.2-2.8 0-5-2.2-5-5 0-.7.5-1.4 1.2-1.6z" fill="currentColor"/>',
    pay: '<rect x="2.5" y="5" width="19" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M2.5 10h19" stroke="currentColor" stroke-width="1.9"/>'
  };
  var wrap = document.createElement("div");
  wrap.id = "mdx-float";
  wrap.className = "float-actions";
  wrap.innerHTML =
    '<a class="fa-me" href="' + base + 'my.html" title="حسابي" aria-label="حسابي">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4.5 20.5c0-4 3.4-6 7.5-6s7.5 2 7.5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      '<span>حسابي</span></a>' +
    '<button type="button" class="fa-fold" aria-label="إخفاء أو إظهار الأزرار" title="إخفاء/إظهار">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
    '</button>' +
    '<div class="fa-stack">' +
      '<a class="fa fa-help" href="' + base + 'support.html" aria-label="الدعم الفني" title="الدعم الفني">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true">' + ico.help + '</svg></a>' +
      '<a class="fa fa-wa" href="https://wa.me/201289499878" target="_blank" rel="noopener" aria-label="تواصل الآن مع الإدارة" title="تواصل الآن مع الإدارة">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true">' + ico.wa + '</svg></a>' +
      '<a class="fa fa-pay" href="' + base + 'payment.html" aria-label="احجز مكانك" title="احجز مكانك">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true">' + ico.pay + '</svg></a>' +
    '</div>';
  document.body.appendChild(wrap);

  function place() {
    var head = document.querySelector(".site-head");
    var bottom = head ? head.getBoundingClientRect().bottom : 130;
    wrap.style.top = Math.round(Math.max(8, bottom + 12)) + "px";
  }
  window.addEventListener("resize", place);
  window.addEventListener("load", place);
  place();
  wrap.querySelector(".fa-fold").addEventListener("click", function () {
    wrap.classList.toggle("collapsed");
  });
  function gate() {
    var signed = false;
    try {
      if (window.MDX_SESSION && window.MDX_SESSION.signedIn) signed = window.MDX_SESSION.signedIn();
      if (!signed) {
        var s = JSON.parse(localStorage.getItem("mdx_stu") || localStorage.getItem("mdx-stu") || "null");
        signed = !!(s && s.serial && s.code);
      }
    } catch (e) {}
    wrap.classList.toggle("student", signed);
  }
  gate();
  window.addEventListener("storage", gate);
})();
