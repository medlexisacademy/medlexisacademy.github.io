/* أكاديمية ميدليكسيس — مشغل المحاضرة داخل الموقع */
(function () {
  var host = document.getElementById("watch");
  if (!host) return;
  var data = window.MEDLEXIS_LEVEL2 && window.MEDLEXIS_LEVEL2.lectures ? window.MEDLEXIS_LEVEL2
           : (window.MEDLEXIS_LEVEL1 || null);
  var level = host.getAttribute("data-level") || "1";
  data = level === "2" ? window.MEDLEXIS_LEVEL2 : window.MEDLEXIS_LEVEL1;
  var lec = null;
  if (data && data.lectures) {
    for (var i = 0; i < data.lectures.length; i++) { if (data.lectures[i].video) { lec = data.lectures[i]; break; } }
  }
  var signed = !!(window.MDX_SESSION && window.MDX_SESSION.signedIn());
  var html = '<div class="card">' +
    '<h2 style="margin:0 0 10px;">مشاهدة المحاضرة</h2>' +
    '<div class="watch-box"><div class="watch-screen" id="watch-screen">' +
    '<div class="watch-empty">' + (lec ? 'اضغط «مشاهدة المحاضرة» عشان تبدأ' : 'المحاضرة هتتفرج عليها هنا') + '</div>' +
    '</div>' +
    (lec ? '<button type="button" class="btn ok" id="watch-btn" data-src="' + lec.video + '" data-title="' + (lec.title || '') + '">مشاهدة المحاضرة</button>'
         : '<div class="placeholder" style="margin-top:10px;">لسه مرفوعة — «مشاهدة المحاضرة» بتشتغل أول ما فيديو المحاضرة يتضاف</div>') +
    '<p class="watch-note" id="watch-note">مشاهدة المحاضرة للطلاب المسجلين فقط.' +
    (signed ? '' : ' <a href="attendance.html">سجّل دخولك بالرقم التسلسلي والكود</a> الأول.') + '</p>' +
    '</div></div>';
  host.innerHTML = html;
  var btn = document.getElementById("watch-btn");
  if (!btn) return;
  btn.addEventListener("click", function () {
    var note = document.getElementById("watch-note");
    if (!(window.MDX_SESSION && window.MDX_SESSION.signedIn())) {
      note.innerHTML = 'مشاهدة المحاضرة للطلاب المسجلين فقط — <a href="attendance.html">سجّل دخولك بالرقم التسلسلي والكود</a>.';
      return;
    }
    var u = btn.getAttribute("data-src") || "";
    if (!u) { note.textContent = "الفيديو لسه مش مرفوع."; return; }
    var out;
    if (/\.mp4(\?|$)/i.test(u)) out = '<video controls playsinline preload="metadata" src="' + u + '"></video>';
    else {
      var m = /[?&]v=([\w-]{6,})/.exec(u) || /youtu\.be\/([\w-]{6,})/.exec(u) || /\/embed\/([\w-]{6,})/.exec(u);
      out = m ? '<iframe src="https://www.youtube-nocookie.com/embed/' + m[1] + '?rel=0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture" allowfullscreen></iframe>'
              : '<iframe src="' + u + '" allowfullscreen></iframe>';
    }
    document.getElementById("watch-screen").innerHTML = out;
    btn.hidden = true;
    note.textContent = btn.getAttribute("data-title") || "";
  });
})();
