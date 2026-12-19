/* ============================================================
   أكاديمية ميدليكسيس — بوكس «الحصة المباشرة» على صفحة الكورس
   بيعرض حالة الحصة بس (شغالة / بريك بعدّاد / خلصت) واسم المحاضرة.
   لينكات الزوم مش بتوصل للطالب خالص — بتتقرأ من غيرها.
   ============================================================ */
(function () {
  "use strict";

  var API = "https://script.google.com/macros/s/AKfycbydhYa1sPsYDi89qAohWTzE25PsGriDT4gBvF93twxPm5KmS_RQmrBks9C87ZpeaKXzZA/exec";
  var LIVE_MS = 30 * 60000;
  var BREAK_MS = 5 * 60000;
  var CACHE_KEY = "mdx-live-info";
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
    ".mdx-live-name{margin:8px 0 0;font-size:15px;font-weight:800;color:#0d2f4f}",
    ".mdx-live-txt{margin:6px 0 0;font-size:15px;line-height:1.8;color:#12263a;font-weight:700}",
    ".mdx-live-cd{margin:10px 0 0;font-size:34px;font-weight:800;color:#0d2f4f;letter-spacing:1px;font-variant-numeric:tabular-nums;text-align:center;background:#eef4ff;border:1px solid #cfdcea;border-radius:12px;padding:10px 0}",
    ".mdx-live-note{margin:8px 0 0;font-size:12.5px;color:#5b7591;line-height:1.7}",
    ".mdx-live-ann{margin:10px 0 0;padding:10px 12px;border-radius:12px;background:#fff8e6;border:1px solid #f0dcae;color:#6b4d00;font-size:13.5px;line-height:1.8}",
    ".mdx-live-next{margin:8px 0 0;font-size:13px;color:#0d2f4f;font-weight:700}"
  ].join("");

  function courseKey() {
    var p = location.pathname;
    var m = p.match(/^\/s\/([a-z0-9-]+)\/(index\.html)?$/);
    if (m) return m[1];
    if (/^\/s\/medical-translation\/course\.html$/.test(p)) return "medical-translation";
    return "";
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

  function clockText(ms) {
    try { return new Intl.DateTimeFormat("ar-EG", { hour: "numeric", minute: "2-digit" }).format(new Date(ms)); }
    catch (e) { return ""; }
  }

  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  function load() {
    try {
      var c = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
      if (c && c.t && Date.now() - c.t < CACHE_MS && c.rows) return Promise.resolve(c.rows);
    } catch (e) {}
    return fetch(API, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      cache: "no-store",
      body: JSON.stringify({ action: "public" })
    }).then(function (r) { return r.json(); }).then(function (res) {
      var rows = (res && res.rows) || [];
      try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), rows: rows })); } catch (e) {}
      return rows;
    });
  }

  function stateOf(row, now) {
    if (!row) return null;
    var t0 = cairoMs(row.start);
    var base = { lecture: String(row.lecture || ""), name: String(row.name || ""), announce: String(row.announce || ""), next: row.next || null };
    if (isNaN(t0)) { if (base.announce || base.next) { base.mode = "idle"; return base; } return null; }
    var cycle = LIVE_MS + BREAK_MS;
    for (var i = 0; i < 4; i++) {
      var s = t0 + i * cycle, e = s + LIVE_MS, b = e + BREAK_MS;
      if (now < s) { base.mode = "soon"; base.at = s; return base; }
      if (now < e) { base.mode = "live"; return base; }
      if (i < 3 && now < b) { base.mode = "break"; base.until = b; return base; }
    }
    base.mode = "done";
    return base;
  }

  function paint(box, st) {
    var txt = "", cd = "", note = "";
    if (st.mode === "live") { txt = "الحصة شغالة دلوقتي"; note = "الدخول للطلاب المسجلين في الكورس."; }
    else if (st.mode === "break") { txt = "بريك — استنى ٥ دقايق وهنرجع"; cd = "05:00"; note = "الحصة هتكمل بعد البريك."; }
    else if (st.mode === "soon") { txt = "الحصة الجاية تبدأ الساعة " + clockText(st.at); note = "الميعاد بتوقيت مصر."; }
    else if (st.mode === "done") { txt = "الحصة خلصت"; note = "الحصة الجاية هتعلن هنا."; }
    box.setAttribute("data-state", st.mode);
    box.innerHTML =
      '<div class="mdx-live-h"><span class="mdx-live-dot"></span><b>الحصة المباشرة</b><span class="mdx-live-free">مجانية</span></div>' +
      (st.lecture ? '<p class="mdx-live-name">' + st.lecture + "</p>" : "") +
      (st.next && st.mode !== "live" ? '<p class="mdx-live-next">الحصة الجاية: ' + (st.next.title || "") + " — " + (st.next.date || "") + " " + (st.next.time || "") + "</p>" : "") +
      (txt ? '<p class="mdx-live-txt">' + txt + "</p>" : "") +
      (cd ? '<div class="mdx-live-cd">' + cd + "</div>" : "") +
      (note ? '<p class="mdx-live-note">' + note + "</p>" : "") +
      (st.announce ? '<div class="mdx-live-ann">' + st.announce + "</div>" : "");
  }


  /* زر «اشترك في الكورس»: لو ظهر أكتر من واحد، نسيب اللي فوق التابات ونشيل الزيادة */
  function dedupeCta() {
    try {
      var all = Array.prototype.slice.call(document.querySelectorAll("a.book-tab"));
      var hits = all.filter(function (a) { return (a.textContent || "").indexOf("اشترك") >= 0; });
      if (hits.length < 2) return;
      hits.sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top; });
      for (var i = 1; i < hits.length; i++) { if (hits[i].parentNode) hits[i].parentNode.removeChild(hits[i]); }
    } catch (e) {}
  }


  /* ===== مفتاح دخول المحاضر: يظهر بس لو فيه إيميل محاضر محفوظ للكورس ===== */
  var LTOK = "mdx-lect-token";
  var COURSE_AR = {
    "quran": "تحفيظ القرآن الكريم", "kids-arabic": "تأسيس عربي للأطفال",
    "kids-english": "تأسيس إنجليزي", "kids-math": "تأسيس رياضيات",
    "conversation": "كورس المحادثة", "interpreting": "الترجمة الفورية",
    "arabic-foreigners": "تأهيل الأعاجم", "medical-translation": "الترجمة الطبية"
  };
  function getTok() { try { return sessionStorage.getItem(LTOK) || ""; } catch (e) { return ""; } }
  function setTok(t) { try { sessionStorage.setItem(LTOK, t || ""); } catch (e) {} }

  function entryCss() {
    var id = "mdx-entry-css";
    if (document.getElementById(id)) return;
    var st = document.createElement("style");
    st.id = id;
    st.textContent =
      ".mdx-back-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}" +
      "#mdx-key{margin-inline-start:auto;background:#fff;border:1px solid #cfdcea;color:#0d2f4f;font-weight:800;font-size:11.5px;padding:5px 12px;border-radius:999px;font-family:inherit;white-space:nowrap}" +
      "#mdx-entry-box{margin:8px 0 4px;background:#fff;border:1px solid #cfdcea;border-radius:14px;padding:12px}" +
      "#mdx-entry-box input{width:100%;padding:10px;border:1px solid #cfdcea;border-radius:10px;font-size:14px;font-family:inherit;margin:6px 0}" +
      "#mdx-entry-box .eb-go{width:100%;min-height:42px;border:0;border-radius:10px;background:#1d6fd0;color:#fff;font-weight:800;font-family:inherit;font-size:14px;margin-top:4px}" +
      "#mdx-entry-box .eb-note{margin:8px 0 0;font-size:12.5px;line-height:1.7;color:#a11414}" +
      "#mdx-entry-box .eb-note.ok{color:#11663a}" +
      "#mdx-entry-box h4{margin:0 0 6px;font-size:13.5px;color:#0d2f4f}";
    document.head.appendChild(st);
  }

  function buildEntry() {
    if (document.getElementById("mdx-key")) return;
    var row = document.querySelector(".mdx-back-row");
    if (!row) return;
    entryCss();
    var btn = document.createElement("button");
    btn.id = "mdx-key";
    btn.type = "button";
    btn.textContent = "لوحة تحكم المحاضر — للمحاضر فقط";
    row.appendChild(btn);

    var box = document.createElement("div");
    box.id = "mdx-entry-box";
    box.hidden = true;
    box.innerHTML = '<h4>دخول المحاضر</h4>' +
      '<input id="mdx-en-mail" type="email" inputmode="email" autocomplete="off" placeholder="إيميل المحاضر">' +
      '<input id="mdx-en-code" type="text" autocomplete="off" placeholder="الكود">' +
      '<button class="eb-go" id="mdx-en-go" type="button">دخول</button>' +
      '<p class="eb-note" id="mdx-en-note"></p>';
    row.insertAdjacentElement("afterend", box);

    btn.addEventListener("click", function () { box.hidden = !box.hidden; });
    box.querySelector("#mdx-en-go").addEventListener("click", function () {
      var em = (box.querySelector("#mdx-en-mail").value || "").trim();
      var code = (box.querySelector("#mdx-en-code").value || "").trim();
      var nt = box.querySelector("#mdx-en-note");
      nt.className = "eb-note";
      if (!em || !code) { nt.textContent = "اكتب الإيميل والكود."; return; }
      nt.textContent = "بنتأكد...";
      fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, cache: "no-store",
        body: JSON.stringify({ action: "lectlogin", email: em, code: code }) })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (!res || !res.ok) {
            nt.textContent = res && res.error === "email" ? "الإيميل مش مسجل عندنا." :
              res && res.error === "exhausted" ? "الكود خلص عدد حصصه." :
              res && res.error === "off" ? "الحساب موقوف." : "الكود مش مظبوط.";
            return;
          }
          setTok(res.token);
          renderLinks(box);
        }).catch(function () { nt.textContent = "النت مش واصل."; });
    });

    if (getTok()) renderLinks(box);
  }

  function renderLinks(box) {
    fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, cache: "no-store",
      body: JSON.stringify({ action: "me", token: getTok() }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok || d.role !== "lecturer") { setTok(""); return; }
        var links = d.links || [];
        box.hidden = false;
        box.innerHTML = '<h4>لوحة تحكم المحاضر — ' + (COURSE_AR[d.course] || d.course || "") + ' أدمن</h4>' +
          '<input id="mdx-l-lec" type="text" placeholder="اسم المحاضرة" value="' + (d.lecture || "") + '">' +
          '<input id="mdx-l-start" type="text" placeholder="وقت البداية 2026-12-20 19:00" value="' + (d.start || "") + '">' +
          [0, 1, 2, 3].map(function (i) {
            return '<input id="mdx-l-' + i + '" type="url" inputmode="url" placeholder="لينك زوم ' + (i + 1) + '" value="' + (links[i] || "") + '">';
          }).join("") +
          '<button class="eb-go" id="mdx-l-save" type="button">حفظ اللينكات</button>' +
          '<p class="eb-note" id="mdx-l-note"></p>';
        box.querySelector("#mdx-l-save").addEventListener("click", function () {
          var nt = box.querySelector("#mdx-l-note");
          nt.className = "eb-note";
          var arr = [0, 1, 2, 3].map(function (i) { return (box.querySelector("#mdx-l-" + i).value || "").trim(); });
          fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, cache: "no-store",
            body: JSON.stringify({ action: "save", token: getTok(), start: (box.querySelector("#mdx-l-start").value || "").trim(), lecture: (box.querySelector("#mdx-l-lec").value || "").trim(), links: arr }) })
            .then(function (r) { return r.json(); })
            .then(function (res) {
              nt.className = "eb-note ok";
              nt.textContent = res && res.ok ? "اتحفظ." : "مش اتحفظ، جرّب تاني.";
            }).catch(function () { nt.textContent = "النت مش واصل."; });
        });
      }).catch(function () {});
  }

  function start() {
    var key = courseKey();
    if (!key) return;
    dedupeCta();
    [400, 1200, 2500, 4000].forEach(function (ms) { setTimeout(function () { dedupeCta(); }, ms); });
    var host = document.querySelector("main");
    if (!host || document.getElementById("mdx-live")) return;

    var styleEl = document.getElementById("mdx-live-css");
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "mdx-live-css";
      styleEl.textContent = CSS;
      document.head.appendChild(styleEl);
    }

    load().then(function (rows) {
      var row = null, i;
      for (i = 0; i < rows.length; i++) {
        if (String(rows[i].course || "").trim().toLowerCase() === key) { row = rows[i]; break; }
      }
      if (row && row.hasLecturer) {
        buildEntry();
        [600, 1600, 3000].forEach(function (ms) { setTimeout(function () { try { buildEntry(); } catch (e) {} }, ms); });
      }
      var st = stateOf(row, Date.now());
      if (!st) return;

      var box = document.createElement("section");
      box.className = "mdx-live";
      box.id = "mdx-live";

      var img = host.querySelector(".mdx-course-img");
      var sub = host.querySelector(".subhead");
      if (img && img.parentNode === host) img.insertAdjacentElement("afterend", box);
      else if (sub && sub.parentNode === host) sub.insertAdjacentElement("afterend", box);
      else host.insertBefore(box, host.firstChild);

      paint(box, st);

      var timer = setInterval(function () {
        var s2 = stateOf(row, Date.now());
        if (!s2) { clearInterval(timer); return; }
        if (s2.mode === "break") {
          var el = box.querySelector(".mdx-live-cd");
          if (el) {
            var left = Math.max(0, s2.until - Date.now());
            el.textContent = pad(Math.floor(left / 60000)) + ":" + pad(Math.floor((left % 60000) / 1000));
          }
        } else if (box.getAttribute("data-state") !== s2.mode) {
          paint(box, s2);
        }
        if (s2.mode === "done") clearInterval(timer);
      }, 1000);
    }).catch(function () {});
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(start, 80); });
  else setTimeout(start, 80);
})();

