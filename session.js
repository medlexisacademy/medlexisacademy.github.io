/* أكاديمية ميدليكسيس — جلسة الطالب على كل الصفحات + قائمة الحساب */
(function () {
  var KEY = "mdx_stu", KEY2 = "mdx-stu";
  var COURSE = (window.MDX_COURSE || "").trim();
  function ck() { return COURSE ? (KEY + ":" + COURSE) : KEY; }
  function ck2() { return COURSE ? (KEY2 + ":" + COURSE) : KEY2; }
  function read() {
    try {
      if (COURSE) {
        var c = JSON.parse(localStorage.getItem(ck()) || "null");
        if (c && c.serial) return c;
        var c2 = JSON.parse(localStorage.getItem(ck2()) || "null");
        if (c2 && c2.serial) return c2;
        return null;
      }
      var a = JSON.parse(localStorage.getItem(KEY) || "null");
      if (a && a.serial) return a;
      var b = JSON.parse(localStorage.getItem(KEY2) || "null");
      return (b && b.serial) ? b : null;
    } catch (e) { return null; }
  }
  window.MDX_SESSION = {
    get: read,
    set: function (o) {
      var v = JSON.stringify(o || {});
      try {
        localStorage.setItem(KEY, v); localStorage.setItem(KEY2, v);
        if (COURSE) { localStorage.setItem(ck(), v); localStorage.setItem(ck2(), v); }
      } catch (e) {}
      paint();
    },
    course: function () { return COURSE; },
    clear: function () {
      try {
        localStorage.removeItem(KEY); localStorage.removeItem(KEY2);
        if (COURSE) { localStorage.removeItem(ck()); localStorage.removeItem(ck2()); }
      } catch (e) {}
    },
    signedIn: function () { var s = read(); return !!(s && s.serial && s.code); },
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

  function css() {
    if (document.getElementById("mdx-acct-css")) return;
    var st = document.createElement("style");
    st.id = "mdx-acct-css";
    st.textContent =
      ".mdx-acct{position:relative;display:inline-block}" +
      ".mdx-acct>a{cursor:pointer}" +
      ".mdx-menu{position:absolute;top:calc(100% + 6px);left:0;z-index:9999;background:#fff;border:1px solid #dbe6f3;" +
      "border-radius:12px;box-shadow:0 12px 30px rgba(13,47,79,.16);min-width:168px;padding:6px;display:none}" +
      ".mdx-menu.on{display:block}" +
      ".mdx-menu a{display:block;padding:10px 12px;border-radius:8px;color:#0d2f4f;text-decoration:none;font-size:13.5px;font-weight:700}" +
      ".mdx-menu a:hover{background:#eef4fb}" +
      ".mdx-menu a.out{color:#a3231b}" +
      ".mdx-menu .sep{height:1px;background:#e8eef6;margin:5px 4px}" +
      ".sess-bar{display:none}";
    document.head.appendChild(st);
  }

  function paint() {
    var s = read();
    if (!s || !s.serial) return;
    var chip = document.querySelector(".float-account");
    if (!chip) return;
    css();
    var nm = latinName(s.name) || "";
    var label = nm || String(s.serial || "").toUpperCase();
    var sp = chip.querySelector("span");
    if (sp) sp.textContent = label; else chip.appendChild(document.createTextNode(label));
    chip.setAttribute("aria-label", "حسابك");
    chip.setAttribute("title", "حسابك");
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
        '<a href="/admin.html">الإدارة</a>' +
        '<a href="/my.html">الإعدادات</a>' +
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
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", paint);
  else paint();
})();
