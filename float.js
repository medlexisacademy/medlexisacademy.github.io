/* أزرار عائمة في كل صفحة: الدعم الفني + تواصل الآن مع الإدارة + احجز مكانك
   كبيرة في الرئيسية، أصغر في باقي الصفحات، وقابلة للاختفاء بضغطة */
(function () {
  if (document.getElementById("mdx-float")) return;
  var base = "/";
  var home = /^\/(index\.html)?$/.test(location.pathname);

  var wrap = document.createElement("div");
  wrap.id = "mdx-float";
  wrap.className = "float-actions" + (home ? "" : " sm");
  wrap.innerHTML =
    '<button type="button" class="fa-hide" aria-label="إخفاء الأزرار" title="إخفاء">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
    '</button>' +
    '<a class="fa fa-help" href="' + base + 'support.html" aria-label="الدعم الفني">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13v-1a8 8 0 0 1 16 0v1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><rect x="2.5" y="12.5" width="4" height="6" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="17.5" y="12.5" width="4" height="6" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M19.5 18.5v.5a2.5 2.5 0 0 1-2.5 2.5h-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' +
      '<span>الدعم الفني</span></a>' +
    '<a class="fa fa-wa" href="https://wa.me/201289499878" target="_blank" rel="noopener" aria-label="تواصل الآن مع الإدارة">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6a9.3 9.3 0 0 0-7.9 14.2L3 21.4l4.8-1.1A9.3 9.3 0 1 0 12 2.6z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.6 7.9c.3-.1.6 0 .8.3l.9 1.4c.1.2.1.4 0 .6l-.5.6c.5 1 1.4 1.9 2.4 2.4l.6-.5c.2-.1.4-.1.6 0l1.4.9c.2.2.3.5.2.8-.2.7-.9 1.2-1.6 1.2-2.8 0-5-2.2-5-5 0-.7.5-1.4 1.2-1.6z" fill="currentColor"/></svg>' +
      '<span>تواصل الآن مع الإدارة</span></a>' +
    '<a class="fa fa-pay" href="' + base + 'payment.html" aria-label="احجز مكانك">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M2.5 10h19" stroke="currentColor" stroke-width="1.9"/></svg>' +
      '<span>احجز مكانك</span></a>';
  document.body.appendChild(wrap);

  var tab = document.createElement("button");
  tab.type = "button";
  tab.className = "float-tab";
  tab.setAttribute("aria-label", "إظهار الأزرار");
  tab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:22px;height:22px"><path d="m6 15 6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.body.appendChild(tab);

  var mobile = function () { return window.matchMedia("(max-width:760px)").matches; };
  function fit() {
    if (!mobile()) { document.body.style.paddingBottom = ""; return; }
    var h = wrap.classList.contains("is-hidden") ? 0 : wrap.getBoundingClientRect().height;
    document.body.style.paddingBottom = (h ? h + 18 : 26) + "px";
  }
  function place() {
    if (!mobile()) { tab.style.top = ""; tab.style.left = ""; return; }
    var nav = document.querySelector(".nav.course-row");
    var bottom = nav ? nav.getBoundingClientRect().bottom : 130;
    tab.style.top = Math.round(bottom + 8) + "px";
    tab.style.left = "8px";
  }
  function setHidden(v) {
    wrap.classList.toggle("is-hidden", v);
    tab.classList.toggle("show", v);
    try { localStorage.setItem("mdx_float_hidden", v ? "1" : "0"); } catch (e) {}
    fit(); place();
  }
  wrap.querySelector(".fa-hide").addEventListener("click", function (e) { e.preventDefault(); setHidden(true); });
  tab.addEventListener("click", function () { setHidden(false); });
  window.addEventListener("resize", function () { fit(); place(); });

  var saved = "0";
  try { saved = localStorage.getItem("mdx_float_hidden") || "0"; } catch (e) {}
  setHidden(saved === "1");
  window.addEventListener("load", function () { fit(); place(); });
})();
