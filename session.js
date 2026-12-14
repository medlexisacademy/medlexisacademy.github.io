/* أكاديمية ميدليكسيس — جلسة الطالب على كل الصفحات + قائمة الحساب */
(function () {
  var KEY = "mdx_stu", KEY2 = "mdx-stu";
  var COURSE = (window.MDX_COURSE || "").trim();
  function ck() { return COURSE ? (KEY + ":" + COURSE) : KEY; }
  function ck2() { return COURSE ? (KEY2 + ":" + COURSE) : KEY2; }
  var LK = "mdx_sess_v1";   /* مفتاح واحد لكل الصفحات، وبيفضل بعد ما يقفل التاب */
  function read() {
    try {
      var a = JSON.parse(localStorage.getItem(LK) || "null");
      if (a && a.serial) return a;
      var s1 = JSON.parse(sessionStorage.getItem(LK) || "null");
      if (s1 && s1.serial) return s1;
      var old = null;
      var cands = [ck(), ck2(), KEY, KEY2];
      for (var i = 0; i < cands.length && !old; i++) {
        var v = JSON.parse(sessionStorage.getItem(cands[i]) || "null");
        if (v && v.serial) old = v;
      }
      return old;
    } catch (e) { return null; }
  }
  window.MDX_SESSION = {
    get: read,
    set: function (o) {
      var v = JSON.stringify(o || {});
      /* الكود مش بيتخزن على جهاز الطالب: بيفضل في جلسة التاب بس */
      var vL = v;
      try {
        var oL = {};
        Object.keys(o || {}).forEach(function (k) { if (k !== "code") oL[k] = o[k]; });
        vL = JSON.stringify(oL);
      } catch (e) { vL = "{}"; }
      try {
        localStorage.setItem(LK, vL);
        sessionStorage.setItem(LK, v);
        sessionStorage.setItem(KEY, v); sessionStorage.setItem(KEY2, v);
        if (COURSE) { sessionStorage.setItem(ck(), v); sessionStorage.setItem(ck2(), v); }
      } catch (e) {}
      paint();
    },
    course: function () { return COURSE; },
    clear: function () {
      try {
        localStorage.removeItem(LK); sessionStorage.removeItem(LK);
        sessionStorage.removeItem(KEY); sessionStorage.removeItem(KEY2);
        localStorage.removeItem(KEY); localStorage.removeItem(KEY2);
        if (COURSE) {
          sessionStorage.removeItem(ck()); sessionStorage.removeItem(ck2());
          localStorage.removeItem(ck()); localStorage.removeItem(ck2());
        }
      } catch (e) {}
      paint();
    },
    key: function () { return LK; },
    signedIn: function () { var s = read(); return !!(s && s.serial && (s.code || s.d)); },
    latin: latinName
  };

  /* الاسم الأول بالحروف اللاتينية: Ali */
  function latinName(n) {
    var s = String(n || "").trim().split(/\s+/)[0] || "";
    s = s.replace(/[^A-Za-z\u0600-\u06FF'’-]/g, "");
    if (!s) return "";
    if (/[\u0600-\u06FF]/.test(s)) return "";   /* عربي: ما نعرضهوش في المكان الإنجليزي */
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4.5 20.5c0-4 3.4-6 7.5-6s7.5 2 7.5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  function isAdmin() {
    try { return !!localStorage.getItem("mdx-mydrosy-token"); } catch (e) { return false; }
  }
  function chipHtml(nm) {
    return ICON + '<span class="acct-txt"><b class="acct-name">' + (nm ? esc(nm) : '') + '</b><i class="acct-lbl">' + (nm ? 'حسابي' : 'تسجيل الدخول') + '</i></span>';
  }
  function ensureChip() {
    var c = document.querySelector(".float-account");
    if (c) return c;
    var a = document.createElement("a");
    a.className = "float-account";
    a.href = "/my.html";
    a.setAttribute("aria-label", "حسابي");
    a.innerHTML = chipHtml("");
    document.body.appendChild(a);
    return a;
  }
  function css() {
    if (document.getElementById("mdx-acct-css")) return;
    var st = document.createElement("style");
    st.id = "mdx-acct-css";
    st.textContent =
      ".mdx-acct{position:relative;display:inline-block}" +
      ".mdx-acct>a{cursor:pointer}" +
      ".mdx-menu{position:fixed;top:44px;left:6px;z-index:9999;background:#fff;border:1px solid #dbe6f3;" +
      "border-radius:12px;box-shadow:0 12px 30px rgba(13,47,79,.16);min-width:172px;padding:6px;display:none}" +
      ".mdx-menu.on{display:block}" +
      ".mdx-menu a{display:block;padding:10px 12px;border-radius:8px;color:#0d2f4f;text-decoration:none;font-size:13.5px;font-weight:700}" +
      ".mdx-menu a:hover{background:#eef4fb}" +
      ".mdx-menu a.out{color:#a3231b}" +
      ".mdx-menu .sep{height:1px;background:#e8eef6;margin:5px 4px}" +
      ".acct-txt{display:inline-flex;flex-direction:column;line-height:1.05;text-align:center}" +
      ".acct-name{font-size:11px;font-weight:800;display:block}" +
      ".acct-name:empty{display:none}" +
      ".acct-lbl{font-size:10px;font-weight:700;font-style:normal;opacity:.9;display:block}" +
      ".sess-bar{display:none}";
    document.head.appendChild(st);
  }

  function paint() {
    var s = read();
    var signed = !!(s && s.serial);
    var chip = ensureChip();
    css();
    var nm = signed ? (latinName(s.name) || String(s.serial || "").toUpperCase()) : "";
    chip.innerHTML = chipHtml(nm);
    chip.setAttribute("aria-label", signed ? "حسابي" : "تسجيل الدخول");
    chip.setAttribute("title", signed ? "حسابي" : "تسجيل الدخول");
    if (!signed) {
      chip.setAttribute("href", isAdmin() ? "/admin.html" : "/my.html");
      return;
    }
    chip.removeAttribute("href");

    var wrap = chip.parentNode;
    if (!wrap.classList.contains("mdx-acct")) {
      var w = document.createElement("span");
      w.className = "mdx-acct";
      wrap.insertBefore(w, chip);
      w.appendChild(chip);
      var menu = document.createElement("div");
      menu.className = "mdx-menu";
      menu.id = "mdx-menu";
      menu.innerHTML =
        '<a href="' + (isAdmin() ? "/admin.html" : "/my.html") + '">حسابي</a>' +
        (isAdmin() ? '<a href="/admin.html">الإدارة</a>' +
        '<a href="/admin.html">الإعدادات</a>' : '') +
        '<div class="sep"></div>' +
        '<a href="#" class="out" id="mdx-out">تسجيل الخروج</a>';
      w.appendChild(menu);
      chip.addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        menu.classList.toggle("on");
      });
      document.addEventListener("click", function () { menu.classList.remove("on"); });
      menu.addEventListener("click", function (e) { e.stopPropagation(); });
      var out = menu.querySelector("#mdx-out");
      out.addEventListener("click", function (e) {
        e.preventDefault();
        try { localStorage.removeItem("mdx-act-" + (COURSE || "course")); } catch (x) {}
        try { localStorage.removeItem("mdx-stu"); localStorage.removeItem("mdx_stu"); } catch (x) {}
        try { localStorage.removeItem("mdx-stu:" + COURSE); localStorage.removeItem("mdx_stu:" + COURSE); } catch (x) {}
        window.MDX_SESSION.clear();
        location.href = "/my.html";
      });
    }
  }
  try {
    ["mdx_stu", "mdx-stu"].forEach(function (k) { localStorage.removeItem(k); });
  } catch (e) {}
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", paint);
  else paint();
})();

/* الزائر اللي لسه ما فعّلش كود بيشوف تابين بس: «نبذة عن المحاضر» و«تفاصيل الكورس».
   باقي التابات (الجدول، اللايف، احجز الآن...) بتظهر بعد ما الكود يتفعّل. */
(function () {
  function apply() {
    var tabs = document.querySelector(".course-tabs");
    if (!tabs) return;
    var signed = false;
    try { signed = !!(window.MDX_SESSION && window.MDX_SESSION.signedIn && window.MDX_SESSION.signedIn()); } catch (e) {}
    var links = tabs.querySelectorAll("a");
    var last = links.length ? links[links.length - 1] : null;
    for (var i = 2; i < links.length; i++) {
      var isLast = (links[i] === last);
      /* الزائر: تالت تاب هو «الأسعار والاشتراك في الكورس»، والباقي مخفي */
      links[i].style.display = (signed || isLast) ? "" : "none";
    }
    if (last) {
      if (!last.getAttribute("data-orig-html")) last.setAttribute("data-orig-html", last.innerHTML);
      if (signed) {
        last.innerHTML = last.getAttribute("data-orig-html");
      } else {
        last.innerHTML = '<svg class="tab-ico" viewBox="0 0 24 24" aria-hidden="true" style="width:14px;height:14px;vertical-align:-2px;margin-inline-end:4px;"><rect x="2.5" y="6" width="19" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.9"/></svg>من هنا اشترك في الكورس';
      }
    }
    tabs.setAttribute("data-gate", signed ? "student" : "visitor");
    /* الزائر: آخر زرار في الصفحة بيبقى دعوة للاشتراك بدل «نبذة عن المحاضر» */
    var lec = document.querySelector(".lec-btn");
    if (lec) {
      var lbl = lec.querySelector("span > span") || lec.querySelector("span");
      var sub = lec.querySelector("small");
      if (!lec.getAttribute("data-orig-txt")) {
        lec.setAttribute("data-orig-txt", lbl ? lbl.textContent : "");
        lec.setAttribute("data-orig-sub", sub ? sub.textContent : "");
        lec.setAttribute("data-orig-href", lec.getAttribute("href") || "");
      }
      if (signed) {
        lec.classList.remove("lec-subscribe");
        if (lbl) lbl.textContent = lec.getAttribute("data-orig-txt");
        if (sub) sub.textContent = lec.getAttribute("data-orig-sub");
        lec.setAttribute("href", lec.getAttribute("data-orig-href"));
      } else {
        lec.classList.add("lec-subscribe");
        if (lbl) lbl.textContent = "اشترك في الكورس";
        if (sub) sub.textContent = "Subscribe";
        var LECM2 = { "aya-elnaggar": "medical-translation", "kids-english": "kids-english", "conversation": "conversation", "arabic-foreigners": "arabic-foreigners", "interpreting": "interpreting" };
        var cur2 = (location.pathname.match(/^/s/([a-z0-9-]+)//) || [])[1];
        if (!cur2 && location.pathname.indexOf("/lecturer/") === 0) cur2 = LECM2[(location.pathname.split("/").pop() || "").replace(".html", "")] || "";
        lec.setAttribute("href", cur2 ? ("/s/" + cur2 + "/booking.html") : "/s/medical-translation/booking.html");
      }
    }
  }
  apply();
  setTimeout(apply, 900);
  window.addEventListener("storage", apply);
  window.addEventListener("pageshow", apply);
})();
