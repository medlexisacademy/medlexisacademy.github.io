/* صفحة الإحصائيات الكاملة داخل الموقع — للأدمن فقط. كل الأرقام بتتحسب هنا بعد التحقق من التوكن.
   مفيش أي أرقام ولا زرار بيظهروا لغير الأدمن: البداية بفحص التوكن مع السيرفر. */
(function () {
  var API = window.MEDLEXIS_API || "https://script.google.com/macros/s/AKfycbxrle0Rpx9pDVc9OVGadc9gTUtUUG8aC8xdd3AOErvmN3Cib_4huSmyPnnU2Amr-Ptc/exec";
  var KEY = "mdx-admin-token";
  var token = "";
  try { token = localStorage.getItem(KEY) || ""; } catch (e) {}

  function post(body) {
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, cache: "no-store", body: JSON.stringify(body) })
      .then(function (r) { return r.text(); }).then(function (t) { return JSON.parse(t); });
  }
  function call(doWhat, data) { return post({ action: "admin", token: token, do: doWhat, data: data || {} }); }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function num(n) { return Number(n || 0).toLocaleString("en-US"); }

  var ROWS = [], VISITS = {}, STATS = { range: 7, from: "", to: "" };
  var COURSES = { "medical-translation": "الترجمة الطبية", "interpreting": "الترجمة الفورية", "kids-english": "تأسيس إنجليزي", "conversation": "كورس المحادثة", "arabic-foreigners": "تأهيل الأعاجم", "kids-foundation": "تأسيس إنجليزي" };
  function courseName(k) { return COURSES[String(k || "")] || String(k || "—"); }
  function payLabel(k) { k = String(k || ""); if (k === "instapay") return "إنستاباي"; if (k === "vodafone") return "فودافون كاش"; return k || "—"; }
  function modeLabel(k) { k = String(k || ""); if (k === "online") return "أونلاين"; if (k === "recorded") return "مسجّل"; return k || "—"; }

  function rowDate(r) {
    var v = r.at || r.created || r.created_at || r.date || r.ts || r.time || r.paid_at || "";
    if (!v) return null;
    var d = new Date(v);
    return isNaN(d.getTime()) ? null : d;
  }
  function haveDates() { for (var i = 0; i < ROWS.length; i++) { if (rowDate(ROWS[i])) return true; } return false; }
  function inRange(r) {
    var d = rowDate(r);
    if (STATS.from || STATS.to) {
      if (!d) return false;
      if (STATS.from && d < new Date(STATS.from + "T00:00:00")) return false;
      if (STATS.to && d > new Date(STATS.to + "T23:59:59")) return false;
      return true;
    }
    if (!STATS.range) return true;
    if (!haveDates()) return true;
    if (!d) return false;
    return d >= new Date(Date.now() - STATS.range * 86400000);
  }
  function ageOf(r) {
    var a = parseInt(r.age, 10);
    if (!isNaN(a) && a > 0 && a < 120) return a;
    var b = r.birthdate || r.birth || r.dob || r.birthday || "";
    if (b) {
      var d = new Date(b);
      if (!isNaN(d.getTime())) { var y = Math.floor((Date.now() - d.getTime()) / 31557600000); if (y > 0 && y < 120) return y; }
      var yr = parseInt(String(b).slice(0, 4), 10);
      if (yr > 1900 && yr < new Date().getFullYear()) return new Date().getFullYear() - yr;
    }
    return null;
  }
  function ageBucket(a) { if (a === null) return "غير معروف"; if (a < 18) return "تحت 18"; if (a < 25) return "18 – 24"; if (a < 35) return "25 – 34"; if (a < 45) return "35 – 44"; return "45 وأكثر"; }
  function genderOf(r) {
    var g = String(r.gender || r.sex || "").toLowerCase().trim();
    if (g === "male" || g === "m" || g === "ذكر") return "ذكر";
    if (g === "female" || g === "f" || g === "أنثى" || g === "انثى") return "أنثى";
    return "غير معروف";
  }
  function statBox(v, l) { return '<div class="sr-stat"><b>' + v + '</b><span>' + esc(l) + '</span></div>'; }
  function bar(l, n, total) {
    var pct = total ? Math.round(n * 100 / total) : 0;
    return '<div style="margin-bottom:5px;"><div style="display:flex;justify-content:space-between;font-size:10.5px;color:#12263a;"><span>' + esc(l) + '</span><b>' + num(n) + '</b></div>' +
      '<div style="height:5px;background:#eef3f9;border-radius:99px;overflow:hidden;"><div style="height:100%;width:' + pct + '%;background:#1d6fd8;"></div></div></div>';
  }

  function render() {
    var rows = ROWS.filter(inRange), total = rows.length;
    var by = function (k) { var o = {}; rows.forEach(function (r) { var v = String(r[k] || "—"); o[v] = (o[v] || 0) + 1; }); return o; };
    var topOf = function (o) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }); };
    var st = by("status");
    var proofs = rows.filter(function (r) { return String(r.proof || ""); }).length;
    var paid = rows.filter(function (r) { return String(r.paid_at || ""); }).length;

    var cities = {}, countries = {}, ages = {}, genders = {};
    rows.forEach(function (r) {
      var c = String(r.city || r.town || "").trim() || "غير معروف";
      var co = String(r.country || r.country_name || "").trim() || "غير معروف";
      cities[c] = (cities[c] || 0) + 1; countries[co] = (countries[co] || 0) + 1;
      var b = ageBucket(ageOf(r)); ages[b] = (ages[b] || 0) + 1;
      var g = genderOf(r); genders[g] = (genders[g] || 0) + 1;
    });

    var vCount = 0, vMin = 0, vStudents = 0, vList = [], names = {};
    rows.forEach(function (r) { names[String(r.serial || "").toUpperCase()] = r.name || ""; });
    Object.keys(VISITS || {}).forEach(function (k) {
      var v = VISITS[k] || {}; if (!v.count) return;
      vStudents++; vCount += Number(v.count || 0); vMin += Number(v.minutes || 0);
      vList.push({ name: names[k] || k, count: Number(v.count || 0), minutes: Number(v.minutes || 0) });
    });
    vList.sort(function (a, b) { return b.minutes - a.minutes; });

    var html =
      '<div class="sr-card"><div class="sr-filters">' +
        '<div class="sr-row">' +
          '<button type="button" class="sr-b on" data-r="7">٧ أيام</button>' +
          '<button type="button" class="sr-b" data-r="30">٣٠ يوم</button>' +
          '<button type="button" class="sr-b" data-r="0">الكل</button>' +
        '</div>' +
        '<div class="sr-row"><span class="sr-lbl">من</span><input type="date" class="sr-d" data-k="from" aria-label="من تاريخ">' +
          '<span class="sr-lbl">إلى</span><input type="date" class="sr-d" data-k="to" aria-label="إلى تاريخ">' +
          '<button type="button" class="sr-b" data-apply="1">تطبيق</button></div>' +
      '</div><p class="sr-note">' + (haveDates() ? (STATS.from || STATS.to ? ("من " + STATS.from + " إلى " + STATS.to) : (STATS.range ? ("آخر " + STATS.range + " يوم") : "كل الفترات")) : "الأرقام كلها من أول ما بدأ التسجيل.") + '</p></div>' +
      '<div class="sr-grid">' + statBox(num(total), "تسجيلات") + statBox(num(st.approved || 0), "مفعّل") + statBox(num((st.pending || 0) + (st.awaiting_proof || 0)), "تحت المراجعة") + statBox(num(proofs), "صور تحويل") + statBox(num(paid), "اتسجّل استلام المبلغ") + statBox(num(vStudents), "طلبة دخلوا") + '</div>' +
      '<div class="sr-card"><h4>المدن</h4>' + topOf(cities).slice(0, 8).map(function (k) { return bar(k, cities[k], total); }).join("") +
        '<h4>الدول</h4>' + topOf(countries).map(function (k) { return bar(k, countries[k], total); }).join("") +
        '<p class="sr-note">المدينة بتتسجل من موقع الشبكة وقت التسجيل. التسجيلات القديمة «غير معروف».</p></div>' +
      '<div class="sr-card"><h4>الأعمار</h4>' + topOf(ages).map(function (k) { return bar(k, ages[k], total); }).join("") +
        '<h4>النوع</h4>' + topOf(genders).map(function (k) { return bar(k, genders[k], total); }).join("") +
        '<p class="sr-note">السن والنوع مش بيتسجلوا في الفورم دلوقتي، فبيظهروا «غير معروف».</p></div>' +
      '<div class="sr-card"><h4>حسب الكورس</h4>' + topOf(by("subject")).slice(0, 8).map(function (k) { return bar(courseName(k), by("subject")[k], total); }).join("") +
        '<h4>طريقة الدفع</h4>' + topOf(by("payment")).map(function (k) { return bar(payLabel(k), by("payment")[k], total); }).join("") +
        '<h4>أونلاين / مسجّل</h4>' + topOf(by("mode")).map(function (k) { return bar(modeLabel(k), by("mode")[k], total); }).join("") + '</div>' +
      '<div class="sr-card"><h4>الدخول والوقت</h4>' + statBox(num(vCount), "مرات الدخول") + statBox(Math.floor(vMin / 60) + " س " + (vMin % 60) + " د", "إجمالي الوقت") +
        (vList.length ? vList.slice(0, 5).map(function (x) { return '<div class="sr-line"><span>' + esc(x.name) + '</span><b>' + Math.floor(x.minutes / 60) + ' س ' + (x.minutes % 60) + ' د · ' + num(x.count) + '</b></div>'; }).join("") : '<p class="sr-note">مفيش سجل دخول لسه.</p>') + '</div>' +
      '<div class="sr-card"><h4>زيارات الموقع</h4><p class="sr-note">أرقام الزيارات هتظهر هنا أول ما تتوصل.</p></div>';

    document.getElementById("sr-body").innerHTML = html;
    document.getElementById("sr-body").querySelectorAll("[data-r]").forEach(function (b) {
      b.addEventListener("click", function () {
        document.querySelectorAll("#sr-body [data-r]").forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on"); STATS.range = Number(b.getAttribute("data-r")); STATS.from = ""; STATS.to = ""; render();
      });
    });
    document.querySelectorAll("#sr-body [data-apply]").forEach(function (b) {
      b.addEventListener("click", function () {
        var f = document.querySelector('#sr-body [data-k="from"]'), t = document.querySelector('#sr-body [data-k="to"]');
        STATS.from = (f && f.value) || ""; STATS.to = (t && t.value) || ""; render();
      });
    });
  }


  function css() {
    var s = document.createElement("style");
    s.textContent =
      '#sr-body .sr-card{background:#fff;border:1px solid #dbe6f2;border-radius:11px;padding:9px 10px;margin-bottom:8px}' +
      '#sr-body h4{font-size:10.5px;margin:9px 0 4px;color:#5b7591;font-weight:700;letter-spacing:0}' +
      '#sr-body h4:first-child{margin-top:0}' +
      '.sr-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:8px}' +
      '@media(min-width:620px){.sr-grid{grid-template-columns:repeat(6,1fr)}}' +
      '.sr-stat{background:#fff;border:1px solid #dbe6f2;border-radius:9px;padding:6px 3px;text-align:center}' +
      '.sr-stat b{display:block;font-size:14px;line-height:1.3;color:#0d2f4f}.sr-stat span{font-size:8.5px;line-height:1.35;color:#5b7591;display:block}' +
      '.sr-filters{display:flex;flex-wrap:wrap;gap:4px;align-items:center}' +
      '.sr-b{background:#fff;border:1px solid #dbe6f2;border-radius:7px;padding:4px 8px;font-size:11px;font-weight:700;color:#0d2f4f;cursor:pointer}' +
      '.sr-b.on{background:#1d6fd8;border-color:#1d6fd8;color:#fff}' +
      '.sr-d{width:auto;padding:3px 4px;border:1px solid #dbe6f2;border-radius:7px;font-size:10.5px}' +
      '.sr-note{font-size:9.5px;color:#8aa0b6;margin:5px 0 0;line-height:1.7}' +
      '.sr-line{display:flex;justify-content:space-between;font-size:10.5px;padding:3px 0;border-bottom:1px solid #eef3f9;color:#12263a}' +
      '#sr-login{background:#fff;border:1px solid #dbe6f2;border-radius:16px;padding:22px 16px;text-align:center}' +
      '#sr-login .lg-ico{width:54px;height:54px;margin:0 auto 12px;border-radius:16px;background:#eaf2fd;display:grid;place-items:center;color:#1d5fd0}' +
      '#sr-login .lg-ico svg{width:26px;height:26px}' +
      '#sr-login h4{margin:0 0 6px;color:#0d2f4f;font-size:16px}' +
      '#sr-login p{margin:0 0 14px;color:#5b7591;font-size:12.5px;line-height:1.9}' +
      '#sr-login .btn{margin:0}' +
      '#sr-login .lg-what{margin:16px 0 0;padding-top:14px;border-top:1px solid #eef3f9;font-size:12px;color:#5b7591;text-align:right}' +
      '#sr-login .lg-what b{display:block;margin-bottom:6px;color:#0d2f4f;font-size:12.5px}' +
      '#sr-login .lg-what span{display:block;padding:3px 0}' +
      '.sr-row{display:flex;gap:4px;align-items:center;flex-wrap:wrap;width:100%}' +
      '.sr-row+.sr-row{margin-top:5px}' +
      '.sr-row .sr-lbl{font-size:10px;color:#8aa0b6;font-weight:700}' +
      '@media(max-width:760px){.pg{padding-left:40px!important;padding-top:6px!important}.subhead h1{font-size:1.35rem}.subhead .muted{font-size:.78rem;line-height:1.7}}' +
      '@media(max-width:360px){.sr-stat b{font-size:13px}.sr-stat span{font-size:8px}}';
    document.head.appendChild(s);
  }
  function needLogin() {
    var b = document.getElementById("sr-body");
    if (!b) return;
    b.innerHTML = '<div id="sr-login">' +
      '<div class="lg-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></div>' +
      '<h4>الإحصائيات للأدمن</h4>' +
      '<p>الصفحة دي محمية. سجّل دخول الأدمن وهتلاقي كل الأرقام هنا: التسجيلات، المدفوعات، الكورسات، المدن، ودخول الطلبة — كلها من داخل الموقع.</p>' +
      '<div data-gauth-host id="lg-google"></div>' +
      '<div style="margin:12px 0 0;text-align:right;">' +
        '<label for="sr-email" style="display:block;font-size:12px;font-weight:800;color:#0d2f4f;margin:0 0 6px;">إيميل الأكاديمية</label>' +
        '<input id="sr-email" type="email" dir="ltr" inputmode="email" placeholder="name@gmail.com" autocomplete="username" style="width:100%;padding:11px 12px;border:1px solid #dbe6f2;border-radius:10px;font-family:inherit;font-size:14px;">' +
        '<label for="sr-phone" style="display:block;font-size:12px;font-weight:800;color:#0d2f4f;margin:10px 0 6px;">رقم الموبايل الأساسي</label>' +
        '<input id="sr-phone" type="tel" dir="ltr" inputmode="tel" placeholder="01xxxxxxxxx" autocomplete="tel" style="width:100%;padding:11px 12px;border:1px solid #dbe6f2;border-radius:10px;font-family:inherit;font-size:14px;">' +
        '<div id="sr-rec" hidden>' +
        '<label for="sr-phone2" style="display:block;font-size:12px;font-weight:800;color:#0d2f4f;margin:10px 0 6px;">الرقم الاحتياطي (بعد ٣ محاولات)</label>' +
        '<input id="sr-phone2" type="tel" dir="ltr" inputmode="tel" placeholder="01xxxxxxxxx" style="width:100%;padding:11px 12px;border:1px solid #dbe6f2;border-radius:10px;font-family:inherit;font-size:14px;">' +
        '<p class="sr-note" style="margin:6px 0 0;">جرّبت ٣ مرات. لو الرقم الأساسي مش معاك، اكتب الرقم الاحتياطي هنا.</p>' +
        '</div>' +
        '<button type="button" id="sr-code-btn" class="sr-btn" style="margin:10px 0 0;width:100%;padding:12px;border:0;border-radius:10px;background:#1d5fd0;color:#fff;font-family:inherit;font-weight:800;font-size:14px;">ابعتلي كود على الإيميل</button>' +
        '<div id="sr-code-host"></div>' +
        '<p class="sr-note" id="sr-login-note" style="margin:10px 0 0;"></p>' +
      '</div>' +
      '<p class="sr-note" style="margin:10px 0 0;">أو <a href="/admin.html">الدخول من صفحة الأدمن</a></p>' +
      '<div class="lg-what"><b>اللي هتلاقيه بعد الدخول</b>' +
        '<span>• إجمالي التسجيلات والمفعّل وتحت المراجعة</span>' +
        '<span>• صور التحويل والمبالغ اللي اتسجل استلامها</span>' +
        '<span>• التوزيع حسب الكورس وطريقة الدفع وأونلاين/مسجّل</span>' +
        '<span>• المدن والدول والأعمار ودخول الطلبة ووقتهم</span>' +
      '</div></div>';
    wireLogin();
  }

  function wireLogin() {
    var btn = document.getElementById("sr-code-btn");
    var note = document.getElementById("sr-login-note");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var em = (document.getElementById("sr-email").value || "").trim();
      var ph = (document.getElementById("sr-phone").value || "").trim();
      if (!em) { note.textContent = "اكتب إيميل الأكاديمية الأول."; return; }
      var ph2el = document.getElementById("sr-phone2");
      var ph2 = ph2el ? (ph2el.value || "").trim() : "";
      if (ph.replace(/\D/g, "").length < 10) { note.textContent = "اكتب رقم الموبايل الأساسي."; return; }
      btn.disabled = true; btn.textContent = "بنبعت الكود...";
      post({ action: "logincode", data: { email: em, phone: ph, phone2: ph2 } }).then(function (res) {
        btn.disabled = false; btn.textContent = "ابعتلي كود على الإيميل";
        if (!res || res.ok !== true) { note.textContent = "النت مش واصل. جرّب تاني."; return; }
        var lf = Number(localStorage.getItem("mdx-lf") || 0);
        if (res.resent === true) { localStorage.setItem("mdx-lf", "0"); }
        else {
          lf++; localStorage.setItem("mdx-lf", String(lf));
          if (lf >= 3) { var rw = document.getElementById("sr-rec"); if (rw) rw.hidden = false; }
        }
        codeStep(em, note);
      }).catch(function () {
        btn.disabled = false; btn.textContent = "ابعتلي كود على الإيميل";
        note.textContent = "النت مش واصل. جرّب تاني.";
      });
    });
  }

  function codeStep(email, note) {
    var host = document.getElementById("sr-code-host");
    if (!host) return;
    host.innerHTML = '<label for="sr-code" style="display:block;font-size:12px;font-weight:800;color:#0d2f4f;margin:14px 0 6px;">الكود اللي وصلك</label>' +
      '<input id="sr-code" inputmode="numeric" dir="ltr" maxlength="6" placeholder="000000" autocomplete="one-time-code" style="width:100%;padding:11px 12px;border:1px solid #dbe6f2;border-radius:10px;font-family:inherit;font-size:16px;letter-spacing:4px;text-align:center;">' +
      '<button type="button" id="sr-verify" style="margin:10px 0 0;width:100%;padding:12px;border:0;border-radius:10px;background:#1d6fd8;color:#fff;font-family:inherit;font-weight:800;font-size:14px;">تأكيد الدخول</button>';
    if (note) note.textContent = "لو الإيميل ده مسجل عندنا، الكود وصله دلوقتي.";
    document.getElementById("sr-verify").addEventListener("click", function () {
      var v = (document.getElementById("sr-code").value || "").replace(/[^0-9]/g, "");
      var n = document.getElementById("sr-login-note");
      if (v.length !== 6) { n.textContent = "اكتب الكود كامل — 6 أرقام."; return; }
      post({ action: "verify", data: { email: email, code: v, remember: true } }).then(function (res) {
        if (!res || res.ok !== true || !res.token) { n.textContent = "الكود مش مظبوط أو خلص. جرّب تاني."; return; }
        try { localStorage.setItem(KEY, res.token); } catch (e) {}
        n.textContent = "تم الدخول، بنفتح الأرقام...";
        setTimeout(function () { location.reload(); }, 400);
      }).catch(function () { n.textContent = "النت مش واصل. جرّب تاني."; });
    });
  }
  function boot() {
    css();
    if (window.MDX_GAUTH) { var g = document.getElementById("lg-google"); if (g) window.MDX_GAUTH.mount(g); }
    if (!token) { needLogin(); return; }
    call("list").then(function (res) {
      if (!res || !res.ok) { needLogin(); return; }
      ROWS = res.rows || [];
      render();
      call("visits").then(function (v) { VISITS = (v && v.stats) || {}; render(); }).catch(function () {});
    }).catch(function () { needLogin(); });
  }
  window.MDX_STATS = {
    demo: function (rows, visits) { css(); ROWS = rows || []; VISITS = visits || {}; render(); }
  };
  boot();
})();
