/* أكاديمية ميدليكسيس — تسجيل المدينة/الدولة من موقع الشبكة وقت الحجز (بدون أي حقل جديد للطالب)
   ملاحظة: الملف ده مش مربوط بأي صفحة لحد ما يتم الاعتماد. الربط = سطر واحد في buy.html قبل </body>:
   <script src="/demo-capture.js?v=1"></script>
   والباك إند لازم يحفظ الحقول city و country مع صف التسجيل. */
(function () {
  var KEY = "mdx-geo";
  function cached() { try { return JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch (e) { return null; } }
  function save(v) { try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }

  function ensureFields(form) {
    ["city", "country"].forEach(function (n) {
      if (!form.querySelector('[name="' + n + '"]')) {
        var i = document.createElement("input");
        i.type = "hidden"; i.name = n; i.value = "";
        form.appendChild(i);
      }
    });
  }
  function fill(form, geo) {
    if (!geo) return;
    var c = form.querySelector('[name="city"]'), k = form.querySelector('[name="country"]');
    if (c && !c.value) c.value = geo.city || "";
    if (k && !k.value) k.value = geo.country || "";
  }
  function lookup(cb) {
    var c = cached();
    if (c) { cb(c); return; }
    var done = false;
    var finish = function (v) { if (done) return; done = true; if (v) { save(v); } cb(v); };
    var t = setTimeout(function () { finish(null); }, 2500);
    try {
      fetch("https://ipapi.co/json/", { cache: "no-store" })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          clearTimeout(t);
          finish({ city: j.city || j.region || "", country: j.country_name || j.country || "" });
        })
        .catch(function () { clearTimeout(t); finish(null); });
    } catch (e) { clearTimeout(t); finish(null); }
  }
  function wire() {
    var form = document.getElementById("booking-form");
    if (!form) return;
    ensureFields(form);
    lookup(function (geo) { fill(form, geo); });
    form.addEventListener("submit", function () { fill(form, cached()); }, true);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
})();
