/* حضور الطالب وغيابه وساعاته على صفحة اللايف */
(function () {
  var API = "https://script.google.com/macros/s/AKfycbxrle0Rpx9pDVc9OVGadc9gTUtUUG8aC8xdd3AOErvmN3Cib_4huSmyPnnU2Amr-Ptc/exec";

  function creds() {
    var out = null, pref = null;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i), v = localStorage.getItem(k);
        if (!v || v.charAt(0) !== "{") continue;
        var o = null;
        try { o = JSON.parse(v); } catch (e) { continue; }
        var ser = o.serial || o.s, cod = o.code || o.c;
        if (!ser || !cod) continue;
        var c = { serial: ser, code: cod, device: o.d || o.device || "" };
        if (/^mdx[-_]stu/.test(k)) pref = c; else out = c;
      }
    } catch (e) {}
    return pref || out;
  }

  function mount(data) {
    var anchor = document.getElementById("lg-sched");
    var card = anchor ? anchor.closest(".card") : null;
    if (!card || !card.parentNode || document.getElementById("att-card")) return;
    var h = data.history || {}, hr = data.hours || {};
    var box = document.createElement("div");
    box.id = "att-card";
    box.className = "card";
    box.innerHTML =
      '<h2>غيابك وحضورك</h2>' +
      '<p style="margin:0 0 8px;font-weight:800;color:#0d2f4f;">حضرت: ' + Number(h.present || 0) + ' · اتأخرت: ' + Number(h.late || 0) + ' · غيبت: ' + Number(h.absent || 0) + '</p>' +
      '<p class="muted" style="margin:0;">ساعاتك: ' + Number(hr.done || 0) + ' من ' + Number(hr.total || 0) + ' ساعة · فاضل ' + Number(hr.left || 0) + ' ساعة</p>';
    card.parentNode.insertBefore(box, card.nextSibling);
  }

  function go() {
    var c = creds();
    if (!c) return;
    fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "myday", data: { serial: c.serial, code: c.code, device: c.device, ua: navigator.userAgent } }) })
      .then(function (r) { return r.json(); })
      .then(function (res) { if (res && res.ok) mount(res); })
      .catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(go, 1400); });
  else setTimeout(go, 1400);
})();
