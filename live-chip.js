/* علامة «لايف» على شريط الكورسات لما يكون فيه محاضرة شغالة */
(function () {
  var API = "https://script.google.com/macros/s/AKfycbxrle0Rpx9pDVc9OVGadc9gTUtUUG8aC8xdd3AOErvmN3Cib_4huSmyPnnU2Amr-Ptc/exec";
  var CSS = "a.nav-course.mx-live{position:relative;background:#b3261e !important;border-color:#b3261e !important;color:#fff !important}" +
    "a.nav-course.mx-live svg{stroke:#fff !important}" +
    "a.nav-course.mx-live .lbl-full,a.nav-course.mx-live .lbl-short{color:#fff !important}" +
    ".mx-live-badge{position:absolute;top:-7px;inset-inline-start:-5px;background:#fff;color:#b3261e;font-size:9px;" +
    "font-weight:800;border-radius:9px;padding:1px 6px;line-height:1.6;box-shadow:0 1px 4px rgba(120,20,20,.25)}";
  var marked = {};

  function style() {
    if (document.getElementById("mx-live-style")) return;
    var st = document.createElement("style");
    st.id = "mx-live-style";
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function chips() { return Array.prototype.slice.call(document.querySelectorAll("a.nav-course")); }

  function courseOf(a) {
    var m = String(a.getAttribute("href") || "").match(/\/s\/([a-z0-9-]+)\//);
    return m ? m[1] : "";
  }

  function clearAll() {
    chips().forEach(function (a) {
      a.classList.remove("mx-live");
      var b = a.querySelector(".mx-live-badge");
      if (b) b.remove();
    });
  }

  function mark(course) {
    chips().forEach(function (a) {
      if (courseOf(a) !== course) return;
      a.classList.add("mx-live");
      if (!a.querySelector(".mx-live-badge")) {
        var b = document.createElement("span");
        b.className = "mx-live-badge";
        b.textContent = "لايف";
        a.appendChild(b);
      }
    });
  }

  function isLive(s, now) {
    if (String(s.state || "") === "live") return true;
    var st = Date.parse(s.starts_at || s.start || "");
    if (isNaN(st)) return false;
    var mins = Number(s.duration_min || 60);
    return now >= st && now <= st + mins * 60000;
  }

  function tick() {
    style();
    fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "schedule", data: {} }) })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        var list = (res && (res.sessions || res.list)) || [];
        var now = Date.now(), live = {};
        list.forEach(function (s) {
          var subj = String(s.subject || s.course || "").trim();
          if (!subj) return;
          if (isLive(s, now)) live[subj] = 1;
        });
        clearAll();
        Object.keys(live).forEach(mark);
      })
      .catch(function () {});
  }

  function start() {
    tick();
    setInterval(tick, 60000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) tick(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
