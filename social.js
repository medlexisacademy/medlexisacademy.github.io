/* ============================================================
   حسابات الأكاديمية — حط الروابط الخمسة هنا وبس
   ============================================================ */
window.MDX_SOCIAL = {
  facebook:  "https://www.facebook.com/profile.php?id=100064192116522",   /* رابط صفحة الفيسبوك */
  tiktok:    "",   /* رابط حساب تيك توك */
  instagram: "",   /* رابط حساب إنستجرام */
  linkedin:  "",   /* رابط صفحة لينكد إن */
  youtube:   "https://www.youtube.com/@medlexisacademy"    /* رابط القناة */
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
      var cur = a.getAttribute("href");
      if (!cur || cur === "#") {
        a.removeAttribute("href");
        a.removeAttribute("target");
        a.setAttribute("aria-disabled", "true");
      }
      a.classList.remove("on");
    }
  });
})();
