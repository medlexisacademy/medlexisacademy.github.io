/* مكان واحد لأرقام الدفع في الموقع كله.
   مفيش رقم مكتوب جوه أي صفحة. لو الرقم اتغيّر، بيتغيّر هنا وبس. */
(function () {
  var PAY = {
    instapay: "01211616982",
    vodafone: "01289499878",
    support: "01289499878",
    whatsapp: "201289499878"
  };
  window.MDX_PAY = PAY;

  var LOGOS = {
    vodafone: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="10" fill="#0f7a4d"/><rect x="9" y="15" width="30" height="20" rx="4" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M9 21h30" stroke="#fff" stroke-width="2.4"/><rect x="26" y="26" width="9" height="5" rx="2.5" fill="#fff"/></svg>',
    instapay: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="10" fill="#12357a"/><text x="24" y="27" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="10" font-weight="700" fill="#fff">instapay</text><circle cx="24" cy="33.5" r="2.2" fill="#39c6b5"/></svg>'
  };
  var NAMES = { vodafone: "محفظة كاش", instapay: "إنستا باي" };


  var CSS = ".pay-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:14px 0 6px;}" +
    ".pay-tile{display:flex;flex-direction:column;align-items:center;gap:6px;background:#fff;border:1px solid #dbe6f2;border-radius:14px;padding:10px 6px 8px;cursor:pointer;font-family:inherit;width:100%;box-sizing:border-box;min-height:104px;justify-content:center;}" +
    ".pay-tile:active{background:#f4f8fd;}" +
    ".pay-tile-box{display:flex;align-items:center;justify-content:center;width:100%;height:48px;flex:0 0 48px;}" +
    ".pay-tile-logo,.pay-tile-logo svg{display:block;width:48px;height:48px;}" +
    ".pay-tile-num{display:flex;align-items:center;justify-content:center;width:100%;height:48px;font-size:12.5px;font-weight:800;color:#0b2b45;letter-spacing:0;direction:ltr;font-variant-numeric:tabular-nums;white-space:nowrap;} /* mdx-numfix */" +
    ".pay-tile-name{font-size:13px;font-weight:800;color:#0b2b45;line-height:1.2;text-align:center;}" +
    ".pay-tile-hint{font-size:10.5px;font-weight:600;color:#6b7c93;line-height:1.25;text-align:center;}" +
    ".pay-copy-btn{margin-top:2px;border:1px solid #1d5fd0;background:#eef4ff;color:#12357a;font-family:inherit;font-size:11.5px;font-weight:800;padding:4px 12px;border-radius:8px;cursor:pointer;}" +
    ".pay-copy-btn:active{background:#dbe8ff;}" +
    ".pay-tile-logo[hidden],.pay-tile-num[hidden]{display:none!important;}" +
    ".pay-tile-num{text-decoration:none;}" +
    "@media(max-width:360px){.pay-tile{padding:8px 4px 6px;min-height:98px}.pay-tile-name{font-size:12px}.pay-tile-hint{font-size:10px}.pay-tiles{gap:7px}}";
  function injectCss() {
    if (document.getElementById("mdx-pay-css")) return;
    var st = document.createElement("style");
    st.id = "mdx-pay-css";
    st.appendChild(document.createTextNode(CSS));
    (document.head || document.documentElement).appendChild(st);
  }

  function toast(msg) {
    var t = document.getElementById("mdx-toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "mdx-toast";
      t.style.cssText = "position:fixed;left:50%;bottom:26px;transform:translateX(-50%) translateY(10px);background:#0d2f4f;color:#fff;font-family:inherit;font-size:14px;font-weight:700;padding:11px 18px;border-radius:12px;box-shadow:0 8px 24px rgba(12,42,72,.28);z-index:99999;opacity:0;transition:opacity .18s,transform .18s;pointer-events:none;max-width:88vw;text-align:center;";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    requestAnimationFrame(function () { t.style.opacity = "1"; t.style.transform = "translateX(-50%) translateY(0)"; });
    clearTimeout(t.__h);
    t.__h = setTimeout(function () { t.style.opacity = "0"; t.style.transform = "translateX(-50%) translateY(10px)"; }, 2200);
  }
  window.MDX_TOAST = toast;

  function copy(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    } catch (e) {}
    try {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:-1000px;opacity:0";
      document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
    } catch (e2) {}
    return null;
  }

  function tile(kind) {
    var b = document.createElement("div");
    b.className = "pay-tile";
    b.setAttribute("role", "button");
    b.setAttribute("tabindex", "0");
    b.setAttribute("data-pay-tile", kind);
    b.setAttribute("aria-label", NAMES[kind] + " — اضغط عشان تنسخ الرقم");
    b.innerHTML =
      '<span class="pay-tile-box">' +
        '<span class="pay-tile-logo">' + LOGOS[kind] + '</span>' +
        '<a class="pay-tile-num" dir="ltr" href="#" hidden></a>' +
      '</span>' +
      '<span class="pay-tile-name">' + NAMES[kind] + '</span>' +
      '<span class="pay-tile-hint">اضغط هنا عشان تنسخ الرقم</span>' +
      '<button class="pay-copy-btn" type="button" hidden>نسخ</button>';
    function doCopy() {
      var num = PAY[kind];
      if (!num) { toast("رقم " + NAMES[kind] + " مش متاح دلوقتي"); return; }
      var logo = b.querySelector(".pay-tile-logo");
      var numEl = b.querySelector(".pay-tile-num");
      var btn = b.querySelector(".pay-copy-btn");
      var hint = b.querySelector(".pay-tile-hint");
      logo.style.display = "none";
      numEl.hidden = false; numEl.style.display = "flex";
      numEl.textContent = num;
      try { numEl.setAttribute("href", "tel:+20" + String(num).replace(/^0/, "")); } catch (e) {}
      btn.hidden = false; btn.style.display = "inline-block";
      if (hint) hint.textContent = "اضغط مطوّل عشان تنسخ";
      copy(num);
      toast("تم نسخ الرقم");
    }
    b.addEventListener("click", function (ev) { ev.preventDefault(); doCopy(); });
    b.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); doCopy(); } });
    var cb = b.querySelector(".pay-copy-btn");
    if (cb) cb.addEventListener("click", function (ev) { ev.stopPropagation(); doCopy(); });
    return b;
  }

  function render() {
    injectCss();
    var hosts = document.querySelectorAll("[data-pay-tiles]");
    for (var i = 0; i < hosts.length; i++) {
      if (hosts[i].getAttribute("data-done") === "1" || hosts[i].children.length) continue;
      hosts[i].setAttribute("data-done", "1");
      hosts[i].innerHTML = "";
      ["vodafone", "instapay"].forEach(function (k) { hosts[i].appendChild(tile(k)); });
    }
    var old = document.querySelectorAll(".mdx-payicons");
    for (var j = 0; j < old.length; j++) { if (old[j].parentNode) old[j].parentNode.removeChild(old[j]); }
  }
  window.MDX_PAY_LOGOS = LOGOS; window.MDX_PAY_NAMES = NAMES;
  window.MDX_PAY_RENDER = render;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
  else render();
  [300, 900].forEach(function (ms) { setTimeout(render, ms); }); /* mdx-norerender */
})();

/* mdx-hidefix */

/* mdx-inlinehide */

/* mdx-showfix */


