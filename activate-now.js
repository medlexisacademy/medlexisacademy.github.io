/* تفعيل الكود من صفحة التفعيل: رقم الطلب + الكود + الاسم، وبعدها الكورس بيفتح */
(function () {
  var API = (window.MEDLEXIS_CHECK||"");

  /* أول حروف رقم الطلب بتقول الكورس */
  var COURSES = {
    TRANS: "medical-translation",
    INT: "interpreting",
    KIDS: "kids-english",
    CONV: "conversation",
    AJM: "arabic-foreigners"
  };
  var NAMES = {
    "medical-translation": "الترجمة الطبية",
    interpreting: "الترجمة الفورية",
    "kids-english": "تأسيس إنجليزي",
    conversation: "كورس المحادثة",
    "arabic-foreigners": "تأهيل الأعاجم"
  };

  var btn = document.getElementById("a-go");
  if (!btn) return;
  var nIn = document.getElementById("a-name"),
      sIn = document.getElementById("a-serial"),
      cIn = document.getElementById("a-code"),
      msg = document.getElementById("a-msg"),
      out = document.getElementById("a-out");

  function say(t, bad) {
    msg.style.display = "block";
    if (String(t).indexOf("<a ") >= 0) msg.innerHTML = t; else msg.textContent = t;
    msg.className = "status";
    if (bad) {
      msg.style.background = "#fdecec";
      msg.style.color = "#a11616";
      msg.style.border = "1px solid #f3c9c9";
    } else {
      msg.style.background = "";
      msg.style.color = "";
      msg.style.border = "";
    }
  }
  function devLink(serial) {
    var t = "السلام عليكم، محتاج تفكّوا ربط الجهاز عن رقم الطلب " + serial + " عشان أفتح المحاضرة من موبايلي الجديد.";
    return 'الكود ده مربوط بجهاز تاني. <a class="btn btn-wa btn-sm" style="display:inline-block;margin-top:8px;" href="https://wa.me/201289499878?text=' + encodeURIComponent(t) + '" target="_blank" rel="noopener">اطلب فك الربط على واتساب</a>';
  }
  function clearOld() {
    msg.style.display = "none";
    msg.textContent = "";
    out.hidden = true;
    out.innerHTML = "";
  }
  function busy(on) {
    btn.disabled = !!on;
    btn.textContent = on ? "بنجهّز الكورس..." : "فعّل الكود وافتح الكورس";
  }

  function courseOf(serial) {
    var p = String(serial || "").trim().toUpperCase().split("-")[0];
    return COURSES[p] || "";
  }

  function openCourse(course, res, serial, nm) {
    var rec = String(res.mode || "") === "recorded";
    var dest = "/s/" + course + "/" + (rec ? "recorded.html" : "live.html");
    try { localStorage.setItem("mdx-act-" + course, JSON.stringify({ s: serial, d: res.device || "", n: nm || "" })); } catch (e) {}
    try { if (window.MDX_SESSION && window.MDX_SESSION.set) window.MDX_SESSION.set({ serial: serial, code: "", name: nm || "", d: res.device || "" }); } catch (e) {}
    say("الكود اشتغل. بنفتح كورس " + (NAMES[course] || "") + "...");
    location.href = dest;
  }

  function go() {
    clearOld();
    var nm = (nIn.value || "").trim().split(/\s+/)[0] || "";
    var s = (sIn.value || "").trim().toUpperCase();
    var c = (cIn.value || "").trim().toUpperCase();
    if (!nm || !s || !c) { say("اكتب اسمك بالإنجليزي ورقم الطلب والكود.", true); return; }
    if (/[\u0600-\u06FF]/.test(nm)) { say("اكتب اسمك بحروف إنجليزية، زي Ali.", true); return; }
    if (!courseOf(s)) { say("رقم الطلب مش مظبوط. اكتبه زي ما وصل لك، مثال: TRANS-01.", true); return; }

    busy(true);
    say("بنجهّز الكورس...");

    var ctl = null, timer = null;
    try { ctl = new AbortController(); } catch (e) {}
    if (ctl) timer = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, 20000);

    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "check", data: { serial: s, code: c, device: "", ua: navigator.userAgent } }),
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (timer) clearTimeout(timer);
      busy(false);
      if (!res || !res.ok) {
        var e0 = String((res && res.error) || "");
        say(e0 === "used" ? "الكود ده اتستخدم قبل كده ومش بيشتغل تاني. اطلب كود جديد من الأكاديمية على واتساب." :
            e0 === "device" ? devLink(s) :
            e0 === "notfound" ? "رقم الطلب ده مش موجود. راجع رقم طلبك." :
            e0 === "code" ? "الكود مش مظبوط مع رقم الطلب." :
            e0 === "locked" ? ("محاولات كتير على الرقم ده — استنى " + Math.max(1, Math.ceil(Number(res.retry_in || 900) / 60)) + " دقيقة وجرّب تاني.") :
            "الرقم أو الكود مش مظبوطين. راجع رسالتك أو كلّمنا على واتساب.", true);
        return;
      }
      if (String(res.status || "") !== "approved") {
        msg.style.display = "none";
        out.hidden = false;
        out.innerHTML = '<p style="margin:0;font-weight:800;color:#b3261e;">حسابك مقفول لحد ما الكود يوصلك.</p>';
        return;
      }
      openCourse(courseOf(s), res, s, nm);
    }).catch(function (err) {
      if (timer) clearTimeout(timer);
      busy(false);
      say(err && err.name === "AbortError"
        ? "السيرفر مش بيرد دلوقتي. جرّب تاني بعد شوية، ولو المشكلة فضلت كلّمنا على واتساب."
        : "مش قادرين نوصل للسيرفر. اتأكد من النت وجرّب تاني.", true);
    });
  }

  btn.addEventListener("click", go);
  [nIn, sIn, cIn].forEach(function (el) {
    if (el) el.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); go(); } });
  });
  /* الكود بيتكتب من الأول في كل محاولة، ومفيش إجابة قديمة بتفضل معروضة */
  cIn.value = "";
  window.addEventListener("pageshow", function () { cIn.value = ""; });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") cIn.value = "";
  });
  [nIn, sIn, cIn].forEach(function (el) {
    if (el) el.addEventListener("input", function () { if (msg.style.display === "block") clearOld(); });
  });
})();
