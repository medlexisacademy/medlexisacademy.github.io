/* الطالب اللي دخل من صفحة الحجز بيدخل على طول، والفورم بس للي جاي من بره */
(function () {
  function go() {
    var m = location.pathname.match(/\/s\/([a-z0-9-]+)\//);
    var KEY = "mdx-act-" + (m ? m[1] : "course");
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { saved = null; }
    if (!saved || !saved.s || !saved.c) return;
    var si = document.querySelector('input[name="serial"]');
    if (!si) return;
    var form = si.form || si.closest("form");
    if (!form) return;
    var ci = form.querySelector('input[name="code"]');
    if (!ci) return;
    si.value = saved.s; ci.value = saved.c;
    var ev;
    try { ev = new Event("submit", { cancelable: true, bubbles: true }); } catch (e) { ev = document.createEvent("Event"); ev.initEvent("submit", true, true); }
    form.dispatchEvent(ev);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(go, 250); });
  else setTimeout(go, 250);
})();
