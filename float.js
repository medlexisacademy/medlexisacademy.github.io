/* «حسابي» ثابت أعلى يسار الصفحة، وثلاث أيقونات صغيرة على أقصى يمين الشاشة
   مخفية افتراضيًا مع زر صغير لإظهارها، ودورة: تظهر 3 ثواني وتختفي 20 ثانية. */
(function () {
  if (document.getElementById("mdx-float")) return;
  var base = "/";
  var ico = {
    help: '<path d="M4 13v-1a8 8 0 0 1 16 0v1" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><rect x="2.5" y="12.5" width="4" height="6" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/><rect x="17.5" y="12.5" width="4" height="6" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M19.5 18.5v.5a2.5 2.5 0 0 1-2.5 2.5h-3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
    wa: '<path d="M12 2.6a9.3 9.3 0 0 0-7.9 14.2L3 21.4l4.8-1.1A9.3 9.3 0 1 0 12 2.6z" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M8.6 7.9c.3-.1.6 0 .8.3l.9 1.4c.1.2.1.4 0 .6l-.5.6c.5 1 1.4 1.9 2.4 2.4l.6-.5c.2-.1.4-.1.6 0l1.4.9c.2.2.3.5.2.8-.2.7-.9 1.2-1.6 1.2-2.8 0-5-2.2-5-5 0-.7.5-1.4 1.2-1.6z" fill="currentColor"/>',
    pay: '<rect x="2.5" y="5" width="19" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M2.5 10h19" stroke="currentColor" stroke-width="1.9"/>',
    me: '<circle cx="12" cy="8" r="3.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4.5 20.5c0-4 3.4-6 7.5-6s7.5 2 7.5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  };

  if (document.querySelector(".float-account")) { /* chip lives in the header markup */ }
  else {
  var me = document.createElement("a");
  me.id = "mdx-float";
  me.className = "float-account";
  me.href = base + "my.html";
  me.title = "تسجيل الدخول";
  me.setAttribute("aria-label", "تسجيل الدخول");
  me.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ico.me + '</svg><span>تسجيل الدخول</span>';
  document.body.appendChild(me);
  }

  var wrap = document.createElement("div");
  wrap.className = "float-actions collapsed";
  wrap.id = "mdx-icons";
  wrap.innerHTML =
    '<button type="button" class="fa-toggle" aria-label="إظهار أو إخفاء الأيقونات" title="الأزرار">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
    '</button>' +
    '<div class="fa-stack">' +
      '<a class="fa fa-help" href="' + base + 'support.html" aria-label="الدعم الفني" title="الدعم الفني"><svg viewBox="0 0 24 24" aria-hidden="true">' + ico.help + '</svg></a>' +
      '<a class="fa fa-wa" href="https://wa.me/201289499878" target="_blank" rel="noopener" aria-label="تواصل الآن مع الإدارة" title="تواصل الآن مع الإدارة"><svg viewBox="0 0 24 24" aria-hidden="true">' + ico.wa + '</svg></a>' +
      '<a class="fa fa-pay" href="' + base + 'payment.html" aria-label="احجز مكانك" title="احجز مكانك"><svg viewBox="0 0 24 24" aria-hidden="true">' + ico.pay + '</svg></a>' +
    '</div>';
  document.body.appendChild(wrap);

  /* زر «دخول الحصة» في نفس العمود، تحت أيقونة الدعم الفني — بيفتح ويقفل بإيده */
  var panel = document.getElementById("lg-panel");
  var entryBtn = null;
  if (panel) {
    entryBtn = document.createElement("button");
    entryBtn.type = "button";
    entryBtn.id = "fa-entry";
    entryBtn.className = "fa fa-entry";
    entryBtn.setAttribute("aria-label", "دخول الحصة");
    entryBtn.title = "دخول الحصة";
    entryBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3.5h4.5a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M10 8.2 13.8 12 10 15.8M13.8 12H3.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg><span>دخول الحصة</span>';
    var stackEl = wrap.querySelector(".fa-stack");
    var helpEl = stackEl.querySelector(".fa-help");
    if (helpEl && helpEl.nextSibling) stackEl.insertBefore(entryBtn, helpEl.nextSibling);
    else if (helpEl) stackEl.appendChild(entryBtn);
    else stackEl.insertBefore(entryBtn, stackEl.firstChild);
    entryBtn.addEventListener("click", function () {
      try { stopEntryPeek(); } catch (e) {}
      var open = panel.hidden;
      panel.hidden = !open;
      panel.style.display = open ? "" : "none";
      entryBtn.classList.toggle("on", open);
      if (open) {
        manual = true;
        clearTimeout(timer);
        setHidden(false);
        var inp = panel.querySelector("input");
        if (inp) setTimeout(function () { try { inp.focus(); } catch (e) {} }, 80);
      }
    });
  }

  var VISIBLE_MS = 12000, HIDDEN_MS = 60000, timer = null;
  function setHidden(v) {
    wrap.classList.toggle("collapsed", v);
    
  }
  function cycle() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      setHidden(!wrap.classList.contains("collapsed"));
      cycle();
    }, wrap.classList.contains("collapsed") ? HIDDEN_MS : VISIBLE_MS);
  }
  var manual = false;
  wrap.querySelector(".fa-toggle").addEventListener("click", function () {
    manual = true;
    clearTimeout(timer);
    setHidden(!wrap.classList.contains("collapsed"));
  });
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
  }
  gate();
  window.addEventListener("storage", gate);
  setHidden(false);
  cycle();

  /* الزر بيعرّف بنفسه مرة واحدة: يظهر ٥ ثواني، يختفي، يظهر، يختفي — ٣ مرات وبعدها بيفضل مخفي
     لحد ما يدوس عليه، ولو داس عليه بطل العرض التلقائي خالص. */
  var peekT = [];
  function stopEntryPeek() {
    for (var pi = 0; pi < peekT.length; pi++) clearTimeout(peekT[pi]);
    peekT.length = 0;
  }
  function peekShow() {
    if (!entryBtn || entryBtn.getAttribute("data-off") === "1") return;
    entryBtn.style.display = "";
    manual = true;
    clearTimeout(timer);
    setHidden(false);
  }
  function peekHide() { if (entryBtn) entryBtn.style.display = "none"; }
  if (entryBtn) {
    peekT.push(setTimeout(peekHide, 5000));
    peekT.push(setTimeout(peekShow, 10000));
    peekT.push(setTimeout(peekHide, 15000));
    peekT.push(setTimeout(peekShow, 20000));
    peekT.push(setTimeout(function () { peekHide(); manual = false; cycle(); }, 25000));
    wrap.querySelector(".fa-toggle").addEventListener("click", function () {
      stopEntryPeek();
      if (!wrap.classList.contains("collapsed") && entryBtn.getAttribute("data-off") !== "1") entryBtn.style.display = "";
    });
  }
})();
