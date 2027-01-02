/* سجل الزيارات: مرة واحدة في الجلسة، بيبعت IP + المدينة + نوع الجهاز للوحة */
(function () {
  if (window.__mdxVLog) return; window.__mdxVLog = 1;
  try { if (sessionStorage.getItem("mdx-vlog")) return; } catch (e) {}
  var API = window.MEDLEXIS_API || "";
  if (!API) return;

  function device() {
    var u = navigator.userAgent || "";
    var t = /iPhone/i.test(u) ? "آيفون" : /iPad/i.test(u) ? "آيباد" : /Android/i.test(u) ? "أندرويد" : /Windows/i.test(u) ? "ويندوز" : /Macintosh|Mac OS X/i.test(u) ? "ماك" : /Linux/i.test(u) ? "لينكس" : "جهاز";
    var b = /Edg\//i.test(u) ? "إيدج" : /CriOS|Chrome/i.test(u) ? "كروم" : /Firefox|FxiOS/i.test(u) ? "فايرفوكس" : /Safari/i.test(u) ? "سفاري" : "";
    var m = /Android|iPhone|iPad|iPod|Mobile/i.test(u) ? "موبايل" : "كمبيوتر";
    return (t + (b ? " · " + b : "") + " · " + m).slice(0, 58);
  }
  function who() {
    var n = "", s = "";
    try { n = localStorage.getItem("mdx-name") || ""; s = localStorage.getItem("mdx-serial") || ""; } catch (e) {}
    try {
      var inv = JSON.parse(localStorage.getItem("mdx-inv") || "null");
      if (inv) { n = n || inv.invited || inv.name || ""; s = s || inv.serial || ""; }
    } catch (e) {}
    return (n ? n + (s ? " · " + s : "") : s).slice(0, 58);
  }
  function send(geo) {
    geo = geo || {};
    var payload = {
      action: "visit",
      data: {
        ip: String(geo.ip || "").slice(0, 45),
        city: String(geo.city || "").slice(0, 60),
        country: String(geo.country_name || geo.country || "").slice(0, 60),
        device: device(),
        page: (location.pathname + (location.hash ? "" : "")).slice(0, 120),
        who: who(),
        ua: (navigator.userAgent || "").slice(0, 200)
      }
    };
    try { sessionStorage.setItem("mdx-vlog", "1"); } catch (e) {}
    try {
      fetch(API, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
  }
  function geo() {
    var done = false;
    var t = setTimeout(function () { if (!done) { done = true; send({}); } }, 3500);
    try {
      fetch("https://ipapi.co/json/", { cache: "no-store" })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (done) return; done = true; clearTimeout(t); send(j || {}); })
        .catch(function () {
          fetch("https://api.ipify.org?format=json")
            .then(function (r) { return r.json(); })
            .then(function (j) { if (done) return; done = true; clearTimeout(t); send({ ip: (j && j.ip) || "" }); })
            .catch(function () { if (done) return; done = true; clearTimeout(t); send({}); });
        });
    } catch (e) { if (!done) { done = true; clearTimeout(t); send({}); } }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(geo, 500); });
  else setTimeout(geo, 500);
})();
