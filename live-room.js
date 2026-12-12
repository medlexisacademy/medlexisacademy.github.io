/* أكاديمية ميدليكسيس — شاشة الحصة المباشرة + ملف المحاضرة */
(function () {
  var host = document.getElementById("room");
  if (!host) return;
  var level = host.getAttribute("data-level") || "1";
  var mode = host.getAttribute("data-mode") || "live";
  var data = level === "2" ? window.MEDLEXIS_LEVEL2 : window.MEDLEXIS_LEVEL1;
  var lec = null;
  if (data && data.lectures) {
    var now = Date.now();
    for (var i = 0; i < data.lectures.length; i++) {
      var l = data.lectures[i];
      if (l.zoom || l.pdf) { lec = l; break; }
    }
  }
  var signed = !!(window.MDX_SESSION && window.MDX_SESSION.signedIn());
  function pdfSrc(u) {
    var m = /\/d\/([\w-]{10,})/.exec(u) || /[?&]id=([\w-]{10,})/.exec(u);
    if (m) return "https://drive.google.com/file/d/" + m[1] + "/preview";
    return u;
  }
  var zoom = lec && lec.zoom ? lec.zoom : "";
  var pdf = lec && lec.pdf ? lec.pdf : "";
  var html = '<div class="live-split">' +
    '<div class="live-pane"><h2>' + (mode === 'recorded' ? 'المحاضرة المسجلة' : 'الحصة المباشرة') + '</h2><div class="live-body">' +
      '<div class="live-screen">' + (zoom
        ? '<div class="big">الحصة شغالة — اضغط «افتح الحصة» عشان تدخل</div>'
        : '<div class="big">مفيش حصة مباشرة دلوقتي<br>هيظهر هنا ميعاد الحصة ولينك الدخول أول ما تتحدد</div>') + '</div>' +
      '<div class="live-acts">' + (zoom ? '<a class="btn ok" href="' + zoom + '" target="_blank" rel="noopener">افتح الحصة</a>' : '') +
      '<a class="btn btn-outline" href="schedule.html">الجدول</a></div>' +
      '<p class="live-note">' + (signed ? 'انت داخل باسم ' + String((window.MDX_SESSION.get() || {}).name || '') : '') + '</p>' +
    '</div></div>' +
    '<div class="live-pane"><h2>ملف المحاضرة (PDF)</h2><div class="live-body">' +
      (pdf ? '<div class="pdf-scroll"><iframe src="' + pdfSrc(pdf) + '" loading="lazy" title="ملف المحاضرة"></iframe></div>' +
              '<div class="live-acts"><a class="btn btn-outline btn-sm" href="' + pdf + '" target="_blank" rel="noopener">افتح الملف في تاب جديد</a></div>'
            : '<div class="live-screen" style="aspect-ratio:4/3;"><div class="big">ملف المحاضرة هيتفتح هنا جوه الموقع<br>أول ما المحاضر يرفعه</div></div>') +
    '</div></div>' +
    '</div>';
  if (!signed) {
    html = '<div class="card"><h2 style="margin:0 0 8px;">الحصة المباشرة للطلاب المسجلين</h2>' +
      '<p class="muted" style="margin:0 0 10px;">سجّل دخولك بالرقم التسلسلي والكود، وبعدها شاشة الحصة وملف المحاضرة بيفتحوا على طول.</p>' +
      '<a class="btn ok" href="attendance.html">سجّل دخولك</a></div>' + html;
  }
  host.innerHTML = html;
})();
