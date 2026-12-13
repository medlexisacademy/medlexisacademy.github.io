/* ملفات المحاضرة اللي الأكاديمية نزّلتها بتظهر في العمود الشمال */
(function () {
  var API = "https://script.google.com/macros/s/AKfycbxrle0Rpx9pDVc9OVGadc9gTUtUUG8aC8xdd3AOErvmN3Cib_4huSmyPnnU2Amr-Ptc/exec";
  var box = document.getElementById("lg-files");
  if (!box) return;
  var m = location.pathname.match(/\/s\/([a-z0-9-]+)\//);
  var course = m ? m[1] : "";
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  fetch(API, {
    method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action: "materials", data: { subject: course } })
  }).then(function (r) { return r.json(); }).then(function (res) {
    var list = (res && (res.files || res.items || res.materials)) || [];
    if (!list.length) return;
    var html = "";
    for (var i = 0; i < list.length; i++) {
      var f = list[i];
      var url = f.url || f.view || f.download || "";
      if (!url) continue;
      html += '<p style="margin:0 0 8px;"><a class="btn btn-outline btn-sm" href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(f.title || f.name || "ملف المحاضرة") + '</a></p>';
    }
    if (html) box.innerHTML = html;
  }).catch(function () {});
})();
