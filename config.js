window.MEDLEXIS_API = "https://script.google.com/macros/s/AKfycbz497mByYG-NrvqE9C74ceRau3qRDDCFI5zAjNGIlg7xRRd65och-Bt6Fqd4WGIWXab/exec";
window.MEDLEXIS_AUTH = "https://script.google.com/macros/s/AKfycbz497mByYG-NrvqE9C74ceRau3qRDDCFI5zAjNGIlg7xRRd65och-Bt6Fqd4WGIWXab/exec?auth=1";

document.addEventListener("click", function (e) {
  var b = e.target && e.target.closest ? e.target.closest("[data-copy]") : null;
  if (!b) return;
  e.preventDefault();
  var v = b.getAttribute("data-copy");
  var done = function () { var t = b.getAttribute("data-label") || b.textContent; b.textContent = "تم النسخ"; setTimeout(function () { b.textContent = t; }, 1500); };
  if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(v).then(done).catch(function () {}); }
  else { var ta = document.createElement("textarea"); ta.value = v; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (err) {} document.body.removeChild(ta); }
});
