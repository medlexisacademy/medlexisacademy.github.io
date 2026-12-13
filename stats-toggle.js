/* الرئيسية فقط: سهم صغير على اليسار فوق شريط الأيقونات يفتح قائمة صغيرة فيها «الإحصائيات» */
(function () {
  var btn = document.createElement("button");
  btn.type = "button"; btn.id = "stats-chev";
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-label", "قائمة الإحصائيات");
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var menu = document.createElement("div");
  menu.id = "stats-menu"; menu.hidden = true;
  menu.innerHTML = '<a href="/stats.html"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg><span>الإحصائيات</span></a>';

  var css = document.createElement("style");
  css.textContent =
    '#stats-chev{position:absolute;left:0;top:196px;z-index:84;width:23px;height:28px;padding:0;border:1px solid #cfdcea;border-left:0;border-radius:0 8px 8px 0;background:#eef3fa;color:#1d5fd0;display:flex;align-items:center;justify-content:center;cursor:pointer}' +
    '#stats-chev svg{width:14px;height:14px;transition:transform .18s ease}' +
    '#stats-chev[aria-expanded="true"]{background:#1d5fd0;color:#fff;border-color:#1d5fd0}' +
    '#stats-chev[aria-expanded="true"] svg{transform:rotate(180deg)}' +
    '#stats-menu{position:absolute;left:4px;top:230px;z-index:84;background:#fff;border:1px solid #dbe6f2;border-radius:11px;box-shadow:0 12px 26px -16px rgba(13,47,79,.6);overflow:hidden;font-family:"Cairo","Tajawal",sans-serif}' +
    '#stats-menu[hidden]{display:none}' +
    '#stats-menu a{display:flex;align-items:center;gap:8px;padding:10px 14px;color:#0d2f4f;font-weight:800;font-size:.86rem;text-decoration:none;white-space:nowrap}' +
    '#stats-menu a:active{background:#eef3fa}' +
    '#stats-menu svg{width:16px;height:16px;color:#1d5fd0}';
  document.head.appendChild(css);

  function mount() {
    document.body.appendChild(btn); document.body.appendChild(menu);
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      menu.hidden = open;
    });
    document.addEventListener("click", function (e) {
      if (!menu.hidden && !menu.contains(e.target) && e.target !== btn) {
        menu.hidden = true; btn.setAttribute("aria-expanded", "false");
      }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
