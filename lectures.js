/* ============================================================
   قائمة المحاضرات لكل مستوى
   - الزر بيظهر قبل المحاضرة بيوم واحد بس (من تاريخ ووقت المحاضرة)
   - لو التاريخ لسه مش متحدد: يظهر سطر «يُفتح قبل المحاضرة بيوم»
   - علامة «تمت المحاضرة» بتتخزن على جهاز الطالب نفسه (localStorage)
   ============================================================ */
(function () {
  var ZONES = [
    { key: "Africa/Cairo", label: "مصر" },
    { key: "Asia/Riyadh", label: "السعودية" },
    { key: "UTC", label: "GMT" }
  ];

  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  function lectureDate(l) {
    if (!l.date || !l.time) return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(l.date.trim());
    var t = /^(\d{1,2}):(\d{2})$/.exec(l.time.trim());
    if (!m || !t) return null;
    /* الوقت المكتوب بتوقيت مصر (UTC+2) */
    return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +t[1] - 2, +t[2], 0));
  }

  function fmt(d, zone, withDate) {
    try {
      return new Intl.DateTimeFormat("ar-EG", {
        timeZone: zone,
        weekday: withDate ? "long" : undefined,
        day: withDate ? "numeric" : undefined,
        month: withDate ? "long" : undefined,
        year: withDate ? "numeric" : undefined,
        hour: "numeric",
        minute: "2-digit"
      }).format(d);
    } catch (e) { return ""; }
  }

  function badge(d) {
    var parts = ZONES.map(function (z) { return fmt(d, z.key, z.key === "Africa/Cairo"); });
    return '<span class="lec-badge">' +
      '<span class="lec-badge-main">' + parts[0] + '</span>' +
      '<span class="lec-badge-alt">السعودية: ' + parts[1] + ' · GMT: ' + parts[2] + '</span>' +
      '</span>';
  }

  function doneKey(level, i) { return "medlexis-done-" + level + "-" + i; }

  function isDone(level, i) {
    try { return localStorage.getItem(doneKey(level, i)) === "1"; } catch (e) { return false; }
  }
  function setDone(level, i, v) {
    try { if (v) localStorage.setItem(doneKey(level, i), "1"); else localStorage.removeItem(doneKey(level, i)); } catch (e) {}
  }

  function render(host) {
    var level = host.getAttribute("data-level");
    var data = level === "2" ? window.MEDLEXIS_LEVEL2 : window.MEDLEXIS_LEVEL1;
    if (!data || !data.lectures) { host.innerHTML = ""; return; }
    var now = Date.now();
    var html = '<ol class="lec-list">';
    var doneCount = 0;

    data.lectures.forEach(function (l, i) {
      var d = lectureDate(l);
      var unlocked = d ? (now >= d.getTime() - 24 * 60 * 60 * 1000) : false;
      var done = isDone(level, i);
      if (done) doneCount++;

      html += '<li class="lec' + (done ? ' is-done' : '') + '">';

      if (!unlocked) {
        html += '<div class="lec-locked">' +
          '<span class="lec-title">' + l.title + '</span>' +
          '<span class="lec-soon">يُفتح قبل المحاضرة بيوم</span>' +
          '</div></li>';
        return;
      }

      html += '<details class="lec-item">' +
        '<summary>' +
          '<span class="lec-title">' + l.title + '</span>' +
          (done ? '<span class="lec-tick">تمت</span>' : '') +
        '</summary>' +
        '<div class="lec-body">' +
          (d ? badge(d) : '<span class="lec-soon">يُضاف الموعد قريباً</span>') +
          '<div class="field-row"><span class="ph-label">رابط زووم المحاضرة</span>' +
            (l.zoom
              ? '<a class="btn btn-zoom btn-sm" href="' + l.zoom + '" target="_blank" rel="noopener">دخول زووم — ' + l.title + '</a>'
              : '<div class="placeholder">يُضاف قريباً — رابط زووم ' + l.title + '</div>') +
          '</div>' +
          (data.zoomNumber
            ? '<p class="form-note">رقم زووم الدكتورة: <strong>' + data.zoomNumber + '</strong></p>'
            : '<div class="placeholder"><span class="ph-label">رقم زووم الدكتورة</span>يُضاف قريباً</div>') +
          '<div class="field-row"><span class="ph-label">ملف المحاضرة (PDF)</span>' +
            (l.pdf
              ? '<a class="btn btn-outline btn-sm" href="' + l.pdf + '" target="_blank" rel="noopener">افتح ملف ' + l.title + ' (PDF)</a>'
              : '<div class="placeholder">يُضاف قريباً — ملف ' + l.title + ' (PDF)</div>') +
          '</div>' +
          '<button type="button" class="btn btn-sm ' + (done ? 'btn-outline' : 'btn-book') + ' lec-done" data-level="' + level + '" data-i="' + i + '">' +
            (done ? 'تمت المحاضرة ✓ — اضغط للتراجع' : 'تمت المحاضرة') +
          '</button>' +
        '</div></details></li>';
    });

    html += '</ol>';
    html += '<p class="form-note lec-progress">خلصت <strong>' + doneCount + '</strong> من <strong>' + data.lectures.length + '</strong> محاضرة. العلامة محفوظة على جهازك انت بس.</p>';
    host.innerHTML = html;

    host.querySelectorAll(".lec-done").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var lv = btn.getAttribute("data-level"), idx = btn.getAttribute("data-i");
        var nowDone = !isDone(lv, idx);
        setDone(lv, idx, nowDone);
        render(host);
      });
    });
  }

  document.querySelectorAll("#lectures[data-level]").forEach(render);
})();
