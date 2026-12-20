window.MEDLEXIS_API = "https://script.google.com/macros/s/AKfycbx8SiwM8T2JCE41Mn4qzYQlr5C23UV55P-cQhDgKiKP297pL15DGd1Ndn362YECO4Jv/exec";
window.MEDLEXIS_AUTH = "https://script.google.com/macros/s/AKfycbx8SiwM8T2JCE41Mn4qzYQlr5C23UV55P-cQhDgKiKP297pL15DGd1Ndn362YECO4Jv/exec?auth=1";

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
