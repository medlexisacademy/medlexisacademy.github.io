/* أكاديمية ميدليكسيس — دخول الأدمن بحساب جوجل.
   الزر بيجيب ID token من جوجل، والسيرفر (Apps Script) هو اللي بيتحقق منه،
   وبعدها بيرجّع توكن جلسة بيتخزن في نفس المفتاح اللي الأدمن بيستخدمه. */
(function () {
  var API = window.MEDLEXIS_API || "";
  var KEY = "mdx-admin-token";
  var CID = window.MEDLEXIS_GOOGLE_CLIENT_ID || "";

  function post(body) {
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, cache: "no-store", body: JSON.stringify(body) })
      .then(function (r) { return r.text(); }).then(function (t) { return JSON.parse(t); });
  }
  function say(el, msg, err) {
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    el.style.color = err ? "#c62828" : "#1f7a3f";
  }
  function mount(host) {
    if (!host || host.getAttribute("data-gauth") === "1") return;
    host.setAttribute("data-gauth", "1");
    if (!CID) { host.hidden = true; return; }   /* جوجل لسه مش متظبط: ما نعرضش زرار ولا رسالة تقنية */
    var btn = document.createElement("div");
    btn.className = "gauth-btn";
    btn.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.2 17.6 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.1 5.4-4.5 7l7.6 5.9c4.4-4.1 6.6-10.1 6.6-17.4z"/><path fill="#FBBC05" d="M10.4 28.7a14.6 14.6 0 0 1 0-9.4l-7.8-6.1a24 24 0 0 0 0 21.6z"/><path fill="#34A853" d="M24 48c6.5 0 12-2.1 16-5.9l-7.6-5.9c-2.1 1.4-4.8 2.3-8.4 2.3-6.4 0-11.7-3.7-13.6-9.8l-7.8 6.1C6.5 42.6 14.6 48 24 48z"/></svg><span>تسجيل الدخول بجوجل</span>';
    var msg = document.createElement("p");
    msg.className = "gauth-msg"; msg.hidden = true;
    host.appendChild(btn); host.appendChild(msg);

    btn.addEventListener("click", function () {
      if (!window.google || !window.google.accounts || !window.google.accounts.id) {
        say(msg, "الدخول بجوجل مش متاح دلوقتي. جرّب تحديث الصفحة.", true); return;
      }
      window.google.accounts.id.initialize({
        client_id: CID,
        callback: function (res) {
          if (!res || !res.credential) { say(msg, "الدخول ما كمّلش.", true); return; }
          say(msg, "بنتحقق من حسابك…");
          post({ action: "gauth", data: { credential: res.credential } }).then(function (r) {
            if (!r || !r.ok || !r.token) {
              var er = (r && r.error) || "";
              say(msg, er === "email" ? "الحساب ده مش أدمن الأكاديمية." : er === "aud" ? "الدخول مش متاح للحساب ده." : "الدخول اترفض.", true);
              return;
            }
            try { localStorage.setItem(KEY, r.token); } catch (e) {}
            say(msg, "تم الدخول، بنفتح الصفحة…");
            setTimeout(function () { window.location.href = r.next || "/stats.html"; }, 600);
          }).catch(function () { say(msg, "النت مش واصل، جرّب تاني.", true); });
        }
      });
      window.google.accounts.id.prompt();
    });

    if (CID) {
      var s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client"; s.async = true; s.defer = true;
      document.head.appendChild(s);
    }
  }

  function css() {
    var s = document.createElement("style");
    s.textContent =
      '.gauth-btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;max-width:340px;margin:0 auto;padding:13px 16px;border-radius:999px;background:#fff;border:1.5px solid #dbe6f2;color:#12263a;font-family:"Cairo","Tajawal",sans-serif;font-weight:800;font-size:.95rem;cursor:pointer;box-shadow:0 8px 20px -14px rgba(13,47,79,.5)}' +
      '.gauth-btn:hover{background:#f7fafd}' +
      '.gauth-btn svg{width:20px;height:20px}' +
      '.gauth-msg{margin:10px 0 0;font-size:12.5px;text-align:center;line-height:1.8}';
    document.head.appendChild(s);
  }

  function boot() {
    var hosts = document.querySelectorAll("[data-gauth-host]");
    if (!hosts.length) return;
    css();
    for (var i = 0; i < hosts.length; i++) mount(hosts[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  window.MDX_GAUTH = { mount: function (el) { css(); mount(el); } };
})();
