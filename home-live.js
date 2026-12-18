/* ميدليكسيس — إعلان الحصة المباشرة على الصفحة الرئيسية (بدون أي لينك للطالب) */
(function () {
  "use strict";
  var API = "https://script.google.com/macros/s/AKfycbydhYa1sPsYDi89qAohWTzE25PsGriDT4gBvF93twxPm5KmS_RQmrBks9C87ZpeaKXzZA/exec";
  var LIVE_MS = 30 * 60000, BREAK_MS = 5 * 60000;
  var CSS = [
    ".mdx-home-live{background:#0d2f4f;border-radius:16px;padding:14px;margin:0 0 14px;color:#fff}",
    ".mdx-home-live .hl-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
    ".mdx-home-live .hl-dot{width:10px;height:10px;border-radius:50%;background:#3ddc84;flex:0 0 auto}",
    ".mdx-home-live[data-state=break] .hl-dot{background:#ffc542}",
    ".mdx-home-live .hl-t{font-size:14px;font-weight:800}",
    ".mdx-home-live .hl-free{font-size:11px;font-weight:800;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.28);border-radius:99px;padding:2px 8px}",
    ".mdx-home-live .hl-name{font-size:17px;font-weight:800;margin:10px 0 0;line-height:1.7}",
    ".mdx-home-live .hl-sub{font-size:13px;color:#cfe0f2;margin:4px 0 0}",
    ".mdx-home-live .hl-cd{font-size:30px;font-weight:800;text-align:center;background:rgba(255,255,255,.12);border-radius:12px;padding:8px 0;margin:10px 0 0;font-variant-numeric:tabular-nums}"
  ].join("");

  function cairoMs(s) {
    s = String(s || "").trim();
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})[ T](\d{1,2}):(\d{2})/.exec(s);
    if (!m) {
      m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})[ ,T]+(\d{1,2}):(\d{2})/.exec(s);
      if (!m) return NaN;
      m = [m[0], m[3], m[1], m[2], m[4], m[5]];
    }
    var guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], 0);
    function off(ms) {
      try {
        var p = new Intl.DateTimeFormat("en-US", { timeZone: "Africa/Cairo", hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(new Date(ms));
        var o = {};
        p.forEach(function (x) { o[x.type] = x.value; });
        var h = o.hour === "24" ? 0 : +o.hour;
        return Date.UTC(+o.year, +o.month - 1, +o.day, h, +o.minute, +o.second) - ms;
      } catch (e) { return 2 * 3600000; }
    }
    var t = guess - off(guess);
    return guess - off(t);
  }

  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  function whenText(ms) {
    try { return new Intl.DateTimeFormat("ar-EG", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }).format(new Date(ms)); }
    catch (e) { return ""; }
  }

  function stateOf(r, now) {
    if (!r) return null;
    var t0 = cairoMs(r.start);
    if (isNaN(t0)) return null;
    var base = { course: String(r.name || ""), lecture: String(r.lecture || "") };
    var cycle = LIVE_MS + BREAK_MS;
    for (var k = 0; k < 4; k++) {
      var s = t0 + k * cycle, e = s + LIVE_MS, b = e + BREAK_MS;
      if (now < s) { base.mode = "soon"; base.at = s; return base; }
      if (now < e) { base.mode = "live"; return base; }
      if (k < 3 && now < b) { base.mode = "break"; base.until = b; return base; }
    }
    return null;
  }

  function pick(rows) {
    var now = Date.now(), list = [], i;
    for (i = 0; i < rows.length; i++) {
      var st = stateOf(rows[i], now);
      if (st) list.push(st);
    }
    var best = null;
    for (i = 0; i < list.length; i++) if (list[i].mode === "live") { best = list[i]; break; }
    if (!best) for (i = 0; i < list.length; i++) if (list[i].mode === "break") { best = list[i]; break; }
    if (!best) for (i = 0; i < list.length; i++) {
      if (list[i].mode === "soon" && (!best || list[i].at < best.at)) best = list[i];
    }
    return best;
  }

  function paint(box, st) {
    var head = "", sub = "", cd = "";
    var name = (st.lecture || "") + (st.lecture && st.course ? " — " : "") + (st.course || "");
    if (st.mode === "live") { head = "الحصة المباشرة شغالة دلوقتي"; sub = "الدخول للطلاب المسجلين في الكورس"; }
    else if (st.mode === "break") { head = "بريك — استنى ٥ دقايق وهنرجع"; cd = "05:00"; sub = "الحصة هتكمل بعد البريك"; }
    else { head = "الحصة المباشرة الجاية"; sub = whenText(st.at); }
    box.setAttribute("data-state", st.mode);
    box.innerHTML =
      '<div class="hl-top"><span class="hl-dot"></span><span class="hl-t">' + head + '</span><span class="hl-free">مجانية</span></div>' +
      (name ? '<p class="hl-name">' + name + '</p>' : "") +
      (sub ? '<p class="hl-sub">' + sub + '</p>' : "") +
      (cd ? '<div class="hl-cd">' + cd + "</div>" : "");
  }

  function start() {
    var host = document.querySelector("main .wrap") || document.querySelector("main");
    if (!host || document.getElementById("mdx-home-live")) return;
    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      cache: "no-store",
      body: JSON.stringify({ action: "public" })
    }).then(function (r) { return r.json(); }).then(function (res) {
      var rows = (res && res.rows) || [];
      var st = pick(rows);
      if (!st) return;
      var styleEl = document.getElementById("mdx-home-live-css");
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "mdx-home-live-css";
        styleEl.textContent = CSS;
        document.head.appendChild(styleEl);
      }
      var box = document.createElement("section");
      box.className = "mdx-home-live";
      box.id = "mdx-home-live";
      host.insertBefore(box, host.firstChild);
      paint(box, st);
      if (st.mode === "break") {
        var timer = setInterval(function () {
          var s2 = pick(rows);
          if (!s2) { clearInterval(timer); return; }
          if (s2.mode !== "break") { paint(box, s2); clearInterval(timer); return; }
          var el = box.querySelector(".hl-cd");
          if (el) {
            var left = Math.max(0, s2.until - Date.now());
            el.textContent = pad(Math.floor(left / 60000)) + ":" + pad(Math.floor((left % 60000) / 1000));
          }
        }, 1000);
      }
    }).catch(function () {});
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(start, 120); });
  else setTimeout(start, 120);
})();
