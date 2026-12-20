/* «حسابي» ثابت أعلى يسار الصفحة، وثلاث أيقونات صغيرة على أقصى يمين الشاشة
   مخفية افتراضيًا مع زر صغير لإظهارها، ودورة: تظهر 3 ثواني وتختفي 20 ثانية. */
(function () {
  if (document.getElementById("mdx-float")) return;
  var base = "/";
  var ico = {
    help: '<path d="M4 13v-1a8 8 0 0 1 16 0v1" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><rect x="2.5" y="12.5" width="4" height="6" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/><rect x="17.5" y="12.5" width="4" height="6" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M19.5 18.5v.5a2.5 2.5 0 0 1-2.5 2.5h-3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
    wa: '<path d="M12 2.6a9.3 9.3 0 0 0-7.9 14.2L3 21.4l4.8-1.1A9.3 9.3 0 1 0 12 2.6z" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M8.6 7.9c.3-.1.6 0 .8.3l.9 1.4c.1.2.1.4 0 .6l-.5.6c.5 1 1.4 1.9 2.4 2.4l.6-.5c.2-.1.4-.1.6 0l1.4.9c.2.2.3.5.2.8-.2.7-.9 1.2-1.6 1.2-2.8 0-5-2.2-5-5 0-.7.5-1.4 1.2-1.6z" fill="currentColor"/>',
    pay: '<rect x="2.5" y="5" width="19" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M2.5 10h19" stroke="currentColor" stroke-width="1.9"/>',
    me: '<circle cx="12" cy="8" r="3.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4.5 20.5c0-4 3.4-6 7.5-6s7.5 2 7.5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  };

  if (document.querySelector(".float-account")) { /* chip lives in the header markup */ }
  else {
  var me = document.createElement("a");
  me.id = "mdx-float";
  me.className = "float-account";
  me.href = base + "my.html";
  me.title = "تسجيل الدخول";
  me.setAttribute("aria-label", "تسجيل الدخول");
  me.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ico.me + '</svg><span>تسجيل الدخول</span>';
  document.body.appendChild(me);
  }

  var wrap = document.createElement("div");
  wrap.className = "float-actions collapsed";
  wrap.id = "mdx-icons";
  wrap.innerHTML =
    '<button type="button" class="fa-toggle" aria-label="إظهار أو إخفاء الأيقونات" title="الأزرار">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
    '</button>' +
    '<div class="fa-stack">' +
      '<a class="fa fa-help" href="' + base + 'support.html" aria-label="الدعم الفني" title="الدعم الفني"><svg viewBox="0 0 24 24" aria-hidden="true">' + ico.help + '</svg></a>' +
      '<a class="fa fa-wa" href="https://wa.me/201289499878" target="_blank" rel="noopener" aria-label="تواصل الآن مع الإدارة" title="تواصل الآن مع الإدارة"><svg viewBox="0 0 24 24" aria-hidden="true">' + ico.wa + '</svg></a>' +
      '<a class="fa fa-pay" href="' + base + 'pay.html" aria-label="احجز مكانك" title="احجز مكانك"><svg viewBox="0 0 24 24" aria-hidden="true">' + ico.pay + '</svg></a>' +
    '</div>';
  document.body.appendChild(wrap);

  /* زر «دخول الحصة» في نفس العمود، تحت أيقونة الدعم الفني — بيفتح ويقفل بإيده */
  var panel = document.getElementById("lg-panel");
  var entryBtn = null;
  function hasEntryRight() {
    var signed = false;
    try { signed = !!(window.MDX_SESSION && window.MDX_SESSION.signedIn && window.MDX_SESSION.signedIn()); } catch (e) {}
    if (signed) return true;
    var mk = (location.pathname.match(/\/s\/([a-z0-9-]+)\//) || [])[1] || "";
    try {
      if (mk && localStorage.getItem("mdx-ordered-" + mk)) return true;
      if (localStorage.getItem("mdx-ordered")) return true;
    } catch (e) {}
    return false;
  }
  if (panel && !hasEntryRight()) {
    /* الزائر: شاشة التفعيل مش موجودة في الصفحة خالص */
    if (panel.parentNode) panel.parentNode.removeChild(panel);
  }
  if (panel && hasEntryRight()) {
    entryBtn = document.createElement("button");
    entryBtn.type = "button";
    entryBtn.id = "fa-entry";
    entryBtn.className = "fa fa-toggle fa-entry";
    entryBtn.setAttribute("aria-label", "دخول الحصة");
    entryBtn.title = "دخول الحصة";
    entryBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var stackEl = wrap.querySelector(".fa-stack");
    var helpEl = stackEl.querySelector(".fa-help");
    stackEl.appendChild(entryBtn);
    try {
      var signedNow = !!(window.MDX_SESSION && window.MDX_SESSION.signedIn && window.MDX_SESSION.signedIn());
      if (!signedNow) {
        var mk2 = (location.pathname.match(/\/s\/([a-z0-9-]+)\//) || [])[1] || "";
        var ord = "";
        try { ord = localStorage.getItem("mdx-ordered-" + mk2) || localStorage.getItem("mdx-ordered") || ""; } catch (e) {}
        panel.hidden = false; panel.style.display = "";
        if (ord) {
          var si = panel.querySelector('[name="serial"]');
          if (si) { si.value = ord; }
          var ci = panel.querySelector('[name="code"]');
          if (ci) setTimeout(function () { try { ci.focus(); } catch (e) {} }, 200);
        }
      }
    } catch (e) {}
    entryBtn.addEventListener("click", function () {
      try { stopEntryPeek(); } catch (e) {}
      var open = panel.hidden;
      panel.hidden = !open;
      panel.style.display = open ? "" : "none";
      entryBtn.classList.toggle("on", open);
      if (open) {
        manual = true;
        clearTimeout(timer);
        setHidden(false);
        var inp = panel.querySelector("input");
        if (inp) setTimeout(function () { try { inp.focus(); } catch (e) {} }, 80);
      }
    });
  }

  var VISIBLE_MS = 12000, HIDDEN_MS = 60000, timer = null;
  function setHidden(v) {
    wrap.classList.toggle("collapsed", v);
    
  }
  function cycle() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      setHidden(!wrap.classList.contains("collapsed"));
      cycle();
    }, wrap.classList.contains("collapsed") ? HIDDEN_MS : VISIBLE_MS);
  }
  var manual = false;
  wrap.querySelector(".fa-toggle").addEventListener("click", function () {
    manual = true;
    clearTimeout(timer);
    setHidden(!wrap.classList.contains("collapsed"));
  });
  /* «ادخل الآن» بيفتح صفحة الدخول بالكود اللي عندنا أصلاً — ولو داخل بالفعل يبقى «حسابي» */
  function loginLabel() {
    var a = document.querySelector("[data-login-link]");
    if (!a) return;
    var signed = false, nm = "";
    try { if (window.MDX_SESSION && window.MDX_SESSION.signedIn) signed = window.MDX_SESSION.signedIn();
      var s = window.MDX_SESSION && window.MDX_SESSION.get ? window.MDX_SESSION.get() : null;
      if (s && s.name) nm = String(s.name).split(/\s+/)[0];
    } catch (e) {}
    a.textContent = signed ? (nm || "حسابي") : "ادخل الآن";
  }
  loginLabel();
  window.addEventListener("storage", loginLabel);
  setTimeout(loginLabel, 1200);

  function gate() {
    var signed = false;
    try {
      if (window.MDX_SESSION && window.MDX_SESSION.signedIn) signed = window.MDX_SESSION.signedIn();
      if (!signed) {
        var s = JSON.parse(localStorage.getItem("mdx_stu") || localStorage.getItem("mdx-stu") || "null");
        signed = !!(s && s.serial && s.code);
      }
    } catch (e) {}
    wrap.classList.toggle("student", signed);
  }
  gate();
  window.addEventListener("storage", gate);
  setHidden(false);
  cycle();

  /* الزر بيعرّف بنفسه مرة واحدة: يظهر ٥ ثواني، يختفي، يظهر، يختفي — ٣ مرات وبعدها بيفضل مخفي
     لحد ما يدوس عليه، ولو داس عليه بطل العرض التلقائي خالص. */
  var peekT = [];
  function stopEntryPeek() {
    for (var pi = 0; pi < peekT.length; pi++) clearTimeout(peekT[pi]);
    peekT.length = 0;
  }
  function peekShow() {
    if (!entryBtn || entryBtn.getAttribute("data-off") === "1") return;
    entryBtn.style.display = "";
    manual = true;
    clearTimeout(timer);
    setHidden(false);
  }
  function peekHide() { if (entryBtn) entryBtn.style.display = "none"; }
  if (entryBtn) {
    peekT.push(setTimeout(peekHide, 5000));
    peekT.push(setTimeout(peekShow, 10000));
    peekT.push(setTimeout(peekHide, 15000));
    peekT.push(setTimeout(peekShow, 20000));
    peekT.push(setTimeout(function () { peekHide(); manual = false; cycle(); }, 25000));
    wrap.querySelector(".fa-toggle").addEventListener("click", function () {
      stopEntryPeek();
      if (!wrap.classList.contains("collapsed") && entryBtn.getAttribute("data-off") !== "1") entryBtn.style.display = "";
    });
  }
})();

/* التبويب الثالث في شريط الكورس: زر أخضر صغير «من هنا اشترك في الكورس» */
(function () {
  var LBL = "من هنا اشترك في الكورس";
  function apply() {
    var nav = document.querySelector("nav.course-tabs");
    if (!nav) return;
    var mobile = window.innerWidth <= 480;
    if (mobile) {
      nav.style.flexWrap = "wrap";
      nav.style.gap = "6px";
      nav.style.padding = "8px 8px 12px";
      nav.style.justifyContent = "flex-start";
    }
    var tabs = nav.querySelectorAll("a");
    for (var i = 0; i < tabs.length; i++) {
      var t = tabs[i];
      if (getComputedStyle(t).display === "none") continue;
      if (mobile && !t.classList.contains("book-tab")) {
        t.style.fontSize = ".74rem";
        t.style.padding = "6px 8px";
        t.style.flex = "0 0 auto";
      }
    }
    var a = nav.querySelector("a.book-tab");
    if (!a) return;
    a.style.background = "#0f7a4d";
    a.style.color = "#fff";
    a.style.borderRadius = "8px";
    a.style.fontWeight = "700";
    a.style.flexDirection = "row";
    a.style.flexShrink = "0";
    a.style.whiteSpace = "nowrap";
    a.style.minWidth = "0";
    a.style.transition = "none";
    a.style.animation = "none";
    a.style.gap = "3px";
    a.style.boxSizing = "border-box";
    if (mobile) {
      a.style.fontSize = "15px"; a.style.height = "auto"; a.style.minHeight = "48px"; a.style.maxHeight = "none"; a.style.flex = "0 0 100%"; a.style.margin = "10px 0 0";
      a.style.padding = "12px 14px";
      a.style.lineHeight = "1.35";
      a.style.maxWidth = "100%";
      a.style.whiteSpace = "normal";
      a.style.textAlign = "center";
    } else {
      a.style.fontSize = ".72em";
      a.style.padding = "3px 7px";
    }
    a.setAttribute("aria-label", LBL);
    var sp = a.querySelectorAll("span");
    for (var j = 0; j < sp.length; j++) { if (sp[j].parentNode) sp[j].parentNode.removeChild(sp[j]); }
    var has = false;
    for (var k = 0; k < a.childNodes.length; k++) {
      var n = a.childNodes[k];
      if (n.nodeType === 3 && (n.nodeValue || "").indexOf(LBL) > -1) has = true;
    }
    if (!has) a.appendChild(document.createTextNode(LBL));
    var ic = a.querySelector("svg");
    if (ic) { ic.style.width = mobile ? "10px" : "11px"; ic.style.height = mobile ? "10px" : "11px"; }
  }
  apply();
  var __tm = null; function __later() { clearTimeout(__tm); __tm = setTimeout(apply, 120); }
  window.addEventListener("resize", apply);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply);
  /* mdx-fix10: شلنا الـ observer اللي كان بيعيد تنسيق الشريط في لوب */
})();

/* حسابي للأدمن بس: أي حد مالوش توكن أدمن مش بيشوف الزر خالص */
(function () {
  function hide() {
    var tok = "";
    try { tok = localStorage.getItem("mdx-mydrosy-token") || ""; } catch (e) {}
    if (tok) return;
    var els = document.querySelectorAll(".float-account, #mdx-float");
    for (var i = 0; i < els.length; i++) { els[i].style.display = "none"; }
  }
  hide();
  hide(); /* mdx-fix10: مرة واحدة بدل ٣ مرات متأخرة */
})();

/* شريط الأقسام: كل الأقسام باينة في شبكة منظمة، والمفتوح أخضر */
(function () {
  var ITEMS = [
    ["/", "الرئيسية"],
    ["/s/medical-translation/index.html", "الترجمة الطبية"],
    ["/s/interpreting/index.html", "الترجمة الفورية"],
    ["/s/kids-english/index.html", "تأسيس إنجليزي"],
    ["/s/kids-arabic/index.html", "لغة عربية للأطفال"],
    ["/s/conversation/index.html", "المحادثة"],
    ["/s/kids-math/index.html", "تأسيس رياضيات"],
    ["/s/arabic-foreigners/index.html", "تأهيل الأعاجم"],
    ["/s/quran/index.html", "تحفيظ القرآن"]
  ];
  var ICON = {
    home: '<svg class="nav-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/></svg>',
    book: '<svg class="nav-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 5.5h6a3 3 0 0 1 3 3V20a2.5 2.5 0 0 0-2.5-2.5H4z"/><path d="M20 5.5h-6a3 3 0 0 0-3 3V20a2.5 2.5 0 0 1 2.5-2.5H20z"/></svg>'
  };
  function build() {
    var row = document.querySelector("div.nav.course-row");
    if (!row) return;
    if (row.getAttribute("data-mdx-grid") === "1") return;
    var html = "";
    for (var i = 0; i < ITEMS.length; i++) {
      var h = ITEMS[i][0], lbl = ITEMS[i][1];
      var ico = (h === "/") ? ICON.home : ICON.book;
      html += '<a href="' + h + '" class="nav-course"><span class="bi"><span class="lbl-full">' + lbl + '</span><span class="lbl-short">' + lbl + '</span></span></a>';
    }
    row.innerHTML = html;
    row.setAttribute("data-mdx-grid", "1");
    row.style.display = "grid";
    row.style.gridTemplateColumns = "repeat(3, minmax(0,1fr))";
    row.style.gap = "8px";
    row.style.flexWrap = "nowrap";
    row.style.overflow = "visible";
    if (window.innerWidth >= 640) { row.style.gridTemplateColumns = "repeat(5, minmax(0,1fr))"; }
    var st = document.getElementById("mdx-navgrid-css");
    if (!st) {
      st = document.createElement("style");
      st.id = "mdx-navgrid-css";
      st.textContent = ".nav.course-row{display:grid !important;grid-template-columns:repeat(3,minmax(0,1fr)) !important;gap:8px !important;overflow:visible !important;padding:0 !important}@media (min-width:640px){.nav.course-row{grid-template-columns:repeat(5,minmax(0,1fr)) !important}}.nav.course-row a.nav-course{display:flex !important;flex-direction:column !important;align-items:center;justify-content:center;gap:4px;text-align:center;min-height:48px !important;padding:10px 6px !important;border-radius:12px !important;box-sizing:border-box;width:auto !important;min-width:0 !important}.nav.course-row a.nav-course .bi{display:block !important;width:100%}.nav.course-row a.nav-course .lbl-full{display:none !important}.nav.course-row a.nav-course .lbl-short{display:block !important;font-size:11.5px;font-weight:800;line-height:1.35;white-space:normal;word-break:break-word}";
      document.head.appendChild(st);
    }
  }
  build();
  [200, 900].forEach(function (ms) { setTimeout(build, ms); });
})();

/* صفحة الكورس: زر الاشتراك فوق التابات التلاتة، والتابات بترتيبها */
(function () {
  var ORDER = ["نبذة عن المحاضر", "تفاصيل الكورس", "الجدول والحضور"];
  function run() {
    var links = document.querySelectorAll("a");
    var tabs = [];
    for (var i = 0; i < links.length; i++) {
      var t = (links[i].textContent || "").trim();
      if (ORDER.indexOf(t) > -1 && (!tabs.length || links[i].parentNode === tabs[0].parentNode)) tabs.push(links[i]);
    }
    if (document.querySelector(".lc-slide")) return;
    if (tabs.length < 2) return;
    var tabsBox = tabs[0].parentNode;
    var buy = null;
    var all = document.querySelectorAll("a,button,div");
    for (var k = 0; k < all.length; k++) {
      var x = all[k];
      var tx = (x.textContent || "").trim();
      if (tx.indexOf("من هنا اشترك في الكورس") > -1 && x.children.length < 3) { buy = x; break; }
    }
    if (buy && buy.getAttribute("data-mdx-moved") !== "1") {
      buy.style.margin = "0 0 12px";
      tabsBox.parentNode.insertBefore(buy, tabsBox);
      buy.setAttribute("data-mdx-moved", "1");
    }
    var map = {};
    for (var q = 0; q < tabs.length; q++) { map[(tabs[q].textContent || "").trim()] = tabs[q]; }
    if (tabsBox.getAttribute("data-mdx-tabs") !== "1") {
      for (var r = 0; r < ORDER.length; r++) { if (map[ORDER[r]]) tabsBox.appendChild(map[ORDER[r]]); }
      tabsBox.setAttribute("data-mdx-tabs", "1");
    }
  }
  run();
  [300, 1200].forEach(function (ms) { setTimeout(run, ms); });
})();

/* فاصل بين القائمة الرئيسية والصفحة، والصفحة في كارت لوحدها */
(function () {
  function run() {
    var row = document.querySelector("div.nav.course-row");
    if (row && !document.getElementById("mdx-sep")) {
      var sep = document.createElement("div");
      sep.id = "mdx-sep";
      sep.style.cssText = "height:1px;background:#cfdcea;margin:14px 0 0;box-shadow:0 1px 0 #fff inset;";
      row.parentNode.insertBefore(sep, row.nextSibling);
    }
    var main = document.querySelector("main") || document.querySelector(".page") || document.querySelector("#main");
    if (main && main.getAttribute("data-mdx-card") !== "1") {
      main.style.background = "#fff";
      main.style.border = "1px solid #dbe6f2";
      main.style.borderRadius = "18px";
      main.style.boxShadow = "0 6px 22px -18px rgba(12,42,72,.45)";
      main.style.padding = "14px 12px";
      main.style.margin = "14px 10px 24px";
      main.style.boxSizing = "border-box";
      main.setAttribute("data-mdx-card", "1");
    }
  }
  run();
  [300, 1200].forEach(function (ms) { setTimeout(run, ms); });
})();

/* ثبات الهيدر: مفيش أنيميشن، ومفيش تداخل بين القائمة وزر الاشتراك */
(function () {
  if (document.getElementById("mdx-stable-css")) return;
  var st = document.createElement("style");
  st.id = "mdx-stable-css";
  st.textContent = ".site-head{height:auto !important;min-height:0 !important;max-height:none !important;overflow:visible !important;position:static !important;transition:none !important;animation:none !important}.nav.course-row,.nav.course-row *,.course-tabs,.course-tabs *,a.book-tab,#mdx-sep{transition:none !important;animation:none !important}.nav.course-row:not([data-mdx-grid]){visibility:hidden}a.book-tab{position:static !important;display:block !important;width:100% !important;height:48px !important;min-height:48px !important;max-height:48px !important;margin:14px 0 0 !important;transform:none !important;transition:none !important;animation:none !important;box-sizing:border-box !important;line-height:48px !important;text-align:center}.course-tabs{display:block !important;margin:12px 0 0 !important}#mdx-sep{margin:14px 0 0 !important}";
  document.head.appendChild(st);
})();

/* تاب الصفحة الحالية: يبقى أخضر عشان يبان إنه هو المفتوح */
(function () {
  function section(p) {
    if (p === "/" || p === "" || p === "/index.html") return "home";
    if (p.indexOf("/lecturer/") === 0) {
      if (p.indexOf("aya-elnaggar") > -1) return "medical-translation";
      if (p.indexOf("kids-english") > -1) return "kids-english";
      if (p.indexOf("conversation") > -1) return "conversation";
      if (p.indexOf("arabic-foreigners") > -1) return "arabic-foreigners";
      if (p.indexOf("interpreting") > -1) return "interpreting";
      return "";
    }
    var m = p.match(/^\/s\/([a-z0-9-]+)\//);
    if (m) return m[1];
    if (p.indexOf("my.html") > -1) return "my";
    return "";
  }
  function mark() {
    var sec = section(location.pathname);
    var links = document.querySelectorAll("div.nav.course-row a.nav-course");
    for (var i = 0; i < links.length; i++) {
      var a = links[i], h = a.getAttribute("href") || "";
      var on = false;
      if (sec === "home" && (h === "/" || h === "/index.html")) on = true;
      if (sec === "my" && h.indexOf("my.html") > -1) on = true;
      if (sec && sec !== "home" && sec !== "my" && h.indexOf("/s/" + sec + "/") > -1) on = true;
      a.classList.remove("mdx-on"); a.style.background = ""; a.style.color = "";
      if (on) { a.classList.add("mdx-on"); a.style.background = "#0f7a4d"; a.style.color = "#fff"; }
    }
  }
  mark();
  [300, 1200, 3000].forEach(function (ms) { setTimeout(mark, ms); });
})();

/* إخفاء «حسابي» عن أي حد مش أدمن — بقاعدة CSS قوية */
(function () {
  var tok = "";
  try { tok = localStorage.getItem("mdx-mydrosy-token") || ""; } catch (e) {}
  var st = document.createElement("style");
  st.id = "mdx-admin-gate";
  st.textContent = tok ? "" : ".float-account,#mdx-float{display:none !important;visibility:hidden !important;}";
  (document.head || document.documentElement).appendChild(st);
  if (tok) document.documentElement.classList.add("mdx-admin");
})();

/* الزرار اسمه «حسابي» في كل مكان */
(function () {
  function ren() {
    var els = document.querySelectorAll(".float-account, #mdx-float");
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      e.setAttribute("title", "حسابي");
      e.setAttribute("aria-label", "حسابي");
      var sp = e.querySelector("span");
      if (sp) sp.textContent = "حسابي";
      else if ((e.textContent || "").indexOf("تسجيل الدخول") > -1) e.textContent = e.textContent.replace("تسجيل الدخول", "حسابي");
    }
  }
  ren();
  [300, 1200, 3000].forEach(function (ms) { setTimeout(ren, ms); });
})();

/* تاب الهيدر: يفتح الصفحة الكاملة على طول + لون أخضر ثابت */
(function () {
  var st = document.createElement("style");
  st.textContent = "div.nav.course-row a.nav-course.mdx-on{background:#0f7a4d !important;color:#fff !important;}";
  (document.head || document.documentElement).appendChild(st);
  function fix() {
    var links = document.querySelectorAll("div.nav.course-row a.nav-course");
    for (var i = 0; i < links.length; i++) {
      var a = links[i], h = a.getAttribute("href") || "";
      var m = h.match(/^\/s\/([a-z0-9-]+)\/(details|index|course)\.html$/);
      if (m) a.setAttribute("href", "/s/" + m[1] + "/");
      /* اللون بيتحسب من المسار في البلوك التالي */
    }
  }
  fix();
  [300, 1200].forEach(function (ms) { setTimeout(fix, ms); });
})();

/* صف تابات الكورس موجود في كل صفحات الكورس، والزرار الأحمر مقاسه مرتب */
(function () {
  var LEC = { "medical-translation": "aya-elnaggar", "kids-english": "kids-english", "conversation": "conversation", "arabic-foreigners": "arabic-foreigners", "interpreting": "interpreting" };
  function sec(p) {
    if (p.indexOf("/lecturer/") === 0) {
      var f = (p.split("/").pop() || "").replace(".html", "");
      for (var k in LEC) if (LEC[k] === f) return k;
      return "";
    }
    var m = p.match(/^\/s\/([a-z0-9-]+)\//);
    return m ? m[1] : "";
  }
  function ensureRow() {
    var ex = document.querySelector("nav.course-tabs");
    if (ex) {
      var vis = 0, kids = ex.querySelectorAll("a");
      for (var q = 0; q < kids.length; q++) { if (getComputedStyle(kids[q]).display !== "none") vis++; }
      if (vis >= 2) return;
    }

    var s = sec(location.pathname);
    if (!s || !LEC[s]) return;
    var nav = ex || document.createElement("nav");
    nav.className = "course-tabs mdx-row-ensure";
    nav.setAttribute("aria-label", "أقسام الكورس");
    nav.innerHTML = '<a href="/lecturer/' + LEC[s] + '.html">نبذة عن المحاضر<span>Lecturer</span></a>' +
      '<a href="/s/' + s + '/details.html">تفاصيل الكورس<span>Details</span></a>' +
      '<a href="/pay.html?c=' + s + '" class="book-tab">من هنا اشترك في الكورس</a>';
    if (!ex) { var host = document.querySelector("div.nav.course-row"); if (host && host.parentNode) host.parentNode.insertBefore(nav, host.nextSibling); }
  }
  function paint() {
    var here = (location.pathname.split("/").pop() || "").toLowerCase();
    var tabs = document.querySelectorAll("nav.course-tabs a");
    for (var i = 0; i < tabs.length; i++) {
      var a = tabs[i];
      if (a.classList.contains("book-tab")) {
        a.style.setProperty("background", "#f1c40f", "important");
        a.style.setProperty("color", "#14243a", "important");
        a.style.setProperty("font-weight", "800", "important");
        a.style.setProperty("font-size", "15px", "important");
        a.style.setProperty("padding", "12px 14px", "important");
        a.style.setProperty("height", "auto", "important");
        a.style.setProperty("line-height", "1.35", "important");
        a.style.setProperty("border-radius", "8px", "important");
        a.style.setProperty("white-space", "nowrap", "important");
        a.style.setProperty("flex", "0 0 auto", "important");
        a.style.setProperty("box-sizing", "border-box", "important");
        a.style.setProperty("transition", "none", "important");
        a.style.setProperty("animation", "none", "important");
        a.style.setProperty("transform", "none", "important");
        if (!a.getAttribute("data-red")) { a.setAttribute("data-red", "1"); a.addEventListener("click", function () { a.style.setProperty("background", "#c0392b", "important"); a.style.setProperty("color", "#fff", "important"); }); }
        continue;
      }
      var h = (a.getAttribute("href") || "").split("/").pop().toLowerCase();
      if (h && h === here) { a.style.background = "#0f7a4d"; a.style.color = "#fff"; }
    }
  }
  ensureRow(); paint();
  [300, 1000, 2500].forEach(function (ms) { setTimeout(function () { ensureRow(); paint(); }, ms); });
})();

/* ===== تنقّل ناعم: تحميل مسبق للتابات + دخول الصفحة بدون وميض ===== */
(function () {
  var seen = {};
  function pre(u) {
    if (!u || seen[u]) return;
    seen[u] = 1;
    try {
      var l = document.createElement("link");
      l.rel = "prefetch"; l.href = u; l.as = "document";
      document.head.appendChild(l);
    } catch (e) {}
  }
  function preAll() {
    var links = document.querySelectorAll("nav.course-tabs a[href], div.nav.course-row a[href]");
    for (var i = 0; i < links.length; i++) {
      var h = links[i].getAttribute("href") || "";
      if (h && h.charAt(0) !== "#" && !/^(mailto|tel|javascript):/i.test(h)) pre(links[i].href);
    }
  }
  function anchorOf(e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return null;
    if (a.target === "_blank") return null;
    var h = a.getAttribute("href") || "";
    if (!h || h.charAt(0) === "#" || /^(mailto|tel|javascript):/i.test(h)) return null;
    if (a.host && a.host !== location.host) return null;
    return a;
  }
  document.addEventListener("pointerover", function (e) { var a = anchorOf(e); if (a) pre(a.href); }, true);
  document.addEventListener("touchstart", function (e) { var a = anchorOf(e); if (a) pre(a.href); }, { capture: true, passive: true });
  preAll();
  [600, 2000, 4000].forEach(function (ms) { setTimeout(preAll, ms); });
})();

/* ===== نظام ألوان الزراير: أحمر عند الضغط، أخضر عند التنقّل ===== */
(function () {
  var RED = "#c0392b", GREEN = "#0f7a4d";
  var st = document.createElement("style");
  st.textContent = "nav.course-tabs{flex-wrap:wrap !important;overflow:visible !important;max-width:100% !important;box-sizing:border-box !important;}nav.course-tabs a.book-tab,nav.course-tabs a.book-tab:hover,nav.course-tabs a.book-tab:focus,nav.course-tabs a.book-tab:active{background:#f1c40f !important;color:#14243a !important;}";
  (document.head || document.documentElement).appendChild(st);
  function txt(el) { return (el.textContent || "").replace(/\s+/g, " "); }
  function isBook(el) { return el.className && String(el.className).indexOf("book-tab") > -1; }
  function isSub(el) { return txt(el).indexOf("اشترك") > -1; }
  function isSend(el) { return el.tagName === "BUTTON" && txt(el).indexOf("بياناتي") > -1; }
  function setC(el, bg, fg) {
    el.style.setProperty("background", bg, "important");
    el.style.setProperty("color", fg || "#fff", "important");
    el.style.setProperty("border-color", bg, "important");
  }
  function remember(el) {
    if (el.__mdxBg) return;
    var cs = getComputedStyle(el);
    el.__mdxBg = cs.backgroundColor;
    el.__mdxFg = cs.color;
    el.__mdxBd = cs.borderColor;
  }
  function lbl(el) { return el.querySelector("span.bi > span") || el.querySelector("span"); }
  function restore(el) {
    if (!el.__mdxBg) return;
    el.style.setProperty("background", el.__mdxBg, "important");
    el.style.setProperty("color", el.__mdxFg, "important");
    el.style.setProperty("border-color", el.__mdxBd || el.__mdxBg, "important");
    if (el.__mdxTxt) { var s = lbl(el); if (s) s.textContent = el.__mdxTxt; else if (el.tagName === "BUTTON") el.textContent = el.__mdxTxt; el.__mdxTxt = null; }
  }
  document.addEventListener("pointerdown", function (e) {
    var el = e.target && e.target.closest ? e.target.closest("a,button") : null;
    if (!el) return;
    if (isBook(el)) return;
    remember(el);
    if (isSub(el)) { setC(el, RED); return; }
    if (isSend(el)) {
      var s = lbl(el);
      el.__mdxTxt = (s ? s.textContent : el.textContent).trim() || "ابعت بياناتي";
      if (s) s.textContent = "جاري التحميل"; else el.textContent = "جاري التحميل";
      setC(el, RED);
      return;
    }
    if (el.tagName === "A") setC(el, GREEN);
  }, true);
  document.addEventListener("pointerup", function (e) {
    var el = e.target && e.target.closest ? e.target.closest("a,button") : null;
    if (!el || !el.__mdxBg || isBook(el)) return;
    setTimeout(function () { if (!el.__mdxOk) restore(el); }, 280);
  }, true);
  document.addEventListener("pointercancel", function (e) {
    var el = e.target && e.target.closest ? e.target.closest("a,button") : null;
    if (el && !isBook(el)) restore(el);
  }, true);
  function watch() {
    var box = document.querySelector("#b-msg, .status, .form-status");
    if (!box || box.__mdxW) return;
    box.__mdxW = 1;
    var chk = function () {
      var t = box.textContent || "";
      if (/تم|نجح|وصل/.test(t) && box.offsetParent !== null) {
        var b = document.querySelector("#b-send");
        if (b) { b.__mdxOk = 1; setC(b, GREEN); var s = lbl(b); if (s) s.textContent = "تم الإرسال"; }
      }
    };
    try { new MutationObserver(chk).observe(box, { childList: true, subtree: true, characterData: true }); } catch (err) {}
    chk();
  }
  watch();
  [800, 2000, 4000].forEach(function (ms) { setTimeout(watch, ms); });
})();

/* ===== زرار «من هنا اشترك في الكورس»: أصفر، وأخضر 10 ثواني بعد الضغط ===== */
(function () {
  var Y = "#f1c40f", YT = "#14243a", G = "#0f7a4d";
  function tabs() { return document.querySelectorAll("nav.course-tabs a.book-tab"); }
  function fix(force) {
    var a = tabs();
    for (var i = 0; i < a.length; i++) {
      if (!force && (a[i].__mdxDown || (a[i].__mdxGreenUntil && Date.now() < a[i].__mdxGreenUntil))) continue;
      a[i].__mdxGreenUntil = 0;
      var onBook = //booking.html$/.test(location.pathname);
      a[i].style.setProperty("background", onBook ? G : Y, "important");
      a[i].style.setProperty("color", onBook ? "#fff" : YT, "important");
      a[i].style.setProperty("border-color", Y, "important");
      if (a[i].textContent.trim() !== "من هنا اشترك في الكورس") a[i].textContent = "من هنا اشترك في الكورس";
      a[i].style.setProperty("transition", "none", "important");
      a[i].style.setProperty("animation", "none", "important");
    }
  }
  document.addEventListener("pointerdown", function (e) {
    var el = e.target && e.target.closest ? e.target.closest("a.book-tab") : null;
    if (!el) return;
    el.__mdxDown = 1;
    el.style.setProperty("background", G, "important");
    el.style.setProperty("color", "#fff", "important");
    el.style.setProperty("border-color", G, "important");
  }, true);
  function up() {
    var a = tabs();
    for (var i = 0; i < a.length; i++) { if (a[i].__mdxDown) { a[i].__mdxDown = 0; a[i].__mdxGreenUntil = Date.now() + 10000; } }
    setTimeout(function () { fix(true); }, 10000);
  }
  ["pointerup", "pointercancel", "pointerleave", "touchend", "mouseup", "blur"].forEach(function (ev) { document.addEventListener(ev, up, true); });
  fix(true);
  [300, 800, 1500, 2500, 4000].forEach(function (ms) { setTimeout(function () { fix(true); }, ms); });
  window.addEventListener("pageshow", function () { fix(true); });
  window.addEventListener("resize", function () { fix(true); });
})();

/* ===== ضمان صف التابات في كل صفحة كورس + تلوين التاب النشط أخضر ===== */
(function () {
  var LEC = { "medical-translation": "aya-elnaggar", "kids-english": "kids-english", "conversation": "conversation", "arabic-foreigners": "arabic-foreigners", "interpreting": "interpreting" };
  function sec(p) {
    if (p.indexOf("/lecturer/") === 0) {
      var f = (p.split("/").pop() || "").replace(".html", "");
      for (var k in LEC) if (LEC[k] === f) return k;
      return "";
    }
    var m = p.match(/^\/s\/([a-z0-9-]+)\//);
    return m ? m[1] : "";
  }
  function build(s) {
    var nav = document.createElement("nav");
    nav.className = "course-tabs";
    nav.setAttribute("aria-label", "أقسام الكورس");
    nav.innerHTML = '<a href="/lecturer/' + LEC[s] + '.html">نبذة عن المحاضر</a>' +
      '<a href="/s/' + s + '/details.html">تفاصيل الكورس</a>' +
      '<a href="/pay.html?c=' + s + '" class="book-tab">من هنا اشترك في الكورس</a>';
    return nav;
  }
  function paint(nav) {
    var here = (location.pathname.split("/").pop() || "").toLowerCase();
    var links = nav.querySelectorAll("a");
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (a.className && String(a.className).indexOf("book-tab") > -1) continue;
      var h = (a.getAttribute("href") || "").split("/").pop().toLowerCase();
      if (h && h === here) { a.style.setProperty("background", "#0f7a4d", "important"); a.style.setProperty("color", "#fff", "important"); }
    }
  }
  function ensure() {
    var s = sec(location.pathname);
    if (!s || !LEC[s]) return;
    var ex = document.querySelector("nav.course-tabs");
    if (ex) {
      var vis = 0, kids = ex.querySelectorAll("a");
      for (var i = 0; i < kids.length; i++) if (getComputedStyle(kids[i]).display !== "none") vis++;
      if (vis >= 2) { paint(ex); return; }
      var fresh = build(s);
      if (ex.parentNode) { ex.parentNode.replaceChild(fresh, ex); paint(fresh); }
      return;
    }
    var nav = build(s);
    var host = document.querySelector("div.nav.course-row");
    if (host && host.parentNode) host.parentNode.insertBefore(nav, host.nextSibling);
    else {
      var hd = document.querySelector("header.site-head") || document.querySelector("header");
      if (hd && hd.parentNode) hd.parentNode.insertBefore(nav, hd.nextSibling);
      else document.body.insertBefore(nav, document.body.firstChild);
    }
    paint(nav);
  }
  ensure();
  [400, 1200, 2500, 4000].forEach(function (ms) { setTimeout(ensure, ms); });
})();

/* ===== أي زرار «اشترك في الكورس» يودّي على booking.html بتاعة نفس الكورس ===== */
(function () {
  var LECM = { "aya-elnaggar": "medical-translation", "kids-english": "kids-english", "conversation": "conversation", "arabic-foreigners": "arabic-foreigners", "interpreting": "interpreting" };
  function courseHere() {
    var m = location.pathname.match(/^\/s\/([a-z0-9-]+)\//);
    if (m) return m[1];
    if (location.pathname.indexOf("/lecturer/") === 0) {
      var f = (location.pathname.split("/").pop() || "").replace(".html", "");
      return LECM[f] || "";
    }
    return "";
  }
  function fix() {
    var c = courseHere();
    if (!c) return;
    var links = document.querySelectorAll("a[href]");
    for (var i = 0; i < links.length; i++) {
      var a = links[i], h = a.getAttribute("href") || "";
      if ((a.textContent || "").indexOf("اشترك") === -1) continue;
      if (/(^|\/)booking\.html(\?|$)/.test(h) && h.charAt(0) !== "/") a.setAttribute("href", "/pay.html?c=" + c);
      else if (/(^|\/)booking\.html(\?|$)/.test(h)) a.setAttribute("href", "/pay.html?c=" + c);
    }
  }
  fix();
  [400, 1200, 2500, 4000].forEach(function (ms) { setTimeout(fix, ms); });
})();

/* ===== صفحة المحاضر: قسم «تفاصيل الكورس» + زرار اشتراك كبير تحت ===== */
(function () {
  if (location.pathname.indexOf("/lecturer/") !== 0) return;
  var LECM = { "aya-elnaggar": "medical-translation", "kids-english": "kids-english", "conversation": "conversation", "arabic-foreigners": "arabic-foreigners", "interpreting": "interpreting" };
  var f = (location.pathname.split("/").pop() || "").replace(".html", "");
  var course = LECM[f] || "";
  if (!course) return;
  function build(ul) {
    var sec = document.createElement("section");
    sec.id = "mdx-lec-details";
    sec.style.cssText = "max-width:980px;margin:18px auto;padding:16px;border:1px solid #dde8f5;border-radius:16px;background:#fff;";
    var h = document.createElement("h2");
    h.textContent = "تفاصيل الكورس";
    h.style.cssText = "margin:0 0 10px;font-size:18px;color:#12263a;";
    sec.appendChild(h);
    if (ul) {
      var list = ul.cloneNode(true);
      list.style.cssText = "margin:0;padding-inline-start:18px;line-height:2;font-size:14px;color:#243b53;";
      sec.appendChild(list);
    } else {
      var p = document.createElement("p");
      p.style.cssText = "margin:0;font-size:14px;color:#5c7186;";
      p.textContent = "افتح صفحة تفاصيل الكورس لمعرفة المنهج والمواعيد والأسعار.";
      sec.appendChild(p);
    }
    var a = document.createElement("a");
    a.href = "/s/" + course + "/details.html";
    a.textContent = "صفحة التفاصيل كاملة";
    a.style.cssText = "display:inline-block;margin-top:12px;font-weight:800;color:#1d6fd8;text-decoration:none;font-size:14px;";
    sec.appendChild(a);
    var btn = document.createElement("a");
    btn.href = "/pay.html?c=" + course;
    btn.textContent = "اشترك في الكورس";
    btn.style.cssText = "display:block;width:100%;box-sizing:border-box;text-align:center;margin-top:16px;background:#0f7a4d;color:#fff;font-weight:800;font-size:16px;padding:14px 16px;border-radius:12px;text-decoration:none;";
    sec.appendChild(btn);
    return sec;
  }
  function place(sec) {
    var host = document.querySelector("main") || document.body;
    var contact = null;
    var all = host.querySelectorAll("section,div.card");
    for (var i = 0; i < all.length; i++) {
      var t = all[i].textContent || "";
      if (/واتس|واتساب|اتصال|اتصل|كلمنا/.test(t) && all[i].querySelector("a[href*='wa.me'], a[href^='tel:']")) { contact = all[i]; break; }
    }
    if (contact && contact.parentNode) contact.parentNode.insertBefore(sec, contact);
    else host.appendChild(sec);
  }
  function go() {
    if (document.getElementById("mdx-lec-details")) return;
    fetch("/s/" + course + "/details.html", { cache: "no-store" })
      .then(function (r) { return r.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, "text/html");
        var ul = doc.querySelector("main ul, .card ul, ul");
        place(build(ul));
      })
      .catch(function () { place(build(null)); });
  }
  [700, 2000, 4000].forEach(function (ms) { setTimeout(go, ms); });
})();

/* ===== زرار «اشترك في الكورس» في آخر صفحة «تفاصيل الكورس» ===== */
(function () {
  var m = location.pathname.match(/^\/s\/([a-z0-9-]+)\/details\.html$/);
  if (!m) return;
  var course = m[1];
  function go() {
    if (document.getElementById("mdx-details-sub")) return;
    var host = document.querySelector("main") || document.body;
    var a = document.createElement("a");
    a.id = "mdx-details-sub";
    a.href = "/pay.html?c=" + course;
    a.textContent = "اشترك في الكورس";
    a.style.cssText = "display:block;width:100%;box-sizing:border-box;text-align:center;margin:20px auto 28px;max-width:980px;background:#0f7a4d;color:#fff;font-weight:800;font-size:16px;padding:14px 16px;border-radius:12px;text-decoration:none;";
    host.appendChild(a);
  }
  [700, 2000, 4000].forEach(function (ms) { setTimeout(go, ms); });
})();

/* ===== صف التابات: أربعة بالظبط، بنفس الترتيب، في كل صفحات الكورس ===== */
(function () {
  var LEC = { "medical-translation": "aya-elnaggar", "kids-english": "kids-english", "conversation": "conversation", "arabic-foreigners": "arabic-foreigners", "interpreting": "interpreting" };
  function courseHere() {
    var m = location.pathname.match(/^\/s\/([a-z0-9-]+)\//);
    if (m) return m[1];
    if (location.pathname.indexOf("/lecturer/") === 0) {
      var f = (location.pathname.split("/").pop() || "").replace(".html", "");
      for (var k in LEC) if (LEC[k] === f) return k;
    }
    return "";
  }
  var WANT = ["نبذة عن المحاضر", "تفاصيل الكورس", "الجدول والحضور والمتابعة", "من هنا اشترك في الكورس"];
  function enforce() {
    var c = courseHere();
    if (!c) return;
    var nav = document.querySelector("nav.course-tabs");
    if (!nav) return;
    var links = nav.querySelectorAll("a");
    var labels = [];
    for (var i = 0; i < links.length; i++) labels.push((links[i].textContent || "").trim().split("\n")[0]);
    var same = links.length === 4;
    if (same) for (var j = 0; j < 4; j++) { var hh = (links[j].getAttribute("href") || "").split("?")[0].replace(/^https?:\/\/[^\/]+/, ""); if (hh !== ["/lecturer/" + LEC[c] + ".html", "/s/" + c + "/details.html", "/s/" + c + "/schedule.html", "/s/" + c + "/booking.html"][j]) same = false; }
    if (!same) {
      nav.innerHTML =
        '<a href="/lecturer/' + LEC[c] + '.html">نبذة عن المحاضر</a>' +
        '<a href="/s/' + c + '/details.html">تفاصيل الكورس</a>' +
        '<a href="/s/' + c + '/schedule.html">الجدول والحضور والمتابعة</a>' +
        '<a href="/pay.html?c=' + c + '" class="book-tab">من هنا اشترك في الكورس</a>';
      links = nav.querySelectorAll("a");
    }
    for (var q = 0; q < links.length; q++) {
      if (getComputedStyle(links[q]).display === "none") links[q].style.setProperty("display", "", "important");
    }
  }
  enforce();
  window.addEventListener("pageshow", function () { enforce(); });
  window.addEventListener("resize", function () { enforce(); });
})();

/* ===== «من هنا اشترك في الكورس» آخر تاب في الصف ===== */
(function () {
  function fix() {
    var nav = document.querySelector("nav.course-tabs");
    if (!nav) return;
    var book = nav.querySelector("a.book-tab");
    if (!book) return;
    if (nav.lastElementChild !== book) nav.appendChild(book);
  }
  fix();
  [300, 800, 1500, 2500, 4000].forEach(function (ms) { setTimeout(function () { fix(); }, ms); });
  window.addEventListener("pageshow", function () { fix(); });
  window.addEventListener("resize", function () { fix(); });
})();

/* ===== صورة جدول المحاضرات ظاهرة دايمًا في تاب الجدول ===== */
(function () {
  var m = location.pathname.match(/^\/s\/([a-z0-9-]+)\/(schedule|attendance)\.html$/);
  if (!m) return;
  var course = m[1];
  function go() {
    if (document.getElementById("mdx-sched-img")) return;
    var host = document.querySelector("main") || document.body;
    var box = document.createElement("div");
    box.id = "mdx-sched-img";
    box.style.cssText = "max-width:980px;margin:16px auto;padding:12px;border:1px solid #dde8f5;border-radius:16px;background:#fff;text-align:center;";
    var h = document.createElement("h2");
    h.textContent = "جدول المحاضرات";
    h.style.cssText = "margin:0 0 10px;font-size:17px;color:#12263a;";
    var img = document.createElement("img");
    img.src = "/schedule/" + course + ".png";
    img.alt = "جدول المحاضرات";
    img.style.cssText = "max-width:100%;height:auto;border-radius:10px;display:block;margin:0 auto;";
    img.onerror = function () { box.style.display = "none"; };
    box.appendChild(h);
    box.appendChild(img);
    host.insertBefore(box, host.firstChild);
  }
  [700, 2000, 4000].forEach(function (ms) { setTimeout(go, ms); });
})();

/* ===== الموبايل: التلات تابات في سطر واحد، وزرار الاشتراك سطر لوحده ===== */
(function () {
  var st = document.createElement("style");
  st.id = "mdx-tabs-mobile";
  st.textContent =
    "@media (max-width:560px){" +
    "nav.course-tabs{display:flex !important;flex-wrap:wrap !important;gap:6px !important;align-items:stretch !important;padding:0 8px !important;box-sizing:border-box !important;}" +
    "nav.course-tabs a:not(.book-tab){flex:1 1 0 !important;min-width:0 !important;width:auto !important;white-space:normal !important;word-break:break-word !important;text-align:center !important;font-size:11px !important;line-height:1.25 !important;padding:6px 3px !important;display:flex !important;align-items:center !important;justify-content:center !important;box-sizing:border-box !important;}" +
    "nav.course-tabs a.book-tab{flex:1 0 100% !important;margin:8px 0 0 !important;text-align:center !important;justify-content:center !important;}" +
    "}";
  (document.head || document.documentElement).appendChild(st);
})();

/* ===== ثبات صف التابات: عرض وارتفاع ثابت، والتغيير في اللون بس ===== */
(function () {
  var st = document.createElement("style");
  st.id = "mdx-tabs-stable";
  st.textContent =
    "nav.course-tabs{row-gap:8px !important;}" +
    "nav.course-tabs a{box-sizing:border-box !important;font-weight:800 !important;border:1px solid transparent !important;transition:none !important;animation:none !important;transform:none !important;}" +
    "nav.course-tabs a:not(.book-tab){height:44px !important;min-height:44px !important;max-height:44px !important;display:flex !important;align-items:center !important;justify-content:center !important;}" +
    "@media (max-width:560px){" +
    "nav.course-tabs a:not(.book-tab){flex:1 1 0 !important;width:0 !important;min-width:0 !important;font-size:11px !important;line-height:1.2 !important;white-space:normal !important;text-align:center !important;padding:4px 3px !important;}" +
    "nav.course-tabs a.book-tab{flex:1 0 100% !important;height:40px !important;min-height:40px !important;max-height:40px !important;display:flex !important;align-items:center !important;justify-content:center !important;margin:8px 0 0 !important;}" +
    "}";
  (document.head || document.documentElement).appendChild(st);
})();

/* ===== تثبيت عرض التابات بالإنلاين: تلاتة في سطر والزرار سطر لوحده ===== */
(function () {
  function fix() {
    var nav = document.querySelector("nav.course-tabs");
    if (!nav) return;
    var as = nav.querySelectorAll("a");
    for (var i = 0; i < as.length; i++) {
      var a = as[i];
      var isBook = a.className && String(a.className).indexOf("book-tab") > -1;
      if (isBook) {
        a.style.setProperty("flex", "0 0 100%", "important");
        a.style.setProperty("width", "auto", "important");
        a.style.setProperty("height", "auto", "important");
        a.style.setProperty("min-height", "48px", "important");
        a.style.setProperty("max-height", "none", "important");
        a.style.setProperty("margin", "8px 0 0 0", "important");
        a.style.setProperty("box-sizing", "border-box", "important");
      } else {
        a.style.setProperty("flex", "1 1 0%", "important");
        a.style.setProperty("width", "auto", "important");
        a.style.setProperty("min-width", "0", "important");
        a.style.setProperty("height", "44px", "important");
        a.style.setProperty("min-height", "44px", "important");
        a.style.setProperty("max-height", "44px", "important");
        a.style.setProperty("box-sizing", "border-box", "important");
        a.style.setProperty("display", "flex", "important");
        a.style.setProperty("align-items", "center", "important");
        a.style.setProperty("justify-content", "center", "important");
        a.style.setProperty("font-weight", "800", "important");
        a.style.setProperty("transition", "none", "important");
      }
    }
  }
  fix();
  [300, 800, 1500, 2500, 4000].forEach(function (ms) { setTimeout(function () { fix(); }, ms); });
  window.addEventListener("pageshow", function () { fix(); });
  window.addEventListener("resize", function () { fix(); });
})();

/* ===== «حسابي» في الهيدر أعلى الشمال، زيه زي شعار M ===== */
(function () {
  function go() {
    var ht = document.querySelector("header.site-head .head-top") || document.querySelector(".head-top");
    if (!ht || document.getElementById("mdx-acct")) return;
    var mark = ht.querySelector(".brand-mark");
    var a = document.createElement("a");
    a.id = "mdx-acct";
    a.href = "/admin.html";
    a.textContent = "حسابي";
    a.setAttribute("aria-label", "حسابي — لوحة التحكم");
    var st = "position:absolute;left:10px;top:50%;transform:translateY(-50%);width:46px;height:46px;display:flex;align-items:center;justify-content:center;border-radius:14px;background:#f1c40f;color:#14243a;font-weight:800;font-size:10.5px;line-height:1;text-decoration:none;box-shadow:inset 0 0 0 1px rgba(143,189,242,.4);z-index:3;";
    if (mark) {
      var cs = getComputedStyle(mark);
      st += "background:#f1c40f;";
      st += "border-radius:" + cs.borderRadius + ";color:#14243a;box-shadow:inset 0 0 0 1px rgba(20,36,58,.18);";
    }
    a.style.cssText = st;
    var pos = getComputedStyle(ht).position;
    if (pos === "static") ht.style.position = "relative";
    ht.appendChild(a);
  }
  go();
  [600, 1800, 3500].forEach(function (ms) { setTimeout(go, ms); });
})();

/* mdx-quiet: مفيش أي إعادة رسم دورية */

/* حدود واضحة لكروت الساعات والحضور والغياب */
(function () {
  var st = document.createElement("style");
  st.id = "mdx-st-border";
  st.textContent = ".course-stats .st{border:1.5px solid rgba(29,95,208,.42) !important;box-shadow:0 1px 3px rgba(29,95,208,.10) !important;}" +
    ".course-stats .st b{color:#0b2b45 !important;}";
  (document.head || document.documentElement).appendChild(st);
})();

/* حدود التابات: أزرق فاتح في العادي، أخضر لما تكون نشطة */
(function () {
  var st = document.createElement("style");
  st.id = "mdx-tab-outline";
  st.textContent = "nav.course-tabs a:not(.book-tab){border:1.5px solid rgba(29,95,208,.55) !important;background:#f4f8fd !important;color:#0b2b45 !important;box-sizing:border-box !important;}" +
    "nav.course-tabs a:not(.book-tab):hover{border-color:rgba(29,95,208,.75) !important;}";
  (document.head || document.documentElement).appendChild(st);
  function paintBorders() {
    var as = document.querySelectorAll("nav.course-tabs a:not(.book-tab)");
    for (var i = 0; i < as.length; i++) {
      var a = as[i];
      var inlineBg = a.getAttribute("style") || "";
      var green = inlineBg.indexOf("15, 122, 77") > -1 || inlineBg.indexOf("#0f7a4d") > -1;
      if (green) {
        a.style.setProperty("border-color", "#0f7a4d", "important");
        a.style.setProperty("background", "#0f7a4d", "important");
        a.style.setProperty("color", "#fff", "important");
      } else {
        a.style.setProperty("border-color", "rgba(29,95,208,.55)", "important");
      }
    }
  }
  paintBorders();
  [300, 900, 1800, 3000].forEach(function (ms) { setTimeout(paintBorders, ms); });
  window.addEventListener("pageshow", paintBorders);
})();

/* شريط الأيقونات العايم: كونتينر نظيف تحت، وتاب الجدول سطر واحد */
(function () {
  var st = document.createElement("style");
  st.id = "mdx-rail-fix";
  st.textContent =
    ".float-actions{top:auto !important;bottom:84px !important;left:10px !important;background:#fff !important;border:1px solid #dbe6f2 !important;border-radius:14px !important;padding:6px !important;width:auto !important;height:auto !important;display:flex !important;flex-direction:column !important;gap:6px !important;align-items:center !important;box-shadow:0 6px 18px rgba(12,42,72,.14) !important;z-index:60 !important;}" +
    ".float-actions > *{width:32px !important;height:32px !important;min-width:32px !important;display:flex !important;align-items:center !important;justify-content:center !important;border-radius:10px !important;}" +
    "nav.course-tabs a:not(.book-tab){white-space:nowrap !important;font-size:10.5px !important;}";
  (document.head || document.documentElement).appendChild(st);
  function fixLabels() {
    var as = document.querySelectorAll("nav.course-tabs a:not(.book-tab)");
    for (var i = 0; i < as.length; i++) {
      var t = (as[i].textContent || "").trim();
      if (t.indexOf("الجدول والحضور") === 0 && t !== "الجدول والحضور") as[i].textContent = "الجدول والحضور";
    }
  }
  fixLabels();
  [300, 900, 1800, 3000].forEach(function (ms) { setTimeout(fixLabels, ms); });
  window.addEventListener("pageshow", fixLabels);
})();

/* زرار لوحة التحكم: نص واضح وواسع في الهيدر */
(function () {
  if (document.getElementById("mdx-dash-btn")) return;
  var st = document.createElement("style"); st.id = "mdx-dash-btn";
  st.textContent = "#mdx-acct{width:96px !important;font-size:11px !important;line-height:1.1 !important;white-space:nowrap !important;letter-spacing:0 !important;}";
  (document.head || document.documentElement).appendChild(st);
  function fix() {
    var a = document.getElementById("mdx-acct");
    if (!a) return;
    if (a.getAttribute("data-dash") === "1" && (a.textContent || "").trim() === "لوحة التحكم") return;
    a.setAttribute("data-dash", "1");
    a.textContent = "لوحة التحكم";
    a.setAttribute("aria-label", "لوحة التحكم");
  }
  fix();
  [150, 600, 1300, 2400, 4000, 5200].forEach(function (ms) { setTimeout(fix, ms); });
  window.addEventListener("pageshow", fix);
})();

/* شريط الأيقونات العايم اتشال خلاص: كان عايم فوق الكروت وأيقونة الهيدفون بايظة */
(function () {
  if (document.getElementById("mdx-rail-off")) return;
  var st = document.createElement("style"); st.id = "mdx-rail-off";
  st.textContent = ".float-actions,.float-toggle,#float-toggle,#float-actions{display:none !important;visibility:hidden !important;}";
  (document.head || document.documentElement).appendChild(st);
})();

;(function(){try{var s9=document.createElement('style');s9.id='mdx-style-9';s9.appendChild(document.createTextNode("html body nav.course-tabs{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:6px!important;row-gap:10px!important;padding:8px 8px 12px!important;margin:0 0 12px!important;overflow:visible!important;height:auto!important;max-height:none!important;box-sizing:border-box!important;}html body nav.course-tabs a:not(.book-tab){flex:1 1 0!important;min-width:0!important;height:38px!important;min-height:38px!important;max-height:38px!important;font-size:10.5px!important;line-height:1.2!important;padding:4px 3px!important;display:flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;}html body nav.course-tabs a.book-tab{flex:0 0 100%!important;width:100%!important;order:9!important;position:static!important;transform:none!important;margin:10px 0 0!important;padding:12px 14px!important;min-height:48px!important;height:auto!important;max-height:none!important;font-size:15px!important;line-height:1.35!important;display:flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;border-radius:12px!important;}html body nav.course-tabs a.book-tab span{display:none!important;}html body .lec-btn small,html body small.en{display:none!important;}html body .site-head{padding-bottom:6px!important;}html body .site-head .brand{align-items:center!important;margin-top:-2px!important;}html body .nav.course-row{margin:8px 0 0!important;}html body .nav.course-row .nav-course{padding:5px 2px!important;min-height:34px!important;height:auto!important;}html body main.pg{padding-top:8px!important;}"));(document.head||document.documentElement).appendChild(s9);}catch(e){}})();

/* mdx-fix11 hits=7 */


/* mdx-fix15: ستايلات الشعار بقت في style.css */
