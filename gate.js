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
    var out = document.createElement("button");
    out.type = "button"; out.textContent = "خروج";
    [out].forEach(function (x) {
      x.style.cssText = "display:block;width:100%;border:0;background:transparent;font-family:inherit;font-size:13px;font-weight:800;color:#0d2f4f;padding:8px 10px;text-align:right;border-radius:8px;";
    });
    menu.appendChild(out);
    function toggleMenu() { menu.style.display = (menu.style.display === "none" ? "block" : "none"); }
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      if (typeof window.__mdxBioGate === "function") { window.__mdxBioGate(toggleMenu); return; }
      toggleMenu();
    });
    document.addEventListener("click", function () { menu.style.display = "none"; });
    out.addEventListener("click", function () { clearAll(); location.reload(); });
    wrap.appendChild(b); wrap.appendChild(menu);
    var dev = document.createElement("button");
    dev.type = "button"; dev.id = "mdx-dev-btn"; dev.textContent = "الأجهزة";
    dev.style.cssText = "border:1px solid #2f5678;border-radius:8px;background:transparent;color:#fff;font-family:inherit;font-size:12px;font-weight:800;padding:7px 12px;white-space:nowrap;margin-inline-start:6px;";
    dev.addEventListener("click", function (e) {
      e.stopPropagation();
      var openDev = function () { try { window.__mdxDevices(); } catch (err) {} };
      if (typeof window.__mdxBioGate === "function") { window.__mdxBioGate(openDev); return; }
      openDev();
    });
    bar.appendChild(dev);
    bar.appendChild(wrap);
  }
  function restoreForm() {
    var gate = document.getElementById("gate"), panel = document.getElementById("panel");
    if (!gate || !panel || gate.hidden || !panel.hidden) return;
    var ids = ["l-email", "l-phone", "l-code-btn"];
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (el) { el.style.display = ""; if (el.parentNode && el.parentNode.style) el.parentNode.style.display = ""; }
    }
    ["l-email", "l-phone", "l-remember"].forEach(function (id) {
      var lab = document.querySelector('label[for="' + id + '"]');
      if (lab) lab.style.display = "";
    });
  }
  function hideFormAfterFirst() {
    var panel = document.getElementById("panel");
    if (!panel || panel.hidden) { restoreForm(); return; }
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
  function run() {
    try {
      buildBar(); hideFormAfterFirst(); blankGuard(); panelTop();
      var panel = document.getElementById("panel");
      if (panel && !panel.hidden) { var be = document.getElementById("mdx-boot-err"); if (be) be.remove(); }
    } catch (e) {}
  }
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

  /* أول حاجة في اللوحة: حسابي + التحكم والأمان */
  function panelTop() {
    var panel = document.getElementById("panel");
    if (!panel || panel.hidden || document.getElementById("mdx-account-top")) return;
    var box = document.createElement("div");
    box.id = "mdx-account-top";
    box.style.cssText = "display:flex;gap:8px;margin:0 0 14px;";
    var b1 = document.createElement("button");
    b1.type = "button"; b1.id = "mdx-acct-open"; b1.textContent = "حسابي";
    var b2 = document.createElement("button");
    b2.type = "button"; b2.id = "mdx-sec-open"; b2.textContent = "التحكم والأمان";
    [b1, b2].forEach(function (x) {
      x.style.cssText = "flex:1;border:1px solid #dbe6f2;border-radius:12px;background:#fff;color:#0d2f4f;font-family:inherit;font-size:14px;font-weight:900;padding:12px;";
    });
    b1.style.background = "#0d2f4f"; b1.style.color = "#fff"; b1.style.borderColor = "#0d2f4f";
    b1.addEventListener("click", function () {
      var open = function () { accountSheet(); };
      if (typeof window.__mdxBioGate === "function") { window.__mdxBioGate(open); return; }
      open();
    });
    b2.addEventListener("click", function () {
      if (typeof window.__mdxOpenSettingsGuarded === "function") { window.__mdxOpenSettingsGuarded(); return; }
      try { window.__mdxOpenLockSettings(); } catch (e) {}
    });
    box.appendChild(b1); box.appendChild(b2);
    panel.insertBefore(box, panel.firstChild);
  }
  function accountSheet() {
    if (document.getElementById("mdx-acct-sheet")) return;
    var who = "";
    try { who = (window.state && state.email) || ""; } catch (e) {}
    if (!who) { var w = document.getElementById("who"); if (w) who = w.textContent || ""; }
    var ov = document.createElement("div");
    ov.id = "mdx-acct-sheet";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(8,24,40,.66);z-index:100005;display:flex;align-items:flex-end;justify-content:center;padding:16px 16px calc(env(safe-area-inset-bottom,0px) + 10vh);";
    ov.innerHTML = '<div style="background:#fff;border-radius:18px;padding:16px;max-width:360px;width:100%;font-family:inherit;text-align:center;">' +
      '<div style="font-size:14px;font-weight:900;color:#0d2f4f;margin:0 0 6px;">حسابي</div>' +
      '<div style="font-size:12.5px;font-weight:800;color:#5a6b7d;margin:0 0 12px;direction:ltr;">' + (who || "—") + '</div>' +
      '<button type="button" id="as-sec" style="width:100%;border:0;border-radius:12px;background:#1d5fd0;color:#fff;font-family:inherit;font-size:14px;font-weight:900;padding:12px;">التحكم والأمان</button>' +
      '<button type="button" id="as-out" style="width:100%;margin-top:8px;border:1px solid #f0c9c9;border-radius:12px;background:#fff;color:#a3231b;font-family:inherit;font-size:14px;font-weight:800;padding:12px;">خروج</button>' +
      '<button type="button" id="as-close" style="width:100%;margin-top:8px;border:1px solid #dbe6f2;border-radius:12px;background:#fff;color:#12357a;font-family:inherit;font-size:13px;font-weight:800;padding:11px;">إغلاق</button></div>';
    document.body.appendChild(ov);
    function close() { var o = document.getElementById("mdx-acct-sheet"); if (o) o.remove(); }
    document.getElementById("as-close").addEventListener("click", close);
    document.getElementById("as-out").addEventListener("click", function () {
      ["mdx-admin-token", "mdx-mydrosy-token", "mdx-adm-pk", "mdx-adm-tok", "mdx-adm-tkkey", "mdx-seen", "mdx-pk-ok", "mdx-pk-fail"].forEach(function (k) {
        try { localStorage.removeItem(k); } catch (e) {}
        try { sessionStorage.removeItem(k); } catch (e) {}
      });
      location.reload();
    });
    document.getElementById("as-sec").addEventListener("click", function () {
      close();
      if (typeof window.__mdxOpenSettingsGuarded === "function") { window.__mdxOpenSettingsGuarded(); return; }
      try { window.__mdxOpenLockSettings(); } catch (e) {}
    });
  }
  window.__mdxPanelTop = panelTop;

  /* شاشة الأجهزة */
  window.__mdxDevices = function () {
    if (document.getElementById("mdx-dev")) { document.getElementById("mdx-dev").remove(); return; }
    var tk = ""; try { tk = localStorage.getItem("mdx-admin-token") || sessionStorage.getItem("mdx-admin-token") || ""; } catch (e) {}
    var ov = document.createElement("div");
    ov.id = "mdx-dev";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(8,24,40,.6);z-index:100005;display:flex;align-items:flex-start;justify-content:center;padding:16px;overflow:auto;";
    ov.innerHTML = '<div style="background:#fff;border-radius:18px;padding:16px;max-width:380px;width:100%;font-family:inherit;margin:auto;">' +
      '<div style="font-size:15px;font-weight:900;color:#0d2f4f;margin:0 0 10px;">الأجهزة</div>' +
      '<div style="border:1px solid #e6eef7;border-radius:14px;padding:12px;margin:0 0 10px;">' +
      '<div style="font-size:13px;font-weight:900;color:#0d2f4f;margin:0 0 4px;">الجهاز الحالي ✓</div>' +
      '<div style="font-size:11.5px;color:#5a6b7d;font-weight:700;word-break:break-word;" id="dv-ua">—</div>' +
      '<button type="button" id="dv-this" style="width:100%;margin-top:8px;border:1px solid #f0c9c9;border-radius:10px;background:#fff;color:#7a1d1d;font-family:inherit;font-size:13px;font-weight:900;padding:10px;">اقفل الجهاز ده</button>' +
      '</div>' +
      '<div style="border:1px solid #e6eef7;border-radius:14px;padding:12px;margin:0 0 10px;">' +
      '<div style="font-size:13px;font-weight:900;color:#0d2f4f;margin:0 0 6px;">الأجهزة التانية</div>' +
      '<div id="dv-list" style="font-size:12px;color:#5a6b7d;font-weight:700;">بنجيب القايمة...</div>' +
      '<button type="button" id="dv-all" style="width:100%;margin-top:10px;border:0;border-radius:10px;background:#1d5fd0;color:#fff;font-family:inherit;font-size:13px;font-weight:900;padding:11px;">اقفل الأجهزة التانية</button>' +
      '</div>' +
      '<button type="button" id="dv-close" style="width:100%;border:1px solid #dbe6f2;border-radius:10px;background:#fff;color:#12357a;font-family:inherit;font-size:14px;font-weight:800;padding:12px;">إغلاق</button></div>';
    document.body.appendChild(ov);
    (function () {
      var ua = navigator.userAgent || "";
      var kind = /iPhone|iPad|Android|Mobile/i.test(ua) ? "موبايل" : "كمبيوتر";
      var br = /CriOS|Chrome/i.test(ua) ? "كروم" : (/Safari/i.test(ua) ? "سفاري" : (/Firefox/i.test(ua) ? "فايرفوكس" : "المتصفح"));
      document.getElementById("dv-ua").textContent = kind + " · " + br + " · الجهاز اللي إنت فاتح منه دلوقتي";
    })();
    document.getElementById("dv-close").addEventListener("click", function () { ov.remove(); });
    document.getElementById("dv-this").addEventListener("click", function () {
      if (!confirm("تقفل الجهاز ده؟ هتحتاج البصمة أو الرقم السري عشان تفتح تاني.")) return;
      try {
        ["mdx-admin-token", "mdx-adm-pk", "mdx-seen", "mdx-who"].forEach(function (k) { localStorage.removeItem(k); sessionStorage.removeItem(k); });
        sessionStorage.clear();
      } catch (e) {}
      location.reload();
    });
    function listDevices() {
      var box = document.getElementById("dv-list");
      if (!tk) { box.textContent = "سجّل الدخول الأول."; return; }
      window.__mdxPost({ action: "admin", token: tk, do: "devices", data: {} }).then(function (res) {
        var r = (res && res.json) || {};
        var d = (r && r.devices) || {};
        var keys = Object.keys(d);
        if (!r.ok || !keys.length) { box.textContent = "مفيش أجهزة تانية مربوطة."; return; }
        var mine = (window.__mdxDeviceId ? window.__mdxDeviceId() : "");
        var rows = keys.filter(function (k) { return k !== mine; });
        if (!rows.length) { box.textContent = "مفيش أجهزة تانية مربوطة."; return; }
        box.innerHTML = rows.map(function (k) {
          var v = d[k] || {};
          var last = "";
          try { if (v.last) last = new Date(v.last).toLocaleString("ar-EG", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }); } catch (e) {}
          return '<div data-dev-row="' + String(k).replace(/"/g, "") + '" style="padding:8px 0;border-top:1px solid #f0f4f9;display:flex;align-items:center;gap:8px;">' +
            '<span style="flex:1;font-size:12px;font-weight:800;color:#0d2f4f;">جهاز ' + String(k).slice(0, 10) + (last ? (" · آخر دخول: " + last) : "") + '</span>' +
            '<button type="button" data-dev-kill="' + String(k).replace(/"/g, "") + '" style="border:1px solid #f0c9c9;border-radius:9px;background:#fff;color:#7a1d1d;font-family:inherit;font-size:12px;font-weight:900;padding:7px 12px;">اقفل</button>' +
            '</div>';
        }).join("");
        Array.prototype.forEach.call(box.querySelectorAll("[data-dev-kill]"), function (btn) {
          btn.addEventListener("click", function () {
            var id = btn.getAttribute("data-dev-kill");
            if (!confirm("تقفل الجهاز ده؟ هيرجع يطلب دخول تاني.")) return;
            btn.disabled = true; btn.textContent = "بنقفل...";
            window.__mdxPost({ action: "admin", token: tk, do: "logout_device", data: { device: id } }).then(function (rr) {
              var x = (rr && rr.json) || {};
              if (x.ok) {
                var row = box.querySelector('[data-dev-row="' + id + '"]');
                if (row) row.innerHTML = '<span style="flex:1;font-size:12px;font-weight:800;color:#0a6b3d;">تم فصل الجهاز.</span>';
                return;
              }
              if (typeof x.killed === "number" && x.killed === 0) {
                btn.disabled = false; btn.textContent = "اقفل";
                var row2 = box.querySelector('[data-dev-row="' + id + '"]');
                if (row2) row2.innerHTML = '<span style="flex:1;font-size:11.5px;font-weight:800;color:#8a5a00;">الجهاز ده قديم — اقفله من زرار «اقفل الأجهزة التانية».</span>';
                return;
              }
              btn.disabled = false; btn.textContent = "اقفل";
              var row3 = box.querySelector('[data-dev-row="' + id + '"]');
              if (row3) row3.innerHTML = '<span style="flex:1;font-size:11.5px;font-weight:800;color:#a3231b;">مش قادر أفصل الجهاز ده — جرّب تاني.</span>';
            }).catch(function () {
              btn.disabled = false; btn.textContent = "اقفل";
              var row4 = box.querySelector('[data-dev-row="' + id + '"]');
              if (row4) row4.innerHTML = '<span style="flex:1;font-size:11.5px;font-weight:800;color:#a3231b;">مش قادر أوصل للسيرفر — جرّب تاني.</span>';
            });
          });
        });
      }).catch(function () { box.textContent = "مش قادر أجيب قايمة الأجهزة — جرّب تاني."; });
    }
    listDevices();
    document.getElementById("dv-all").addEventListener("click", function () {
      var b = this;
      if (!confirm("تقفل كل الأجهزة التانية؟ الجهاز اللي إنت عليه هيفضل مفتوح.")) return;
      b.disabled = true; b.textContent = "بنقفل...";
      window.__mdxPost({ action: "admin", token: tk, do: "logout_all", data: {} }).then(function (res) {
        var r = (res && res.json) || {};
        b.disabled = false;
        if (r.ok) { b.textContent = "اتقفل. الأجهزة التانية خرجت."; }
        else { b.textContent = "مش قادر أقفلهم — جرّب تاني."; }
      }).catch(function () { b.disabled = false; b.textContent = "مش قادر أوصل للسيرفر — جرّب تاني."; });
    });
  };
})();

