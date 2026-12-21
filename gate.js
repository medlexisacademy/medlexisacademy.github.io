/* أكاديمية ميدليكسيس — بوابة الطالب: الرقم التسلسلي + الكود */
(function () {
  var API = window.MEDLEXIS_API || "";
  var form = document.getElementById("gate-form");
  if (!form || !API) return;
  var mCourse = location.pathname.match(/\/s\/([a-z0-9-]+)\//);
  var AKEY = "mdx-act-" + (mCourse ? mCourse[1] : "course");
  function saved() { try { return JSON.parse(localStorage.getItem(AKEY) || "null"); } catch (e) { return null; } }
  function devTok() { var v = saved(); return v && v.d ? v.d : ""; }
  var status = document.getElementById("gate-status");
  var out = document.getElementById("gate-result");

  function say(msg, isErr) {
    if (!status) return;
    status.textContent = msg;
    status.classList.add("show");
    if (isErr) status.classList.add("error"); else status.classList.remove("error");
  }
  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function player(v) {
    return '<div class="player-wrap"><div class="player-title">' + esc(v.title || "درس") + '</div>' +
      '<div class="player"><iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.id) +
      '?rel=0&modestbranding=1&playsinline=1" title="' + esc(v.title || "درس") + '" loading="lazy" ' +
      'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" ' +
      'referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div></div>';
  }
  function goLiveSoon() {
    var c = (location.pathname.match(/\/s\/([a-z0-9-]+)\//) || [])[1] || 'medical-translation';
    try { setTimeout(function () { location.href = '/s/' + c + '/live.html'; }, 4000); } catch (e) {}
  }
  function render(res) {
    form.hidden = true;
    out.hidden = false;
    if (res.status === "approved") {
      var vids = res.videos || [];
      out.innerHTML = '<p style="margin:0 0 10px;font-weight:900;color:#0a6b3d;">تم الدفع بنجاح، يرجى الانتظار، سيتم تحويلك إلى صفحة المحاضرة بعد قليل</p>' +
        '<h3>أهلاً ' + esc(res.name) + '</h3>' +
        (vids.length
          ? '<p class="form-note">محاضراتك جاهزة تحت. بتتفرج هنا جوه الصفحة.</p>' + vids.map(player).join("")
          : '<p class="form-note">حسابك مفعّل، لكن المحاضرات لسه بتترفع. كلّمنا على واتساب لو استنيت كتير.</p>') +
        '<p class="form-note">مفيش تحميل ولا لينك مباشر للملفات. التصوير بالكاميرا أو الاسكرين شوت مفيش حد يقدر يمنعه على الويب.</p>' +
        '<button class="btn btn-outline btn-sm" type="button" id="gate-back">خروج</button>';
      var back = document.getElementById("gate-back");
      if (back) back.addEventListener("click", function () { out.hidden = true; form.hidden = false; form.reset(); });
      if (window.mdxEvent) window.mdxEvent("event", "view_lectures", { level: res.level });
      goLiveSoon();
    } else {
      out.innerHTML = '<p style="margin:0;font-weight:800;color:#b3261e;">حسابك مقفول لحد ما الكود يوصلك.</p>';
    }
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var serial = (form.querySelector('[name="serial"]').value || "").trim().toUpperCase();
    var code = (form.querySelector('[name="code"]').value || "").trim().toUpperCase();
    if (!serial || !code) { say("اكتب الرقم التسلسلي والكود.", true); return; }
    say("بنجهّز محاضراتك...");
    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "check", data: { serial: serial, code: code, device: devTok(), ua: navigator.userAgent } })
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res || !res.ok) {
        if (res && res.error === "notfound") say("الرقم التسلسلي مش موجود. راجع الرقم اللي وصلك على واتساب.", true);
        else if (res && res.error === "code") say("الكود مش مظبوط مع الرقم التسلسلي.", true);
        else say("حصلت مشكلة. جرّب تاني بعد لحظة.", true);
        return;
      }
      status.classList.remove("show");
      try { var sv = saved() || {}; sv.d = res.device || sv.d || ""; sv.s = serial; sv.c = code; if (res.gov) sv.gov = String(res.gov); localStorage.setItem(AKEY, JSON.stringify(sv)); } catch (e) {}
      try { if (res.gov) localStorage.setItem("mx_gov", String(res.gov)); } catch (e) {}
      render(res);
    }).catch(function () { say("النت مش واصل دلوقتي. جرّب تاني بعد لحظة.", true); });
  });

  /* الطالب اللي دخل قبل كده بيدخل على طول من غير ما يكتب تاني */
  try {
    var sv0 = saved();
    if (sv0 && sv0.s && sv0.c) {
      var si = form.querySelector('[name="serial"]');
      var ci = form.querySelector('[name="code"]');
      if (si && ci) { si.value = sv0.s; ci.value = sv0.c; }
      say("بندخلك على حسابك...");
      form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    }
  } catch (e) {}
})();
