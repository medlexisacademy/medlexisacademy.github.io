/* ميدليكسيس — إعلان الحصة المباشرة على الصفحة الرئيسية */
(function () {
  "use strict";
  var SHEET = "10nY_V28-ylPmOwsLYN7fJ2uLAHbjPH4aByJ3tQoXvXM";
  var CSV = "https://docs.google.com/spreadsheets/d/" + SHEET + "/gviz/tq?tqx=out:csv&sheet=live&t=";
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
    ".mdx-home-live .hl-cd{font-size:30px;font-weight:800;text-align:center;background:rgba(255,255,255,.12);border-radius:12px;padding:8px 0;margin:10px 0 0;font-variant-numeric:tabular-nums}",
    ".mdx-home-live .hl-btn{display:flex;align-items:center;justify-content:center;min-height:46px;margin:12px 0 0;background:#1d6fd0;color:#fff !important;border-radius:12px;font-size:16px;font-weight:800;text-decoration:none}"
  ].join("");

  function parseCSV(t) {
    var rows = [], row = [], cur = "", q = false, i, ch;
    for (i = 0; i < t.length; i++) {
      ch = t.charAt(i);
      if (q) {
        if (ch === '"') { if (t.charAt(i + 1) === '"') { cur += '"'; i++; } else { q = false; } }
        else { cur += ch; }
      } else if (ch === '"') { q = true; }
      else if (ch === ",") { row.push(cur); cur = ""; }
      else if (ch === "\n") { row.push(cur); rows.push(row); row = []; cur = ""; }
      else if (ch !== "\r") { cur += ch; }
    }
    if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
    return rows;
  }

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
    try {
      return new Intl.DateTimeFormat("ar-EG", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }).format(new Date(ms));
    } catch (e) { return ""; }
  }

  function stateOf(r, now) {
    var links = [];
    for (var i = 3; i <= 6; i++) {
      var u = String(r[i] || "").trim();
      if (/^https?:\/\//i.test(u)) links.push(u);
    }
    if (!links.length) return null;
    var t0 = cairoMs(r[2]);
    var base = { course: String(r[1] || ""), lecture: String(r[7] || "") };
    if (isNaN(t0)) return null;
    var cycle = LIVE_MS + BREAK_MS;
    for (var k = 0; k < links.length; k++) {
      var s = t0 + k * cycle, e = s + LIVE_MS, b = e + BREAK_MS;
      if (now < s) { base.mode = "soon"; base.at = s; return base; }
      if (now < e) { base.mode = "live"; base.link = links[k]; return base; }
      if (links[k + 1] && now < b) { base.mode = "break"; base.next = links[k + 1]; base.until = b; return base; }
    }
    return null;
  }

  function build(rows) {
    var now = Date.now();
    var list = [];
    for (var i = 1; i < rows.length; i++) {
      var st = stateOf(rows[i] || [], now);
      if (st) list.push(st);
    }
    var pick = null;
    for (i = 0; i < list.length; i++) if (list[i].mode === "live") { pick = list[i]; break; }
    if (!pick) for (i = 0; i < list.length; i++) if (list[i].mode === "break") { pick = list[i]; break; }
    if (!pick) {
      list.forEach(function (x) { if (x.mode === "soon" && (!pick || x.at < pick.at)) pick = x; });
    }
    return pick;
  }

  function paint(box, st) {
    var title = "الحصة المباشرة";
    var head = "الحصة المباشرة";
    var name = (st.lecture || "") + (st.lecture && st.course ? " — " : "") + (st.course || "");
    var sub = "", cd = "", btn = "";
    if (st.mode === "live") { head = "الحصة المباشرة شغالة دلوقتي"; sub = "مجانية — ادخل من هنا"; btn = st.link; }
    else if (st.mode === "break") { head = "بريك — استنى ٥ دقايق وهنرجع"; cd = "05:00"; btn = st.next; sub = "الحصة هتكمل على لينك جديد"; }
    else { head = "الحصة المباشرة الجاية"; sub = whenText(st.at); }
    box.setAttribute("data-state", st.mode);
    box.setAttribute("data-title", title);
    box.innerHTML =
      '<div class="hl-top"><span class="hl-dot"></span><span class="hl-t">' + head + '</span><span class="hl-free">مجانية</span></div>' +
      (name ? '<p class="hl-name">' + name + '</p>' : "") +
      (sub ? '<p class="hl-sub">' + sub + '</p>' : "") +
      (cd ? '<div class="hl-cd">' + cd + "</div>" : "") +
      (btn ? '<a class="hl-btn" href="' + btn + '" target="_blank" rel="noopener">افتح الزوم</a>' : "");
  }

  function start() {
    var host = document.querySelector("main .wrap") || document.querySelector("main");
    if (!host || document.getElementById("mdx-home-live")) return;
    fetch(CSV + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("http"); return r.text(); })
      .then(function (t) {
        var rows = parseCSV(t);
        var st = build(rows);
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
            var s2 = build(parseCSV(t));
            if (!s2) { clearInterval(timer); return; }
            if (s2.mode !== "break") { paint(box, s2); clearInterval(timer); return; }
            var el = box.querySelector(".hl-cd");
            if (el) {
              var left = Math.max(0, s2.until - Date.now());
              el.textContent = pad(Math.floor(left / 60000)) + ":" + pad(Math.floor((left % 60000) / 1000));
            }
          }, 1000);
        }
      })
      .catch(function () {});
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(start, 120); });
  else setTimeout(start, 120);
})();
