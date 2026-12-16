/* أذكار قصيرة — تحت شمال، ٤ ثواني، وبترجع كل تلات دقايق */
(function () {
  var ITEMS = [
    "سبحان الله وبحمده",
    "لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير",
    "اللهم صل على محمد وعلى آل محمد",
    "أستغفر الله وأتوب إليه",
    "لا حول ولا قوة إلا بالله",
    "سبحان الله والحمد لله ولا إله إلا الله والله أكبر"
  ];
  var SHOW_MS = 4000, EVERY_MS = 180000, FADE_MS = 400, SKIP_MS = 600000;
  var box = null, hideT = null, showT = null, last = -1, pausedUntil = 0;

  function skipPage() {
    var p = (location.pathname || "").toLowerCase();
    if (p.indexOf("/round/") > -1) return true;
    if (/live\.html|room\.html|lecture/.test(p)) return true;
    return false;
  }

  function build() {
    if (box) return box;
    var st = document.createElement("style");
    st.textContent = "#mdx-dhikr{position:fixed;left:12px;bottom:74px;z-index:2147482000;max-width:min(78vw,300px);background:#fff;" +
      "border:1px solid #cfdcea;border-radius:14px;box-shadow:0 10px 26px -16px rgba(13,47,79,.55);padding:9px 34px 9px 12px;" +
      "font-family:system-ui,-apple-system,'Segoe UI',Tahoma,sans-serif;text-align:right;" +
      "opacity:0;transform:translateY(8px);transition:opacity .4s ease, transform .4s ease;pointer-events:none}" +
      "#mdx-dhikr.on{opacity:1;transform:translateY(0);pointer-events:auto}" +
      "#mdx-dhikr .d1{display:block;font-size:12.5px;font-weight:800;color:#1d5fd0;line-height:1.7}" +
      "#mdx-dhikr .dx{position:absolute;top:4px;left:6px;width:22px;height:22px;border:0;background:transparent;color:#8aa0b6;" +
      "font-size:16px;line-height:1;font-family:inherit;cursor:pointer;padding:0}" +
      "@media print{#mdx-dhikr{display:none}}";
    document.head.appendChild(st);
    box = document.createElement("div");
    box.id = "mdx-dhikr";
    box.setAttribute("role", "note");
    box.innerHTML = '<button class="dx" type="button" aria-label="إغلاق">×</button><span class="d1"></span>';
    box.querySelector(".dx").addEventListener("click", function (ev) {
      ev.stopPropagation();
      hide();
      pausedUntil = Date.now() + SKIP_MS;
    });
    document.body.appendChild(box);
    return box;
  }

  function hide() {
    if (!box) return;
    box.classList.remove("on");
  }

  function pick() {
    if (ITEMS.length === 1) return 0;
    var i = Math.floor(Math.random() * ITEMS.length);
    if (i === last) i = (i + 1) % ITEMS.length;
    last = i;
    return i;
  }

  function show() {
    if (Date.now() < pausedUntil) { showT = setTimeout(show, EVERY_MS); return; }
    var ae = document.activeElement;
    if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) { showT = setTimeout(show, 30000); return; }
    build();
    box.querySelector(".d1").textContent = ITEMS[pick()];
    box.classList.add("on");
    clearTimeout(hideT);
    hideT = setTimeout(hide, SHOW_MS);
    showT = setTimeout(show, EVERY_MS);
  }

  function start() {
    if (skipPage()) return;
    showT = setTimeout(show, 12000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
