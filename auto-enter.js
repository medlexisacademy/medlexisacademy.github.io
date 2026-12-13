/* الطالب اللي دخل من صفحة الحجز بيدخل على طول، والفورم بس للي جاي من بره */
(function () {
  var API = "https://script.google.com/macros/s/AKfycbxrle0Rpx9pDVc9OVGadc9gTUtUUG8aC8xdd3AOErvmN3Cib_4huSmyPnnU2Amr-Ptc/exec";
  var m = location.pathname.match(/\/s\/([a-z0-9-]+)\//);
  var course = m ? m[1] : "course";
  var KEY = "mdx-act-" + course;

  function esc(s) { return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  function hideGate() {
    var si = document.querySelector('input[name="serial"]');
    if (!si) return null;
    var form = si.form || si.closest("form");
    if (!form) return null;
    var card = form.closest(".card") || form.parentNode;
    var sec = card ? (card.closest("section") || card) : null;
    if (sec) sec.hidden = true;
    return { form: form, card: card };
  }

  function pdfPanel() {
    var out = document.getElementById("lg-out");
    if (!out || document.getElementById("lg-pdf")) return;
    fetch(API, {
      method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "materials", data: { subject: course } })
    }).then(function (r) { return r.json(); }).then(function (res) {
      var list = (res && (res.files || res.items || res.materials)) || [];
      if (!list.length) return;
      var f = list[0];
      var url = f.url || f.view || f.download || "";
      if (!url) return;
      var box = document.createElement("div");
      box.id = "lg-pdf";
      box.className = "card";
      box.style.cssText = "margin-top:10px;";
      box.innerHTML = '<h2 style="font-size:15px;">ملف المحاضرة<span class="h-en">Lecture PDF</span></h2>' +
        '<p class="muted" style="margin:0 0 10px;">' + esc(f.title || f.name || "ملف المحاضرة") + '</p>' +
        '<a class="btn ok wide" href="' + esc(url) + '" target="_blank" rel="noopener">نزّل الملف</a>';
      out.parentNode.insertBefore(box, out.nextSibling);
    }).catch(function () {});
  }

  function go() {
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { saved = null; }
    if (!saved || !saved.s || !saved.c) return;
    var g = hideGate();
    if (!g) return;
    var ci = g.form.querySelector('input[name="code"]');
    if (!ci) return;
    g.form.querySelector('input[name="serial"]').value = saved.s;
    ci.value = saved.c;
    var ev;
    try { ev = new Event("submit", { cancelable: true, bubbles: true }); } catch (e) { ev = document.createEvent("Event"); ev.initEvent("submit", true, true); }
    g.form.dispatchEvent(ev);
    var zn = document.getElementById("lg-zname");
    if (zn) zn.textContent = saved.s + " " + saved.c;
    var who = document.getElementById("lg-who");
    var mn = document.getElementById("lg-myname"), mc = document.getElementById("lg-mycode");
    if (who && mn && mc) {
      mn.textContent = (saved.n || "") || "";
      mc.textContent = saved.c || "";
      who.hidden = false;
    }
    setTimeout(pdfPanel, 1500);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(go, 250); });
  else setTimeout(go, 250);
})();
