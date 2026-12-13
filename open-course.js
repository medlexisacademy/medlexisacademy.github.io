/* فتح الكورس من نفس صفحة الحجز: رقم الطلب + كود التفعيل */
(function () {
  var API = "https://script.google.com/macros/s/AKfycbxrle0Rpx9pDVc9OVGadc9gTUtUUG8aC8xdd3AOErvmN3Cib_4huSmyPnnU2Amr-Ptc/exec";
  var m = location.pathname.match(/\/s\/([a-z0-9-]+)\//);
  var course = m ? m[1] : "course";

  /* كود التفعيل لكورس واحد بس: أول حروف رقم الطلب بتقول الكورس */
  var PFX = { "medical-translation": "TRANS", interpreting: "INT", "kids-english": "KIDS", conversation: "CONV", "arabic-foreigners": "AJM" };
  var CNAME = { "medical-translation": "الترجمة الطبية", interpreting: "الترجمة الفورية", "kids-english": "تأسيس إنجليزي", conversation: "كورس المحادثة", "arabic-foreigners": "تأهيل الأعاجم" };
  var COURSE_OF = { TRANS: "medical-translation", INT: "interpreting", KIDS: "kids-english", CONV: "conversation", AJM: "arabic-foreigners" };
  var wantPfx = PFX[course] || "";
  function otherCourse(serial) {
    var p = String(serial || "").trim().toUpperCase().split("-")[0];
    return COURSE_OF[p] || "";
  }
  function wrongCourse(serial) {
    var oc = otherCourse(serial);
    if (!wantPfx) return "";
    if (!oc || oc === course) return "";
    return "الكود اللي معاك بتاع كورس " + (CNAME[oc] || "") + ". كل كورس له كود لوحده، والكورس ده محتاج كود خاص بيه — تقدر تتفرج على صفحة الكورس عادي، وللدخول للمحاضرات اطلب كود للكورس ده من الأكاديمية على واتساب.";
  }
  var KEY = "mdx-act-" + course;

  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function player(v) {
    return '<div class="player-wrap"><div class="player-title">' + esc(v.title || "محاضرة") + '</div>' +
      '<div class="player"><iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.id) +
      '?rel=0&modestbranding=1&playsinline=1" title="' + esc(v.title || "محاضرة") + '" loading="lazy" ' +
      'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" ' +
      'referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div></div>';
  }

  function hasOrdered() {
    try {
      if (localStorage.getItem("mdx-ordered-" + course)) return true;
      if (localStorage.getItem("mdx-ordered")) return true;
    } catch (e) {}
    return false;
  }
  function build() {
    /* الزائر: مفيش خانة كود ولا شاشة تفعيل على صفحة الحجز خالص.
       الشاشة بتظهر بس للي بعت طلب فعلاً على الجهاز ده. */
    if (!hasOrdered()) {
      var old = document.getElementById("oc-box");
      if (old && old.parentNode) old.parentNode.removeChild(old);
      return;
    }
    var done = document.getElementById("b-done");
    if (!done || document.getElementById("oc-box")) return;
    var box = document.createElement("div");
    box.id = "oc-box";
    box.className = "card";
    box.style.cssText = "margin-top:14px;display:none;";
    box.innerHTML =
      '<p class="muted" id="oc-note" style="margin:0 0 10px;">اكتب رقم طلبك والكود اللي وصل لك على واتساب، والكورس هيفتح هنا على طول.</p>' +

      '<div class="field"><label for="oc-name">اسمك بالإنجليزي</label>' +
      '<input id="oc-name" type="text" dir="ltr" autocomplete="given-name" placeholder="Ali"></div>' +
      '<div class="field"><label for="oc-serial">رقم طلبك (وهو نفسه الرقم التسلسلي بتاعك)</label>' +
      '<input id="oc-serial" type="text" dir="ltr" autocomplete="off" placeholder="TRANS-01" readonly style="background:#eef4fb;font-weight:800;"></div>' +
      '<div class="field"><label for="oc-code">كود التفعيل</label>' +
      '<input id="oc-code" type="text" dir="ltr" autocomplete="new-password" name="mdx-otp-code" data-lpignore="true" data-1p-ignore autocapitalize="characters" placeholder="XXXXXX"></div>' +
      '<button class="btn ok wide" type="button" id="oc-go">الدخول إلى المحاضرة</button>' +
      '<div id="oc-msg" class="status" style="display:none;"></div>' +
      '<div id="oc-out" hidden></div>';
    done.parentNode.insertBefore(box, done.nextSibling);

    var sIn = box.querySelector("#oc-serial"), cIn = box.querySelector("#oc-code"), nIn = box.querySelector("#oc-name");
    cIn.value = "";
    window.addEventListener("pageshow", function () { cIn.value = ""; });
    window.addEventListener("load", function () { cIn.value = ""; });
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") cIn.value = ""; });
    var msg = box.querySelector("#oc-msg"), out = box.querySelector("#oc-out");

    var opened = false;
    function say(t, bad) {
      if (opened) return;
      msg.style.display = "block"; if (String(t).indexOf("<a ") >= 0) msg.innerHTML = t; else msg.textContent = t;
      if (bad) { msg.className = "status"; msg.style.background = "#fdecec"; msg.style.color = "#a11616"; msg.style.border = "1px solid #f3c9c9"; }
      else { msg.className = "status"; msg.style.background = ""; msg.style.color = ""; msg.style.border = ""; }
    }
    function markDone() {}
    function devLink(serial) {
    var t = "السلام عليكم، محتاج تفكّوا ربط الجهاز عن رقم الطلب " + serial + " عشان أفتح المحاضرة من موبايلي الجديد.";
    return 'الكود ده مربوط بجهاز تاني. <a class="btn btn-wa btn-sm" style="display:inline-block;margin-top:8px;" href="https://wa.me/201289499878?text=' + encodeURIComponent(t) + '" target="_blank" rel="noopener">اطلب فك الربط على واتساب</a>';
  }
  function firstLatin(n) {
      var w = String(n || "").trim().split(/\s+/)[0] || "";
      w = w.replace(/[^A-Za-z'’-]/g, "");
      if (!w) return "";
      return w.charAt(0).toUpperCase() + w.slice(1);
    }
    function render(res, ser, nm) {
      opened = true;
      var doneCard = document.getElementById("b-done");
      if (doneCard) { doneCard.hidden = true; doneCard.style.display = "none"; }
      if (String(res.status || "") !== "approved") {
        msg.style.display = "none";
        box.querySelectorAll(".field, #oc-go").forEach(function (x) { x.hidden = true; x.style.display = "none"; });
        var nt = document.getElementById("oc-note");
        if (nt) { nt.textContent = ""; nt.style.display = "none"; }
        out.hidden = false;
        out.innerHTML = '<p style="margin:0;font-weight:800;color:#b3261e;">حسابك مقفول لحد ما الكود يوصلك.</p>';
        return;
      }
      msg.style.display = "none";
      markDone();
      box.querySelectorAll(".field, #oc-go").forEach(function (x) { x.hidden = true; x.style.display = "none"; });
      var vids = res.videos || [];
      out.hidden = false;
      var rec = String(res.mode || "") === "recorded";
      var dest = rec ? "recorded.html" : "live.html";
      var note = document.getElementById("oc-note");
      if (note) { note.textContent = ""; note.style.display = "none"; }
      out.innerHTML = "";
      out.hidden = false;
      out.insertAdjacentHTML("beforeend",
        '<h3 style="margin:4px 0 6px;font-size:16px;color:#0d2f4f;">أهلاً ' + esc(firstLatin(nm) || nm || res.name || "") + '</h3>' +
        '<p style="margin:0 0 8px;font-weight:800;color:#0d2f4f;">تم دخول بوابة الكورس بنجاح</p>' +
        '<p class="muted" style="margin:0 0 6px;">رقمك التسلسلي (وهو نفسه رقم طلبك): <b dir="ltr">' + esc(ser) + '</b></p>' +
        '<p class="muted" style="margin:0 0 4px;">احفظ رقم الطلب أو الرقم التسلسلي عشان هتدخل بيه كل مرة.</p>' +
        '<p class="muted" style="margin:0 0 12px;">كود التفعيل بيشتغل مرة واحدة لفرد واحد.</p>' +
        '<a class="btn ok wide" href="' + dest + '">افتح الكورس</a>' +
        '<button class="btn wide" type="button" id="oc-back" style="margin-top:8px;">خروج</button>');
      try { location.href = dest; return; } catch (e) {}
      var b = out.querySelector("#oc-back");
      if (b) b.addEventListener("click", function () {
        try { localStorage.removeItem(KEY); } catch (e) {}
        out.hidden = true;
        if (note) { note.style.display = ""; note.textContent = "اكتب رقم طلبك والكود اللي وصل لك على واتساب، والكورس هيفتح هنا على طول."; }
        box.querySelectorAll(".field, #oc-go").forEach(function (x) { x.hidden = false; });
      });
    }
    function open(serial, code, dev, quiet, nm) {
      if (!quiet) say("بنجهّز الكورس...");
      return fetch(API, {
        method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "check", data: { serial: serial, code: code, device: dev || "", ua: navigator.userAgent } })
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (!res || !res.ok) {
          msg.style.display = "none";
          if (!quiet) {
            var e0 = String(res.error || "");
            say(e0 === "used" ? "الكود ده اتستخدم قبل كده ومش بيشتغل تاني. اطلب كود جديد من الأكاديمية على واتساب." :
                e0 === "device" ? devLink(serial) :
                e0 === "notfound" ? "رقم الطلب ده مش موجود. راجع رقم طلبك." :
                e0 === "code" ? "الكود مش مظبوط مع رقم الطلب." :
                "الرقم أو الكود مش مظبوطين. راجع رسالتك أو كلّمنا على واتساب.", true);
          }
          return;
        }
        try { localStorage.setItem(KEY, JSON.stringify({ s: serial, d: res.device || "", n: nm || "" })); } catch (e) {}
        try { var meOld = JSON.parse(localStorage.getItem("mdx_me") || "null") || {}; meOld.d = res.device || ""; localStorage.setItem("mdx_me", JSON.stringify(meOld)); } catch (e) {}
        try { if (window.MDX_SESSION && window.MDX_SESSION.set) window.MDX_SESSION.set({ serial: serial, code: code, name: nm || "", d: res.device || "" }); } catch (e) {}
        try { if (res.gov) localStorage.setItem("mx_gov", String(res.gov)); } catch (e) {}
        msg.style.display = "none";
        render(res, serial, nm);
      }).catch(function () { msg.style.display = "none"; if (!quiet) say("النت مش واصل. جرّب تاني.", true); });
    }
    box.querySelector("#oc-go").addEventListener("click", function () {
      var s = (sIn.value || "").trim().toUpperCase(), c = (cIn.value || "").trim().toUpperCase();
      var nm = (nIn.value || "").trim().split(/\s+/)[0] || "";
      if (!nm || !s || !c) { say("اكتب اسمك بالإنجليزي ورقم الطلب والكود.", true); return; }
      if (/[\u0600-\u06FF]/.test(nm)) { say("اكتب اسمك بحروف إنجليزية، زي Ali.", true); return; }
      var wc = wrongCourse(s);
      if (wc) { say(wc, true); return; }
      open(s, c, "", false, nm);
    });
    // the code box appears only after the student has sent his data
    (function () {
      var waClicked = false;
      var waBtn = document.getElementById("b-wa");
      if (waBtn) waBtn.addEventListener("click", function () { waClicked = true; setTimeout(sync, 60); });
      var savedMe = null;
      try { savedMe = JSON.parse(localStorage.getItem("mdx_me") || "null"); } catch (e) {}
      function sync() {
        var doneVisible = done && !done.hidden && getComputedStyle(done).display !== "none";
        var savedOther = !!(savedMe && savedMe.s && wrongCourse(savedMe.s));
        var show = doneVisible && waClicked;
        box.style.display = show ? "" : "none";
        if (show) {
          var serEl = document.getElementById("b-serial");
          if (serEl && serEl.textContent.trim()) sIn.value = serEl.textContent.trim();
          if (!sIn.value && savedMe && savedMe.s) sIn.value = String(savedMe.s).toUpperCase();
          var nmEl = document.getElementById("b-name");
          if (nmEl && nmEl.value && nIn && !nIn.value) nIn.value = nmEl.value.trim();
          if (nIn && !nIn.value && savedMe && savedMe.n) nIn.value = savedMe.n;
          cIn.value = "";
        }
        if (savedOther && !doneVisible) {
          var noteEl = document.getElementById("oc-note");
          if (noteEl && !noteEl.dataset.other) {
            noteEl.dataset.other = "1";
            noteEl.style.display = "";
            noteEl.textContent = wrongCourse(savedMe.s);
          }
        }
      }
      try {
        new MutationObserver(sync).observe(done, { attributes: true, attributeFilter: ["hidden", "style"] });
      } catch (e) {}
      sync();
    })();

    // serial auto-fill after a fresh submit
    var ser = document.getElementById("b-serial");
    if (ser) {
      var mo = new MutationObserver(function () { if (ser.textContent.trim()) sIn.value = ser.textContent.trim(); });
      mo.observe(ser, { childList: true, characterData: true, subtree: true });
      if (ser.textContent.trim()) sIn.value = ser.textContent.trim();
    }
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved && saved.s) { sIn.value = saved.s; if (saved.n && nIn) nIn.value = saved.n; }
      if (saved && saved.c) { saved.c = ""; try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} }
      cIn.value = "";
    } catch (e) {}
  }

  try {
    var doneWatch = document.getElementById("b-done");
    if (doneWatch) new MutationObserver(function () { if (!doneWatch.hidden) build(); }).observe(doneWatch, { attributes: true, attributeFilter: ["hidden", "style"] });
  } catch (e) {}
  window.MdxOcBuild = build;
  document.addEventListener("mdx-order-placed", build);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
