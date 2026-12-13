/* ÙØªØ­ Ø§ÙÙÙØ±Ø³ ÙÙ ÙÙØ³ ØµÙØ­Ø© Ø§ÙØ­Ø¬Ø²: Ø±ÙÙ Ø§ÙØ·ÙØ¨ + ÙÙØ¯ Ø§ÙØªÙØ¹ÙÙ */
(function () {
  var API = "https://script.google.com/macros/s/AKfycbxrle0Rpx9pDVc9OVGadc9gTUtUUG8aC8xdd3AOErvmN3Cib_4huSmyPnnU2Amr-Ptc/exec";
  var m = location.pathname.match(/\/s\/([a-z0-9-]+)\//);
  var course = m ? m[1] : "course";

  /* ÙÙØ¯ Ø§ÙØªÙØ¹ÙÙ ÙÙÙØ±Ø³ ÙØ§Ø­Ø¯ Ø¨Ø³: Ø£ÙÙ Ø­Ø±ÙÙ Ø±ÙÙ Ø§ÙØ·ÙØ¨ Ø¨ØªÙÙÙ Ø§ÙÙÙØ±Ø³ */
  var PFX = { "medical-translation": "TRANS", interpreting: "INT", "kids-english": "KIDS", conversation: "CONV", "arabic-foreigners": "AJM" };
  var CNAME = { "medical-translation": "Ø§ÙØªØ±Ø¬ÙØ© Ø§ÙØ·Ø¨ÙØ©", interpreting: "Ø§ÙØªØ±Ø¬ÙØ© Ø§ÙÙÙØ±ÙØ©", "kids-english": "ØªØ£Ø³ÙØ³ Ø¥ÙØ¬ÙÙØ²Ù", conversation: "ÙÙØ±Ø³ Ø§ÙÙØ­Ø§Ø¯Ø«Ø©", "arabic-foreigners": "ØªØ£ÙÙÙ Ø§ÙØ£Ø¹Ø§Ø¬Ù" };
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
    return "Ø§ÙÙÙØ¯ Ø§ÙÙÙ ÙØ¹Ø§Ù Ø¨ØªØ§Ø¹ ÙÙØ±Ø³ " + (CNAME[oc] || "") + ". ÙÙ ÙÙØ±Ø³ ÙÙ ÙÙØ¯ ÙÙØ­Ø¯ÙØ ÙØ§ÙÙÙØ±Ø³ Ø¯Ù ÙØ­ØªØ§Ø¬ ÙÙØ¯ Ø®Ø§Øµ Ø¨ÙÙ â ØªÙØ¯Ø± ØªØªÙØ±Ø¬ Ø¹ÙÙ ØµÙØ­Ø© Ø§ÙÙÙØ±Ø³ Ø¹Ø§Ø¯ÙØ ÙÙÙØ¯Ø®ÙÙ ÙÙÙØ­Ø§Ø¶Ø±Ø§Øª Ø§Ø·ÙØ¨ ÙÙØ¯ ÙÙÙÙØ±Ø³ Ø¯Ù ÙÙ Ø§ÙØ£ÙØ§Ø¯ÙÙÙØ© Ø¹ÙÙ ÙØ§ØªØ³Ø§Ø¨.";
  }
  var KEY = "mdx-act-" + course;

  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function player(v) {
    return '<div class="player-wrap"><div class="player-title">' + esc(v.title || "ÙØ­Ø§Ø¶Ø±Ø©") + '</div>' +
      '<div class="player"><iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.id) +
      '?rel=0&modestbranding=1&playsinline=1" title="' + esc(v.title || "ÙØ­Ø§Ø¶Ø±Ø©") + '" loading="lazy" ' +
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
    /* Ø§ÙØ²Ø§Ø¦Ø±: ÙÙÙØ´ Ø®Ø§ÙØ© ÙÙØ¯ ÙÙØ§ Ø´Ø§Ø´Ø© ØªÙØ¹ÙÙ Ø¹ÙÙ ØµÙØ­Ø© Ø§ÙØ­Ø¬Ø² Ø®Ø§ÙØµ.
       Ø§ÙØ´Ø§Ø´Ø© Ø¨ØªØ¸ÙØ± Ø¨Ø³ ÙÙÙ Ø¨Ø¹Øª Ø·ÙØ¨ ÙØ¹ÙØ§Ù Ø¹ÙÙ Ø§ÙØ¬ÙØ§Ø² Ø¯Ù. */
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
      '<p class="muted" id="oc-note" style="margin:0 0 10px;">Ø§ÙØªØ¨ Ø±ÙÙ Ø·ÙØ¨Ù ÙØ§ÙÙÙØ¯ Ø§ÙÙÙ ÙØµÙ ÙÙ Ø¹ÙÙ ÙØ§ØªØ³Ø§Ø¨Ø ÙØ§ÙÙÙØ±Ø³ ÙÙÙØªØ­ ÙÙØ§ Ø¹ÙÙ Ø·ÙÙ.</p>' +

      '<div class="field"><label for="oc-name">Ø§Ø³ÙÙ Ø¨Ø§ÙØ¥ÙØ¬ÙÙØ²Ù</label>' +
      '<input id="oc-name" type="text" dir="ltr" autocomplete="given-name" placeholder="Ali"></div>' +
      '<div class="field"><label for="oc-serial">Ø±ÙÙ Ø·ÙØ¨Ù (ÙÙÙ ÙÙØ³Ù Ø§ÙØ±ÙÙ Ø§ÙØªØ³ÙØ³ÙÙ Ø¨ØªØ§Ø¹Ù)</label>' +
      '<input id="oc-serial" type="text" dir="ltr" autocomplete="off" placeholder="TRANS-01" readonly style="background:#eef4fb;font-weight:800;"></div>' +
      '<div class="field"><label for="oc-code">ÙÙØ¯ Ø§ÙØªÙØ¹ÙÙ</label>' +
      '<input id="oc-code" type="text" dir="ltr" autocomplete="new-password" name="mdx-otp-code" data-lpignore="true" data-1p-ignore autocapitalize="characters" placeholder="XXXXXX"></div>' +
      '<button class="btn ok wide" type="button" id="oc-go">Ø§ÙØ¯Ø®ÙÙ Ø¥ÙÙ Ø§ÙÙØ­Ø§Ø¶Ø±Ø©</button>' +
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
    var t = "Ø§ÙØ³ÙØ§Ù Ø¹ÙÙÙÙØ ÙØ­ØªØ§Ø¬ ØªÙÙÙÙØ§ Ø±Ø¨Ø· Ø§ÙØ¬ÙØ§Ø² Ø¹Ù Ø±ÙÙ Ø§ÙØ·ÙØ¨ " + serial + " Ø¹Ø´Ø§Ù Ø£ÙØªØ­ Ø§ÙÙØ­Ø§Ø¶Ø±Ø© ÙÙ ÙÙØ¨Ø§ÙÙÙ Ø§ÙØ¬Ø¯ÙØ¯.";
    return 'Ø§ÙÙÙØ¯ Ø¯Ù ÙØ±Ø¨ÙØ· Ø¨Ø¬ÙØ§Ø² ØªØ§ÙÙ. <a class="btn btn-wa btn-sm" style="display:inline-block;margin-top:8px;" href="https://wa.me/201289499878?text=' + encodeURIComponent(t) + '" target="_blank" rel="noopener">Ø§Ø·ÙØ¨ ÙÙ Ø§ÙØ±Ø¨Ø· Ø¹ÙÙ ÙØ§ØªØ³Ø§Ø¨</a>';
  }
  function firstLatin(n) {
      var w = String(n || "").trim().split(/\s+/)[0] || "";
      w = w.replace(/[^A-Za-z'â-]/g, "");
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
        out.innerHTML = '<p style="margin:0;font-weight:800;color:#b3261e;">Ø­Ø³Ø§Ø¨Ù ÙÙÙÙÙ ÙØ­Ø¯ ÙØ§ Ø§ÙÙÙØ¯ ÙÙØµÙÙ.</p>';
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
        '<h3 style="margin:4px 0 6px;font-size:16px;color:#0d2f4f;">Ø£ÙÙØ§Ù ' + esc(firstLatin(nm) || nm || res.name || "") + '</h3>' +
        '<p style="margin:0 0 8px;font-weight:800;color:#0d2f4f;">ØªÙ Ø¯Ø®ÙÙ Ø¨ÙØ§Ø¨Ø© Ø§ÙÙÙØ±Ø³ Ø¨ÙØ¬Ø§Ø­</p>' +
        '<p class="muted" style="margin:0 0 6px;">Ø±ÙÙÙ Ø§ÙØªØ³ÙØ³ÙÙ (ÙÙÙ ÙÙØ³Ù Ø±ÙÙ Ø·ÙØ¨Ù): <b dir="ltr">' + esc(ser) + '</b></p>' +
        '<p class="muted" style="margin:0 0 4px;">Ø§Ø­ÙØ¸ Ø±ÙÙ Ø§ÙØ·ÙØ¨ Ø£Ù Ø§ÙØ±ÙÙ Ø§ÙØªØ³ÙØ³ÙÙ Ø¹Ø´Ø§Ù ÙØªØ¯Ø®Ù Ø¨ÙÙ ÙÙ ÙØ±Ø©.</p>' +
        '<p class="muted" style="margin:0 0 12px;">ÙÙØ¯ Ø§ÙØªÙØ¹ÙÙ Ø¨ÙØ´ØªØºÙ ÙØ±Ø© ÙØ§Ø­Ø¯Ø© ÙÙØ±Ø¯ ÙØ§Ø­Ø¯.</p>' +
        '<a class="btn ok wide" href="' + dest + '">Ø§ÙØªØ­ Ø§ÙÙÙØ±Ø³</a>' +
        '<button class="btn wide" type="button" id="oc-back" style="margin-top:8px;">Ø®Ø±ÙØ¬</button>');
      try { location.href = dest; return; } catch (e) {}
      var b = out.querySelector("#oc-back");
      if (b) b.addEventListener("click", function () {
        try { localStorage.removeItem(KEY); } catch (e) {}
        out.hidden = true;
        if (note) { note.style.display = ""; note.textContent = "Ø§ÙØªØ¨ Ø±ÙÙ Ø·ÙØ¨Ù ÙØ§ÙÙÙØ¯ Ø§ÙÙÙ ÙØµÙ ÙÙ Ø¹ÙÙ ÙØ§ØªØ³Ø§Ø¨Ø ÙØ§ÙÙÙØ±Ø³ ÙÙÙØªØ­ ÙÙØ§ Ø¹ÙÙ Ø·ÙÙ."; }
        box.querySelectorAll(".field, #oc-go").forEach(function (x) { x.hidden = false; });
      });
    }
    function open(serial, code, dev, quiet, nm) {
      if (!quiet) say("Ø¨ÙØ¬ÙÙØ² Ø§ÙÙÙØ±Ø³...");
      return fetch(API, {
        method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "check", data: { serial: serial, code: code, device: dev || "", ua: navigator.userAgent } })
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (!res || !res.ok) {
          msg.style.display = "none";
          if (!quiet) {
            var e0 = String(res.error || "");
            say(e0 === "used" ? "Ø§ÙÙÙØ¯ Ø¯Ù Ø§ØªØ³ØªØ®Ø¯Ù ÙØ¨Ù ÙØ¯Ù ÙÙØ´ Ø¨ÙØ´ØªØºÙ ØªØ§ÙÙ. Ø§Ø·ÙØ¨ ÙÙØ¯ Ø¬Ø¯ÙØ¯ ÙÙ Ø§ÙØ£ÙØ§Ø¯ÙÙÙØ© Ø¹ÙÙ ÙØ§ØªØ³Ø§Ø¨." :
                e0 === "device" ? devLink(serial) :
                e0 === "notfound" ? "Ø±ÙÙ Ø§ÙØ·ÙØ¨ Ø¯Ù ÙØ´ ÙÙØ¬ÙØ¯. Ø±Ø§Ø¬Ø¹ Ø±ÙÙ Ø·ÙØ¨Ù." :
                e0 === "code" ? "Ø§ÙÙÙØ¯ ÙØ´ ÙØ¸Ø¨ÙØ· ÙØ¹ Ø±ÙÙ Ø§ÙØ·ÙØ¨." :
                "Ø§ÙØ±ÙÙ Ø£Ù Ø§ÙÙÙØ¯ ÙØ´ ÙØ¸Ø¨ÙØ·ÙÙ. Ø±Ø§Ø¬Ø¹ Ø±Ø³Ø§ÙØªÙ Ø£Ù ÙÙÙÙÙØ§ Ø¹ÙÙ ÙØ§ØªØ³Ø§Ø¨.", true);
          }
          return;
        }
        try { localStorage.setItem(KEY, JSON.stringify({ s: serial, d: res.device || "", n: nm || "" })); } catch (e) {}
        try { var meOld = JSON.parse(localStorage.getItem("mdx_me") || "null") || {}; meOld.d = res.device || ""; localStorage.setItem("mdx_me", JSON.stringify(meOld)); } catch (e) {}
        try { if (window.MDX_SESSION && window.MDX_SESSION.set) window.MDX_SESSION.set({ serial: serial, code: code, name: nm || "", d: res.device || "" }); } catch (e) {}
        try { if (res.gov) localStorage.setItem("mx_gov", String(res.gov)); } catch (e) {}
        msg.style.display = "none";
        render(res, serial, nm);
      }).catch(function () { msg.style.display = "none"; if (!quiet) say("Ø§ÙÙØª ÙØ´ ÙØ§ØµÙ. Ø¬Ø±ÙØ¨ ØªØ§ÙÙ.", true); });
    }
    box.querySelector("#oc-go").addEventListener("click", function () {
      var s = (sIn.value || "").trim().toUpperCase(), c = (cIn.value || "").trim().toUpperCase();
      var nm = (nIn.value || "").trim().split(/\s+/)[0] || "";
      if (!nm || !s || !c) { say("Ø§ÙØªØ¨ Ø§Ø³ÙÙ Ø¨Ø§ÙØ¥ÙØ¬ÙÙØ²Ù ÙØ±ÙÙ Ø§ÙØ·ÙØ¨ ÙØ§ÙÙÙØ¯.", true); return; }
      if (/[\u0600-\u06FF]/.test(nm)) { say("Ø§ÙØªØ¨ Ø§Ø³ÙÙ Ø¨Ø­Ø±ÙÙ Ø¥ÙØ¬ÙÙØ²ÙØ©Ø Ø²Ù Ali.", true); return; }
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
