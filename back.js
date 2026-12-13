/* سهم رجوع في أول كل صفحة: بيرجع للصفحة اللي قبلها، ولو مفيش تاريخ بيرجع للكورس أو الرئيسية */
(function () {
  function go(e) {
    if (e) e.preventDefault();
    try { if (window.history.length > 1) { window.history.back(); return; } } catch (err) {}
    var m = location.pathname.match(/\/s\/([a-z0-9-]+)\//);
    location.href = m ? ("/s/" + m[1] + "/details.html") : "/";
  }
  function paint() {
    if (document.getElementById("mdx-back")) return;
    var a = document.createElement("a");
    a.id = "mdx-back";
    a.className = "mdx-back";
    a.href = "#";
    a.setAttribute("aria-label", "رجوع");
    a.innerHTML = '<span aria-hidden="true" style="font-size:15px;line-height:1;">→</span><span>رجوع</span>';
    a.addEventListener("click", go);
    var host = document.querySelector("main") || document.body;
    var row = document.createElement("div");
    row.className = "mdx-back-row";
    row.appendChild(a);
    host.insertBefore(row, host.firstChild);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", paint);
  else paint();
})();
