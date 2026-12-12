/* مجموعة أزرار ثابتة أعلى يسار كل صفحة:
   «حسابي» في الرأس (يطوي ويظهر الثلاثة)، وتحته ثلاث أيقونات صغيرة:
   الدعم الفني / تواصل مع الإدارة / احجز مكانك.
   الضغط على أيقونة تكبّرها وتظهر كلمتها، والضغط عليها تاني تنفّذ عملها. */
(function () {
  if (document.getElementById("mdx-float")) return;
  var base = "/";
  var home = /^\/(index\.html)?$/.test(location.pathname);
  var SHOW_MS = 120000, HIDE_MS = 5000, timer = null;

  var ico = {
    help: '<path d="M4 13v-1a8 8 0 0 1 16 0v1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><rect x="2.5" y="12.5" width="4" height="6" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="17.5" y="12.5" width="4" height="6" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M19.5 18.5v.5a2.5 2.5 0 0 1-2.5 2.5h-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    wa: '<path d="M12 2.6a9.3 9.3 0 0 0-7.9 14.2L3 21.4l4.8-1.1A9.3 9.3 0 1 0 12 2.6z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.6 7.9c.3-.1.6 0 .8.3l.9 1.4c.1.2.1.4 0 .6l-.5.6c.5 1 1.4 1.9 2.4 2.4l.6-.5c.2-.1.4-.1.6 0l1.4.9c.2.2.3.5.2.8-.2.7-.9 1.2-1.6 1.2-2.8 0-5-2.2-5-5 0-.7.5-1.4 1.2-1.6z" fill="currentColor"/>',
    pay: '<rect x="2.5" y="5" width="19" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M2.5 10h19" stroke="currentColor" stroke-width="1.9"/>',
    me: '<circle cx="12" cy="8" r="3.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4.5 20.5c0-4 3.4-6 7.5-6s7.5 2 7.5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  };

  var wrap = document.createElement("div");
  wrap.id = "mdx-float";
  wrap.className = "float-actions" + (home ? " big" : " sm");
  wrap.innerHTML =
    '<button type="button" class="fa fa-me" aria-label="حسابي — إظهار أو إخفاء الأزرار" aria-expanded="true" title="حسابي">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true">' + ico.me + '</svg><span>حسابي</span>' +
      '<svg class="fa-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
    '</button>' +
    '<div class="fa-stack">' +
      '<a class="fa fa-mini fa-help" href="' + base + 'support.html" aria-label="الدعم الفني" title="الدعم الفني">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true">' + ico.help + '</svg><span class="lbl">الدعم الفني</span></a>' +
      '<a class="fa fa-mini fa-wa" href="https://wa.me/201289499878" target="_blank" rel="noopener" aria-label="تواصل الآن مع الإدارة" title="تواصل الآن مع الإدارة">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true">' + ico.wa + '</svg><span class="lbl">تواصل الآن مع الإدارة</span></a>' +
      '<a class="fa fa-mini fa-pay" href="' + base + 'payment.html" aria-label="احجز مكانك" title="احجز مكانك">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true">' + ico.pay + '</svg><span class="lbl">احجز مكانك</span></a>' +
    '</div>';
  document.body.appendChild(wrap);

  var me = wrap.querySelector(".fa-me");
  var minis = [].slice.call(wrap.querySelectorAll(".fa-mini"));

  function place() {
    var head = document.querySelector(".site-head") || document.querySelector(".nav.course-row");
    var bottom = head ? head.getBoundingClientRect().bottom : 130;
    wrap.style.top = Math.round(Math.max(8, bottom + 6)) + "px";
  }
  function collapse(v) {
    wrap.classList.toggle("collapsed", v);
    me.setAttribute("aria-expanded", v ? "false" : "true");
  }
  function openOnly(el) {
    minis.forEach(function (m) { m.classList.toggle("open", m === el); });
  }
  function anyOpen() { return minis.some(function (m) { return m.classList.contains("open"); }); }
  function cycle() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (anyOpen()) { cycle(); return; }   /* مش بنخفي والأزرار مفتوحة */
      collapse(!wrap.classList.contains("collapsed"));
      cycle();
    }, wrap.classList.contains("collapsed") ? HIDE_MS : SHOW_MS);
  }
  me.addEventListener("click", function (e) {
    e.preventDefault();
    openOnly(null);
    collapse(!wrap.classList.contains("collapsed"));
    cycle();
  });
  minis.forEach(function (m) {
    m.addEventListener("click", function (e) {
      if (!m.classList.contains("open")) {   /* أول ضغطة: تكبير */
        e.preventDefault();
        openOnly(m);
        cycle();
      }
      /* الضغطة التانية: بتعمل عملها (رابط/واتساب) */
    });
  });

  /* الطالب المسجّل بكود: «احجز مكانك» يختفي */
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
    if (signed) wrap.querySelector(".fa-pay").classList.remove("open");
  }
  gate();
  window.addEventListener("storage", gate);

  window.addEventListener("resize", place);
  window.addEventListener("load", place);
  place();
  cycle();
})();
