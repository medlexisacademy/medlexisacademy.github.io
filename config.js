window.MEDLEXIS_API = "https://script.google.com/macros/s/AKfycbzSrlFzBeHpIhVkEjALXXjpFOHG2rkrpHB9x76h5eFIfdry5XzMdoPepXw3ph2GzSlL/exec";
window.MEDLEXIS_AUTH = "https://script.google.com/macros/s/AKfycbx0nypuRSbQXmargVSCMX1-zY3I_UzDny3AZcVrfXDx-tMbBfxlj0JaU3iv68VR3yAJ/exec?auth=1";

/* نقاط الخدمات المنفصلة — كل عنوان بيتكتب هنا مرة واحدة بس.
   لو أي واحد منهم مش موجود، الكود اللي بيستخدمه بيوقف ويقول رسالة عربي بدل ما ينادي سيرفر قديم. */
window.MEDLEXIS_CHECK = "https://script.google.com/macros/s/AKfycbzSrlFzBeHpIhVkEjALXXjpFOHG2rkrpHB9x76h5eFIfdry5XzMdoPepXw3ph2GzSlL/exec";
window.MEDLEXIS_LIVE = "https://script.google.com/macros/s/AKfycbyJbYnqLe7No8gf6JYe_hThGI0SekoVjA-OwOWVHEtlNzL-S4wggMj26y2xRjaj1pklNw/exec";
window.MEDLEXIS_LECTURER = "https://script.google.com/macros/s/AKfycbyJbYnqLe7No8gf6JYe_hThGI0SekoVjA-OwOWVHEtlNzL-S4wggMj26y2xRjaj1pklNw/exec";
window.MEDLEXIS_COURSES = "https://script.google.com/macros/s/AKfycbyJbYnqLe7No8gf6JYe_hThGI0SekoVjA-OwOWVHEtlNzL-S4wggMj26y2xRjaj1pklNw/exec";
window.MEDLEXIS_PANEL = "https://script.google.com/macros/s/AKfycbyJbYnqLe7No8gf6JYe_hThGI0SekoVjA-OwOWVHEtlNzL-S4wggMj26y2xRjaj1pklNw/exec";
window.MEDLEXIS_CHIP = "https://script.google.com/macros/s/AKfycbzSrlFzBeHpIhVkEjALXXjpFOHG2rkrpHB9x76h5eFIfdry5XzMdoPepXw3ph2GzSlL/exec";

document.addEventListener("click", function (e) {
  var b = e.target && e.target.closest ? e.target.closest("[data-copy]") : null;
  if (!b) return;
  e.preventDefault();
  var v = b.getAttribute("data-copy");
  var done = function () { var t = b.getAttribute("data-label") || b.textContent; b.textContent = "تم النسخ"; setTimeout(function () { b.textContent = t; }, 1500); };
  if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(v).then(done).catch(function () {}); }
  else { var ta = document.createElement("textarea"); ta.value = v; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (err) {} document.body.removeChild(ta); }
});

/* صورة الكورس داخل صفحة القسم — نفس صورة الكارت الخارجي */
(function () {
  var IMG = {
    "kids-english": "/img/slide-kids-english.svg?v=2",
    "kids-arabic": "/img/slide-kids-arabic.svg?v=2",
    "kids-math": "/img/slide-kids-math.svg?v=2",
    "quran": "/img/slide-quran.svg?v=3",
    "conversation": "/img/slide-conversation.svg?v=2",
    "interpreting": "/img/slide-interpreting.svg?v=2",
    "arabic-foreigners": "/img/slide-arabic-foreigners.svg?v=2",
    "medical-translation": "/img/lecturer-aya-v2.jpg"
  };
  function run() {
    try {
      var p = location.pathname, key = null;
      var m = p.match(/^\/s\/([a-z-]+)\//) || p.match(/^\/lecturer\/([a-z-]+)\.html$/);
      if (m) key = m[1];
      if (!key || !IMG[key]) return;
      if (document.querySelector(".mdx-course-img")) return;
      var host = document.querySelector("main"); if (!host) return;
      var sub = host.querySelector(".subhead");
      var wrap = document.createElement("div");
      wrap.className = "mdx-course-img";
      wrap.style.cssText = "margin:12px 0 6px;border-radius:16px;overflow:hidden;background:#eef4ff;box-shadow:0 10px 26px -20px rgba(10,27,43,.4);aspect-ratio:8/5;max-height:44vh;";
      var img = document.createElement("img");
      img.src = IMG[key];
      img.alt = (document.title || "").split("—")[0].trim();
      img.style.cssText = "display:block;width:100%;height:100%;object-fit:cover;object-position:center 30%;";
      wrap.appendChild(img);
      if (sub && sub.parentNode === host) { sub.insertAdjacentElement("afterend", wrap); }
      else { host.insertBefore(wrap, host.firstChild); }
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();

/* إشعار زيارة الموقع — أول زيارة للزائر نفسه، وبعدها كل 6 ساعات على الأكثر */
(function () {
  try {
    var API = window.MEDLEXIS_API; if (!API) return;
    var vid = '';
    try { vid = localStorage.getItem('mdx-vid') || ''; } catch (e) {}
    if (!vid) { vid = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); try { localStorage.setItem('mdx-vid', vid); } catch (e) {} }
    try { var last = Number(sessionStorage.getItem('mdx-hit') || 0); if (last && Date.now() - last < 3600000) return; sessionStorage.setItem('mdx-hit', String(Date.now())); } catch (e) {}
    setTimeout(function () {
      try {
        fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'hit', data: { vid: vid, page: location.pathname + location.search, device: (navigator.userAgent || '').slice(0, 90), ref: document.referrer || '' } }) });
      } catch (e) {}
    }, 1500);
  } catch (e) {}
})();

