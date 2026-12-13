/* واجبات الطالب — ملف واحد في اليوم */
(function () {
  var API = "https://script.google.com/macros/s/AKfycbxrle0Rpx9pDVc9OVGadc9gTUtUUG8aC8xdd3AOErvmN3Cib_4huSmyPnnU2Amr-Ptc/exec";
  var LIMIT = 6 * 1024 * 1024;

  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  function creds() {
    var out = null, pref = null;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i), v = localStorage.getItem(k);
        if (!v || v.charAt(0) !== "{") continue;
        var o = null;
        try { o = JSON.parse(v); } catch (e) { continue; }
        var ser = o.serial || o.s, cod = o.code || o.c;
        if (!ser || !cod) continue;
        var c = { serial: ser, code: cod, device: o.d || o.device || "", name: o.name || "" };
        if (/^mdx[-_]stu/.test(k)) pref = c; else out = c;
      }
    } catch (e) {}
    return pref || out;
  }

  function post(body) {
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); });
  }

  function mount() {
    var c = creds();
    if (!c) return;
    var anchor = document.getElementById("lg-sched");
    var card = anchor ? anchor.closest(".card") : null;
    if (!card || !card.parentNode) return;
    if (document.getElementById("hw-card")) return;

    var wrap = document.createElement("div");
    wrap.innerHTML =
      '<div class="card" id="hw-card">' +
      '<h2>ارفع واجبك<span class="h-en">Your homework</span></h2>' +
      '<p class="muted" style="margin:0 0 10px;">ملف واحد في اليوم. تقدر ترفع PDF أو صورة أو ملف Word.</p>' +
      '<input type="file" id="hw-file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt,.ppt,.pptx,.xls,.xlsx" style="display:block;margin:0 0 10px;width:100%;">' +
      '<div class="acts"><button class="btn ok" type="button" id="hw-send">ارفع الملف</button></div>' +
      '<div class="form-status" id="hw-msg" style="margin-top:8px;"></div>' +
      '</div>' +
      '<div class="card" id="hw-docs" hidden>' +
      '<h2>ملفاتك<span class="h-en">Your files</span></h2>' +
      '<div id="hw-list"></div>' +
      '</div>';
    card.parentNode.insertBefore(wrap, card.nextSibling);

    var msg = document.getElementById("hw-msg");
    var send = document.getElementById("hw-send");
    var inp = document.getElementById("hw-file");
    var docs = document.getElementById("hw-docs");
    var list = document.getElementById("hw-list");

    function say(t, bad) {
      msg.style.display = "block";
      msg.textContent = t;
      msg.style.color = bad ? "#b3261e" : "#0d2f4f";
    }

    function renderDocs(items) {
      if (!items || !items.length) { docs.hidden = true; return; }
      list.innerHTML = items.slice().reverse().map(function (x) {
        return '<p style="margin:0 0 8px;"><a href="' + esc(x.view || x.url) + '" target="_blank" rel="noopener">' +
          esc(x.filename || "ملف") + '</a> <span class="muted" style="font-size:12px;">' + esc(x.date || "") + '</span></p>';
      }).join("");
      docs.hidden = false;
    }

    function refresh() {
      return post({ action: "hwlist", data: { serial: c.serial, code: c.code, device: c.device } })
        .then(function (res) {
          if (!res || !res.ok) return;
          if (!res.can_upload) { say("رفعت واجبك النهاردة، تقدر ترفع تاني بكرة.", false); send.disabled = true; }
          renderDocs(res.items || []);
        }).catch(function () {});
    }

    send.addEventListener("click", function () {
      var f = (inp.files || [])[0];
      if (!f) { say("اختار الملف الأول.", true); return; }
      if (f.size > LIMIT) { say("الملف كبير. أقصى حجم ٦ ميجا.", true); return; }
      send.disabled = true;
      say("بنرفع الملف...", false);
      var rd = new FileReader();
      rd.onload = function () {
        var b64 = String(rd.result || "").replace(/^data:[^,]*,/, "");
        post({ action: "hw", data: { serial: c.serial, code: c.code, device: c.device, name: c.name, filename: f.name, mime: f.type || "application/octet-stream", data: b64 } })
          .then(function (res) {
            if (!res || !res.ok) {
              if (res && res.error === "limit") { say("رفعت واجبك النهاردة، تقدر ترفع تاني بكرة.", true); return; }
              if (res && res.error === "big") { say("الملف كبير. أقصى حجم ٦ ميجا.", true); return; }
              say("الرفع ما تمش. جرّب تاني بعد لحظة.", true); send.disabled = false; return;
            }
            inp.value = "";
            say("تم رفع واجبك النهاردة.", false);
            refresh().then(function () { say("تم رفع واجبك النهاردة.", false); });
          }).catch(function () { say("النت مش واصل دلوقتي. جرّب تاني.", true); send.disabled = false; });
      };
      rd.onerror = function () { say("مش قادر أقرا الملف.", true); send.disabled = false; };
      rd.readAsDataURL(f);
    });

    refresh();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(mount, 1200); });
  else setTimeout(mount, 1200);
})();
