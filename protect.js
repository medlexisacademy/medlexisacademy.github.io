/* حماية المحاضرات: بصمة متحركة باسم الطالب ورقمه + تقفيل النسخ والتسجيل من المتصفح
   ملاحظة صريحة: اللي بيتعمل هنا تخفيض مخاطرة وردع، مش منع كامل. */
(function () {
  if (window.__mdxProtect) return; window.__mdxProtect = 1;
  var W = "mdx-wm", HIDE = "mdx-veil";

  function ls(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function viewer() {
    var name = ls("mdx-name"), serial = ls("mdx-serial"), phone = ls("mdx-phone") || ls("mdx-mob") || "";
    try {
      var inv = JSON.parse(ls("mdx-inv") || "null");
      if (inv) { name = name || inv.name || inv.invited || ""; serial = serial || inv.serial || ""; phone = phone || inv.phone || ""; }
    } catch (e) {}
    var who = (name || "").trim();
    var id = (phone || serial || "").trim();
    if (!who && !id) return "ميديا ليكسيس";
    if (!who) return id;
    if (!id) return who;
    return (who + " · " + id).slice(0, 48);
  }

  function harden(el) {
    if (!el || el.__mdxHard) return; el.__mdxHard = 1;
    if (el.tagName === "VIDEO") {
      el.setAttribute("controlsList", "nodownload noplaybackrate noremoteplayback");
      el.setAttribute("disablePictureInPicture", "");
      el.setAttribute("playsinline", "");
      el.addEventListener("contextmenu", function (e) { e.preventDefault(); });
      el.addEventListener("dragstart", function (e) { e.preventDefault(); });
      try { el.controls = true; } catch (e) {}
    }
    el.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    el.addEventListener("dragstart", function (e) { e.preventDefault(); });
  }

  function box(el) {
    var host = el.closest && (el.closest(".player") || el.closest(".video-wrap") || el.closest(".card") || el.parentElement);
    if (!host) return null;
    var cs = null; try { cs = getComputedStyle(host); } catch (e) {}
    if (cs && cs.position === "static") host.style.position = "relative";
    return host;
  }

  function watermark(host) {
    if (!host || host.querySelector("." + W)) return;
    var wm = document.createElement("div");
    wm.className = W;
    wm.textContent = viewer();
    wm.style.cssText = "position:absolute;left:12%;top:16%;z-index:5;pointer-events:none;font-family:Cairo,system-ui,sans-serif;font-size:12.5px;font-weight:800;color:#fff;opacity:.34;text-shadow:0 1px 3px rgba(0,0,0,.65);white-space:nowrap;transition:left 2.4s ease,top 2.4s ease,opacity 2.4s ease;user-select:none;";
    host.appendChild(wm);
    var n = 0;
    setInterval(function () {
      if (document.hidden) return;
      n++;
      wm.style.left = (8 + Math.random() * 55) + "%";
      wm.style.top = (10 + Math.random() * 68) + "%";
      wm.style.opacity = (n % 3 === 0) ? ".5" : ".26";
    }, 5000);
    try {
      new MutationObserver(function () { if (!host.contains(wm)) host.appendChild(wm); })
        .observe(host, { childList: true });
    } catch (e) {}
  }

  function veil(host) {
    if (!host || host.querySelector("." + HIDE)) return;
    var v = document.createElement("div");
    v.className = HIDE;
    v.style.cssText = "position:absolute;inset:0;z-index:6;background:#0b1a2b;color:#fff;display:flex;align-items:center;justify-content:center;text-align:center;padding:18px;font-family:Cairo,system-ui,sans-serif;font-size:13px;font-weight:800;line-height:1.8;border-radius:12px;opacity:0;pointer-events:none;transition:opacity .18s;";
    v.innerHTML = "الشاشة اتقفلت — رجّع التاب عشان تكمل<br><span style='font-size:11.5px;opacity:.8'>التسجيل وقت ما الشاشة مقفولة مش هيبان</span>";
    host.appendChild(v);
    return v;
  }

  function scan() {
    var nodes = document.querySelectorAll("video, iframe");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.tagName === "IFRAME") {
        var src = el.getAttribute("src") || "";
        if (!/drive\.google\.com|youtube\.com|youtu\.be|youtube-nocookie/.test(src)) continue;
      }
      var host = box(el);
      if (!host) continue;
      harden(el);
      watermark(host);
      var v = veil(host);
      if (v && !host.__mdxVeilBound) {
        host.__mdxVeilBound = 1;
        var on = function (onOff) { v.style.opacity = onOff ? "1" : "0"; v.style.pointerEvents = onOff ? "auto" : "none"; };
        host.__mdxVeil = on;
      }
    }
  }

  function bindGlobal() {
    function cover(onOff) {
      var vs = document.querySelectorAll("." + HIDE);
      for (var i = 0; i < vs.length; i++) {
        vs[i].style.opacity = onOff ? "1" : "0";
        vs[i].style.pointerEvents = onOff ? "auto" : "none";
      }
      if (onOff) {
        var vids = document.querySelectorAll("video");
        for (var j = 0; j < vids.length; j++) { try { vids[j].pause(); } catch (e) {} }
      }
    }
    document.addEventListener("visibilitychange", function () { cover(document.hidden); });
    window.addEventListener("blur", function () { cover(true); });
    window.addEventListener("focus", function () { cover(false); });
    document.addEventListener("selectstart", function (e) {
      var t = e.target;
      if (t && t.closest && t.closest("video, .player, iframe")) e.preventDefault();
    });
  }

  function run() { try { scan(); } catch (e) {} }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
  setTimeout(run, 800); setTimeout(run, 2200); setTimeout(run, 4500);
  bindGlobal();
  try {
    new MutationObserver(function () { run(); }).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
})();
