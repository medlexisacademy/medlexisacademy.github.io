/* تذكير هادي بالصلاة على النبي — كل نص ساعة، ومش بيقفل أي فورم */
(function () {
  var KEY = "mdx-salawat-at";
  var GAP = 30 * 60 * 1000;
  var txt = "اللهم صل وسلم وبارك على سيدنا محمد";
  var box = null, timer = null, hideTimer = null;

  function last() { try { return Number(localStorage.getItem(KEY) || 0); } catch (e) { return 0; } }
  function mark() { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} }

  function build() {
    if (box) return box;
    var st = document.createElement("style");
    st.textContent = "#salawat{position:fixed;left:50%;transform:translateX(-50%);bottom:14px;z-index:60;max-width:min(92vw,340px);" +
      "background:#fff;border:1px solid #cfdcea;border-radius:14px;box-shadow:0 10px 26px -16px rgba(13,47,79,.55);" +
      "padding:10px 12px 10px 8px;display:flex;align-items:center;gap:8px;font-family:system-ui,-apple-system,'Segoe UI',Tahoma,sans-serif;" +
      "font-size:12.5px;color:#0d2f4f;opacity:0;transition:opacity .45s ease, transform .45s ease;transform:translateX(-50%) translateY(8px);pointer-events:none}" +
      "#salawat.on{opacity:1;transform:translateX(-50%) translateY(0)}" +
      "#salawat b{font-weight:800;color:#1d5fd0;font-size:12.5px}" +
      "#salawat-x{pointer-events:auto;background:transparent;border:0;color:#7f96ad;font-size:16px;line-height:1;cursor:pointer;padding:2px 6px}" +
      "@media print{#salawat{display:none}}";
    document.head.appendChild(st);
    box = document.createElement("div");
    box.id = "salawat";
    box.setAttribute("role", "status");
    box.setAttribute("aria-live", "polite");
    box.innerHTML = '<b>' + txt + '</b><button id="salawat-x" type="button" aria-label="إغلاق">×</button>';
    document.body.appendChild(box);
    box.querySelector("#salawat-x").addEventListener("click", function () { hide(true); });
    return box;
  }

  function hide(byUser) {
    if (!box) return;
    box.classList.remove("on");
    if (byUser) mark();
  }

  function show() {
    if (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) { timer = setTimeout(show, 60 * 1000); return; }
    build();
    box.classList.add("on");
    mark();
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(function () { hide(false); }, 11000);
    timer = setTimeout(show, GAP);
  }

  function start() {
    var since = Date.now() - last();
    var wait = since >= GAP ? 12000 : (GAP - since);
    timer = setTimeout(show, Math.max(4000, wait));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
