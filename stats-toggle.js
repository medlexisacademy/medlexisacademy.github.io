/* الرئيسية فقط: زر الإحصائيات يظهر ٣ ثواني ويختفي، والضغط عليه يفتح stats.html */
(function () {
  var btn = document.createElement("button");
  btn.type = "button"; btn.id = "stats-toggle";
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg><span>الإحصائيات</span>';

  var css = document.createElement("style");
  css.textContent =
    '#stats-toggle{display:flex;align-items:center;justify-content:center;gap:8px;width:calc(100% - 24px);max-width:420px;margin:10px auto 0;padding:11px 16px;border-radius:999px;background:#fff;border:1.5px solid #cfdcea;color:#1d5fd0;font-family:"Cairo","Tajawal",sans-serif;font-weight:800;font-size:.92rem;cursor:pointer;box-shadow:0 8px 18px -14px rgba(13,47,79,.5);transition:opacity .25s ease}' +
    '#stats-toggle svg{width:18px;height:18px}' +
    '#stats-toggle.hide{opacity:0;pointer-events:none;height:0;margin:0;padding:0;border:0;overflow:hidden}';
  document.head.appendChild(css);

  var t = null;
  function hide() { btn.classList.add("hide"); }
  function startHide() { clearTimeout(t); t = setTimeout(hide, 3000); }

  function mount() {
    var host = document.querySelector("main .wrap") || document.querySelector("main") || document.body;
    host.insertBefore(btn, host.firstChild.nextSibling);
    startHide();
    /* ما يختفيش وهو لامس الزرار */
    ["pointerdown", "touchstart", "mousedown"].forEach(function (ev) {
      btn.addEventListener(ev, function () { clearTimeout(t); }, { passive: true });
    });
    ["pointerup", "touchend", "mouseup", "pointercancel", "touchcancel"].forEach(function (ev) {
      btn.addEventListener(ev, function () { startHide(); }, { passive: true });
    });
    btn.addEventListener("click", function () {
      clearTimeout(t);
      window.location.href = "/stats.html";
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
