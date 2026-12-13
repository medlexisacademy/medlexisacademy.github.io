/* فتح الكورس من نفس صفحة الحجز: رقم الطلب + كود التفعيل */
(function () {
  var API = "https://script.google.com/macros/s/AKfycbxrle0Rpx9pDVc9OVGadc9gTUtUUG8aC8xdd3AOErvmN3Cib_4huSmyPnnU2Amr-Ptc/exec";
  var m = location.pathname.match(/\/s\/([a-z0-9-]+)\//);
  var course = m ? m[1] : "course";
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

  function build() {
    var done = document.getElementById("b-done");
    if (!done || document.getElementById("oc-box")) return;
    var box = document.createElement("div");
    box.id = "oc-box";
    box.className = "card";
    box.style.cssText = "margin-top:14px;";
    box.innerHTML =
      '<p class="muted" id="oc-note" style="margin:0 0 10px;">اكتب رقم طلبك والكود اللي وصل لك على واتساب، والكورس هيفتح هنا على طول.</p>' +
      '<div class="field"><label for="oc-name">اسمك</label>' +
      '<input id="oc-name" type="text" autocomplete="name" placeholder="اكتب اسمك زي ما تحب يظهر للمدرّس"></div>' +
      '<div class="field"><label for="oc-serial">رقم الطلب</label>' +
      '<input id="oc-serial" type="text" dir="ltr" autocomplete="off" placeholder="TRANS-01"></div>' +
      '<div class="field"><label for="oc-code">كود التفعيل</label>' +
      '<input id="oc-code" type="text" dir="ltr" autocomplete="off" placeholder="XXXXXX"></div>' +
      '<button class="btn ok wide" type="button" id="oc-go">دخول</button>' +
      '<div id="oc-msg" class="status" style="display:none;"></div>' +
      '<div id="oc-out" hidden></div>';
    done.parentNode.insertBefore(box, done.nextSibling);

    var sIn = box.querySelector("#oc-serial"), cIn = box.querySelector("#oc-code"), nIn = box.querySelector("#oc-name");
    var msg = box.querySelector("#oc-msg"), out = box.querySelector("#oc-out");

    var opened = false;
    function say(t, bad) {
      if (opened) return;
      msg.style.display = "block"; msg.textContent = t;
      if (bad) { msg.className = "status"; msg.style.background = "#fdecec"; msg.style.color = "#a11616"; msg.style.border = "1px solid #f3c9c9"; }
      else { msg.className = "status"; msg.style.background = ""; msg.style.color = ""; msg.style.border = ""; }
    }
    function markDone() {
      var st = document.getElementById("b-state");
      if (!st) return;
      st.innerHTML = 'طلبك تم بنجاح <span aria-hidden="true" style="display:inline-block;width:13px;height:13px;margin-inline-start:6px;vertical-align:-2px;color:#0a8f4a;font-weight:900;line-height:13px;text-align:center;">✓</span>';
    }
    function render(res) {
      opened = true;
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
        '<h3 style="margin:4px 0 8px;font-size:16px;color:#0d2f4f;">أهلاً ' + esc(res.name || (nIn && nIn.value || "").trim()) + '</h3>' +
        '<p class="muted" style="margin:0 0 12px;">حسابك تم دخولك بوابة الكورس بنجاح. حسابك الآن مفعل، يمكنك الآن مشاهدة الكورس بسهولة.</p>' +
        '<a class="btn ok wide" href="' + dest + '">افتح الكورس</a>' +
        '<button class="btn wide" type="button" id="oc-back" style="margin-top:8px;">خروج</button>');
      var b = out.querySelector("#oc-back");
      if (b) b.addEventListener("click", function () {
        try { localStorage.removeItem(KEY); } catch (e) {}
        out.hidden = true;
        if (note) { note.style.display = ""; note.textContent = "اكتب رقم طلبك والكود اللي وصل لك على واتساب، والكورس هيفتح هنا على طول."; }
        box.querySelectorAll(".field, #oc-go").forEach(function (x) { x.hidden = false; });
      });
    }
    function open(serial, code, dev, quiet) {
      if (!quiet) say("بنجهّز الكورس...");
      return fetch(API, {
        method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "check", data: { serial: serial, code: code, device: dev || "", ua: navigator.userAgent } })
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (!res || !res.ok) {
          msg.style.display = "none";
          if (!quiet) say("الرقم أو الكود مش مظبوطين، أو الطلب لسه تحت المراجعة. راجع رسالتك أو كلّمنا على واتساب.", true);
          return;
        }
        try { localStorage.setItem(KEY, JSON.stringify({ s: serial, c: code, d: res.device || "" })); } catch (e) {}
        try { if (res.gov) localStorage.setItem("mx_gov", String(res.gov)); } catch (e) {}
        msg.style.display = "none";
        render(res);
      }).catch(function () { msg.style.display = "none"; if (!quiet) say("النت مش واصل. جرّب تاني.", true); });
    }
    box.querySelector("#oc-go").addEventListener("click", function () {
      var s = (sIn.value || "").trim().toUpperCase(), c = (cIn.value || "").trim().toUpperCase();
      if (!s || !c) { say("اكتب رقم الطلب والكود.", true); return; }
      open(s, c, "", false);
    });
    // serial auto-fill after a fresh submit
    var ser = document.getElementById("b-serial");
    if (ser) {
      var mo = new MutationObserver(function () { if (ser.textContent.trim()) sIn.value = ser.textContent.trim(); });
      mo.observe(ser, { childList: true, characterData: true, subtree: true });
      if (ser.textContent.trim()) sIn.value = ser.textContent.trim();
    }
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved && saved.s && saved.c) { sIn.value = saved.s; cIn.value = saved.c; if (nIn && saved.n) nIn.value = saved.n; open(saved.s, saved.c, saved.d || "", true); }
    } catch (e) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
