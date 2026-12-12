/* تنبيه الدفع — بانر مشترك فوق الفوتر في كل الصفحات */
(function () {
  if (document.getElementById("mdx-paywarn")) return;
  if (/\/payment\.html$/.test(location.pathname)) return;
  var base = "/";
  var box = document.createElement("div");
  box.id = "mdx-paywarn";
  box.className = "pay-banner";
  box.setAttribute("role", "note");
  box.innerHTML =
    '<div class="pb-in">حرصًا على أموالك، لا يتم الدفع إلا من ' +
    '<a class="pb-here" href="' + base + 'payment.html">هنا</a>' +
    ' فقط بالأرقام الموجودة في الأكاديمية.</div>';
  var f = document.querySelector("footer");
  if (f && f.parentNode) f.parentNode.insertBefore(box, f);
  else document.body.appendChild(box);
})();
