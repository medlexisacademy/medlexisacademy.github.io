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
/* ===== بلوك الهيدر: اللوجو + الاسم العربي + الشعار + الاسم الإنجليزي + الشعار الإنجليزي ===== */
(function () {
  var AR_NAME = "ميديا ليكسيس";
  var AR_TAG  = "بوابتك الشاملة لإتقان اللغة والتميز المهني";
  var EN_NAME = "MEDLEXIS";
  var EN_TAG  = "Your comprehensive gateway to language mastery and professional excellence";
  try {
    if (!document.getElementById("mdx-brand-css")) {
      var st = document.createElement("style");
      st.id = "mdx-brand-css";
      st.textContent =
        ".site-head .brand{flex-direction:column!important;align-items:center!important;justify-content:center!important;text-align:center!important;gap:4px!important;width:100%!important;}" +
        ".site-head .brand-mark{width:86px!important;height:86px!important;flex:0 0 86px!important;margin:0 auto!important;background:transparent!important;box-shadow:none!important;border-radius:0!important;}" +
        ".site-head .brand-mark img{display:block;width:100%;height:100%;object-fit:contain;}" +
        ".site-head .brand-text{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;text-align:center!important;gap:2px!important;width:100%!important;flex:0 0 auto!important;}" +
        ".site-head .brand-text .mdx-b-ar{font-family:\"Tajawal\",\"Cairo\",sans-serif!important;font-weight:800!important;font-size:15.5px!important;line-height:1.25!important;color:#fff!important;letter-spacing:0!important;display:block!important;}" +
        ".site-head .brand-text .mdx-b-tag{font-family:\"Tajawal\",\"Cairo\",sans-serif!important;font-weight:600!important;font-size:11.5px!important;line-height:1.35!important;color:rgba(255,255,255,.92)!important;display:block!important;max-width:300px!important;}" +
        ".site-head .brand-text .mdx-b-en{font-family:\"Inter\",\"Segoe UI\",system-ui,sans-serif!important;font-weight:700!important;font-size:12.5px!important;letter-spacing:.18em!important;line-height:1.3!important;color:#fff!important;display:block!important;margin-top:2px!important;text-transform:uppercase!important;}" +
        ".site-head .brand-text .mdx-b-entag{font-family:\"Inter\",\"Segoe UI\",system-ui,sans-serif!important;font-weight:500!important;font-size:10.5px!important;line-height:1.35!important;color:rgba(255,255,255,.9)!important;display:block!important;max-width:290px!important;letter-spacing:0!important;}" +
        "@media(max-width:520px){" +
          ".site-head .brand-mark{width:70px!important;height:70px!important;flex:0 0 70px!important;}" +
          ".site-head .brand-text .mdx-b-ar{font-size:14px!important;}" +
          ".site-head .brand-text .mdx-b-tag{font-size:10.5px!important;max-width:260px!important;}" +
          ".site-head .brand-text .mdx-b-en{font-size:11px!important;letter-spacing:.16em!important;}" +
          ".site-head .brand-text .mdx-b-entag{font-size:9.5px!important;max-width:250px!important;}" +
        "}";
      document.head.appendChild(st);
    }
    var run = function () {
      var host = document.querySelector(".site-head .brand-text");
      if (host && !host.querySelector(".mdx-b-ar")) {
        host.innerHTML =
          '<span class="mdx-b-ar">' + AR_NAME + '</span>' +
          '<span class="mdx-b-tag">' + AR_TAG + '</span>' +
          '<span class="mdx-b-en">' + EN_NAME + '</span>' +
          '<span class="mdx-b-entag">' + EN_TAG + '</span>';
      }
      var mark = document.querySelector(".site-head .brand-mark");
      if (mark && !mark.querySelector("img")) {
        mark.textContent = "";
        var img = document.createElement("img");
        img.src = "/img/medlexis-logo.png";
        img.srcset = "/img/medlexis-logo.png 1x, /img/medlexis-logo@2x.png 2x";
        img.alt = "شعار ميديا ليكسيس";
        img.width = 160; img.height = 138;
        img.decoding = "async";
        mark.appendChild(img);
      }
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
  } catch (e) {}
})();
/* ===== بلوك اللون: الكحلي الغامق يتحول للأزرق النضيف #1d5fd0 ===== */
(function () {
  var MAP = {"#0b2b45":"#1d5fd0","#0d2f4f":"#1d5fd0","#12406e":"#1d5fd0","#103a5c":"#1a52b8"};
  var RE = /#0b2b45|#0d2f4f|#12406e|#103a5c/gi;
  function sub(s){ return s.replace(RE, function(m){ var k=m.toLowerCase(); return MAP[k]||m; }); }
  function fixAttr(el){ try{ var s=el.getAttribute("style"); if(!s) return; var n=sub(s); if(n!==s) el.setAttribute("style",n); }catch(e){} }
  function fixTree(root){
    if(!root||root.nodeType!==1) return;
    if(root.hasAttribute&&root.hasAttribute("style")) fixAttr(root);
    if(root.querySelectorAll){
      var els=root.querySelectorAll("[style]");
      for(var i=0;i<els.length;i++) fixAttr(els[i]);
      var sts=root.querySelectorAll("style");
      for(var j=0;j<sts.length;j++){ var t=sts[j].textContent,nt=sub(t); if(nt!==t) sts[j].textContent=nt; }
    }
  }
  try{
    if(!document.getElementById("mdx-theme-vars")){
      var v=document.createElement("style"); v.id="mdx-theme-vars";
      v.textContent=":root{--navy:#1d5fd0!important;--navy-2:#1a52b8!important;}";
      (document.head||document.documentElement).appendChild(v);
    }
  }catch(e){}
  function run(){ fixTree(document.body); }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",run); else run();
  setTimeout(run,800); setTimeout(run,2200);
  try{
    var mo=new MutationObserver(function(ms){
      for(var i=0;i<ms.length;i++){
        var m=ms[i];
        if(m.type==="attributes"&&m.target&&m.target.nodeType===1) fixAttr(m.target);
        for(var k=0;k<m.addedNodes.length;k++){ var n=m.addedNodes[k]; if(n.nodeType===1) fixTree(n); }
      }
    });
    mo.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:["style"]});
  }catch(e){}
})();

/* ===== حماية المحاضرات: تحميل protect.js على كل صفحة (بيشتغل بس لو فيه مشغل فيديو) ===== */
(function () {
  try {
    if (window.__mdxProtect || document.getElementById("mdx-protect-js")) return;
    var s = document.createElement("script");
    s.id = "mdx-protect-js";
    s.src = "/protect.js?v=1";
    s.defer = true;
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {}
})();

/* ===== سجل الزيارات: تحميل visit-log.js على كل صفحة (مرة واحدة في الجلسة) ===== */
(function () {
  try {
    if (window.__mdxVLog || document.getElementById("mdx-vlog-js")) return;
    var s = document.createElement("script");
    s.id = "mdx-vlog-js";
    s.src = "/visit-log.js?v=1";
    s.defer = true;
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {}
})();
