/* أكاديمية ميدليكسيس — زر الإحصائيات أول الشريط الشمال (فوق أيقونات الدعم)، للأدمن فقط.
   مفيش أي أرقام ولا زرار بيظهروا لغير الأدمن: البداية بفحص التوكن مع السيرفر. */
(function () {
  var API = window.MEDLEXIS_API || "https://script.google.com/macros/s/AKfycbxrle0Rpx9pDVc9OVGadc9gTUtUUG8aC8xdd3AOErvmN3Cib_4huSmyPnnU2Amr-Ptc/exec";
  var KEY = "mdx-admin-token";
  var token = "";
  try { token = localStorage.getItem(KEY) || ""; } catch (e) {}
  if (!token) return;

  function post(body) {
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, cache: "no-store", body: JSON.stringify(body) })
      .then(function (r) { return r.text(); }).then(function (t) { return JSON.parse(t); });
  }
  function call(doWhat, data) { return post({ action: "admin", token: token, do: doWhat, data: data || {} }); }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function num(n) { return Number(n || 0).toLocaleString("en-US"); }

  var ROWS = [], VISITS = {}, STATS = { range: 7, from: "", to: "" };
  var COURSES = { "medical-translation": "الترجمة الطبية", "interpreting": "الترجمة الفورية", "kids-foundation": "تأسيس الإنجليزي", "general-english": "الترجمة العامة والإنجليزي", "arabic": "لغة عربية", "biology": "أحياء وعلوم", "chemistry": "كيمياء", "physics": "فيزياء", "math": "رياضيات", "conversation": "المحادثة", "kids-english": "إنجليزي الأطفال", "arabic-foreigners": "تأهيل الأعاجم" };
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
    return '<div style="margin-bottom:7px;"><div style="display:flex;justify-content:space-between;font-size:12px;"><span>' + esc(l) + '</span><b>' + num(n) + '</b></div>' +
      '<div style="height:6px;background:#eef3f9;border-radius:99px;overflow:hidden;"><div style="height:100%;width:' + pct + '%;background:#1d6fd8;"></div></div></div>';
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
        '<button type="button" class="sr-b on" data-r="7">٧ أيام</button>' +
        '<button type="button" class="sr-b" data-r="30">٣٠ يوم</button>' +
        '<button type="button" class="sr-b" data-r="0">الكل</button>' +
        '<input type="date" class="sr-d" data-k="from"><input type="date" class="sr-d" data-k="to">' +
        '<button type="button" class="sr-b" data-apply="1">تطبيق</button>' +
      '</div><p class="sr-note">' + (haveDates() ? (STATS.from || STATS.to ? ("من " + STATS.from + " إلى " + STATS.to) : (STATS.range ? ("آخر " + STATS.range + " يوم") : "كل الفترات")) : "السيرفر مش بيرجّع تاريخ للتسجيلات، فالأرقام كلها من البداية.") + '</p></div>' +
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
      '<div class="sr-card"><h4>Google Analytics 4</h4><p class="sr-note">أرقام GA مش مقروءة من هنا — محتاجة حساب جوجل بتاع الأكاديمية (Property: G-9GB6H92V43). البلوك ده فاضي بالمقصود لحد ما يتم ربط الوصول.</p></div>';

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
      '#stats-btn-r{position:fixed;right:10px;top:180px;z-index:82;width:34px;height:34px;border-radius:10px;background:#fff;border:1px solid #cfdcea;box-shadow:0 6px 16px -9px rgba(13,47,79,.55);color:#1d5fd0;display:grid;place-items:center;cursor:pointer;padding:0}' +
      '#stats-btn-r svg{width:19px;height:19px}' +
      '#stats-drawer{position:fixed;top:0;right:0;bottom:0;width:min(100vw,430px);background:#f4f7fb;opacity:1;isolation:isolate;box-shadow:-10px 0 30px -12px rgba(13,47,79,.45);z-index:90;overflow-y:auto;padding:0 12px 80px;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif}' +
      '#stats-drawer .sr-card,#stats-drawer .sr-stat,#stats-drawer .sr-head{background:#fff}' +
      '#stats-drawer[hidden]{display:none}' +
      '#stats-drawer .sr-head{position:sticky;top:0;background:#f4f7fb;padding:12px 0;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #dbe6f2;margin:0 -12px 10px;padding-inline:12px;z-index:2}' +
      '#stats-drawer .sr-head b{font-size:15px;color:#12263a}' +
      '#sr-close{background:#fff;border:1px solid #dbe6f2;border-radius:10px;width:34px;height:34px;font-size:18px;line-height:1;color:#12263a;cursor:pointer}' +
      '#stats-drawer .sr-card{background:#fff;border:1px solid #dbe6f2;border-radius:14px;padding:12px;margin-bottom:10px}' +
      '#stats-drawer h4{font-size:12px;margin:10px 0 6px;color:#5b7591;font-weight:700}' +
      '#stats-drawer h4:first-child{margin-top:0}' +
      '.sr-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px}' +
      '.sr-stat{background:#fff;border:1px solid #dbe6f2;border-radius:12px;padding:9px 6px;text-align:center}' +
      '.sr-stat b{display:block;font-size:17px;color:#0d2f4f}.sr-stat span{font-size:10.5px;color:#5b7591}' +
      '.sr-filters{display:flex;flex-wrap:wrap;gap:6px;align-items:center}' +
      '.sr-b{background:#fff;border:1px solid #dbe6f2;border-radius:9px;padding:6px 10px;font-size:12px;font-weight:700;color:#0d2f4f;cursor:pointer}' +
      '.sr-b.on{background:#1d6fd8;border-color:#1d6fd8;color:#fff}' +
      '.sr-d{width:auto;padding:5px 6px;border:1px solid #dbe6f2;border-radius:9px;font-size:12px}' +
      '.sr-note{font-size:11px;color:#7f96ad;margin:8px 0 0;line-height:1.7}' +
      '.sr-line{display:flex;justify-content:space-between;font-size:12px;padding:4px 0;border-bottom:1px solid #eef3f9;color:#12263a}';
    document.head.appendChild(s);
  }

  function build() {
    css();
    var btn = document.createElement("button");
    btn.type = "button"; btn.id = "stats-btn-r"; btn.title = "الإحصائيات"; btn.setAttribute("aria-label", "الإحصائيات");
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>';
    var drawer = document.createElement("div");
    drawer.id = "stats-drawer"; drawer.hidden = true;
    drawer.innerHTML = '<div class="sr-head"><b>الإحصائيات</b><button type="button" id="sr-close" aria-label="إغلاق">×</button></div><div id="sr-body"></div>';
    document.body.appendChild(btn); document.body.appendChild(drawer);
    btn.addEventListener("click", function () { drawer.hidden = false; render(); drawer.scrollTop = 0; });
    drawer.querySelector("#sr-close").addEventListener("click", function () { drawer.hidden = true; });
    function anchor() {
      var links = document.querySelectorAll(".nav a, nav a");
      var home = null;
      for (var i = 0; i < links.length; i++) {
        var t = (links[i].textContent || "").trim();
        if (t.indexOf("الرئيسية") === 0 || t.indexOf("الرئيسية") > -1) { home = links[i]; break; }
      }
      var top = 180;
      if (home) top = Math.round(home.getBoundingClientRect().bottom + 10);
      btn.style.top = Math.max(120, top) + "px";
      if (home) {
        var r = home.getBoundingClientRect();
        var right = Math.max(6, Math.round(window.innerWidth - r.right + (r.width - 34) / 2));
        btn.style.right = right + "px";
      }
    }
    anchor();
    window.addEventListener("resize", anchor);
    window.addEventListener("scroll", anchor, { passive: true });
    setTimeout(anchor, 400);
    window.mdxStatsBtn = btn;
  }

  call("list").then(function (res) {
    if (!res || !res.ok) return;               /* مش أدمن → مفيش زرار ومفيش أرقام */
    ROWS = res.rows || [];
    build();
    call("visits").then(function (v) { VISITS = (v && v.stats) || {}; }).catch(function () {});
  }).catch(function () {});
})();
