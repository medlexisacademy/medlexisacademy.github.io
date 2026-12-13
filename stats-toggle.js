/* زر الإحصائيات في الرئيسية فقط: يفتح ويقفل لوحة الإحصائيات تحت الزر */
(function () {
  var btn = document.createElement("button");
  btn.type = "button"; btn.id = "stats-toggle";
  btn.setAttribute("aria-expanded", "false");
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg><span>الإحصائيات</span>';

  var wrap = document.createElement("div");
  wrap.id = "stats-panel"; wrap.hidden = true;
  wrap.innerHTML = '<iframe id="stats-frame" title="الإحصائيات" src="about:blank" loading="lazy"></iframe>';

  var css = document.createElement("style");
  css.textContent =
    '#stats-toggle{display:flex;align-items:center;justify-content:center;gap:8px;width:calc(100% - 24px);max-width:420px;margin:10px auto 0;padding:11px 16px;border-radius:999px;background:#fff;border:1.5px solid #cfdcea;color:#1d5fd0;font-family:"Cairo","Tajawal",sans-serif;font-weight:800;font-size:.92rem;cursor:pointer;box-shadow:0 8px 18px -14px rgba(13,47,79,.5)}' +
    '#stats-toggle svg{width:18px;height:18px}' +
    '#stats-toggle[aria-expanded="true"]{background:#1d5fd0;color:#fff;border-color:#1d5fd0}' +
    '#stats-panel{width:calc(100% - 24px);max-width:420px;margin:8px auto 0;border:1px solid #dbe6f2;border-radius:14px;overflow:hidden;background:#fff;transition:height .2s ease}' +
    '#stats-panel[hidden]{display:none}' +
    '#stats-frame{display:block;width:100%;height:70vh;border:0;background:#fff}';
  document.head.appendChild(css);

  function mount() {
    var host = document.querySelector("main .wrap") || document.querySelector("main") || document.body;
    host.insertBefore(btn, host.firstChild.nextSibling);
    host.insertBefore(wrap, btn.nextSibling);
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      if (open) {
        btn.setAttribute("aria-expanded", "false");
        wrap.hidden = true;
        var f = document.getElementById("stats-frame");
        if (f) f.src = "about:blank";
      } else {
        btn.setAttribute("aria-expanded", "true");
        wrap.hidden = false;
        var fr = document.getElementById("stats-frame");
        if (fr) fr.src = "/stats.html?v=6";
        wrap.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
