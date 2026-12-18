/* ============================================================
   أكاديمية ميدليكسيس — بوكس «الحصة المباشرة» على صفحة الكورس
   لينكات الزوم بتتقرأ من شيت جوجل (تاب live) — تتعدّل من غير كود.
   كل حاجة بتشتغل في المتصفح: طلب واحد بس عند فتح الصفحة،
   والعد التنازلي محلي. مفيش أي polling على السيرفر.
   ============================================================ */
(function () {
  "use strict";

  var SHEET = "10nY_V28-ylPmOwsLYN7fJ2uLAHbjPH4aByJ3tQoXvXM";
  var CSV = "https://docs.google.com/spreadsheets/d/" + SHEET + "/gviz/tq?tqx=out:csv&sheet=live&t=";
  var LIVE_MS = 30 * 60000;   /* مدة الحصة على اللينك الواحد */
  var BREAK_MS = 5 * 60000;   /* البريك بين الحصص */
  var CACHE_KEY = "mdx-live-rows";
  var CACHE_MS = 120000;

  var CSS = [
    ".mdx-live{background:#fff;border:1px solid #cfdcea;border-radius:16px;padding:14px;margin:12px 0 16px;box-shadow:0 10px 26px -22px rgba(10,27,43,.45)}",
    ".mdx-live-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
    ".mdx-live-h b{font-size:16px;color:#0d2f4f}",
    ".mdx-live-dot{width:10px;height:10px;border-radius:50%;background:#12a150;flex:0 0 auto}",
    ".mdx-live[data-state=break] .mdx-live-dot{background:#e8a20c}",
    ".mdx-live[data-state=done] .mdx-live-dot{background:#94a7bb}",
    ".mdx-live[data-state=soon] .mdx-live-dot{background:#1d6fd0}",
    ".mdx-live-free{font-size:11px;font-weight:800;color:#0d2f4f;background:#eef4ff;border:1px solid #cfdcea;border-radius:99px;padding:2px 8px}",
    ".mdx-live-txt{margin:10px 0 0;font-size:15px;line-height:1.8;color:#12263a;font-weight:700}",
    ".mdx-live-cd{margin:10px 0 0;font-size:34px;font-weight:800;color:#0d2f4f;letter-spacing:1px;font-variant-numeric:tabular-nums;text-align:center;background:#eef4ff;border:1px solid #cfdcea;border-radius:12px;padding:10px 0}",
    ".mdx-live-btn{display:flex;align-items:center;justify-content:center;margin:12px 0 0;min-height:48px;background:#1d6fd0;color:#fff !important;border-radius:12px;font-size:16px;font-weight:800;text-decoration:none}",
    ".mdx-live-btn:active{background:#155bb0}",
    ".mdx-live-note{margin:8px 0 0;font-size:12.5px;color:#5b7591;line-height:1.7}"
  ].join("");

  function courseKey() {
    var p = location.pathname;
    var m = p.match(/^\/s\/([a-z0-9-]+)\/(index\.html)?$/);
    if (m) return m[1];
    if (/^\/s\/medical-translation\/course\.html$/.test(p)) return "medical-translation";
    return "";
  }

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

  /* «2026-12-20 19:00» بتوقيت مصر → milliseconds */
  function cairoMs(s) {
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})[ T](\d{1,2}):(\d{2})/.exec(String(s || "").trim());
    if (!m) return NaN;
    var guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], 0);
    function off(ms) {
      try {
        var p = new Intl.DateTimeFormat("en-US", {
          timeZone: "Africa/Cairo", hour12: false,
          year: "numeric", month: "2-digit", day: "2-digit",
          hour: "2-digit", minute: "2-digit", second: "2-digit"
        }).formatToParts(new Date(ms));
        var o = {};
        p.forEach(function (x) { o[x.type] = x.value; });
        var h = o.hour === "24" ? 0 : +o.hour;
        return Date.UTC(+o.year, +o.month - 1, +o.day, h, +o.minute, +o.second) - ms;
      } catch (e) { return 2 * 3600000; }
    }
    var t = guess - off(guess);
    t = guess - off(t);
    return t;
  }

  function clockText(ms) {
    try {
      return new Intl.DateTimeFormat("ar-EG", { hour: "numeric", minute: "2-digit" }).format(new Date(ms));
    } catch (e) { return ""; }
  }

  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  function fetchRows() {
    try {
      var c = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
      if (c && c.t && Date.now() - c.t < CACHE_MS && c.rows) return Promise.resolve(c.rows);
    } catch (e) {}
    return fetch(CSV + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("http"); return r.text(); })
      .then(function (t) {
        var rows = parseCSV(t);
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), rows: rows })); } catch (e) {}
        return rows;
      });
  }

  function rowFor(rows, key) {
    var i, r;
    for (i = 1; i < rows.length; i++) {
      r = rows[i];
      if (!r || !r.length) continue;
      if (String(r[0] || "").trim().toLowerCase() === key) return r;
    }
    return null;
  }

  function stateOf(row, now) {
    var links = [];
    var i;
    for (i = 3; i <= 6; i++) {
      var u = String((row[i] || "")).trim();
      if (/^https?:\/\//i.test(u)) links.push(u);
    }
    if (!links.length) return null;
    var t0 = cairoMs(row[2]);
    if (isNaN(t0)) return { mode: "live", link: links[0], idx: 0, noTime: true };
    var cycle = LIVE_MS + BREAK_MS;
    for (i = 0; i < links.length; i++) {
      var s = t0 + i * cycle, e = s + LIVE_MS, b = e + BREAK_MS;
      if (now < s) return { mode: "soon", at: s, idx: i };
      if (now < e) return { mode: "live", link: links[i], idx: i, until: e };
      if (links[i + 1] && now < b) return { mode: "break", next: links[i + 1], until: b, idx: i };
    }
    return { mode: "done" };
  }

  function paint(box, st, autoNote) {
    var txt = "", cd = "", btn = "", note = "";
    if (st.mode === "live") {
      txt = "الحصة شغالة دلوقتي";
      btn = st.link;
      note = "الحصة مجانية ومفتوحة للي في الصفحة.";
      if (autoNote) note = "لو الزوم مفتحش لوحده، دوس «افتح الزوم».";
    } else if (st.mode === "break") {
      txt = "بريك — استنى ٥ دقايق وهنرجع";
      cd = "05:00";
      btn = st.next;
      note = "بعد ما العد يخلص لينك الحصة الجديد هيفتح لوحده.";
    } else if (st.mode === "soon") {
      txt = "الحصة الجاية تبدأ الساعة " + clockText(st.at);
      note = "الحصة مجانية. اللينك بيفتح هنا أول ما تبدأ.";
    } else {
      txt = "الحصة خلصت";
      note = "الحصة الجاية هتعلن هنا.";
    }
    box.setAttribute("data-state", st.mode);
    box.innerHTML =
      '<div class="mdx-live-h"><span class="mdx-live-dot"></span><b>الحصة المباشرة</b><span class="mdx-live-free">مجانية</span></div>' +
      '<p class="mdx-live-txt">' + txt + "</p>" +
      (cd ? '<div class="mdx-live-cd">' + cd + "</div>" : "") +
      (btn ? '<a class="mdx-live-btn" href="' + btn + '" target="_blank" rel="noopener">افتح الزوم</a>' : "") +
      (note ? '<p class="mdx-live-note">' + note + "</p>" : "");
  }

  function start() {
    var key = courseKey();
    if (!key) return;
    var host = document.querySelector("main");
    if (!host || document.getElementById("mdx-live")) return;

    var box = document.createElement("section");
    box.className = "mdx-live";
    box.id = "mdx-live";

    var styleEl = document.getElementById("mdx-live-css");
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "mdx-live-css";
      styleEl.textContent = CSS;
      document.head.appendChild(styleEl);
    }

    fetchRows().then(function (rows) {
      var row = rowFor(rows, key);
      if (!row) return;
      var now = Date.now();
      var st = stateOf(row, now);
      if (!st) return;

      var img = host.querySelector(".mdx-course-img");
      var sub = host.querySelector(".subhead");
      if (img && img.parentNode === host) img.insertAdjacentElement("afterend", box);
      else if (sub && sub.parentNode === host) sub.insertAdjacentElement("afterend", box);
      else host.insertBefore(box, host.firstChild);

      paint(box, st, false);

      var lastMode = st.mode, lastIdx = st.idx || 0, autoTried = false;

      function tick() {
        var s2 = stateOf(row, Date.now());
        if (!s2) return;
        var moved = (s2.mode !== lastMode) || ((s2.idx || 0) !== lastIdx);
        var auto = false;
        if (lastMode === "break" && s2.mode === "live" && !autoTried) {
          autoTried = true;
          try {
            var w = window.open(s2.link, "_blank");
            if (w) { try { w.opener = null; } catch (e) {} auto = true; }
          } catch (e) {}
        }
        if (moved || auto) {
          paint(box, s2, auto);
          lastMode = s2.mode; lastIdx = s2.idx || 0;
        }
        if (s2.mode === "break") {
          var el = box.querySelector(".mdx-live-cd");
          if (el) {
            var left = Math.max(0, s2.until - Date.now());
            var mm = Math.floor(left / 60000), ss = Math.floor((left % 60000) / 1000);
            el.textContent = pad(mm) + ":" + pad(ss);
          }
        }
        if (s2.mode === "done") { clearInterval(timer); }
      }
      var timer = setInterval(tick, 1000);
      document.addEventListener("visibilitychange", function () { if (!document.hidden) tick(); });
    }).catch(function () {});
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(start, 80); });
  else setTimeout(start, 80);
})();