/* شريط لينك الصفحة + نسخ — أعلى كل صفحة */
(function () {
  if (window.__mdxTopLink) return; window.__mdxTopLink = 1;
  function run() {
    try {
      if (document.getElementById('mdx-toplink')) return;
      var url = location.origin + location.pathname;
      var bar = document.createElement('div');
      bar.id = 'mdx-toplink';
      bar.dir = 'rtl';
      bar.style.cssText = 'position:relative;z-index:99990;display:flex;align-items:center;gap:8px;padding:7px 10px;background:#0d2f4f;color:#fff;font-family:inherit;font-size:12.5px;';
      var inp = document.createElement('input');
      inp.readOnly = true; inp.value = url; inp.dir = 'ltr'; inp.setAttribute('aria-label', 'لينك الصفحة');
      inp.style.cssText = 'flex:1;min-width:0;border:0;border-radius:8px;padding:7px 9px;font-size:12px;background:#fff;color:#0d2f4f;font-family:inherit;';
      inp.onclick = function () { try { inp.select(); } catch (e) {} };
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = 'نسخ';
      b.style.cssText = 'border:0;border-radius:8px;padding:7px 12px;background:#1d5fd0;color:#fff;font-weight:800;font-size:12.5px;font-family:inherit;cursor:pointer;';
      b.onclick = function () {
        b.textContent = 'تم النسخ';
        var done = function () { setTimeout(function () { b.textContent = 'نسخ'; }, 1500); };
        var fb = function () { try { inp.select(); document.execCommand('copy'); } catch (e) {} done(); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done).catch(fb); else fb();
      };
      bar.appendChild(inp); bar.appendChild(b);
      var host = document.body || document.documentElement;
      host.insertBefore(bar, host.firstChild);
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();

/* صفحة الحجز: تبدأ ببيانات الطلب — مفيش أي بلوك للأكاديمية فوق الفورم */
(function () {
  function run() {
    try {
      if (!/\/s\/[a-z0-9-]+\/booking\.html$/.test(location.pathname)) return;
      if (!document.getElementById('mdx-flow-css')) {
        var st = document.createElement('style');
        st.id = 'mdx-flow-css';
        st.textContent = '#mdx-toplink,.site-head,.subhead,.mdx-course-img{display:none!important;}'
          + '#b-intro{display:none!important;}main.pg{padding-top:12px;}';
        (document.head || document.documentElement).appendChild(st);
      }
      var cards = document.querySelectorAll('main.pg > .card');
      for (var i = 0; i < cards.length; i++) {
        if ((cards[i].innerText || '').indexOf('بيانات الطلب') > -1) break;
        if (!cards[i].id) cards[i].style.display = 'none';
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  setTimeout(run, 900);
})();

/* الشعار النصي تحت اسم الأكاديمية — سطر واحد، على كل الصفحات */
(function () {
  var TAG = "بوابتك الشاملة لإتقان اللغة والتميز المهني";
  try {
    if (document.getElementById("mdx-brand-tag-css")) return;
    var st = document.createElement("style");
    st.id = "mdx-brand-tag-css";
    st.textContent = ".brand-text .brand-tag{display:block;font-family:\"Tajawal\",\"Cairo\",sans-serif;font-weight:600;font-size:clamp(.62rem,2.9vw,.74rem);color:var(--muted,#5c7186);line-height:1.3;margin-top:2px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}";
    document.head.appendChild(st);
    var run = function () {
      var host = document.querySelector(".brand-text");
      if (!host || host.querySelector(".brand-tag")) return;
      var s = document.createElement("span");
      s.className = "brand-tag";
      s.textContent = TAG;
      host.appendChild(s);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
  } catch (e) {}
})();

/* شعار الأكاديمية المعتمد بدل حرف M — نفس حجم المكان بالظبط */
(function () {
  try {
    if (document.getElementById("mdx-logo-css")) return;
    var st = document.createElement("style");
    st.id = "mdx-logo-css";
    st.textContent = ".brand-mark{background:transparent!important;box-shadow:none!important;border-radius:0!important;overflow:visible!important;}" +
      ".brand-mark img{display:block;width:100%;height:100%;object-fit:contain;object-position:center;}";
    document.head.appendChild(st);
    var run = function () {
      var marks = document.querySelectorAll(".brand-mark");
      for (var i = 0; i < marks.length; i++) {
        var m = marks[i];
        if (m.querySelector("img")) continue;
        m.textContent = "";
        var img = document.createElement("img");
        img.src = "/img/medlexis-logo.png";
        img.srcset = "/img/medlexis-logo.png 1x, /img/medlexis-logo@2x.png 2x";
        img.alt = "شعار أكاديمية ميدليكسيس";
        img.width = 160; img.height = 138;
        img.decoding = "async";
        m.appendChild(img);
      }
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
  } catch (e) {}
})();
