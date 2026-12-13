/* تنبيهات الصلاة — حساب فلكي داخل الصفحة، من غير أي خدمة خارجية */
(function () {
  var CITIES = {
    "Africa/Cairo": { n: "السويس", lat: 29.9668, lon: 32.5498, m: "eg" },
    "Asia/Riyadh": { n: "مكة", lat: 21.4225, lon: 39.8262, m: "umm" },
    "Asia/Dubai": { n: "دبي", lat: 25.2048, lon: 55.2708, m: "umm" },
    "Asia/Kuwait": { n: "الكويت", lat: 29.3759, lon: 47.9774, m: "umm" },
    "Asia/Qatar": { n: "الدوحة", lat: 25.2854, lon: 51.5310, m: "umm" },
    "Asia/Bahrain": { n: "المنامة", lat: 26.2285, lon: 50.5860, m: "umm" },
    "Asia/Amman": { n: "عمّان", lat: 31.9539, lon: 35.9106, m: "mwl" },
    "Asia/Beirut": { n: "بيروت", lat: 33.8938, lon: 35.5018, m: "mwl" },
    "Asia/Damascus": { n: "دمشق", lat: 33.5138, lon: 36.2765, m: "mwl" },
    "Asia/Baghdad": { n: "بغداد", lat: 33.3152, lon: 44.3661, m: "mwl" },
    "Asia/Karachi": { n: "كراتشي", lat: 24.8607, lon: 67.0011, m: "karachi" },
    "Asia/Kolkata": { n: "دلهي", lat: 28.6139, lon: 77.2090, m: "karachi" },
    "Asia/Dhaka": { n: "دكا", lat: 23.8103, lon: 90.4125, m: "karachi" },
    "Asia/Jakarta": { n: "جاكرتا", lat: -6.2088, lon: 106.8456, m: "mwl" },
    "Asia/Kuala_Lumpur": { n: "كوالالمبور", lat: 3.1390, lon: 101.6869, m: "mwl" },
    "Asia/Istanbul": { n: "إستنبول", lat: 41.0082, lon: 28.9784, m: "turkey" },
    "Africa/Casablanca": { n: "الدار البيضاء", lat: 33.5731, lon: -7.5898, m: "mwl" },
    "Africa/Algiers": { n: "الجزائر", lat: 36.7538, lon: 3.0588, m: "mwl" },
    "Africa/Tunis": { n: "تونس", lat: 36.8065, lon: 10.1815, m: "mwl" },
    "Africa/Tripoli": { n: "طرابلس", lat: 32.8872, lon: 13.1913, m: "mwl" },
    "Africa/Khartoum": { n: "الخرطوم", lat: 15.5007, lon: 32.5599, m: "eg" },
    "Europe/London": { n: "لندن", lat: 51.5074, lon: -0.1278, m: "mwl" },
    "Europe/Paris": { n: "باريس", lat: 48.8566, lon: 2.3522, m: "mwl" },
    "Europe/Berlin": { n: "برلين", lat: 52.5200, lon: 13.4050, m: "mwl" },
    "America/New_York": { n: "نيويورك", lat: 40.7128, lon: -74.0060, m: "isna" },
    "America/Chicago": { n: "شيكاغو", lat: 41.8781, lon: -87.6298, m: "isna" },
    "America/Toronto": { n: "تورونتو", lat: 43.6532, lon: -79.3832, m: "isna" },
    "America/Los_Angeles": { n: "لوس أنجلوس", lat: 34.0522, lon: -118.2437, m: "isna" }
  };
  var PARAMS = {
    eg: { fajr: 19.5, isha: 17.5 },
    umm: { fajr: 18.5, isha: 90 },
    mwl: { fajr: 18, isha: 17 },
    isna: { fajr: 15, isha: 15 },
    karachi: { fajr: 18, isha: 18 },
    turkey: { fajr: 18, isha: 17 }
  };
  var NAMES = { fajr: "الفجر", dhuhr: "الظهر", asr: "العصر", maghrib: "المغرب", isha: "العشاء" };

  function dsin(d) { return Math.sin(d * Math.PI / 180); }
  function dcos(d) { return Math.cos(d * Math.PI / 180); }
  function dtan(d) { return Math.tan(d * Math.PI / 180); }
  function darcsin(x) { return Math.asin(x) * 180 / Math.PI; }
  function darccos(x) { return Math.acos(x) * 180 / Math.PI; }
  function darccot(x) { return Math.atan(1 / x) * 180 / Math.PI; }
  function fix(a, b) { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; }

  function sunPos(jd) {
    var d = jd - 2451545.0;
    var g = fix(357.529 + 0.98560028 * d, 360);
    var q = fix(280.459 + 0.98564736 * d, 360);
    var L = fix(q + 1.915 * dsin(g) + 0.020 * dsin(2 * g), 360);
    var e = 23.439 - 0.00000036 * d;
    var RA = fix(Math.atan2(dcos(e) * dsin(L), dcos(L)) * 180 / Math.PI / 15, 24);
    var decl = darcsin(dsin(e) * dsin(L));
    var eqt = q / 15 - RA;
    if (eqt > 12) eqt -= 24;
    if (eqt < -12) eqt += 24;
    return { decl: decl, eqt: eqt };
  }

  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }

  function timesFor(city, date) {
    var p = PARAMS[city.m] || PARAMS.mwl;
    var jd = julian(date.getFullYear(), date.getMonth() + 1, date.getDate()) - 0.5;
    var sp = sunPos(jd + 0.5);
    var lat = city.lat;
    function T(angle) {
      var c = (-dsin(angle) - dsin(sp.decl) * dsin(lat)) / (dcos(sp.decl) * dcos(lat));
      if (c > 1 || c < -1) return null;
      return darccos(c) / 15;
    }
    var noonUTC = 12 - city.lon / 15 - sp.eqt;
    var tFajr = T(p.fajr), tRise = T(0.833);
    var asrAngle = -darccot(1 + Math.abs(dtan(lat - sp.decl)));
    var tAsr = T(asrAngle), tSet = T(0.833);
    var out = {};
    if (tFajr !== null) out.fajr = noonUTC - tFajr;
    out.dhuhr = noonUTC + 0.0333;
    if (tAsr !== null) out.asr = noonUTC + tAsr;
    if (tSet !== null) out.maghrib = noonUTC + tSet;
    if (p.isha === 90) { out.isha = out.maghrib + 1.5; }
    else { var tIsha = T(p.isha); if (tIsha !== null) out.isha = noonUTC + tIsha; }
    return out;
  }

  function utcMsFor(utcHours, base) {
    var d = new Date(base.getTime());
    d.setUTCHours(0, 0, 0, 0);
    return d.getTime() + utcHours * 3600000;
  }

  function build() {
    var st = document.createElement("style");
    st.textContent = "#mdx-prayer{position:fixed;left:12px;bottom:66px;z-index:61;max-width:min(80vw,300px);background:#fff5f5;" +
      "border:1px solid #f3c9c9;border-radius:14px;box-shadow:0 10px 26px -16px rgba(120,20,20,.5);padding:9px 12px;" +
      "font-family:system-ui,-apple-system,'Segoe UI',Tahoma,sans-serif;text-align:right;pointer-events:none;" +
      "opacity:0;transform:translateY(8px);transition:opacity .4s ease, transform .4s ease}" +
      "#mdx-prayer.on{opacity:1;transform:translateY(0)}" +
      "#mdx-prayer .p1{display:block;font-size:12.5px;font-weight:800;color:#b3261e;line-height:1.7}" +
      "#mdx-prayer .p2{display:block;font-size:10px;color:#8a5a5a;margin-top:3px}" +
      "@media print{#mdx-prayer{display:none}}";
    document.head.appendChild(st);
    var b = document.createElement("div");
    b.id = "mdx-prayer";
    b.setAttribute("role", "status");
    document.body.appendChild(b);
    return b;
  }

  var tz, city, box, shown = {}, last = "";

  function say(txt, sub) {
    if (!box) box = build();
    box.innerHTML = '<span class="p1">' + txt + '</span>' + (sub ? '<span class="p2">' + sub + '</span>' : '');
    box.classList.add("on");
    setTimeout(function () { box.classList.remove("on"); }, 7000);
  }

  var LADDER = [[20, "اقتربت صلاة "], [15, "باقي على الصلاة ربع ساعة"], [10, "باقي ١٠ دقايق"], [5, "باقي ٥ دقايق"]];

  function tick() {
    var now = new Date();
    var t = timesFor(city, now);
    var keys = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (t[k] === undefined) continue;
      var ms = utcMsFor(t[k], now);
      var diff = Math.floor((ms - now.getTime()) / 60000);
      var day = now.toISOString().slice(0, 10) + k;
      if (diff >= 0 && diff < 21) {
        for (var j = 0; j < LADDER.length; j++) {
          if (diff === LADDER[j][0]) {
            var key = day + ":" + LADDER[j][0];
            if (!shown[key]) { shown[key] = 1; last = key;
              var txt = LADDER[j][0] === 20 ? LADDER[j][1] + NAMES[k] : LADDER[j][1];
              say(txt, city.n + " · " + NAMES[k]); }
            break;
          }
        }
      }
      if (diff <= 0 && diff > -3) {
        var key2 = day + ":adhan";
        if (!shown[key2]) { shown[key2] = 1; last = key2; say("أذّنت صلاة " + NAMES[k], city.n); }
      }
    }
  }

  function start() {
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { tz = ""; }
    if (location.search.indexOf("ptest=1") > -1) { city = CITIES["Africa/Cairo"]; setTimeout(function () { say("باقي ١٠ دقايق", city.n + " · العصر"); }, 1500); return; }
    city = CITIES[tz];
    if (!city) return;
    tick();
    setInterval(tick, 30000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
