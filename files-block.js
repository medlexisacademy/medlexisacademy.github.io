/* ملفات المحاضرة: بتنزل من السيرفر للطالب اللي فتح الحصة، وكل ملف بيتحمّل بضغطة.
   الرفع بيظهر بس لما السيرفر يكون جاهز يستقبل — عشان مفيش صندوق بيدّي وعد فاضي. */
(function () {
  var API = window.MEDLEXIS_API || "https://script.google.com/macros/s/AKfycbxrle0Rpx9pDVc9OVGadc9gTUtUUG8aC8xdd3AOErvmN3Cib_4huSmyPnnU2Amr-Ptc/exec";
  var box = document.getElementById("lg-files");
  if (!box) return;
  var m = location.pathname.match(/\/s\/([a-z0-9-]+)\//);
  var course = m ? m[1] : "";
  var upBox = document.getElementById("lg-up"), upFile = document.getElementById("lg-up-file"),
      upGo = document.getElementById("lg-up-go"), upMsg = document.getElementById("lg-up-msg"),
      upNote = document.getElementById("lg-up-note");

  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function post(action, data) {
    return fetch(API, {
      method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: action, data: data || {} })
    }).then(function (r) { return r.json(); });
  }
  function sess() {
    try { return (window.MDX_SESSION && window.MDX_SESSION.get) ? window.MDX_SESSION.get() : null; } catch (e) { return null; }
  }
  function kind(name) {
    var s = String(name || "").toLowerCase();
    if (/\.docx?$/.test(s)) return "Word";
    if (/\.pdf$/.test(s)) return "PDF";
    if (s.indexOf(".doc") > -1) return "Word";
    if (s.indexOf(".pdf") > -1) return "PDF";
    return "ملف";
  }
  function render(list) {
    if (!list || !list.length) return false;
    var html = "";
    for (var i = 0; i < list.length; i++) {
      var f = list[i] || {};
      var dl = f.download || f.url || "";
      if (!dl) continue;
      var nm = f.title || f.name || "ملف المحاضرة";
      html += '<div class="lg-file"><div class="lg-file-t"><b>' + esc(nm) + '</b>' +
        '<span class="lg-file-f">' + kind(nm + " " + dl) + '</span></div>' +
        '<a class="btn btn-outline btn-sm lg-dl" href="' + esc(dl) + '" target="_blank" rel="noopener" download>حمّل الملف</a></div>';
    }
    if (!html) return false;
    box.innerHTML = html;
    return true;
  }
  function load() {
    var s = sess();
    if (!s || !s.serial || !s.code) return;
    post("materials", { serial: s.serial, code: s.code, subject: course }).then(function (res) {
      if (!res || !res.ok) return;
      if (!render(res.files || [])) {
        box.innerHTML = '<p class="muted" style="margin:0;">مفيش ملفات نزلت للمحاضرة دي لسه.</p>';
      }
    }).catch(function () {});
  }
  window.MDX_FILES_LOAD = load;
  load();
  window.addEventListener("storage", load);

  function say(t, bad) {
    if (!upMsg) return;
    upMsg.className = "form-status show" + (bad ? " error" : "");
    upMsg.textContent = t;
  }

  /* الرفع: بنسأل السيرفر الأول، ولو مش جاهز ما بنعرضش صندوق رفع */
  function probe() {
    post("materialup", { probe: true }).then(function (res) {
      if (!res || (res.ok === false && (res.error === "unknown" || res.error === "notfound"))) return;
      if (upBox) { upBox.hidden = false; if (upNote) upNote.style.display = "none"; }
    }).catch(function () {});
  }
  probe();

  if (upGo) upGo.addEventListener("click", function () {
    var f = upFile && upFile.files && upFile.files[0];
    if (!f) { say("اختار الملف الأول.", true); return; }
    var nm = String(f.name || "");
    if (!/\.(pdf|doc|docx)$/i.test(nm)) { say("الملف لازم يكون PDF أو Word.", true); return; }
    if (f.size > 9 * 1024 * 1024) { say("الملف كبير — خليه أقل من 9 ميجا.", true); return; }
    var s = sess() || {};
    if (!s.serial || !s.code) { say("افتح الحصة الأول بعدين ارفع ملفك.", true); return; }
    say("بنرفع الملف...");
    upGo.disabled = true;
    var fr = new FileReader();
    fr.onload = function () {
      post("materialup", { serial: s.serial, code: s.code, subject: course, name: nm, base64: String(fr.result || "") })
        .then(function (res) {
          upGo.disabled = false;
          if (res && res.ok) {
            say("تم رفع الملفات");
            if (upFile) upFile.value = "";
            load();
          } else {
            say(res && res.error === "limit" ? "رفعت ملف النهارده خلاص. الباقي بكرة." : "الرفع ما تمّش. جرّب تاني.", true);
          }
        }).catch(function () { upGo.disabled = false; say("النت مش واصل. جرّب تاني.", true); });
    };
    fr.readAsDataURL(f);
  });
})();
