/* أكاديمية ميدليكسيس — أحداث القياس (GA4) */
(function () {
  function g() { if (window.gtag) window.gtag.apply(null, arguments); }
  var page = (location.pathname.split("/").pop() || "index.html");
  if (page === "level1.html") g("event", "view_level1", { level: "1" });
  if (page === "level2.html") g("event", "view_level2", { level: "2" });
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a") : null;
    if (!a) return;
    var h = a.getAttribute("href") || "";
    if (h.indexOf("buy.html") > -1) g("event", "click_buy", { page: page });
    else if (h.indexOf("tel:") === 0) g("event", "click_call", { page: page });
    else if (h.indexOf("wa.me") > -1) g("event", "click_whatsapp", { page: page });
  }, true);
  document.addEventListener("change", function (e) {
    if (e.target && e.target.id === "certificate") {
      var lv = document.getElementById("level");
      g("event", "add_certificate", { on: e.target.checked ? 1 : 0, level: lv ? lv.value : "" });
    }
  }, true);
  window.mdxEvent = g;
})();
