/* شريط تنقّل المالك: الرئيسية + لوحة التحكم، فوق وتحت كل صفحة — بيظهر بس لصاحب اللوحة */
(function () {
  try { if (!(localStorage.getItem('mdx-admin-token') || sessionStorage.getItem('mdx-admin-token'))) return; } catch (e) { return; }
  if (document.getElementById('mdx-ownertop')) return;
  var css = document.createElement('style');
  css.id = 'mdx-ownernav-css';
  css.appendChild(document.createTextNode(
    '#mdx-ownertop{position:sticky;top:0;z-index:99997;display:flex;gap:8px;padding:7px 10px;background:rgba(13,47,79,.97);font-family:inherit;}' +
    '#mdx-ownertop a,#mdx-ownerbot a{flex:1;text-align:center;padding:9px 8px;border-radius:10px;font-weight:900;font-size:13px;text-decoration:none;font-family:inherit;}' +
    '#mdx-ownertop a.n1,#mdx-ownerbot a.n1{background:#1d5fd0;color:#fff;}' +
    '#mdx-ownertop a.n2,#mdx-ownerbot a.n2{background:#fff;color:#0d2f4f;}' +
    '#mdx-ownerbot{position:fixed;left:0;right:0;bottom:0;z-index:99997;display:flex;gap:8px;padding:8px 12px calc(8px + env(safe-area-inset-bottom));background:rgba(13,47,79,.97);box-shadow:0 -2px 12px rgba(13,47,79,.18);font-family:inherit;}' +
    'body{padding-bottom:72px;}'
  ));
  document.head.appendChild(css);
  var top = document.createElement('div');
  top.id = 'mdx-ownertop';
  top.innerHTML = '<a class="n1" href="/">الرئيسية</a><a class="n2" href="/admin.html">لوحة التحكم</a>';
  document.body.insertBefore(top, document.body.firstChild);
  var bot = document.createElement('div');
  bot.id = 'mdx-ownerbot';
  bot.innerHTML = '<a class="n1" href="/">الرئيسية</a><a class="n2" href="/admin.html">لوحة التحكم</a>';
  document.body.appendChild(bot);
})();
