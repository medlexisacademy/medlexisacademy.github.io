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
      buildBar(); hideFormAfterFirst(); blankGuard();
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
})();

/* ===== إعدادات البصمة + القفل التلقائي ===== */
(function () {
  if (window.__mdxLock) return; window.__mdxLock = 1;
  window.__mdxGateOwns = 1;
  var LK = "mdx-lock-ms", ON = "mdx-bio-on", PK = "mdx-adm-pk", TK = "mdx-admin-token";
  function b64enc(buf) { var b = new Uint8Array(buf), s = ""; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function markOk() { try { sessionStorage.setItem("mdx-pk-ok", "1"); } catch (e) {} }
  function sessionOk() { try { return sessionStorage.getItem("mdx-pk-ok") === "1"; } catch (e) { return false; } }
  function enrolled() { return !!ls(PK); }
  function ls(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lockMs() { var v = Number(ls(LK) || 60000); return (v === 10000 || v === 20000 || v === 60000) ? v : 60000; }
  function bioOn() { return ls(ON) !== "0" && !!ls(PK); }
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
    ov.style.cssText = "position:fixed;inset:0;background:rgba(8,24,40,.72);backdrop-filter:blur(3px);z-index:100000;display:flex;align-items:center;justify-content:center;padding:20px;";
    ov.innerHTML = '<div style="background:#fff;border-radius:18px;padding:20px;max-width:340px;width:100%;font-family:inherit;text-align:center;">' +
      '<div style="font-size:15px;font-weight:900;color:#0d2f4f;margin:0 0 14px;">اللوحة مقفولة</div>' +
      '<button type="button" id="lk-bio" style="width:100%;border:0;border-radius:12px;background:#0f7d4f;color:#fff;font-family:inherit;font-size:15px;font-weight:900;padding:14px;">دخول بالبصمة</button>' +
      '<button type="button" id="lk-patbtn" style="width:100%;margin-top:8px;border:1px solid #dbe6f2;border-radius:12px;background:#fff;color:#12357a;font-family:inherit;font-size:14px;font-weight:800;padding:12px;">الرسم</button>' +
      '<button type="button" id="lk-pinbtn" style="width:100%;margin-top:8px;border:1px solid #dbe6f2;border-radius:12px;background:#fff;color:#12357a;font-family:inherit;font-size:14px;font-weight:800;padding:12px;">الرقم السري</button>' +
      '<div id="lk-err" style="font-size:12px;font-weight:800;color:#a3231b;margin:8px 0 0;min-height:16px;"></div></div>';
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
      bioCheck(function (ok) { if (ok) open(); else document.getElementById("lk-err").textContent = "البصمة ما اشتغلتش — استخدم الرقم السري."; });
    });
    document.getElementById("lk-patbtn").addEventListener("click", function () {
      if (!window.__mdxPatternUnlock) { document.getElementById("lk-err").textContent = "الرسم مش متاح."; return; }
      if (window.__mdxWho && window.__mdxWho.known && window.__mdxWho.pattern === false) {
        document.getElementById("lk-err").textContent = "مفيش نمط متسجل لسه — ارسمه من إعدادات البصمة.";
        if (!document.getElementById("lk-goset")) {
          var gb = document.createElement("button");
          gb.type = "button"; gb.id = "lk-goset"; gb.textContent = "افتح إعدادات البصمة";
          gb.style.cssText = "width:100%;margin-top:8px;border:0;border-radius:12px;background:#1d5fd0;color:#fff;font-family:inherit;font-size:14px;font-weight:900;padding:12px;";
          gb.addEventListener("click", function () { try { window.__mdxOpenLockSettings(); } catch (e) {} });
          document.getElementById("lk-err").parentNode.appendChild(gb);
        }
        return;
      }
      window.__mdxPatternUnlock(function () { open(); }, function () { document.getElementById("lk-err").textContent = ""; });
    });
    document.getElementById("lk-pinbtn").addEventListener("click", function () {
      if (window.__mdxWho && window.__mdxWho.known && window.__mdxWho.pin === false) { pinEnroll(function () { open(); }); return; }
      pinCheck(function (ok) { if (ok) open(); else document.getElementById("lk-err").textContent = ""; });
    });
    bioCheck(function (ok) { if (ok) open(); });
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
    ov.style.cssText = "position:fixed;inset:0;background:rgba(8,24,40,.6);z-index:100002;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto;";
    var on = ls(ON) !== "0";
    var cur = String(lockMs());
    ov.innerHTML = '<div style="background:#fff;border-radius:18px;padding:18px;max-width:360px;width:100%;font-family:inherit;margin:auto;">' +
      '<div style="font-size:15px;font-weight:900;color:#0d2f4f;margin:0 0 12px;">إعدادات البصمة</div>' +
      '<label style="display:flex;align-items:center;gap:10px;font-size:13.5px;font-weight:800;color:#37536f;margin:0 0 10px;"><input type="checkbox" id="ls-on" ' + (on ? "checked" : "") + ' style="width:20px;height:20px;accent-color:#1d5fd0;"> تشغيل البصمة</label>' +
      '<div id="ls-bio" style="margin:0 0 12px;">' +
      '<button type="button" id="ls-bio-reg" style="width:100%;border:0;border-radius:10px;background:#0f7d4f;color:#fff;font-family:inherit;font-size:13.5px;font-weight:900;padding:11px;">' + (enrolled() ? "سجّل البصمة تاني" : "سجّل بصمة الموبايل") + '</button>' +
      '<div id="ls-bio-note" style="font-size:12px;font-weight:800;color:#0a6b3d;margin:6px 0 0;min-height:14px;"></div>' +
      '</div>' +
      '<label for="ls-lock" style="display:block;font-size:12.5px;font-weight:800;color:#37536f;margin:0 0 6px;">القفل التلقائي</label>' +
      '<select id="ls-lock" style="width:100%;padding:10px;border:1px solid #dde8f5;border-radius:10px;font-family:inherit;font-size:14px;">' +
      '<option value="10000"' + (cur === "10000" ? " selected" : "") + '>10 ثواني</option>' +
      '<option value="20000"' + (cur === "20000" ? " selected" : "") + '>20 ثانية</option>' +
      '<option value="60000"' + (cur === "60000" ? " selected" : "") + '>دقيقة</option></select>' +
      '<label for="ls-pin" style="display:block;font-size:12.5px;font-weight:800;color:#37536f;margin:12px 0 6px;">كود 6 أرقام احتياطي</label>' +
      '<div id="ls-pin-state" style="font-size:12px;font-weight:800;margin:0 0 6px;"></div>' +
      '<input id="ls-pin-old" type="password" inputmode="numeric" maxlength="12" dir="ltr" placeholder="الرقم السري الحالي" style="display:none;width:100%;box-sizing:border-box;padding:11px;border:1px solid #dde8f5;border-radius:10px;font-size:15px;text-align:center;letter-spacing:3px;margin:0 0 8px;">' +
      '<input id="ls-pin" type="password" inputmode="numeric" maxlength="12" dir="ltr" placeholder="6 أرقام على الأقل" style="width:100%;box-sizing:border-box;padding:11px;border:1px solid #dde8f5;border-radius:10px;font-size:15px;text-align:center;letter-spacing:3px;">' +
      '<div id="ls-note" style="font-size:12.5px;font-weight:800;color:#0a6b3d;margin:8px 0 0;min-height:16px;"></div>' +
      '<div id="ls-pattern-host"></div>' +
      '<div style="display:flex;gap:8px;margin-top:10px;">' +
      '<button type="button" id="ls-save" style="flex:1;border:0;border-radius:10px;background:#1d5fd0;color:#fff;font-family:inherit;font-size:14px;font-weight:900;padding:12px;">حفظ</button>' +
      '<button type="button" id="ls-close" style="flex:1;border:1px solid #dbe6f2;border-radius:10px;background:#fff;color:#12357a;font-family:inherit;font-size:14px;font-weight:800;padding:12px;">إغلاق</button></div></div>';
    document.body.appendChild(ov);
    var note = document.getElementById("ls-note");
    var pinState = document.getElementById("ls-pin-state");
    function paintPin() {
      var oldF = document.getElementById("ls-pin-old");
      if (!pinState) return;
      if (window.__mdxWho && window.__mdxWho.pin) {
        pinState.style.color = "#0a6b3d"; pinState.textContent = "محفوظ ✓ — لو عايز تغيّره اكتب القديم الأول وبعده الجديد.";
        if (oldF) oldF.style.display = "block";
      } else {
        pinState.style.color = "#8a98a8"; pinState.textContent = "مش متسجل لسه.";
        if (oldF) oldF.style.display = "none";
      }
    }
    paintPin();
    try { if (window.__mdxPatternSection) window.__mdxPatternSection(document.getElementById("ls-pattern-host")); } catch (e) {}
    window.__mdxLoadWho(function () { paintPin(); try { window.dispatchEvent(new Event("mdx-who")); } catch (e) {} });
    document.getElementById("ls-close").addEventListener("click", function () { ov.remove(); });
    document.getElementById("ls-bio-reg").addEventListener("click", function () {
      var bn = document.getElementById("ls-bio-note");
      if (!window.PublicKeyCredential || !navigator.credentials || !navigator.credentials.create) { bn.style.color = "#a3231b"; bn.textContent = "الموبايل ده مش بيدعم البصمة — هتدخل بالكود."; return; }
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
          bn.style.color = "#0a6b3d"; bn.textContent = "تم الحفظ — البصمة هتفتح اللوحة على طول.";
          setTimeout(function () { ov.remove(); }, 1200);
        })
        .catch(function () { bn.style.color = "#a3231b"; bn.textContent = "البصمة اتلغت أو مش مدعومة — جرّب تاني."; });
    });

    /* الحفظ: المسار الأساسي، ولو فشل مسار الأدمن اللي مجرّب وشغال */
    function postTwo(body1, body2) {
      return window.__mdxPost(body1).then(function (res) {
        var r = (res && res.json) || {};
        if (r && r.ok) return { res: res, r: r };
        return window.__mdxPost(body2).then(function (res2) {
          var r2 = (res2 && res2.json) || {};
          return { res: res2, r: r2, first: res };
        });
      });
    }
    function savePin(pin) {
      note.style.color = "#5a6b7d"; note.textContent = "بنحفظ...";
      postTwo({ action: "set_pin", token: tok(), data: { pin: pin } }, { action: "admin", token: tok(), do: "set_pin", data: { pin: pin } })
        .then(function (o) {
          var r = o.r || {};
          if (r.ok) {
            window.__mdxWho.pin = true; saveWho(); paintPin();
            note.style.color = "#0a6b3d"; note.textContent = "تم الحفظ.";
            return true;
          }
          if (r.error === "auth") { note.style.color = "#a3231b"; note.textContent = "الجلسة انتهت — سجّل دخول تاني."; return false; }
          if (r.error === "bad") { note.style.color = "#a3231b"; note.textContent = "الكود لازم 6 أرقام على الأقل."; return false; }
          window.__mdxFail(note, "مش قادر أحفظ — جرّب تاني.", function () { savePin(pin); }, window.__mdxErrDetail(o.res, r));
          return false;
        });
    }
    document.getElementById("ls-save").addEventListener("click", function () {
      set(ON, document.getElementById("ls-on").checked ? "1" : "0");
      set(LK, document.getElementById("ls-lock").value);
      var pin = (document.getElementById("ls-pin").value || "").replace(/\D/g, "");
      var oldPinEl = document.getElementById("ls-pin-old");
      var oldPin = oldPinEl ? (oldPinEl.value || "").replace(/\D/g, "") : "";
      if (pin.length >= 6 && window.__mdxWho && window.__mdxWho.pin) {
        if (oldPin.length < 6) { note.style.color = "#a3231b"; note.textContent = "اكتب الرقم السري الحالي الأول."; return; }
        note.style.color = "#5a6b7d"; note.textContent = "بنتأكد من الرقم الحالي...";
        window.__mdxPost2({ action: "verify_pin", token: tok(), data: { pin: oldPin } }, { action: "admin", token: tok(), do: "verify_pin", data: { pin: oldPin } })
          .then(function (o) {
            var r = (o && o.r) || {};
            if (r.ok) { savePin(pin); return; }
            note.style.color = "#a3231b"; note.textContent = "الرقم السري الحالي مش صح.";
          });
        return;
      }
      if (pin.length >= 6) { savePin(pin); }
      else if (pin.length > 0) { note.style.color = "#a3231b"; note.textContent = "الكود لازم 6 أرقام على الأقل."; }
      else { note.style.color = "#0a6b3d"; note.textContent = "اتحفظ."; setTimeout(function () { ov.remove(); }, 800); }
    });
  };

  /* قفل أول ما الصفحة تفتح: بصمة على طول بدل شاشة الإعدادات */
  var startupDone = false;
  function startupLock() {
    if (startupDone) return;
    if (!tok() || !enrolled()) return;
    startupDone = true;
    if (sessionOk()) return;
    lockNow();
  }
  /* مفيش بصمة متسجلة: افتح الإعدادات مرة واحدة عشان يسجلها */
  var autoDone = false;
  function autoSettings() {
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
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tick);
  else tick();
  var tickN = 0;
  (function loop() { tick(); if (tickN++ < 40) setTimeout(loop, 400); })();

  /* زرار الإعدادات جوه «حسابي» */
  var tries = 0;
  (function addItem() {
    var menu = document.querySelector("#mdx-acct div");
    if (menu && !document.getElementById("mdx-lockset-btn")) {
      var b = document.createElement("button");
      b.type = "button"; b.id = "mdx-lockset-btn"; b.textContent = "إعدادات البصمة";
      b.style.cssText = "display:block;width:100%;border:0;background:transparent;font-family:inherit;font-size:13px;font-weight:800;color:#0d2f4f;padding:8px 10px;text-align:right;border-radius:8px;";
      b.addEventListener("click", function () { if (!tok()) { alert("سجّل الدخول الأول"); return; } window.__mdxOpenLockSettings(); });
      menu.appendChild(b);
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
