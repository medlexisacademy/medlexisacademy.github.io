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

/* ===== أيقونات طرق الدفع: صغيرة، موحدة، في صف واحد ===== */
(function () {
  var VF = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="flex:0 0 auto;"><circle cx="12" cy="12" r="11" fill="#e60000"/><path d="M7 7.6h3.1c2.6 0 4.3 1.4 4.3 3.6 0 2.1-1.6 3.5-3.9 3.5H8.7v2.1H7V7.6zm1.7 1.5v4.1h1.2c1.4 0 2.3-.8 2.3-2.1 0-1.2-.8-2-2.2-2H8.7z" fill="#fff"/><circle cx="16.6" cy="15.4" r="1.6" fill="#fff"/></svg>';
  var IP = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="flex:0 0 auto;"><rect x="1" y="1" width="22" height="22" rx="6" fill="#12357a"/><path d="M7 17.2V6.8h3.6a3.4 3.4 0 0 1 0 6.8h-1.7v3.6H7zm1.9-5.2h1.5a1.6 1.6 0 0 0 0-3.2h-1.5v3.2z" fill="#fff"/><circle cx="16.6" cy="15.4" r="1.5" fill="#39c6b5"/></svg>';
  function chip(svg, name, color) {
    return '<span style="display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px 0 6px;border:1px solid #dde8f5;border-radius:999px;background:#fff;font-size:12px;font-weight:800;color:' + color + ';line-height:1;white-space:nowrap;">' + svg + '<span>' + name + '</span></span>';
  }
  function run() {
    if (document.querySelector(".mdx-payicons")) return;
    var host = document.querySelector("[data-pay]");
    if (!host) return;
    var num = host.closest(".num") || host;
    var row = document.createElement("div");
    row.className = "mdx-payicons";
    row.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0 2px;";
    row.innerHTML = chip(VF, "فودافون كاش", "#c62828") + chip(IP, "إنستاباي", "#12357a");
    if (num && num.parentNode) num.parentNode.insertBefore(row, num);
  }
  run();
  [500, 1200, 2500, 4000].forEach(function (ms) { setTimeout(run, ms); });
})();
