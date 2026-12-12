/* ============================================================
   حسابات الأكاديمية — حط الروابط الخمسة هنا وبس
   ============================================================ */
window.MDX_SOCIAL = {
  facebook:  "",   /* رابط صفحة الفيسبوك */
  tiktok:    "",   /* رابط حساب تيك توك */
  instagram: "",   /* رابط حساب إنستجرام */
  linkedin:  "",   /* رابط صفحة لينكد إن */
  youtube:   ""    /* رابط القناة */
};
(function () {
  var map = window.MDX_SOCIAL || {};
  document.querySelectorAll("[data-soc]").forEach(function (a) {
    var url = map[a.getAttribute("data-soc")] || "";
    if (url) {
      a.setAttribute("href", url);
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener");
      a.classList.add("on");
    } else {
      a.removeAttribute("href");
      a.removeAttribute("target");
      a.setAttribute("aria-disabled", "true");
      a.classList.remove("on");
    }
  });
})();
