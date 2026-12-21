/* حسابي + إخفاء الفورم بعد أول دخول */
(function () {
  if (window.__mdxGate) return; window.__mdxGate = 1;
  var SEEN = "mdx-seen", PK = "mdx-adm-pk";
  function ls(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function clearAll() {
    ["mdx-admin-token", "mdx-mydrosy-token", "mdx-adm-pk", "mdx-adm-tok", "mdx-adm-tkkey", "mdx-seen", "mdx-pk-ok", "mdx-pk-fail"].forEach(function (k) {
      try { localStorage.removeItem(k); } catch (e) {}
      try { sessionStorage.removeItem(k); } catch (e) {}
    });
  }
  function buildBar() {
    var bar = document.getElementById("mdx-toplink");
    if (!bar || document.getElementById("mdx-acct")) return;
    var wrap = document.createElement("div");
    wrap.id = "mdx-acct";
    wrap.style.cssText = "position:relative;";
    var b = document.createElement("button");
    b.type = "button"; b.textContent = "حسابي";
    b.style.cssText = "border:0;border-radius:8px;background:#1d5fd0;color:#fff;font-family:inherit;font-size:12px;font-weight:800;padding:7px 12px;white-space:nowrap;";
    var menu = document.createElement("div");
    menu.style.cssText = "display:none;position:absolute;top:36px;left:0;background:#fff;border:1px solid #dbe6f2;border-radius:10px;box-shadow:0 10px 24px -12px rgba(12,42,72,.5);padding:6px;z-index:99999;min-width:140px;";
    var out = document.createElement("button"), inn = document.createElement("button");
    out.type = "button"; out.textContent = "خروج";
    inn.type = "button"; inn.textContent = "تسجيل الدخول";
    [out, inn].forEach(function (x) {
      x.style.cssText = "display:block;width:100%;border:0;background:transparent;font-family:inherit;font-size:13px;font-weight:800;color:#0d2f4f;padding:8px 10px;text-align:right;border-radius:8px;";
    });
    menu.appendChild(out); menu.appendChild(inn);
    b.addEventListener("click", function (e) { e.stopPropagation(); menu.style.display = (menu.style.display === "none" ? "block" : "none"); });
    document.addEventListener("click", function () { menu.style.display = "none"; });
    out.addEventListener("click", function () { clearAll(); location.reload(); });
    inn.addEventListener("click", function () { try { sessionStorage.removeItem("mdx-pk-ok"); } catch (e) {} location.reload(); });
    wrap.appendChild(b); wrap.appendChild(menu);
    bar.appendChild(wrap);
  }
  function hideFormAfterFirst() {
    if (!ls(SEEN) || !ls(PK)) return;
    var em = document.getElementById("l-email");
    var lab = document.querySelector('label[for="l-email"]');
    if (lab) lab.style.display = "none";
    if (em) em.style.display = "none";
    var btn = document.getElementById("l-code-btn");
    if (btn) btn.style.display = "none";
    var ph = document.getElementById("l-phone");
    var lab2 = document.querySelector('label[for="l-phone"]');
    if (lab2) lab2.style.display = "none";
    if (ph && ph.parentNode) ph.parentNode.style.display = "none";
    var rem = document.querySelector('label[for="l-remember"]');
    if (rem) rem.style.display = "none";
  }
  /* لو اللوحة اتفتحت وفاضية: رسالة وزرار تحديث بدل شاشة بيضا */
  function blankGuard() {
    var panel = document.getElementById("panel");
    if (!panel || panel.hidden) return;
    var txt = (panel.innerText || "").replace(/\s+/g, "");
    if (txt.length > 40) { var old = document.getElementById("mdx-blank"); if (old) old.remove(); return; }
    if (document.getElementById("mdx-blank")) return;
    if (!window.__mdxReloaded) {
      window.__mdxReloaded = 1;
      var rb = document.getElementById("refresh-btn");
      if (rb) { try { rb.click(); } catch (e) {} return; }
    }
    var box = document.createElement("div");
    box.id = "mdx-blank";
    box.style.cssText = "margin:18px auto;max-width:520px;padding:16px;border:1px solid #f0c9c9;background:#fff6f6;border-radius:14px;text-align:center;font-family:inherit;font-weight:800;color:#7a1d1d;font-size:14px;";
    box.textContent = "حصل خطأ — اضغط لتحديث اللوحة";
    box.style.cursor = "pointer";
    box.addEventListener("click", function () { location.reload(); });
    panel.insertBefore(box, panel.firstChild);
  }
  function run() { try { buildBar(); hideFormAfterFirst(); blankGuard(); } catch (e) {} }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
  var tries = 0;
  (function poll() {
    run();
    if (tries++ > 40) return;
    if (document.getElementById("mdx-acct") && !document.getElementById("mdx-blank")) { if (tries % 8 === 0) return; }
    setTimeout(poll, 250);
  })();
  if (window.MutationObserver) {
    try { new MutationObserver(function () { run(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  }
})();
