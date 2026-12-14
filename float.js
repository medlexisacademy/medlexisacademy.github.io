/* تحميل أحدث نسخة من سكربت الموقع — عشان أي تعديل يوصل من غير ما العميل يعلق على نسخة قديمة */
(function () {
  var v = Math.floor(Date.now() / 300000);
  var s = document.createElement("script");
  s.src = "/float-core.js?v=" + v;
  s.async = false;
  document.head.appendChild(s);
})();
