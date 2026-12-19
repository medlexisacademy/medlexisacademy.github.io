/* إعلان الحصة القادمة — كارت في النبذة + إعلان بيطلع من تحت */
(function () {
  "use strict";
  var API = "https://script.google.com/macros/s/AKfycbydhYa1sPsYDi89qAohWTzE25PsGriDT4gBvF93twxPm5KmS_RQmrBks9C87ZpeaKXzZA/exec";
  var AR = "٠١٢٣٤٥٦٧٨٩";
  var MO = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];

  function key() {
    var p = location.pathname;
    var m = p.match(/^\/s\/([a-z0-9-]+)(\/|\/index\.html)$/);
    if (m) return m[1];
    if (p === "/s/medical-translation/course.html") return "medical-translation";
    return "";
  }
  function ar(v) { return String(v).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function dtxt(d) {
    var p = String(d || "").split("-");
    if (p.length !== 3) return String(d || "");
    return ar(Number(p[2])) + " " + (MO[Number(p[1]) - 1] || "") + " " + ar(p[0]);
  }
  function ttxt(t) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(t || "");
    if (!m) return "";
    var h = +m[1], ap = h < 12 ? "ص" : "م", hh = h % 12;
    if (hh === 0) hh = 12;
    return ar(hh) + ":" + ar(m[2]) + " " + ap;
  }
  function css() {
    if (document.getElementById("mdx-nl-css")) return;
    var s = document.createElement("style");
    s.id = "mdx-nl-css";
    s.textContent = ".mdx-nl{margin:12px 0 0;background:#0d2f4f;border:1px solid #12406b;border-radius:14px;padding:12px 14px;color:#fff}" +
      ".mdx-nl b{display:block;font-size:12.5px;font-weight:800;color:#cfe0f2;margin-bottom:3px}" +
      ".mdx-nl span{font-size:15px;font-weight:800;line-height:1.7}" +
      ".mdx-nl i{display:block;font-style:normal;font-size:12px;color:#b9d1e8;margin-top:3px}" +
      ".mdx-nl-toast{position:fixed;right:12px;left:12px;bottom:14px;z-index:9999;background:#0d2f4f;border:1px solid #12406b;border-radius:16px;padding:13px 15px;color:#fff;box-shadow:0 18px 40px -18px rgba(10,27,43,.7);transform:translateY(180%);transition:transform .45s ease;max-width:560px;margin:0 auto}" +
      ".mdx-nl-toast.on{transform:translateY(0)}" +
      ".mdx-nl-toast b{display:block;font-size:11.5px;color:#cfe0f2;font-weight:800;margin-bottom:2px}" +
      ".mdx-nl-toast span{font-size:15px;font-weight:800;display:block;line-height:1.7}" +
      ".mdx-nl-toast i{font-style:normal;font-size:11.5px;color:#b9d1e8}" +
      ".mdx-nl-x{position:absolute;top:6px;left:8px;background:transparent;border:0;color:#9fbcd8;font-size:20px;line-height:1;padding:4px}";
    document.head.appendChild(s);
  }
  function inner(nl) {
    return '<b>الحصة القادمة</b><span>' + dtxt(nl.date) + ' · ' + ttxt(nl.time) + '</span>' + (nl.title ? '<i>' + nl.title + '</i>' : '');
  }
  function putCard(nl) {
    if (document.getElementById("mdx-nl-card")) return;
    var host = document.getElementById("mig") || document.querySelector("main");
    if (!host) return;
    var d = document.createElement("div");
    d.className = "mdx-nl";
    d.id = "mdx-nl-card";
    d.innerHTML = inner(nl);
    host.insertBefore(d, host.firstChild);
  }
  function putToast(nl) {
    if (document.getElementById("mdx-nl-toast")) return;
    var t = document.createElement("div");
    t.className = "mdx-nl-toast";
    t.id = "mdx-nl-toast";
    t.style.position = "fixed";
    t.innerHTML = '<button class="mdx-nl-x" type="button" aria-label="إغلاق">×</button>' + inner(nl);
    document.body.appendChild(t);
    var off = function () { t.classList.remove("on"); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 600); };
    t.querySelector(".mdx-nl-x").addEventListener("click", off);
    setTimeout(function () { t.classList.add("on"); }, 900);
    setTimeout(off, 21000);
  }
  function run() {
    var k = key();
    if (!k) return;
    css();
    fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, cache: "no-store", body: JSON.stringify({ action: "public" }) })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res || !res.ok) return;
        var row = null;
        (res.rows || []).forEach(function (x) { if (x.course === k) row = x; });
        if (!row || !row.nextLecture) return;
        putCard(row.nextLecture);
        var seen = false;
        try { seen = sessionStorage.getItem("mdx-nl-" + k) === "1"; } catch (e) {}
        if (!seen) {
          putToast(row.nextLecture);
          try { sessionStorage.setItem("mdx-nl-" + k, "1"); } catch (e) {}
        }
      })
      .catch(function () {});
  }
  function lecBtn() {
    if (document.getElementById("mdx-lect-btn")) return true;
    var row = document.querySelector(".mdx-back-row");
    if (!row) return false;
    row.style.setProperty("display", "flex", "important");
    row.style.setProperty("align-items", "center", "important");
    row.style.setProperty("justify-content", "space-between", "important");
    row.style.setProperty("gap", "10px", "important");
    var a = document.createElement("a");
    a.id = "mdx-lect-btn";
    a.href = "/lecturer-console.html";
    a.textContent = "لوحة تحكم المحاضر";
    a.style.cssText = "display:inline-flex;align-items:center;gap:6px;margin:0;padding:6px 12px;border-radius:999px;background:#0d2f4f;color:#fff;font-weight:800;font-size:13px;text-decoration:none;white-space:nowrap;box-shadow:0 2px 6px rgba(13,47,79,.18)";
    row.appendChild(a);
    return true;
  }
  function lecBtnTry(n) {
    if (lecBtn()) return;
    if (n <= 0) return;
    setTimeout(function () { lecBtnTry(n - 1); }, 500);
  }
  window.mdxNextLecture = run;
  setTimeout(run, 600);
  setTimeout(function () { lecBtnTry(10); }, 300);
})();