/* ===== إعدادات البصمة + القفل التلقائي ===== */
(function () {
  if (window.__mdxLock) return; window.__mdxLock = 1;
  window.__mdxGateOwns = 1;
  var LK = "mdx-lock-ms", ON = "mdx-bio-on", PK = "mdx-adm-pk", TK = "mdx-admin-token";
  window.__mdxDeviceId = function () {
    var K = "mdx-dev-id", v = "";
    try { v = localStorage.getItem(K) || ""; } catch (e) {}
    if (v && v.length >= 12) return v;
    var a = new Uint8Array(16);
    try { crypto.getRandomValues(a); } catch (e) {}
    v = "d" + Date.now().toString(36) + Array.prototype.map.call(a, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
    try { localStorage.setItem(K, v); } catch (e) {}
    return v;
  };

  function b64enc(buf) { var b = new Uint8Array(buf), s = ""; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function markOk() { try { sessionStorage.setItem("mdx-pk-ok", "1"); } catch (e) {} }
  function sessionOk() { try { return sessionStorage.getItem("mdx-pk-ok") === "1"; } catch (e) { return false; } }
  function enrolled() { return !!ls(PK); }
  function ls(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lockMs() { var v = Number(ls(LK) || 60000); return (v === 10000 || v === 20000 || v === 60000) ? v : 60000; }
  function bioOn() { return ls(ON) !== "0" && !!tok(); }
  function tok() { return ls(TK) || (function () { try { return sessionStorage.getItem(TK) || ""; } catch (e) { return ""; } })(); }
  function b64u(str) { var s = str.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; var bin = atob(s), b = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return b; }

  function bioCheck(cb) {
    var raw = ls(PK);
    if (!raw || !window.PublicKeyCredential || !navigator.credentials) { cb(false); return; }
    var ch = new Uint8Array(32); crypto.getRandomValues(ch);
    navigator.credentials.get({ publicKey: { challenge: ch, rpId: location.hostname, allowCredentials: [{ id: b64u(raw), type: "public-key" }], userVerification: "required", timeout: 60000 } })
      .then(function () { cb(true); }).catch(function () { cb(false); });
  }
  function pinCheck(cb) {
    var ov = document.createElement("div");
    ov.id = "mdx-lock-pin";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(8,24,40,.6);z-index:100001;display:flex;align-items:center;justify-content:center;padding:20px;";
    ov.innerHTML = '<div style="background:#fff;border-radius:16px;padding:18px;max-width:340px;width:100%;font-family:inherit;text-align:center;">' +
      '<div style="font-size:14px;font-weight:900;color:#0d2f4f;margin:0 0 10px;">الرقم السري</div>' +
      '<input id="lk-pin" type="password" inputmode="numeric" maxlength="12" dir="ltr" style="width:100%;box-sizing:border-box;padding:12px;border:1px solid #dde8f5;border-radius:10px;font-size:18px;text-align:center;letter-spacing:4px;">' +
      '<div id="lk-note" style="font-size:12px;font-weight:800;color:#a3231b;margin:8px 0 0;min-height:16px;"></div>' +
      '<div style="display:flex;gap:8px;margin-top:10px;">' +
      '<button type="button" id="lk-ok" style="flex:1;border:0;border-radius:10px;background:#1d5fd0;color:#fff;font-family:inherit;font-size:14px;font-weight:900;padding:11px;">دخول</button>' +
      '<button type="button" id="lk-no" style="flex:1;border:1px solid #dbe6f2;border-radius:10px;background:#fff;color:#12357a;font-family:inherit;font-size:14px;font-weight:800;padding:11px;">إلغاء</button></div></div>';
    document.body.appendChild(ov);
    var inp = document.getElementById("lk-pin"), note = document.getElementById("lk-note");
    setTimeout(function () { try { inp.focus(); } catch (e) {} }, 80);
    function close(v) { ov.remove(); cb(!!v); }
    document.getElementById("lk-no").addEventListener("click", function () { close(false); });
    document.getElementById("lk-ok").addEventListener("click", function () {
      var pin = (inp.value || "").replace(/\D/g, "");
      if (pin.length < 6) { note.textContent = "6 أرقام على الأقل."; return; }
      note.textContent = "بنتأكد...";
      window.__mdxPost({ action: "verify_pin", token: tok(), data: { pin: pin } }).then(function (res) {
        var r = (res && res.json) || {};
        if (r && r.ok) { close(true); return; }
        if (r && r.error === "locked") { note.textContent = "محاولات كتير — استنى شوية."; return; }
        if (r && (r.error === "nopin" || r.error === "nopattern" || r.error === "notset")) {
          note.textContent = "مفيش رقم سري متسجل لسه.";
          if (!document.getElementById("lk-enroll-btn")) {
            var eb = document.createElement("button");
            eb.type = "button"; eb.id = "lk-enroll-btn"; eb.textContent = "سجّل رقمك السري دلوقتي";
            eb.style.cssText = "display:block;width:100%;margin-top:8px;border:0;border-radius:10px;background:#1d5fd0;color:#fff;font-family:inherit;font-size:13px;font-weight:900;padding:10px;";
            eb.addEventListener("click", function () {
              var o = document.getElementById("mdx-lock-pin"); if (o) o.remove();
              if (window.__mdxPinEnroll) window.__mdxPinEnroll();
            });
            note.parentNode.insertBefore(eb, note.nextSibling);
          }
          return;
        }
        if (r && r.error) {
          var lft = (typeof r.remaining === "number") ? (" — فاضل " + r.remaining + " محاولة") : "";
          note.textContent = "الرقم السري مش صح" + lft + ".";
          return;
        }
        window.__mdxPost({ action: "admin", token: tok(), do: "verify_pin", data: { pin: pin } }).then(function (res2) {
          var r2 = (res2 && res2.json) || {};
          if (r2 && r2.ok) { close(true); return; }
          if (r2 && r2.error === "locked") { note.textContent = "محاولات كتير — استنى شوية."; return; }
          if (r2 && r2.error) { note.textContent = "الرقم السري مش صح."; return; }
          note.textContent = "مش قادر أوصل للسيرفر — جرّب تاني.";
        });
      });
    });
  }

  function pinEnroll(onDone) {
    var ov = document.createElement("div");
    ov.id = "mdx-pin-set";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(8,24,40,.6);z-index:100004;display:flex;align-items:center;justify-content:center;padding:20px;";
    ov.innerHTML = '<div style="background:#fff;border-radius:16px;padding:18px;max-width:340px;width:100%;font-family:inherit;text-align:center;">' +
      '<div style="font-size:14px;font-weight:900;color:#0d2f4f;margin:0 0 6px;">سجّل رقمك السري</div>' +
      '<div style="font-size:12px;color:#5a6b7d;font-weight:700;margin:0 0 10px;">6 أرقام على الأقل — هيفتح اللوحة لو البصمة ما اشتغلتش.</div>' +
      '<input id="ps-pin" type="password" inputmode="numeric" maxlength="12" dir="ltr" style="width:100%;box-sizing:border-box;padding:12px;border:1px solid #dde8f5;border-radius:10px;font-size:18px;text-align:center;letter-spacing:4px;">' +
      '<div id="ps-note" style="font-size:12px;font-weight:800;color:#a3231b;margin:8px 0 0;min-height:16px;"></div>' +
      '<div style="display:flex;gap:8px;margin-top:10px;">' +
      '<button type="button" id="ps-ok" style="flex:1;border:0;border-radius:10px;background:#1d5fd0;color:#fff;font-family:inherit;font-size:14px;font-weight:900;padding:11px;">حفظ</button>' +
      '<button type="button" id="ps-no" style="flex:1;border:1px solid #dbe6f2;border-radius:10px;background:#fff;color:#12357a;font-family:inherit;font-size:14px;font-weight:800;padding:11px;">إلغاء</button></div></div>';
    document.body.appendChild(ov);
    var inp = document.getElementById("ps-pin"), note = document.getElementById("ps-note");
    setTimeout(function () { try { inp.focus(); } catch (e) {} }, 80);
    document.getElementById("ps-no").addEventListener("click", function () { ov.remove(); });
    document.getElementById("ps-ok").addEventListener("click", function () {
      var pin = (inp.value || "").replace(/\D/g, "");
      if (pin.length < 6) { note.textContent = "6 أرقام على الأقل."; return; }
      note.style.color = "#5a6b7d"; note.textContent = "بنحفظ...";
      window.__mdxPost2({ action: "set_pin", token: tok(), data: { pin: pin } }, { action: "admin", token: tok(), do: "set_pin", data: { pin: pin } })
        .then(function (o) {
          var r = (o && o.r) || {};
          if (r.ok) {
            window.__mdxWho.pin = true; try { localStorage.setItem("mdx-who", JSON.stringify({ pin: true, pattern: !!(window.__mdxWho && window.__mdxWho.pattern) })); } catch (e) {}
            ov.remove(); markOk(); onDone && onDone();
            return;
          }
          if (r.error === "auth") { note.style.color = "#a3231b"; note.textContent = "الجلسة انتهت — سجّل دخول تاني."; return; }
          if (r.error === "bad") { note.style.color = "#a3231b"; note.textContent = "الرقم لازم 6 أرقام على الأقل."; return; }
          window.__mdxFail(note, "مش قادر أحفظ — جرّب تاني.", function () { document.getElementById("ps-ok").click(); }, window.__mdxErrDetail(o && o.res, r));
        });
    });
  }

  var locked = false;
  function lockNow() {
    if (locked || !bioOn() || !tok()) return;
    locked = true;
    var ov = document.createElement("div");
    ov.id = "mdx-lock";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(8,24,40,.72);backdrop-filter:blur(3px);z-index:100000;display:flex;align-items:flex-end;justify-content:center;padding:20px 20px calc(env(safe-area-inset-bottom,0px) + 12vh);";
    ov.innerHTML = '<div style="background:#fff;border-radius:18px;padding:20px;max-width:340px;width:100%;font-family:inherit;text-align:center;">' +
      '<div style="font-size:15px;font-weight:900;color:#0d2f4f;margin:0 0 6px;">اللوحة مقفولة</div>' +
      '<div id="lk-hint" style="font-size:12.5px;font-weight:800;color:#5a6b7d;margin:0 0 14px;line-height:1.7;">بنطلب بصمتك…</div>' +
      '<button type="button" id="lk-bio" style="width:100%;border:0;border-radius:12px;background:#0f7d4f;color:#fff;font-family:inherit;font-size:15px;font-weight:900;padding:14px;">دخول بالبصمة</button>' +
      '<div id="lk-err" style="font-size:12px;font-weight:800;color:#a3231b;margin:8px 0 0;min-height:16px;"></div>' +
      '<div style="margin-top:6px;text-align:center;">' +
      '<button type="button" id="lk-more" aria-label="خيارات تانية" style="border:0;background:transparent;color:#a9bccf;font-family:inherit;font-size:15px;font-weight:900;letter-spacing:2px;padding:6px 14px;cursor:pointer;">•••</button>' +
      '<div id="lk-fb" style="display:none;margin-top:4px;">' +
      '<button type="button" id="lk-pinbtn" style="width:100%;border:1px solid #dbe6f2;border-radius:12px;background:#fff;color:#12357a;font-family:inherit;font-size:13.5px;font-weight:800;padding:11px;">دخول بالرقم السري</button>' +
      '</div></div></div>';
    document.body.appendChild(ov);
    window.__mdxPinEnroll = function () { pinEnroll(function () { open(); }); };
    function open() {
      locked = false; markOk(); ov.remove(); resetTimer();
      try {
        var g = document.getElementById("gate"), p = document.getElementById("panel");
        if (p) p.hidden = false;
        if (g) g.hidden = true;
        var be = document.getElementById("mdx-boot-err"); if (be) be.remove();
      } catch (e) {}
    }
    document.getElementById("lk-bio").addEventListener("click", function () {
      var err = document.getElementById("lk-err");
      if (!enrolled()) {
        err.textContent = "بنطلب منك تسجل البصمة...";
        registerBio(function (ok, m) { if (ok) { open(); return; } err.textContent = m || "مش عارفين نسجل البصمة — استخدم الرقم السري."; });
        return;
      }
      bioCheck(function (ok) { if (ok) open(); else err.textContent = "البصمة ما اشتغلتش — استخدم الرقم السري."; });
    });
    document.getElementById("lk-pinbtn").addEventListener("click", function () {
      if (window.__mdxWho && window.__mdxWho.known && window.__mdxWho.pin === false) { pinEnroll(function () { open(); }); return; }
      pinCheck(function (ok) { if (ok) open(); else document.getElementById("lk-err").textContent = ""; });
    });
    document.getElementById("lk-more").addEventListener("click", function () {
      var fb = document.getElementById("lk-fb");
      if (fb) fb.style.display = (fb.style.display === "none" ? "block" : "none");
    });
    /* البصمة هي الأساسية: بنطلبها لوحدها أول ما القفل يظهر */
    function hint(msg, bad) {
      var h = document.getElementById("lk-hint");
      if (!h) return;
      h.textContent = msg;
      h.style.color = bad ? "#8a5a00" : "#5a6b7d";
    }
    function autoBio() {
      if (enrolled()) {
        hint("حطّ بصمتك…", false);
        bioCheck(function (ok) {
          if (ok) { open(); return; }
          hint("البصمة ما اشتغلتش — دوس «دخول بالبصمة» تاني، أو من ••• تحت للرقم السري.", true);
        });
        return;
      }
      if (!window.PublicKeyCredential || !navigator.credentials || !navigator.credentials.create) {
        hint("الجهاز ده مش بيدعم البصمة — من ••• تحت تدخل بالرقم السري.", true);
        return;
      }
      var asked = "";
      try { asked = sessionStorage.getItem("mdx-bio-autoask") || ""; } catch (e) {}
      if (asked) { hint("مفيش بصمة متسجلة على الجهاز ده — سجّلها من الزرار الأخضر، أو من ••• تحت للرقم السري.", true); return; }
      try { sessionStorage.setItem("mdx-bio-autoask", "1"); } catch (e) {}
      hint("بنطلب منك تسجل بصمتك مرة واحدة…", false);
      registerBio(function (ok, m) {
        if (ok) { open(); return; }
        hint(m || "مش عارفين نسجل البصمة — من ••• تحت تدخل بالرقم السري.", true);
      });
    }
    setTimeout(autoBio, 450);
  }

  var t = null;
  function resetTimer() { if (t) clearTimeout(t); t = setTimeout(lockNow, lockMs()); }
  function startTimers() {
    if (!bioOn() || !tok()) return;
    ["click", "keydown", "touchstart", "scroll"].forEach(function (ev) {
      document.addEventListener(ev, function () { if (!locked) resetTimer(); }, { passive: true });
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { if (t) clearTimeout(t); }
      else { resetTimer(); }
    });
    resetTimer();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startTimers);
  else startTimers();

  /* شاشة الإعدادات */
  window.__mdxHasPattern = false;
  var WHO = "mdx-who";
  window.__mdxWho = { pin: false, pattern: false, known: false };
  (function readWhoCache() {
    var c = null; try { c = JSON.parse(localStorage.getItem(WHO) || "null"); } catch (e) {}
    if (c && typeof c === "object") { window.__mdxWho = { pin: !!c.pin, pattern: !!c.pattern, known: true }; window.__mdxHasPattern = !!c.pattern; }
  })();
  function saveWho() { try { localStorage.setItem(WHO, JSON.stringify({ pin: !!window.__mdxWho.pin, pattern: !!window.__mdxWho.pattern })); } catch (e) {} }
  window.__mdxLoadWho = function (cb) {
    if (!tok()) { cb && cb(); return; }
    fetch(window.MEDLEXIS_API || "", { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, cache: "no-store", body: JSON.stringify({ action: "admin", token: tok(), do: "whoami", data: {} }) })
      .then(function (r) { return r.text(); }).then(function (t) {
        var r = {}; try { r = JSON.parse(t); } catch (e) {}
        if (r && r.ok) { window.__mdxWho = { pin: r.pin === true, pattern: r.pattern === true, known: true }; window.__mdxHasPattern = r.pattern === true; saveWho(); }
        cb && cb();
      })
      .catch(function () { cb && cb(); });
  };
  window.__mdxLoadWho();

  function apiUrl() { return (window.MEDLEXIS_API || ""); }
  function postOnce(body) {
    return fetch(apiUrl(), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, cache: "no-store", body: JSON.stringify(body) })
      .then(function (r) { return r.text().then(function (t) { return { status: r.status, text: t }; }); })
      .then(function (x) {
        var j = null;
        try { j = JSON.parse(x.text); } catch (e) {}
        return { ok: true, status: x.status, json: j, raw: x.text };
      })
      .catch(function (e) { return { ok: false, error: (e && e.message) || "network" }; });
  }
  window.__mdxPost = function (body) {
    return postOnce(body).then(function (r) {
      if (r.ok) return r;
      return new Promise(function (res) { setTimeout(res, 800); }).then(function () { return postOnce(body); });
    });
  };

  /* كود الخطأ بالإنجليزي بيتسجل في الكونسول بس — اللي بيظهر للمستخدم عربي */
  window.__mdxAr = function (code) {
    var c = String(code == null ? "" : code).toLowerCase().trim();
    var m = {
      auth: "الجلسة انتهت", bad: "البيانات مش مقبولة",
      unknown: "الأكشن مش موجود في السيرفر", notfound: "الأكشن مش موجود في السيرفر",
      nopattern: "مفيش نمط محفوظ", locked: "محاولات كتير",
      limit: "وصل للحد", limit10: "وصل للحد", cap: "وصل للحد",
      owner: "الإيميل ده مالك اللوحة", old: "كلمة المرور الحالية غلط",
      opts: "ناقص إجابات", cool: "استنى شوية", cooldown: "استنى شوية",
      many: "محاولات كتير", wait: "استنى شوية", network: "مش قادر أوصل للسيرفر",
      noaccess: "مفيش صلاحية", expired: "الجلسة انتهت"
    };
    if (m[c]) return m[c];
    if (!c) return "خطأ";
    if (/^[0-9]+$/.test(c)) return "رقم " + c.replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; });
    try { console.log("mdx error code:", c); } catch (e) {}
    return "خطأ من السيرفر";
  };

  window.__mdxPost2 = function (body1, body2) {
    return window.__mdxPost(body1).then(function (res) {
      var r = (res && res.json) || {};
      if (r && r.ok) return { res: res, r: r };
      return window.__mdxPost(body2).then(function (res2) {
        var r2 = (res2 && res2.json) || {};
        if (r2 && r2.ok) return { res: res2, r: r2 };
        if (r2 && r2.error) return { res: res2, r: r2 };
        return { res: res, r: r };
      });
    });
  };

  window.__mdxErrDetail = function (res, j) {
    try {
      if (j && j.error) { try { console.log("mdx error code:", j.error); } catch (e) {} return "(" + window.__mdxAr(j.error) + ")"; }
      if (res && res.status) { try { console.log("mdx http status:", res.status); } catch (e) {} return "(السيرفر رد " + window.__mdxAr(res.status) + ")"; }
      if (res && res.error) { try { console.log("mdx network error:", res.error); } catch (e) {} }
    } catch (e) {}
    return "";
  };

  /* سطر فشل عربي + سبب تقني صغير + زرار «جرّب تاني» */
  window.__mdxFail = function (note, msg, retry, detail) {
    if (!note) return;
    note.style.color = "#a3231b";
    note.innerHTML = "";
    var t = document.createElement("span");
    t.textContent = msg + " ";
    note.appendChild(t);
    if (detail) {
      var d = document.createElement("span");
      d.style.cssText = "display:inline-block;font-size:10px;font-weight:700;color:#8a98a8;direction:ltr;";
      d.textContent = detail;
      note.appendChild(d);
    }
    if (retry) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = "جرّب تاني";
      b.style.cssText = "display:block;margin:6px auto 0;border:1px solid #dbe6f2;border-radius:8px;background:#fff;color:#12357a;font-family:inherit;font-size:12px;font-weight:900;padding:7px 16px;";
      b.addEventListener("click", function () { note.innerHTML = ""; note.style.color = "#5a6b7d"; note.textContent = "بنحاول تاني..."; retry(); });
      note.appendChild(b);
    }
  };

  window.__mdxOpenLockSettings = function () {
    var ov = document.createElement("div");
    ov.id = "mdx-lockset";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(8,24,40,.6);z-index:100002;display:flex;align-items:flex-start;justify-content:center;padding:16px;overflow:auto;";
    function sec(title, body) {
      return '<div style="border:1px solid #e6eef7;border-radius:14px;padding:12px;margin:0 0 10px;">' +
        '<div style="font-size:13.5px;font-weight:900;color:#0d2f4f;margin:0 0 4px;">' + title + '</div>' + body + '</div>';
    }
    function btn(id, label, color) {
      return '<button type="button" id="' + id + '" style="width:100%;border:0;border-radius:10px;background:' + (color || "#1d5fd0") + ';color:#fff;font-family:inherit;font-size:13px;font-weight:900;padding:11px;">' + label + '</button>';
    }
    ov.innerHTML = '<div style="background:#fff;border-radius:18px;padding:16px;max-width:360px;width:100%;font-family:inherit;margin:auto;">' +
      '<div style="font-size:15px;font-weight:900;color:#0d2f4f;margin:0 0 12px;">إعدادات الأمان</div>' +
      sec("البصمة",
        '<div id="as-bio-state" style="font-size:12px;font-weight:800;color:#8a98a8;margin:0 0 8px;"></div>' +
        btn("as-bio", "تسجيل بصمة جديدة", "#0f7d4f") +
        '<div id="as-bio-note" style="font-size:12px;font-weight:800;color:#0a6b3d;margin:6px 0 0;min-height:14px;"></div>' +
        '<label for="ls-lock" style="display:block;font-size:12.5px;font-weight:800;color:#37536f;margin:10px 0 6px;">القفل التلقائي</label>' +
        '<select id="ls-lock" style="width:100%;padding:10px;border:1px solid #dde8f5;border-radius:10px;font-family:inherit;font-size:14px;">' +
        '<option value="60000"' + (lockMs() === 60000 ? " selected" : "") + '>دقيقة</option>' +
        '<option value="20000"' + (lockMs() === 20000 ? " selected" : "") + '>20 ثانية</option>' +
        '<option value="10000"' + (lockMs() === 10000 ? " selected" : "") + '>10 ثواني</option></select>') +
      sec("الرقم السري",
        '<div id="as-pin-state" style="font-size:12px;font-weight:800;color:#8a98a8;margin:0 0 8px;"></div>' +
        '<div id="as-pin-box" style="display:none;">' +
        '<input id="as-pin-old" type="password" autocomplete="new-password" inputmode="numeric" maxlength="12" dir="ltr" placeholder="الرقم السري الحالي" style="display:none;width:100%;box-sizing:border-box;padding:11px;border:1px solid #dde8f5;border-radius:10px;font-size:15px;text-align:center;letter-spacing:3px;margin:0 0 8px;">' +
        '<input id="as-pin-new" type="password" autocomplete="new-password" inputmode="numeric" maxlength="12" dir="ltr" placeholder="6 أرقام على الأقل" style="width:100%;box-sizing:border-box;padding:11px;border:1px solid #dde8f5;border-radius:10px;font-size:15px;text-align:center;letter-spacing:3px;">' +
        '<div style="margin-top:8px;">' + btn("as-pin-save", "حفظ الرقم السري") + '</div>' +
        '<div id="as-pin-note" style="font-size:12.5px;font-weight:800;color:#0a6b3d;margin:8px 0 0;min-height:16px;"></div></div>' +
        btn("as-pin", "حدد رقم سري جديد")) +
      '<button type="button" id="ls-close" style="width:100%;border:1px solid #dbe6f2;border-radius:10px;background:#fff;color:#12357a;font-family:inherit;font-size:14px;font-weight:800;padding:12px;">إغلاق</button></div>';
    document.body.appendChild(ov);

    function paint() {
      var b = document.getElementById("as-bio-state");
      if (b) {
        if (enrolled()) { b.style.color = "#0a6b3d"; b.textContent = "محفوظ ✓"; }
        else { b.style.color = "#8a98a8"; b.textContent = "مش متسجل لسه."; }
      }
      var p = document.getElementById("as-pat-state");
      if (p) {
        if (window.__mdxWho && window.__mdxWho.pattern) { p.style.color = "#0a6b3d"; p.textContent = "محفوظ ✓"; }
        else { p.style.color = "#8a98a8"; p.textContent = "مش متسجل لسه."; }
      }
      var k = document.getElementById("as-pin-state");
      if (k) {
        if (window.__mdxWho && window.__mdxWho.pin) { k.style.color = "#0a6b3d"; k.textContent = "محفوظ ✓"; }
        else { k.style.color = "#8a98a8"; k.textContent = "مش متسجل لسه."; }
      }
      var oldF = document.getElementById("as-pin-old");
      if (oldF) oldF.style.display = (window.__mdxWho && window.__mdxWho.pin) ? "block" : "none";
    }
    paint();
    window.__mdxLoadWho(paint);

    document.getElementById("ls-close").addEventListener("click", function () { ov.remove(); });

    /* البصمة */
    document.getElementById("as-bio").addEventListener("click", function () {
      var bn = document.getElementById("as-bio-note");
      if (!window.PublicKeyCredential || !navigator.credentials || !navigator.credentials.create) { bn.style.color = "#a3231b"; bn.textContent = "الموبايل ده مش بيدعم البصمة — هتدخل بالرقم السري أو الرسم."; return; }
      if (!tok()) { bn.style.color = "#a3231b"; bn.textContent = "سجّل الدخول الأول."; return; }
      bn.style.color = "#5a6b7d"; bn.textContent = "بنجهز البصمة...";
      var ch = new Uint8Array(32); crypto.getRandomValues(ch);
      var uid = new Uint8Array(16); crypto.getRandomValues(uid);
      navigator.credentials.create({ publicKey: {
        challenge: ch, rp: { id: location.hostname, name: "Medlexis Academy" },
        user: { id: uid, name: "medlexis-admin-" + Date.now(), displayName: "Medlexis Admin" },
        pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
        authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required" }, timeout: 60000 } })
        .then(function (cred) {
          if (!cred) { bn.style.color = "#a3231b"; bn.textContent = "مش عارفين نسجل البصمة — جرّب تاني."; return; }
          try { localStorage.setItem(PK, b64enc(cred.rawId)); } catch (e) {}
          set(ON, "1"); markOk();
          var rb = document.getElementById("bio-row"); if (rb) rb.style.display = "none";
          var sb = document.getElementById("bio-setup"); if (sb) sb.style.display = "none";
          paint();
          bn.style.color = "#0a6b3d"; bn.textContent = "تم الحفظ.";
        })
        .catch(function () { bn.style.color = "#a3231b"; bn.textContent = "البصمة اتلغت أو مش مدعومة — جرّب تاني."; });
    });

    /* الرسم */
    var patStage = 0;
    var asPatBtn = document.getElementById("as-pat");
    if (asPatBtn) asPatBtn.addEventListener("click", function () {
      var box = document.getElementById("as-pat-box");
      var host = document.getElementById("as-pat-host");
      var note = document.getElementById("as-pat-note");
      if (box.style.display !== "none") { box.style.display = "none"; host.innerHTML = ""; return; }
      box.style.display = "block";
      patStage = (window.__mdxWho && window.__mdxWho.pattern) ? 1 : 2;
      note.style.color = patStage === 1 ? "#8a5a00" : "#0a6b3d";
      note.textContent = patStage === 1 ? "ارسم النمط الحالي الأول." : "ارسم النمط الجديد (٤ نقط على الأقل).";
      host.innerHTML = "";
      host.appendChild(window.__mdxPatternPad(200, function (val) {
        if (!val || val.split("-").length < 4) { note.style.color = "#a3231b"; note.textContent = "ارسم ٤ نقط على الأقل."; return; }
        if (patStage === 1) {
          note.style.color = "#5a6b7d"; note.textContent = "بنتأكد من النمط الحالي...";
          window.__mdxPost2({ action: "verify_pattern", token: tok(), data: { pattern: val } }, { action: "admin", token: tok(), do: "verify_pattern", data: { pattern: val } })
            .then(function (o) {
              var r = (o && o.r) || {};
              if (r.ok) { patStage = 2; note.style.color = "#0a6b3d"; note.textContent = "تمام — ارسم النمط الجديد دلوقتي."; return; }
              note.style.color = "#a3231b"; note.textContent = "النمط الحالي مش صح — جرّب تاني.";
            });
          return;
        }
        note.style.color = "#5a6b7d"; note.textContent = "بنحفظ...";
        window.__mdxPost2({ action: "set_pattern", token: tok(), data: { pattern: val } }, { action: "admin", token: tok(), do: "set_pattern", data: { pattern: val } })
          .then(function (o) {
            var r = (o && o.r) || {};
            if (r.ok && r.set === true) {
              window.__mdxWho.pattern = true; window.__mdxHasPattern = true;
              try { localStorage.setItem("mdx-who", JSON.stringify({ pin: !!window.__mdxWho.pin, pattern: true })); } catch (e) {}
              paint(); box.style.display = "none"; host.innerHTML = "";
              note.style.color = "#0a6b3d"; note.textContent = "تم الحفظ — " + (r.dots || val.split("-").length) + " نقطة.";
              return;
            }
            if (r.error === "auth") { note.style.color = "#a3231b"; note.textContent = "الجلسة انتهت — سجّل دخول تاني."; return; }
            if (r.error === "bad") { note.style.color = "#a3231b"; note.textContent = "الرسم مش مقبول — ٤ نقط على الأقل."; return; }
            window.__mdxFail(note, "مش قادر أحفظ — جرّب تاني.", function () {}, window.__mdxErrDetail(o && o.res, r));
          });
      }));
    });

    /* الرقم السري */
    document.getElementById("as-pin").addEventListener("click", function () {
      var box = document.getElementById("as-pin-box");
      box.style.display = box.style.display === "none" ? "block" : "none";
    });
    document.getElementById("as-pin-save").addEventListener("click", function () {
      var note = document.getElementById("as-pin-note");
      var nv = (document.getElementById("as-pin-new").value || "").replace(/\D/g, "");
      var ov2 = (document.getElementById("as-pin-old").value || "").replace(/\D/g, "");
      if (nv.length < 6) { note.style.color = "#a3231b"; note.textContent = "الرقم لازم 6 أرقام على الأقل."; return; }
      function savePin2() {
        note.style.color = "#5a6b7d"; note.textContent = "بنحفظ...";
        window.__mdxPost2({ action: "set_pin", token: tok(), data: { pin: nv } }, { action: "admin", token: tok(), do: "set_pin", data: { pin: nv } })
          .then(function (o) {
            var r = (o && o.r) || {};
            if (r.ok) {
              window.__mdxWho.pin = true;
              try { localStorage.setItem("mdx-who", JSON.stringify({ pin: true, pattern: !!(window.__mdxWho && window.__mdxWho.pattern) })); } catch (e) {}
              paint();
              document.getElementById("as-pin-box").style.display = "none";
              document.getElementById("as-pin-new").value = "";
              var of = document.getElementById("as-pin-old"); if (of) of.value = "";
              note.style.color = "#0a6b3d"; note.textContent = "تم الحفظ.";
              return;
            }
            if (r.error === "auth") { note.style.color = "#a3231b"; note.textContent = "الجلسة انتهت — سجّل دخول تاني."; return; }
            if (r.error === "bad") { note.style.color = "#a3231b"; note.textContent = "الرقم لازم 6 أرقام على الأقل."; return; }
            window.__mdxFail(note, "مش قادر أحفظ — جرّب تاني.", function () {}, window.__mdxErrDetail(o && o.res, r));
          });
      }
      if (window.__mdxWho && window.__mdxWho.pin) {
        if (ov2.length < 6) { note.style.color = "#a3231b"; note.textContent = "اكتب الرقم السري الحالي الأول."; return; }
        note.style.color = "#5a6b7d"; note.textContent = "بنتأكد من الرقم الحالي...";
        window.__mdxPost2({ action: "verify_pin", token: tok(), data: { pin: ov2 } }, { action: "admin", token: tok(), do: "verify_pin", data: { pin: ov2 } })
          .then(function (o) {
            var r = (o && o.r) || {};
            if (r.ok) { savePin2(); return; }
            note.style.color = "#a3231b"; note.textContent = "الرقم السري الحالي مش صح.";
          });
        return;
      }
      savePin2();
    });

    /* حفظ اختيار القفل التلقائي فورًا */
    document.getElementById("ls-lock").addEventListener("change", function () { set(LK, this.value); });
  };

  /* قفل أول ما الصفحة تفتح: بصمة على طول بدل شاشة الإعدادات */
  var startupDone = false;
  function startupLock() {
    if (startupDone) return;
    if (!bioOn()) return;
    startupDone = true;
    if (sessionOk()) return;
    lockNow();
  }
  /* مفيش بصمة متسجلة: افتح الإعدادات مرة واحدة عشان يسجلها */
  var autoDone = false;
  function autoSettings() {
    /* اتقفل: الإعدادات مبتتفتحش لوحدها */
    autoDone = true;
    return;
    if (autoDone || enrolled() || !tok()) return;
    var panel = document.getElementById("panel");
    if (!panel || panel.hidden) return;
    if (document.getElementById("mdx-lockset")) return;
    autoDone = true;
    try { window.__mdxOpenLockSettings(); } catch (e) {}
  }
  function tick() {
    try {
      var r = document.getElementById("bio-row"); if (r) r.style.display = "none";
      var b = document.getElementById("bio-setup"); if (b) b.style.display = "none";
      startupLock(); autoSettings();
      if (tok() && !(window.__mdxWho && window.__mdxWho.known) && !window.__mdxWhoAsked) { window.__mdxWhoAsked = 1; try { window.__mdxLoadWho(); } catch (e) {} }
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tick);
  else tick();
  var tickN = 0;
  (function loop() { tick(); if (tickN++ < 40) setTimeout(loop, 400); })();

  /* قفل إعدادات الأمان بالبصمة (البصمة هنا بس — اللوحة نفسها بتفتح على طول) */
  function askBio(onOk) {
    var ov = document.createElement("div");
    ov.id = "mdx-bioask";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(8,24,40,.6);z-index:100003;display:flex;align-items:flex-end;justify-content:center;padding:16px 16px calc(env(safe-area-inset-bottom,0px) + 10vh);";
    ov.innerHTML = '<div style="background:#fff;border-radius:18px;padding:16px;max-width:360px;width:100%;font-family:inherit;text-align:center;">' +
      '<div style="font-size:14px;font-weight:900;color:#0d2f4f;margin:0 0 6px;">محتاج بصمتك</div>' +
      '<div id="ba-msg" style="font-size:12.5px;font-weight:800;color:#5a6b7d;line-height:1.8;margin:0 0 10px;">بنطلب بصمة الجهاز…</div>' +
      '<button type="button" id="ba-try" style="display:none;width:100%;border:0;border-radius:12px;background:#0f7d4f;color:#fff;font-family:inherit;font-size:14px;font-weight:900;padding:13px;">جرّب البصمة تاني</button>' +
      '<button type="button" id="ba-no" style="width:100%;margin-top:8px;border:1px solid #dbe6f2;border-radius:12px;background:#fff;color:#12357a;font-family:inherit;font-size:13px;font-weight:800;padding:11px;">إلغاء</button></div>';
    document.body.appendChild(ov);
    var msg = document.getElementById("ba-msg"), tr = document.getElementById("ba-try");
    function done() { var o = document.getElementById("mdx-bioask"); if (o) o.remove(); }
    document.getElementById("ba-no").addEventListener("click", done);
    function run() {
      bioCheck(function (ok) {
        if (ok) { done(); try { (onOk || function () { window.__mdxOpenLockSettings(); })(); } catch (e) {} return; }
        msg.textContent = "البصمة ما اشتغلتش — لسه مقفول. جرّب تاني.";
        msg.style.color = "#a3231b"; tr.style.display = "block";
      });
    }
    tr.addEventListener("click", function () { msg.textContent = "بنطلب بصمة الجهاز…"; msg.style.color = "#5a6b7d"; tr.style.display = "none"; run(); });
    run();
  }
  function canBio() { return enrolled() && window.PublicKeyCredential && navigator.credentials && navigator.credentials.get; }
  function registerBio(cb) {
    if (!window.PublicKeyCredential || !navigator.credentials || !navigator.credentials.create) { cb(false, "المتصفح ده مش بيوصل لبصمة الموبايل — افتح اللوحة من كروم، أو استخدم الرقم السري أو الرسم."); return; }
    if (!tok()) { cb(false, "سجّل الدخول الأول."); return; }
    var ch = new Uint8Array(32); crypto.getRandomValues(ch);
    var uid = new Uint8Array(16); crypto.getRandomValues(uid);
    navigator.credentials.create({ publicKey: {
      challenge: ch, rp: { id: location.hostname, name: "Medlexis Academy" },
      user: { id: uid, name: "medlexis-admin-" + Date.now(), displayName: "Medlexis Admin" },
      pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required" }, timeout: 60000 } })
      .then(function (cred) {
        if (!cred) { cb(false, "مش عارفين نسجل البصمة — جرّب تاني."); return; }
        try { localStorage.setItem(PK, b64enc(cred.rawId)); } catch (e) {}
        set(ON, "1"); markOk(); cb(true);
      })
      .catch(function () { cb(false, "البصمة اتلغت أو مش مدعومة."); });
  }
  function gateActive() { return bioOn(); }
  /* كارت واحد لكل الأقسام المقفولة: بصمة / رسم / رقم سري */
  function gatePrompt(onOk, titleText) {
    var ov = document.createElement("div");
    ov.id = "mdx-gateask";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(8,24,40,.66);z-index:100003;display:flex;align-items:flex-end;justify-content:center;padding:16px 16px calc(env(safe-area-inset-bottom,0px) + 10vh);";
    var hasPk = enrolled(), who = window.__mdxWho || {};
    var none = !hasPk && !(who.known && (who.pin || who.pattern));
    var bst = "width:100%;margin-top:8px;border:1px solid #dbe6f2;border-radius:12px;background:#fff;color:#12357a;font-family:inherit;font-size:14px;font-weight:800;padding:12px;";
    var html = '<div style="background:#fff;border-radius:18px;padding:16px;max-width:360px;width:100%;font-family:inherit;text-align:center;">' +
      '<div style="font-size:14px;font-weight:900;color:#0d2f4f;margin:0 0 6px;">' + (titleText || "محتاج بصمتك") + '</div>' +
      '<div id="ga-msg" style="font-size:12.5px;font-weight:800;color:#5a6b7d;line-height:1.8;margin:0 0 10px;">' + (none ? "مفيش قفل متسجل لسه — سجّل واحد دلوقتي، وبعد كده هيتقفل." : "افتح بالبصمة أو الرقم السري.") + '</div>' +
      '<button type="button" id="ga-fp" style="width:100%;border:0;border-radius:12px;background:#0f7d4f;color:#fff;font-family:inherit;font-size:14.5px;font-weight:900;padding:13px;">' + (hasPk ? "دخول بالبصمة" : "سجّل بصمة") + '</button>';
    if (none) html += '<button type="button" id="ga-pinnew" style="' + bst + '">سجّل رقم سري</button>';
    if (who.known && who.pin) html += '<button type="button" id="ga-pin" style="' + bst + '">الرقم السري</button>';
    html += '<button type="button" id="ga-no" style="width:100%;margin-top:8px;border:1px solid #dbe6f2;border-radius:12px;background:#fff;color:#12357a;font-family:inherit;font-size:13px;font-weight:800;padding:11px;">إلغاء</button></div>';
    ov.innerHTML = html;
    document.body.appendChild(ov);
    function done() { var o = document.getElementById("mdx-gateask"); if (o) o.remove(); }
    var msg = document.getElementById("ga-msg");
    document.getElementById("ga-no").addEventListener("click", done);
    document.getElementById("ga-fp").addEventListener("click", function () {
      if (!enrolled()) {
        msg.style.color = "#5a6b7d"; msg.textContent = "بنطلب منك تسجل البصمة...";
        registerBio(function (ok, m) { if (ok) { done(); try { onOk(); } catch (e) {} return; } msg.style.color = "#a3231b"; msg.textContent = m || "مش عارفين نسجل البصمة."; });
        return;
      }
      bioCheck(function (ok) {
        if (ok) { done(); try { onOk(); } catch (e) {} return; }
        msg.style.color = "#a3231b"; msg.textContent = "البصمة ما اشتغلتش — جرّب الرقم السري.";
      });
    });
    var gn = document.getElementById("ga-pinnew");
    if (gn) gn.addEventListener("click", function () {
      done();
      if (window.__mdxPinEnroll) { window.__mdxPinEnroll(); return; }
      gatePrompt(onOk, titleText);
    });
    var gk = document.getElementById("ga-pin");
    if (gk) gk.addEventListener("click", function () {
      done();
      pinCheck(function (ok) { if (ok) { try { onOk(); } catch (e) {} } else { gatePrompt(onOk, titleText); } });
    });
  }
  function openSettingsGuarded() {
    if (!gateActive()) { window.__mdxOpenLockSettings(); return; }
    gatePrompt(function () { window.__mdxOpenLockSettings(); }, "إعدادات الأمان مقفولة");
  }
  window.__mdxOpenSettingsGuarded = openSettingsGuarded;
  /* بوابة البصمة لأي حاجة تانية (زي «حسابي» و«الأجهزة») */
  window.__mdxBioGate = function (onOk) { if (!gateActive()) { onOk(); return; } gatePrompt(onOk); };

  /* زرار الإعدادات جوه «حسابي» */
  var tries = 0;
  (function addItem() {
    var menu = document.querySelector("#mdx-acct div");
    if (menu && !document.getElementById("mdx-lockset-btn")) {
      var b = document.createElement("button");
      b.type = "button"; b.id = "mdx-lockset-btn"; b.textContent = "إعدادات الأمان";
      b.style.cssText = "display:block;width:100%;border:0;background:transparent;font-family:inherit;font-size:13px;font-weight:800;color:#0d2f4f;padding:8px 10px;text-align:right;border-radius:8px;";
      b.addEventListener("click", function () { if (!tok()) { alert("سجّل الدخول الأول"); return; } openSettingsGuarded(); });
      menu.insertBefore(b, menu.firstChild);
      if (!document.getElementById("mdx-visits-btn")) {
        var vb = document.createElement("a");
        vb.id = "mdx-visits-btn"; vb.href = "/visits.html"; vb.textContent = "زيارات الموقع";
        vb.style.cssText = "display:block;width:100%;border:0;background:transparent;font-family:inherit;font-size:13px;font-weight:800;color:#0d2f4f;padding:8px 10px;text-align:right;border-radius:8px;text-decoration:none;";
        menu.insertBefore(vb, b.nextSibling);
      }

      return;
    }
    if (tries++ < 40) setTimeout(addItem, 250);
  })();
})();

/* ===== نمط الرسم (شبكة ٩ نقط) ===== */
(function () {
  if (window.__mdxPattern) return; window.__mdxPattern = 1;
  var TK = "mdx-admin-token";
  function tok() { try { return localStorage.getItem(TK) || sessionStorage.getItem(TK) || ""; } catch (e) { return ""; } }
  function apiPost(body) {
    return fetch(window.MEDLEXIS_API || "", { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, cache: "no-store", body: JSON.stringify(body) })
      .then(function (r) { return r.text(); }).then(function (t) { try { return JSON.parse(t); } catch (e) { return null; } });
  }
  window.__mdxPatternPad = function (size, onDone) {
    var NS = "http://www.w3.org/2000/svg";
    var wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;width:" + size + "px;height:" + size + "px;margin:0 auto;touch-action:none;background:#fff;";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 " + size + " " + size);
    svg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;";
    var line = document.createElementNS(NS, "polyline");
    line.setAttribute("fill", "none");
    line.setAttribute("stroke", "#4a7fc1");
    line.setAttribute("stroke-width", "2.5");
    line.setAttribute("stroke-linecap", "round");
    line.setAttribute("stroke-linejoin", "round");
    line.setAttribute("points", "");
    svg.appendChild(line);
    wrap.appendChild(svg);
    var pts = [], seq = [], centers = [];
    var gap = size / 3;
    for (var i = 0; i < 9; i++) {
      var r = Math.floor(i / 3), c = i % 3;
      var cx = gap * (c + 0.5), cy = gap * (r + 0.5);
      centers.push([cx, cy]);
      var d = document.createElement("div");
      d.style.cssText = "position:absolute;width:12px;height:12px;border-radius:50%;background:#fff;border:1.6px solid #b9c6d6;box-sizing:border-box;left:" + (cx - 6) + "px;top:" + (cy - 6) + "px;transition:background .12s,border-color .12s;";
      d.setAttribute("data-dot", String(i));
      var inner = document.createElement("span");
      inner.style.cssText = "position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px 0 0 -2px;border-radius:50%;background:transparent;";
      d.appendChild(inner);
      wrap.appendChild(d); pts.push(d);
    }
    function reset() {
      seq = [];
      line.setAttribute("points", "");
      pts.forEach(function (p) { p.style.background = "#fff"; p.style.borderColor = "#b9c6d6"; p.firstChild.style.background = "transparent"; });
    }
    function draw() {
      line.setAttribute("points", seq.map(function (i) { return centers[i][0] + "," + centers[i][1]; }).join(" "));
    }
    function hit(ev) {
      var rect = wrap.getBoundingClientRect();
      var x = (ev.clientX || (ev.touches && ev.touches[0].clientX)) - rect.left;
      var y = (ev.clientY || (ev.touches && ev.touches[0].clientY)) - rect.top;
      for (var i = 0; i < 9; i++) {
        if (seq.indexOf(i) > -1) continue;
        var cx = centers[i][0], cy = centers[i][1];
        if (Math.hypot(x - cx, y - cy) < gap * 0.42) {
          seq.push(i);
          pts[i].style.background = "#eaf2fd";
          pts[i].style.borderColor = "#4a7fc1";
          pts[i].firstChild.style.background = "#4a7fc1";
          draw();
        }
      }
    }
    var drawing = false;
    wrap.addEventListener("pointerdown", function (ev) { ev.preventDefault(); drawing = true; reset(); hit(ev); });
    wrap.addEventListener("pointermove", function (ev) { if (drawing) { ev.preventDefault(); hit(ev); } });
    wrap.addEventListener("pointerup", function () {
      if (!drawing) return;
      drawing = false;
      var val = seq.join("-");
      setTimeout(reset, 300);
      onDone(val);
    });
    wrap.addEventListener("pointercancel", function () { drawing = false; reset(); });
    return wrap;
  };

  /* شاشة الرسم للفتح */
  window.__mdxPatternUnlock = function (onOk, onFail) {
    var ov = document.createElement("div");
    ov.style.cssText = "position:fixed;inset:0;background:rgba(8,24,40,.72);z-index:100003;display:flex;align-items:center;justify-content:center;padding:18px;";
    var box = document.createElement("div");
    box.style.cssText = "background:#fff;border-radius:18px;padding:18px;max-width:340px;width:100%;font-family:inherit;text-align:center;";
    box.innerHTML = '<div style="font-size:14px;font-weight:900;color:#0d2f4f;margin:0 0 12px;">ارسم النمط</div>';
    var note = document.createElement("div");
    note.style.cssText = "font-size:12px;font-weight:800;color:#a3231b;margin:10px 0 0;min-height:16px;";
    var pad = window.__mdxPatternPad(240, function (val) { tryPattern(val); });
    function tryPattern(val) {
      if (!val || val.split("-").length < 4) { note.textContent = "ارسم ٤ نقط على الأقل."; return; }
      note.style.color = "#5a6b7d"; note.textContent = "بنتأكد...";
      window.__mdxPost({ action: "verify_pattern", token: tok(), data: { pattern: val } }).then(function (res) {
        var r = res && res.json ? res.json : {};
        if (!res.ok || (!r.ok && !r.error)) {
          window.__mdxPost({ action: "admin", token: tok(), do: "verify_pattern", data: { pattern: val } }).then(function (res2) {
            var r2 = (res2 && res2.json) || {};
            if (r2 && r2.ok) { ov.remove(); onOk && onOk(); return; }
            if (r2 && r2.error === "locked") { note.textContent = "محاولات كتير — استنى " + Math.max(1, Math.ceil(Number(r2.retry_in || 900) / 60)) + " دقيقة."; return; }
            if (r2 && r2.error === "nopattern") { note.textContent = "مفيش نمط محفوظ."; return; }
            if (r2 && typeof r2.remaining === "number") { note.textContent = "النمط مش صح — فاضل " + r2.remaining + " محاولة."; onFail && onFail(); return; }
            window.__mdxFail(note, "مش قادر أوصل للسيرفر — جرّب تاني.", function () { tryPattern(val); }, window.__mdxErrDetail(res2, r2));
          });
          return;
        }
        if (r && r.ok) { ov.remove(); onOk && onOk(); return; }
        if (r && r.error === "locked") { note.textContent = "محاولات كتير — استنى " + Math.max(1, Math.ceil(Number(r.retry_in || 900) / 60)) + " دقيقة."; return; }
        if (r && r.error === "nopattern") { note.textContent = "مفيش نمط محفوظ."; return; }
        var left = (r && typeof r.remaining === "number") ? (" — فاضل " + r.remaining + " محاولة") : "";
        note.textContent = "النمط مش صح" + left + ".";
        onFail && onFail();
      });
    }
    var cancel = document.createElement("button");
    cancel.type = "button"; cancel.textContent = "إلغاء";
    cancel.style.cssText = "margin-top:12px;width:100%;border:1px solid #dbe6f2;border-radius:10px;background:#fff;color:#12357a;font-family:inherit;font-size:13px;font-weight:800;padding:10px;";
    cancel.addEventListener("click", function () { ov.remove(); });
    box.appendChild(pad); box.appendChild(note); box.appendChild(cancel);
    ov.appendChild(box); document.body.appendChild(ov);
  };

  /* قسم النمط في شاشة الإعدادات */
  window.__mdxPatternSection = function (parent) {
    var wrap = document.createElement("div");
    wrap.style.cssText = "margin-top:14px;border-top:1px solid #eef3f9;padding-top:12px;";
    wrap.innerHTML = '<div style="font-size:12.5px;font-weight:800;color:#37536f;margin:0 0 4px;">نمط الرسم (شبكة ٩ نقط)</div>' +
      '<div id="ls-pat-state" style="font-size:12px;font-weight:800;margin:0 0 6px;"></div>';
    var note = document.createElement("div");
    note.style.cssText = "font-size:12.5px;font-weight:800;color:#0a6b3d;margin:8px 0 0;min-height:16px;";
    function paintPat() {
      var el = document.getElementById("ls-pat-state");
      if (!el) return;
      if (window.__mdxWho && window.__mdxWho.pattern) { el.style.color = "#0a6b3d"; el.textContent = "محفوظ ✓ — ارسم نمط جديد لو عايز تغيّره."; }
      else { el.style.color = "#8a98a8"; el.textContent = "مش متسجل لسه."; }
    }
    paintPat();
    window.addEventListener("mdx-who", paintPat);
    if (window.__mdxLoadWho) window.__mdxLoadWho(paintPat);
    var patStage = (window.__mdxWho && window.__mdxWho.pattern) ? 1 : 2;
    var pad = window.__mdxPatternPad(200, function (val) {
      if (patStage === 1) {
        if (!val || val.split("-").length < 4) { note.style.color = "#a3231b"; note.textContent = "ارسم النمط الحالي الأول (٤ نقط على الأقل)."; return; }
        note.style.color = "#5a6b7d"; note.textContent = "بنتأكد من النمط الحالي...";
        window.__mdxPost2({ action: "verify_pattern", token: tok(), data: { pattern: val } }, { action: "admin", token: tok(), do: "verify_pattern", data: { pattern: val } })
          .then(function (o) {
            var r = (o && o.r) || {};
            if (r.ok) { patStage = 2; note.style.color = "#0a6b3d"; note.textContent = "تمام — ارسم النمط الجديد دلوقتي."; return; }
            note.style.color = "#a3231b"; note.textContent = "النمط الحالي مش صح — جرّب تاني.";
          });
        return;
      }
      savePattern(val);
    });
    function savePattern(val) {
      if (!val || val.split("-").length < 4) { note.style.color = "#a3231b"; note.textContent = "ارسم ٤ نقط على الأقل."; return; }
      note.style.color = "#5a6b7d"; note.textContent = "بنحفظ...";
      window.__mdxPost({ action: "set_pattern", token: tok(), data: { pattern: val } }).then(function (res) {
        var r = res.json || {};
        if (r.ok && r.set === true) { patSaved(val, r); return; }
        window.__mdxPost({ action: "admin", token: tok(), do: "set_pattern", data: { pattern: val } }).then(function (res2) {
          var r2 = (res2 && res2.json) || {};
          if (r2.ok && r2.set === true) { patSaved(val, r2); return; }
          if (r2.error === "auth") { note.style.color = "#a3231b"; note.textContent = "الجلسة انتهت — سجّل دخول تاني."; return; }
          if (r2.error === "bad") { note.style.color = "#a3231b"; note.textContent = "الرسم مش مقبول — ٤ نقط على الأقل ومن غير تكرار."; return; }
          window.__mdxFail(note, "مش قادر أحفظ — جرّب تاني.", function () { savePattern(val); }, window.__mdxErrDetail(res2, r2));
        });
      });
    }
    function patSaved(val, r) {
      window.__mdxWho.pattern = true;
      try { localStorage.setItem("mdx-who", JSON.stringify({ pin: !!window.__mdxWho.pin, pattern: true })); } catch (e) {}
      window.__mdxHasPattern = true;
      paintPat();
      note.style.color = "#0a6b3d";
      note.textContent = "تم الحفظ — " + (r.dots || val.split("-").length) + " نقطة.";
    }
    wrap.appendChild(pad); wrap.appendChild(note);
    if (parent) parent.appendChild(wrap);
  };
})();
