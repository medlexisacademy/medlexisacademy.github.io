/* تفعيل الكود: الرقم التسلسلي + الكود يفتحوا محتوى الكورس على طول */
(function () {
  var API = "https://script.google.com/macros/s/AKfycbxrle0Rpx9pDVc9OVGadc9gTUtUUG8aC8xdd3AOErvmN3Cib_4huSmyPnnU2Amr-Ptc/exec";
  var old = document.getElementById("activate-form");
  if (!old) return;
  var course = (old.querySelector('[name="course"]') || {}).value || "course";
  var KEY = "mdx-act-" + course;

  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function player(v) {
    return '<div class="player-wrap"><div class="player-title">' + esc(v.title || "محاضرة") + '</div>' +
      '<div class="player"><iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.id) +
      '?rel=0&modestbranding=1&playsinline=1" title="' + esc(v.title || "محاضرة") + '" loading="lazy" ' +
      'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" ' +
      'referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div></div>';
  }

  var nf = document.createElement("form");
  nf.id = "activate-form";
  nf.innerHTML =
    '<div class="field"><label for="ag-name">اسمك بالإنجليزي</label>' +
    '<input id="ag-name" type="text" dir="ltr" autocomplete="given-name" placeholder="Ali"></div>' +
    '<div class="field"><label for="ag-serial">الرقم التسلسلي</label>' +
    '<input id="ag-serial" type="text" dir="ltr" autocomplete="off" placeholder="TRANS-01" required></div>' +
    '<div class="field"><label for="ag-code">كود التفعيل</label>' +
    '<input id="ag-code" type="text" dir="ltr" autocomplete="off" placeholder="XXXXXX" required></div>' +
    '<button class="btn btn-book" type="submit">فعّل الكود</button>' +
    '<div id="ag-msg" class="form-status" style="display:none"></div>' +
    '<div id="ag-out" hidden></div>' +
    '<p class="form-note" style="margin-top:12px;">الكود بيفتح محتوى الكورس على طول. لو الكود مش مظبوط أو الطلب لسه تحت المراجعة، كلّمنا من الأزرار اللي تحت.</p>' +
    '<a class="btn btn-wa btn-sm" href="https://wa.me/201289499878" target="_blank" rel="noopener">كلّمنا على واتساب</a> ' +
    '<a class="btn btn-outline btn-sm" href="mailto:medlexisacademy@gmail.com">إيميل الأكاديمية</a>';
  old.parentNode.replaceChild(nf, old);

  var msg = nf.querySelector("#ag-msg");
  var out = nf.querySelector("#ag-out");
  var nIn = nf.querySelector("#ag-name");
  var sIn = nf.querySelector("#ag-serial");
  var cIn = nf.querySelector("#ag-code");

  function say(t, bad) {
    msg.style.display = "block";
    msg.textContent = t;
    msg.classList.toggle("error", !!bad);
  }

  function hideIntro(v) {
    var d = v ? "none" : "";
    var hero = document.querySelector("main .hero");
    if (hero) hero.style.display = d;
    Array.prototype.forEach.call(document.querySelectorAll("main h2"), function (h) {
      var t = (h.textContent || "").trim();
      if (t.indexOf("\u0628\u064a\u0627\u0646\u0627\u062a \u0627\u0644\u062a\u0641\u0639\u064a\u0644") > -1) {
        h.style.display = d;
        var p = h.nextElementSibling;
        if (p && p.tagName === "P") p.style.display = d;
      }
      if (t.indexOf("\u0627\u0644\u0643\u0648\u062f \u0628\u064a\u0634\u062a\u063a\u0644") > -1 || t.indexOf("\u0623\u0633\u0626\u0644\u0629 \u0639\u0646 \u0627\u0644\u062a\u0641\u0639\u064a\u0644") > -1) {
        var sec = h.closest("section");
        if (sec) sec.style.display = d;
      }
    });
    Array.prototype.forEach.call(document.querySelectorAll("#activate-form .form-note, #activate-form > p"), function (p) {
      if ((p.textContent || "").indexOf("\u0627\u0644\u0643\u0648\u062f \u0628\u064a\u0641\u062a\u062d") > -1) p.style.display = d;
    });
  }

  function hideFields(v) {
    nf.querySelectorAll(".field, button[type=submit]").forEach(function (x) { x.hidden = v; x.style.display = v ? "none" : ""; });
  }

  function render(res, typed) {
    hideFields(true);
    hideIntro(true);
    out.hidden = false;
    var vids = res.videos || [];
    out.innerHTML = '<h3 style="margin:6px 0 8px;">أهلاً ' + esc((function (w) { w = String(w || "").trim().split(/\s+/)[0].replace(/[^A-Za-z'’-]/g, ""); return w ? w.charAt(0).toUpperCase() + w.slice(1) : (typed || res.name || ""); })(typed)) + '</h3>' +
      '<p class="form-note">حسابك مفعل الآن.</p>' +
      '<p class="form-note">يمكنك مشاهدة المحاضرة بكل سهولة.</p>' +
      (vids.length ? vids.map(player).join("") : '') +
      '<button class="btn btn-outline btn-sm" type="button" id="ag-back">خروج</button>';
    var b = out.querySelector("#ag-back");
    if (b) b.addEventListener("click", function () {
      try { localStorage.removeItem(KEY); } catch (e) {}
      out.hidden = true;
      hideFields(false);
      hideIntro(false);
      msg.style.display = "none";
    });
  }

  function run(serial, code, quiet, dev) {
    if (!quiet) say("بنجهّز محتوى الكورس...");
    return fetch(API, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "check", data: { serial: serial, code: code, device: dev || "", ua: navigator.userAgent, name: (nIn && nIn.value || "").trim() } })
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res || !res.ok) {
        msg.style.display = "none";
        if (!quiet) say("الكود أو الرقم مش مظبوطين، أو الطلب لسه تحت المراجعة. راجع الرسالة اللي وصلك، أو كلّمنا على واتساب.", true);
        return;
      }
      try { localStorage.setItem(KEY, JSON.stringify({ s: serial, c: code, d: (res && res.device) || "" })); } catch (e) {}
      try { if (res && res.gov) localStorage.setItem("mx_gov", String(res.gov)); } catch (e) {}
      msg.style.display = "none";
      render(res, (nIn && nIn.value || "").trim());
    }).catch(function () {
      msg.style.display = "none";
      if (!quiet) say("النت مش واصل دلوقتي. جرّب تاني بعد لحظة.", true);
    });
  }

  nf.addEventListener("submit", function (e) {
    e.preventDefault();
    var s = (sIn.value || "").trim().toUpperCase();
    var c = (cIn.value || "").trim().toUpperCase();
    if (!s || !c) { say("اكتب الرقم التسلسلي والكود.", true); return; }
    run(s, c, false);
  });

  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved && saved.s && saved.c) { sIn.value = saved.s; cIn.value = saved.c; run(saved.s, saved.c, true, saved.d || ""); }
  } catch (e) {}
})();
