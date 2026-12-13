/* مكان واحد لأرقام الدفع في الموقع كله.
   مفيش رقم مكتوب جوه أي صفحة. لو الرقم اتغيّر، بيتغيّر هنا وبس.
   لاحقًا (مع نشر السيرفر) الأرقام دي هتتقرأ من السيرفر بدل الملف ده. */
(function () {
  var PAY = {
    instapay: "01211616982",
    vodafone: "01289499878",
    support: "01289499878",
    whatsapp: "201289499878"
  };
  window.MDX_PAY = PAY;
  function apply(root) {
    var host = root || document;
    var els = host.querySelectorAll("[data-pay]");
    for (var i = 0; i < els.length; i++) {
      var v = PAY[els[i].getAttribute("data-pay")];
      if (v) { els[i].textContent = v; els[i].setAttribute("dir", "ltr"); }
    }
    var btns = host.querySelectorAll("[data-copy-pay]");
    for (var j = 0; j < btns.length; j++) {
      var p = PAY[btns[j].getAttribute("data-copy-pay")];
      if (p) btns[j].setAttribute("data-copy", p);
    }
  }
  window.MDX_PAY_APPLY = apply;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { apply(); });
  else apply();
})();
