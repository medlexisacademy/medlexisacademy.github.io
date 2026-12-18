/* أكاديمية ميدليكسيس — أرقام الطالب في صفحة الكورس */
(function () {
  var API = window.MEDLEXIS_API || "";
  var box = document.querySelector('.course-stats[data-live="1"]');
  if (!box || !API) return;
  function tile(k) { return box.querySelector('[data-stat="' + k + '"]'); }
  var raw = null;
  try { raw = JSON.parse(localStorage.getItem("mdx_stu") || "null"); } catch (e) {}
  if (!raw || !raw.serial || !raw.code) { box.style.display = "none"; return; }
      if (tile("hours")) tile("hours").textContent = "0";
      if (tile("present")) tile("present").textContent = "0";
      if (tile("absent")) tile("absent").textContent = "0";
  fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action: "myday", data: { serial: raw.serial, code: raw.code } }) })
    .then(function (r) { return r.json(); })
    .then(function (res) {
      if (!res || !res.ok) return;
      var h = res.hours || {}, hi = res.history || {};
      if (tile("hours")) tile("hours").textContent = h.total ? (Math.round((h.done || 0) * 10) / 10) + " / " + h.total : "0";
      if (tile("present")) tile("present").textContent = String((hi.present || 0) + (hi.late || 0));
      if (tile("absent")) tile("absent").textContent = String(hi.absent || 0);
    }).catch(function () {});
})();
