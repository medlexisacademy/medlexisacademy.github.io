/* أكاديمية ميدليكسيس — بوابة الطالب: الرقم التسلسلي + الكود */
(function () {
  var API = window.MEDLEXIS_API || "";
  var form = document.getElementById("gate-form");
  if (!form || !API) return;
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
  function render(res) {
    form.hidden = true;
    out.hidden = false;
    if (res.status === "approved") {
      var vids = res.videos || [];
      out.innerHTML = '<h3>أهلاً ' + esc(res.name) + '</h3>' +
        (vids.length
          ? '<p class="form-note">محاضراتك جاهزة تحت. بتتفرج هنا جوه الصفحة.</p>' + vids.map(player).join("")
          : '<p class="form-note">حسابك مفعّل، لكن المحاضرات لسه بتترفع. كلّمنا على واتساب لو استنيت كتير.</p>') +
        '<p class="form-note">مفيش تحميل ولا لينك مباشر للملفات. التصوير بالكاميرا أو الاسكرين شوت مفيش حد يقدر يمنعه على الويب.</p>' +
        '<button class="btn btn-outline btn-sm" type="button" id="gate-back">خروج</button>';
      var back = document.getElementById("gate-back");
      if (back) back.addEventListener("click", function () { out.hidden = true; form.hidden = false; form.reset(); });
      if (window.mdxEvent) window.mdxEvent("event", "view_lectures", { level: res.level });
    } else {
      out.innerHTML = '<h3>جاري المراجعة</h3><p>بياناتك وصلت وحسابك لسه تحت المراجعة. أول ما نأكد التحويل هتقدر تشوف محاضراتك هنا.</p>' +
        '<a class="btn btn-wa btn-sm" href="https://wa.me/201289499878?text=' +
        encodeURIComponent("أنا " + (res.name || "") + " — رقمي التسلسلي في الأكاديمية، عايز أتابع حالة المراجعة.") +
        '" target="_blank" rel="noopener">تابع على واتساب</a>';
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
      body: JSON.stringify({ action: "check", data: { serial: serial, code: code } })
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res || !res.ok) {
        if (res && res.error === "notfound") say("الرقم التسلسلي مش موجود. راجع الرقم اللي وصلك على واتساب.", true);
        else if (res && res.error === "code") say("الكود مش مظبوط مع الرقم التسلسلي.", true);
        else say("حصلت مشكلة. جرّب تاني بعد لحظة.", true);
        return;
      }
      status.classList.remove("show");
      render(res);
    }).catch(function () { say("النت مش واصل دلوقتي. جرّب تاني بعد لحظة.", true); });
  });
})();
