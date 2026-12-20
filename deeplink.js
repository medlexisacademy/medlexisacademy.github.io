/* أكاديمية ميدليكسيس — نسخ لينك لأي حاجة في الصفحة (٥ دوسات أو ضغطة مطوّلة) */
(function () {
  if (window.__mdxDL) return;
  window.__mdxDL = 1;

  var TAPS = 5, TAP_WINDOW = 1600, LONG_MS = 650;

  function toast(txt) {
    var t = document.getElementById('mdx-dl-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'mdx-dl-toast';
      t.style.cssText = 'position:fixed;left:50%;bottom:26px;transform:translateX(-50%);background:#0d2f4f;color:#fff;font-family:Cairo,system-ui,sans-serif;font-size:13px;font-weight:800;padding:10px 18px;border-radius:999px;box-shadow:0 10px 24px -12px rgba(13,47,79,.8);z-index:2147483000;opacity:0;transition:opacity .18s;pointer-events:none;max-width:80vw;text-align:center';
      document.body.appendChild(t);
    }
    t.textContent = txt;
    t.style.opacity = '1';
    clearTimeout(t.__h);
    t.__h = setTimeout(function () { t.style.opacity = '0'; }, 1500);
  }

  function routeOf(el) {
    var n = el;
    while (n && n !== document.body) {
      if (n.getAttribute) {
        var v = n.getAttribute('data-view') || n.getAttribute('data-lv');
        if (v) return v;
        if (n.hasAttribute('data-home')) return 'home';
        if (n.id && /^view-/.test(n.id)) return n.id.slice(5);
        if (n.id && /^lv-/.test(n.id)) return n.id.slice(3);
        if (n.id && n.tagName === 'SECTION') return n.id;
      }
      n = n.parentElement;
    }
    return '';
  }

  function linkFor(route) {
    var u = location.origin + location.pathname;
    if (route && route !== 'home') u += '?v=' + encodeURIComponent(route);
    return u;
  }

  function copy(txt) {
    window.__mdxLastLink = txt;
    var done = function () { toast('اتنسخ'); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(done).catch(function () { fallback(txt); done(); });
        return;
      }
    } catch (e) {}
    fallback(txt); done();
  }
  function fallback(txt) {
    try {
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (e) {}
  }

  var lastEl = null, taps = 0, tapT = 0, pressT = null, longFired = false;

  function onDown(e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-view],[data-lv],[data-home],button,a,.nb,section[id],div[id]') : null;
    if (!el) return;
    if (el.id === 'mdx-dl-chip') return;
    longFired = false;
    pressT = setTimeout(function () {
      longFired = true;
      copy(linkFor(routeOf(el)));
      if (navigator.vibrate) { try { navigator.vibrate(30); } catch (er) {} }
    }, LONG_MS);
  }
  function onUp(e) {
    if (pressT) { clearTimeout(pressT); pressT = null; }
    if (longFired) return;
    var el = e.target && e.target.closest ? e.target.closest('[data-view],[data-lv],[data-home],button,a,.nb,section[id],div[id]') : null;
    if (!el) return;
    if (el.id === 'mdx-dl-chip') return;
    var now = Date.now();
    if (el === lastEl && now - tapT < TAP_WINDOW) taps++;
    else { lastEl = el; taps = 1; }
    tapT = now;
    if (taps >= TAPS) {
      taps = 0; lastEl = null;
      copy(linkFor(routeOf(el)));
      if (navigator.vibrate) { try { navigator.vibrate(30); } catch (er) {} }
    }
  }
  document.addEventListener('pointerdown', onDown, true);
  document.addEventListener('pointerup', onUp, true);

  function chip() {
    if (document.getElementById('mdx-dl-chip')) return;
    var c = document.createElement('div');
    c.id = 'mdx-dl-chip';
    c.textContent = 'نسخ';
    c.style.cssText = 'position:fixed;bottom:12px;left:12px;background:rgba(255,255,255,.92);border:1px solid #dbe6f2;color:#5d7893;font-family:Cairo,system-ui,sans-serif;font-size:10.5px;font-weight:800;padding:5px 10px;border-radius:999px;box-shadow:0 6px 16px -12px rgba(13,47,79,.6);z-index:2147482900;opacity:.75;cursor:pointer;user-select:none';
    var n = 0, tm = 0, lp = null;
    c.addEventListener('pointerdown', function () {
      lp = setTimeout(function () { copy(linkFor(routeOf(document.querySelector('.view[style*="block"]') || document.body))); lp = null; }, LONG_MS);
    });
    c.addEventListener('pointerup', function () {
      if (lp) { clearTimeout(lp); lp = null; }
      var now = Date.now();
      n = (now - tm < 1200) ? n + 1 : 1;
      tm = now;
      if (n >= 3) { n = 0; copy(location.origin + location.pathname + location.search); }
    });
    c.title = 'دوس ٥ مرات أو اضغط مطوّل على أي زرار تنسخ لينكه';
    document.body.appendChild(c);
  }

  function activate(route) {
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      var el = document.querySelector('[data-view="' + route + '"]') || document.querySelector('[data-lv="' + route + '"]');
      var vis = el && el.offsetParent !== null;
      if (el && (vis || tries > 12)) {
        clearInterval(iv);
        try { el.click(); } catch (e) {}
        return;
      }
      if (tries > 40) {
        clearInterval(iv);
        var sec = document.getElementById(route);
        if (sec) sec.scrollIntoView({ block: 'start' });
      }
    }, 500);
  }

  function start() {
    chip();
    var q = '';
    try { q = new URLSearchParams(location.search).get('v') || ''; } catch (e) {}
    if (!q) q = (location.hash || '').replace('#', '');
    if (q && q !== 'home') activate(q);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
