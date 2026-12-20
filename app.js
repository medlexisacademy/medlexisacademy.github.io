/* أكاديمية ميدليكسيس — سكربت الموقع
   - تسجيل الحجز في الخادم (Apps Script) واستلام السيريال
   - ملخص الطلب المباشر في صفحة الحجز
   - شريط الأزرار السفلي على الموبايل
   - أحداث القياس
*/
(function () {
  var EMAIL = "medlexisacademy@gmail.com";
  var API = window.MEDLEXIS_API || "";
  var PRICES = {
    "1|online": { now: 1500, was: 2000, level: "المستوى الأول", mode: "أونلاين (زوم مباشر)" },
    "1|recorded": { now: 1000, was: 2000, level: "المستوى الأول", mode: "محاضرات مسجلة" },
    "2|online": { now: 3000, was: 4000, level: "المستوى الثاني — التفصيلي الكامل", mode: "أونلاين (زوم مباشر)" },
    "2|recorded": { now: 2000, was: 4000, level: "المستوى الثاني — التفصيلي الكامل", mode: "محاضرات مسجلة" }
  };
  var CERT = 500;

  function mailto(subject, lines) {
    return "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
  }
  function collect(form) {
    var lines = [];
    form.querySelectorAll("[data-label]").forEach(function (el) {
      var v = (el.value || "").trim();
      if (el.tagName === "SELECT" && el.selectedIndex >= 0) v = el.options[el.selectedIndex].text;
      if (el.type === "checkbox") v = el.checked ? "نعم" : "لا";
      if (!v) return;
      lines.push(el.getAttribute("data-label") + ": " + v);
    });
    return lines;
  }
  var arabicDigits = "٠١٢٣٤٥٦٧٨٩";
  function normalise(v) {
    return (v || "").replace(/[٠-٩]/g, function (d) { return String(arabicDigits.indexOf(d)); }).trim();
  }
  function guard(form) {
    var status = form.querySelector(".form-status");
    var fail = function (msg) {
      if (status) { status.textContent = msg; status.classList.add("show"); status.classList.add("error"); }
      return false;
    };
    var hp = form.querySelector('[name="website"]');
    if (hp && hp.value.trim() !== "") return fail("مش قادرين نستلم الطلب ده. جرّب تاني.");
    var check = form.querySelector("[data-check]");
    if (check && normalise(check.value) !== check.getAttribute("data-check")) return fail("إجابة سؤال التأكيد مش مظبوطة. اكتب ناتج ٣ + ٤ بالأرقام.");
    var loaded = parseInt(form.getAttribute("data-loaded"), 10);
    if (loaded && Date.now() - loaded < 8000) return fail("استنى لحظة قبل الإرسال وجرّب تاني.");
    if (status) status.classList.remove("error");
    return true;
  }
  function val(form, n) { var el = form.querySelector('[name="' + n + '"]'); return el ? String(el.value || "").trim() : ""; }
  function selVal(form, n) { var el = form.querySelector('[name="' + n + '"]'); return el && el.selectedIndex >= 0 ? el.options[el.selectedIndex].value : ""; }
  function selText(form, n) { var el = form.querySelector('[name="' + n + '"]'); return el && el.selectedIndex >= 0 ? el.options[el.selectedIndex].text : ""; }

  function apiPost(action, data) {
    if (!API) return Promise.reject(new Error("no api"));
    return fetch(API, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: action, data: data })
    }).then(function (r) { return r.json(); });
  }

  function showReceived(form, res) {
    var box = document.getElementById("order-received");
    if (!box) return;
    var name = val(form, "name");
    var phone = val(form, "phone");
    var email = val(form, "email");
    var level = selText(form, "level");
    var mode = selText(form, "mode");
    var pay = selText(form, "payment");
    var serial = res && res.serial ? res.serial : "";
    window.__mdxSerial = serial;
    try { if (serial) localStorage.setItem('mdx-serial', String(serial).toUpperCase()); } catch (e) {}
    var code = res && res.code ? res.code : "";

    var sEl = document.getElementById("recv-serial");
    if (sEl) {
      if (true) {
        /* الطالب ما يشوفش كود ولا رقم تسلسلي قبل تأكيد الدفع — تحت المراجعة وبس.
           السيريال بيفضل متخزن داخليًا لرفع صورة التحويل. */
        sEl.textContent = "طلبك تحت المراجعة. الكود والرقم التسلسلي هيوصلك على واتساب بعد تأكيد استلام المبلغ.";
        sEl.hidden = false;
      } else {
        sEl.textContent = "رقمك التسلسلي هيوصلك على واتساب بعد استلام الطلب.";
        sEl.hidden = false;
      }
    }
    var wa = document.getElementById("wa-proof");
    if (wa) {
      var text = "أنا " + name + " — حجزت " + level + (mode ? " (" + mode + ")" : "") +
        (serial ? ". رقم طلبي: " + serial : "") +
        (phone ? ". موبايلي: " + phone : "") + (email ? ". إيميلي: " + email : "") +
        (pay ? ". هحوّل على: " + pay : "") + ". دي صورة التحويل.";
      wa.href = "https://wa.me/201289499878?text=" + encodeURIComponent(text);
    }
    form.hidden = true;
    box.hidden = false;
    box.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function finish(form, res) {
    var status = form.querySelector(".form-status");
    if (!res) {
      var subject = form.getAttribute("data-subject") || "رسالة من موقع أكاديمية ميدليكسيس";
      window.location.href = mailto(subject, collect(form));
      if (status) { status.classList.add("show"); status.classList.remove("error"); }
    }
    if (form.id === "booking-form") showReceived(form, res);
    else if (status) { status.classList.add("show"); status.classList.remove("error"); }
  }

  document.querySelectorAll("form[data-mailto]").forEach(function (form) {
    form.setAttribute("data-loaded", String(Date.now()));
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!guard(form)) return;
      var level = selVal(form, "level");
      var mode = selVal(form, "mode");
      var pay = selVal(form, "payment");
      if (form.id === "booking-form") {
        if (window.mdxEvent) window.mdxEvent("event", "submit_booking", { level: level, mode: mode, payment: pay });
        var data = {
          name: val(form, "name"), phone: val(form, "phone"), email: val(form, "email"),
          level: level, mode: mode, payment: pay, code: val(form, "code"), notes: val(form, "notes"),
          country: val(form, "country"), governorate: val(form, "governorate"),
          subject: (document.body && document.body.getAttribute("data-pcourse")) || "medical-translation"
        };
        apiPost("register", data).then(function (res) { finish(form, res && res.ok ? res : null); })
          .catch(function () { finish(form, null); });
      } else {
        if (window.mdxEvent) window.mdxEvent("event", "submit_activation", { level: level });
        finish(form, null);
      }
    });
  });

  /* ملخص الطلب */
  function money(n) { return n + " جنيه"; }
  function updateSummary() {
    var form = document.getElementById("booking-form");
    if (!form) return;
    var level = selVal(form, "level"), mode = selVal(form, "mode");
    var key = level + "|" + mode;
    var p = PRICES[key];
    var certEl = form.querySelector('[name="certificate"]');
    var withCert = certEl && certEl.checked;
    var sumLevel = document.getElementById("sum-level");
    var sumMode = document.getElementById("sum-mode");
    var sumPrice = document.getElementById("sum-price");
    var sumCert = document.getElementById("sum-cert");
    var sumTotal = document.getElementById("sum-total");
    if (p) {
      if (sumLevel) sumLevel.textContent = p.level;
      if (sumMode) sumMode.textContent = p.mode;
      if (sumPrice) sumPrice.textContent = money(p.now);
    }
    if (sumCert) sumCert.textContent = withCert ? money(CERT) : "بدون";
    if (sumTotal && p) sumTotal.textContent = money(p.now + (withCert ? CERT : 0));
  }
  var bf = document.getElementById("booking-form");
  if (bf) {
    bf.addEventListener("change", updateSummary);
    updateSummary();
  }

  /* رفع صورة التحويل للوحة */
  (function () {
    var btn = document.getElementById("proof-send");
    if (!btn) return;
    var fileEl = document.getElementById("proof-file");
    var st = document.getElementById("proof-status");
    var form = document.getElementById("proof-form");
    function say(t, err) {
      if (!st) return;
      st.textContent = t; st.classList.add("show");
      if (err) st.classList.add("error"); else st.classList.remove("error");
    }
    btn.addEventListener("click", function () {
      var f = fileEl && fileEl.files && fileEl.files[0];
      var serial = window.__mdxSerial || "";
      if (!f) { say("اختار صورة التحويل الأول.", true); return; }
      if (!serial) { say("مفيش رقم طلب. ابعت صورة التحويل على واتساب 01289499878.", true); return; }
      if (f.type && !/^image\//.test(f.type)) { say("الملف ده مش صورة. اختار صورة من المعرض.", true); return; }
      btn.disabled = true; btn.textContent = "بنجهّز الصورة...";
      var url = URL.createObjectURL(f);
      var img = new Image();
      img.onload = function () {
        try {
          var max = 1000, w = img.naturalWidth, h = img.naturalHeight;
          if (w > max || h > max) { var k = Math.min(max / w, max / h); w = Math.round(w * k); h = Math.round(h * k); }
          var c = document.createElement("canvas"); c.width = w; c.height = h;
          c.getContext("2d").drawImage(img, 0, 0, w, h);
          var data = c.toDataURL("image/jpeg", 0.72).replace(/^data:[^,]*,/, "");
          form.querySelector('input[name="data"]').value = data;
          form.querySelector('input[name="mime"]').value = "image/jpeg";
          form.querySelector('input[name="serial"]').value = serial;
          form.action = API;
          say("بترفع الصورة...");
          form.submit();
        } catch (e) {
          btn.disabled = false; btn.textContent = "ارفع الصورة";
          say("الصورة مش اتقريت. جرّب صورة تانية أو ابعت واتساب.", true);
        }
        URL.revokeObjectURL(url);
      };
      img.onerror = function () {
        btn.disabled = false; btn.textContent = "ارفع الصورة";
        say("الصورة مش اتقريت. جرّب صورة تانية أو ابعت واتساب.", true);
      };
      img.src = url;
    });
  })();
})();
