/* أكاديمية ميدليكسيس — site script - mailto submissions for booking / activation forms - live order summary on the booking page - sticky bottom action bar on mobile - subtle reveal-on-scroll (respects reduced motion) No external services, no tracking. */ (function () { var EMAIL = "medlexisacademy@gmail.com"; var PRICES = { "1|online": { now: 1500, was: 2000, level: "المستوى الأول", mode: "أونلاين (زوم مباشر)" }, "1|recorded": { now: 1000, was: 2000, level: "المستوى الأول", mode: "دروس مسجلة" }, "2|online": { now: 3000, was: 4000, level: "المستوى الثاني — التفصيلي الكامل", mode: "أونلاين (زوم مباشر)" }, "2|recorded": { now: 2000, was: 4000, level: "المستوى الثاني — التفصيلي الكامل", mode: "دروس مسجلة" } }; var CERT = 500; function mailto(subject, lines) { return "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n")); } function collect(form) { var lines = []; form.querySelectorAll("[data-label]").forEach(function (el) { var v = (el.value || "").trim(); if (el.tagName === "SELECT" && el.selectedIndex >= 0) v = el.options[el.selectedIndex].text; if (el.type === "checkbox") v = el.checked ? "نعم" : "لا"; if (!v) return; lines.push(el.getAttribute("data-label") + ": " + v); }); return lines; } var arabicDigits = "٠١٢٣٤٥٦٧٨٩";
  function normalise(v) { return (v || "").replace(/[٠-٩]/g, function (d) { return String(arabicDigits.indexOf(d)); }).trim(); }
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
  function showReceived(form) {
    var box = document.getElementById("order-received");
    if (!box) return;
    var nameEl = form.querySelector('[name="name"]');
    var lvlSel = form.querySelector('[name="level"]');
    var modeSel = form.querySelector('[name="mode"]');
    var level = lvlSel && lvlSel.selectedIndex >= 0 ? lvlSel.options[lvlSel.selectedIndex].text : "";
    var mode = modeSel && modeSel.selectedIndex >= 0 ? modeSel.options[modeSel.selectedIndex].text : "";
    var wa = document.getElementById("wa-proof");
    if (wa) {
      var text = "أنا " + (nameEl ? nameEl.value.trim() : "") + " — حجزت " + level + (mode ? " (" + mode + ")" : "") + ". دي صورة التحويل.";
      wa.href = "https://wa.me/201289499878?text=" + encodeURIComponent(text);
    }
    form.hidden = true; box.hidden = false;
    box.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  document.querySelectorAll("form[data-mailto]").forEach(function (form) {
    form.setAttribute("data-loaded", String(Date.now()));
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!guard(form)) return;
      var subject = form.getAttribute("data-subject") || "رسالة من موقع أكاديمية ميدليكسيس";
      window.location.href = mailto(subject, collect(form));
      var status = form.querySelector(".form-status");
      if (status) { status.classList.add("show"); status.classList.remove("error"); }
      if (form.id === "booking-form") showReceived(form);
    });
  });
})();
