/* أكاديمية ميدليكسيس — site script
   - builds mailto submissions for the booking and activation forms
   - live order summary on the booking page
   No external services, no tracking. */

(function () {
  var EMAIL = "medlexisacademy@gmail.com";

  var PRICES = {
    "1|online":   { now: 1500, was: 2000, level: "المستوى الأول", mode: "أونلاين (زوم مباشر)" },
    "1|recorded": { now: 1000, was: 2000, level: "المستوى الأول", mode: "مسجل (دروس محمّلة على يوتيوب)" },
    "2|online":   { now: 3000, was: 4000, level: "المستوى الثاني — التفصيلي الكامل", mode: "أونلاين (زوم مباشر)" },
    "2|recorded": { now: 2000, was: 4000, level: "المستوى الثاني — التفصيلي الكامل", mode: "مسجل (دروس محمّلة على يوتيوب)" }
  };
  var CERT = 500;

  function mailto(subject, lines) {
    var body = lines.join("\n");
    return "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  function collect(form) {
    var lines = [];
    form.querySelectorAll("[data-label]").forEach(function (el) {
      var v = (el.value || "").trim();
      if (el.tagName === "SELECT" && el.selectedIndex >= 0) {
        v = el.options[el.selectedIndex].text;
      }
      if (el.type === "checkbox") {
        v = el.checked ? "نعم" : "لا";
      }
      if (!v) return;
      lines.push(el.getAttribute("data-label") + ": " + v);
    });
    return lines;
  }

  document.querySelectorAll("form[data-mailto]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var lines = collect(form);
      var subject = form.getAttribute("data-subject") || "رسالة من موقع أكاديمية ميدليكسيس";
      window.location.href = mailto(subject, lines);
      var status = form.querySelector(".form-status");
      if (status) status.classList.add("show");
    });
  });

  /* ---- booking page summary ---- */
  var bookForm = document.getElementById("booking-form");
  if (bookForm) {
    var levelEl = bookForm.querySelector('[name="level"]');
    var modeEl = bookForm.querySelector('[name="mode"]');
    var certEl = bookForm.querySelector('[name="certificate"]');
    var outLevel = document.getElementById("sum-level");
    var outMode = document.getElementById("sum-mode");
    var outPrice = document.getElementById("sum-price");
    var outCert = document.getElementById("sum-cert");
    var outTotal = document.getElementById("sum-total");

    var update = function () {
      var key = (levelEl.value || "1") + "|" + (modeEl.value || "online");
      var p = PRICES[key] || PRICES["1|online"];
      var total = p.now + (certEl.checked ? CERT : 0);
      outLevel.textContent = p.level;
      outMode.textContent = p.mode;
      outPrice.textContent = p.now + " جنيه";
      outCert.textContent = certEl.checked ? CERT + " جنيه" : "بدون";
      outTotal.textContent = total + " جنيه";
    };
    [levelEl, modeEl, certEl].forEach(function (el) {
      if (el) el.addEventListener("change", update);
    });
    update();
  }

  /* ---- current year in footer ---- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