/* ============================================================
   إعلان الحصة القادمة — كارت في النبذة + إعلان بيطلع من تحت
   ============================================================ */
(function () {
  "use strict";
  var API = "https://script.google.com/macros/s/AKfycbydhYa1sPsYDi89qAohWTzE25PsGriDT4gBvF93twxPm5KmS_RQmrBks9C87ZpeaKXzZA/exec";
  var AR = "٠١٢٣٤٥٦٧٨٩";
  var MONTHS = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];

  function courseKey() {
    var p = location.pathname;
    var m = p.match(/^\/s\/([a-z0-9-]+)\/(index\.html)?$/);
    if (m) return m[1];
    if (/^\/s\/medical-translation\/course\.html$/.test(p)) return "medical-translation";
    return "";
  }
  function ar(v) { return String(v).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function dateText(d) {
    var p = String(d || "").split("-");
    if (p.length !== 3) return String(d || "");
    return ar(Number(p[2])) + " " + (MONTHS[Number(p[1]) - 1] || "") + " " + ar(p[0]);
  }
  function timeText(t) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(t || "");
    if (!m) return "";
    var h = +m[1], ap = h < 12 ? "ص" : "م", hh = h % 12; if (hh === 0) hh = 12;
    return ar(hh) + ":" + ar(m[2]) + " " + ap;
  }
  function css() {
    if (document.getElementById("mdx-nl-css")) return;
    var st = document.createElement("style");
    st.id = "mdx-nl-css";
    st.textContent = [
      ".mdx-nl{margin:12px 0 0;background:#0d2f4f;border:1px solid #12406b;border-radius:14px;padding:12px 14px;color:#fff;box-shadow:0 12px 28px -22px rgba(10,27,43,.6)}",
      ".mdx-nl b{display:block;font-size:13px;font-weight:800;color:#cfe0f2;margin-bottom:3px}",
      ".mdx-nl span{font-size:15px;font-weight:800;line-height:1.7}",
      ".mdx-nl i{display:block;font-style:normal;font-size:12px;color:#b9d1e8;margin-top:3px}",
      ".mdx-nl-toast{position:fixed;right:12px;left:12px;bottom:14px;z-index:9999;background:#0d2f4f;border:1px solid #12406b;border-radius:16px;padding:13px 15px;color:#fff;box-shadow:0 18px 40px -18px rgba(10,27,43,.7);transform:translateY(160%);transition:transform .45s cubic-bezier(.2,.8,.3,1);max-width:560px;margin:0 auto}",
      ".mdx-nl-toast.on{transform:translateY(0)}",
      ".mdx-nl-toast b{display:block;font-size:11.5px;color:#cfe0f2;font-weight:800;margin-bottom:2px}",
      ".mdx-nl-toast span{font-size:15px;font-weight:800;display:block;line-height:1.7}",
      ".mdx-nl-toast i{font-style:normal;font-size:11.5px;color:#b9d1e8}",
      ".mdx-nl-x{position:absolute;top:8px;left:10px;background:transparent;border:0;color:#9fbcd8;font-size:18px;line-height:1;cursor:pointer;padding:4px}"
    ].join("");
    document.head.appendChild(st);
  }
  function card(nl) {
    var box = document.createElement("div");
    box.className = "mdx-nl";
    box.innerHTML = '<b>الحصة القادمة</b><span>' + dateText(nl.date) + ' · ' + timeText(nl.time) + '</span>' +
      (nl.title ? '<i>' + nl.title + '</i>' : '');
    return box;
  }
  function placeInBio(nl) {
    if (document.getElementById("mdx-nl-card")) return;
    var panel = document.getElementById("mig");
    if (!panel) {
      var heads = document.querySelectorAll("h1,h2,h3,h4");
      for (var i = 0; i < heads.length; i++) {
        if ((heads[i].textContent || "").indexOf("نبذة") >= 0) { panel = heads[i].parentNode; break; }
      }
    }
    if (!panel) return;
    var c = card(nl);
    c.id = "mdx-nl-card";
    panel.insertBefore(c, panel.firstChild);
  }
  function toast(nl) {
    if (document.getElementById("mdx-nl-toast")) return;
    var t = document.createElement("div");
    t.className = "mdx-nl-toast";
    t.id = "mdx-nl-toast";
    t.innerHTML = '<button class="mdx-nl-x" type="button" aria-label="إغلاق">×</button>' +
      '<b>الحصة القادمة</b><span>' + dateText(nl.date) + ' · ' + timeText(nl.time) + '</span>' +
      (nl.title ? '<i>' + nl.title + '</i>' : '');
    document.body.appendChild(t);
    var hide = function () { t.classList.remove("on"); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 600); };
    t.querySelector(".mdx-nl-x").addEventListener("click", hide);
    setTimeout(function () { t.classList.add("on"); }, 900);
    setTimeout(hide, 21000);
  }
  function run() {
    var key = courseKey();
    if (!key) return;
    css();
    fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, cache: "no-store",
        body: JSON.stringify({ action: "public" }) })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res || !res.ok) return;
        var row = null;
        (res.rows || []).forEach(function (x) { if (x.course === key) row = x; });
        if (!row || !row.nextLecture) return;
        placeInBio(row.nextLecture);
        var seen = false;
        try { seen = sessionStorage.getItem("mdx-nl-" + key) === "1"; } catch (e) {}
        if (!seen) {
          toast(row.nextLecture);
          try { sessionStorage.setItem("mdx-nl-" + key, "1"); } catch (e) {}
        }
      })
      .catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(run, 700); });
  else setTimeout(run, 700);
})();
