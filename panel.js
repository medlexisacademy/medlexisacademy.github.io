/* لوحة حسابي: دخول الطالب + دخول المدرّس/الإدارة (مشترك بين my.html و teacher.html) */
(function () {
  var API = window.MEDLEXIS_API || "";
  var TOKEN_KEY = "mdx-mydrosy-token";
  var DEV_KEY = "mdx-device";
  var token = localStorage.getItem(TOKEN_KEY) || "";
  var state = { role: "", email: "", sessions: [], detail: null, stu: null };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function say(el, msg, isErr) {
    var n = $(el); if (!n) return;
    n.textContent = msg; n.classList.add("show");
    if (isErr) n.classList.add("error"); else n.classList.remove("error");
  }
  function hide(el) { var n = $(el); if (n) n.classList.remove("show"); }
  function post(body) {
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) })
      .then(function (r) { return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error("bad json"); } });
  }
  function call(doWhat, data) { return post({ action: "admin", token: token, do: doWhat, data: data || {} }); }
  function device() {
    var d = localStorage.getItem(DEV_KEY);
    if (!d) { d = "d" + Math.random().toString(36).slice(2, 10); localStorage.setItem(DEV_KEY, d); }
    return d;
  }
  var DEVTOK_KEY = "mdx-devtok";
  function devTok() { return localStorage.getItem(DEVTOK_KEY) || ""; }
  function devSave(t) { if (t) { try { localStorage.setItem(DEVTOK_KEY, t); } catch (e) {} } }
  function devUa() { return String(navigator.userAgent || "").slice(0, 120); }
  function ar(dt) {
    if (!dt) return "—";
    var d = new Date(dt);
    var days = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
    var h = d.getHours(), m = d.getMinutes();
    var ap = h < 12 ? "ص" : "م";
    var hh = h % 12; if (hh === 0) hh = 12;
    return days[d.getDay()] + " " + d.getDate() + "/" + (d.getMonth() + 1) + " — " + hh + ":" + (m < 10 ? "0" + m : m) + " " + ap;
  }
  function hrsTxt(mins) {
    var h = Number(mins || 0) / 60;
    if (h === 1) return "ساعة";
    if (h === 1.5) return "ساعة ونص";
    if (h === 2) return "ساعتين";
    if (h === 2.5) return "ساعتين ونص";
    return (Math.round(h * 10) / 10) + " ساعة";
  }
  function downloadCsv(res) {
    var rows = [["serial", "name", "phone", "zoom_display", "state", "time", "note"]];
    (res.roster || []).forEach(function (r) {
      rows.push([r.serial, r.name, r.phone, r.display || "", r.state || "", r.at ? new Date(r.at).toISOString() : "", r.note || ""]);
    });
    var csv = rows.map(function (r) {
      return r.map(function (v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; }).join(",");
    }).join("\n");
    var blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "attendance-" + ((res.session && res.session.id) || "session") + ".csv";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  }
  function stateBadge(st) {
    if (st === "open") return '<span class="badge b-open">التسجيل مفتوح</span>';
    if (st === "soon") return '<span class="badge b-soon">لسه ما فتحش</span>';
    return '<span class="badge b-closed">قفل</span>';
  }
  function attBadge(st) {
    if (st === "present") return '<span class="badge b-open">حاضر</span>';
    if (st === "late") return '<span class="badge b-late">متأخر</span>';
    if (st === "absent") return '<span class="badge b-abs">غايب</span>';
    if (st === "upcoming") return '<span class="badge b-soon">جاية</span>';
    return '<span class="badge b-closed">لسه</span>';
  }

  /* ---------- الطالب ---------- */
  var stuForm = $("stu-form");
  if (stuForm) stuForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var serial = (stuForm.querySelector('[name="serial"]').value || "").trim().toUpperCase();
    var code = (stuForm.querySelector('[name="code"]').value || "").trim().toUpperCase();
    var nameIn = (stuForm.querySelector('[name="name"]') || {}).value || "";
    nameIn = nameIn.trim().split(/\s+/).slice(0, 2).join(" ");
    if (!serial || !code || !nameIn) { say("stu-msg", "اكتب اسمك بالإنجليزي والرقم التسلسلي والكود.", true); return; }
    if (/[\u0600-\u06FF]/.test(nameIn)) { say("stu-msg", "اكتب اسمك بحروف إنجليزية، زي Ali.", true); return; }
    say("stu-msg", "بنجهّز محاضراتك...");
    post({ action: "myday", data: { serial: serial, code: code, device: devTok(), ua: devUa() } })
      .then(function (res) {
        if (!res || !res.ok) {
          var er = (res && res.error) || "";
          if (er === "device") { say("stu-msg", "الكود ده مربوط بجهاز تاني — كل طالب بيدخل من جهاز واحد بس. لو غيّرت الموبايل كلّم الأكاديمية على واتساب عشان يفكّوا الربط، وبعدها ادخل من الجهاز الجديد.", true); return; }
          say("stu-msg", er === "notfound" ? "الرقم التسلسلي مش موجود." : er === "code" ? "الكود مش مظبوط مع الرقم." : "حصلت مشكلة، جرّب تاني.", true);
          return;
        }
        hide("stu-msg");
        devSave(res.device);
        state.stu = { serial: serial, code: code, name: nameIn };
        try { sessionStorage.setItem("mdx-stu", JSON.stringify(state.stu)); } catch (e) {}
        if (window.MDX_SESSION) window.MDX_SESSION.set({ serial: serial, code: code, name: nameIn });
        res.name = nameIn;
        renderStudent(res);
      })
      .catch(function () { say("stu-msg", "النت مش واصل. جرّب تاني.", true); });
  });

  /* ===== عداد الدخول ===== */
  var VIS_KEY = "mdx-visit";
  var vTimer = null;
  function vSave(o) { try { sessionStorage.setItem(VIS_KEY, JSON.stringify(o)); } catch (e) {} }
  function vLoad() { try { return JSON.parse(sessionStorage.getItem(VIS_KEY) || "null"); } catch (e) { return null; } }
  function vClear() { try { sessionStorage.removeItem(VIS_KEY); } catch (e) {} }
  function vPost(step, extra) {
    var st = state.stu || {};
    var body = { action: "visit", data: { step: step, serial: st.serial, code: st.code, vid: (vLoad() || {}).vid || "", device: device() } };
    if (extra) for (var k in extra) body.data[k] = extra[k];
    return post(body);
  }
  function vStart() {
    vPost("auto").then(function (r) {
      if (r && r.ok && r.vid) { vSave({ vid: r.vid }); vSchedule(); }
    }).catch(function () {});
  }
  function vSchedule() {
    if (vTimer) clearInterval(vTimer);
    vTimer = setInterval(function () {
      if (document.visibilityState !== "visible") return;
      var cur = vLoad();
      if (!cur || !cur.vid) return;
      vPost("ping").then(function (r) {
        if (r && r.ended) { vClear(); if (vTimer) clearInterval(vTimer); vTimer = null; }
      }).catch(function () {});
    }, 60000);
  }
  function vBoot() {
    if (!state.stu) return;
    vStart();
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") {
        vStart();
      } else if (vTimer) { clearInterval(vTimer); vTimer = null; }
    });
  }

  function renderStudent(res) {
    vBoot();
    $("entry").hidden = true;
    $("stu").hidden = false;
    $("stu-name").textContent = "أهلاً بيك " + (res.name || "");
    var h = res.history || {};
    $("stu-hist").innerHTML = '<span>حضر <b>' + (h.present || 0) + '</b></span><span>متأخر <b>' + (h.late || 0) + '</b></span><span>غاب <b>' + (h.absent || 0) + '</b></span>';
    var hh = res.hours || {};
    if (hh.total) {
      $("stu-hours").innerHTML = 'حضرت <b>' + (hh.done || 0) + '</b> ساعة · فاضل لك <b>' + (hh.left || 0) + '</b> ساعة من ' + hh.total + ' ساعة مدفوعة';
    } else {
      $("stu-hours").textContent = "";
    }
    var stMap = { awaiting_proof: "مستني صورة التحويل", pending: "تحت المراجعة", approved: "مفعّل", rejected: "مرفوض" };
    var stTxt = stMap[String(res.status || "")] || String(res.status || "");
    if (stTxt) {
      $("stu-hours").innerHTML += '<br><span class="badge" style="margin-top:8px;display:inline-block;">حالة الدفع: ' + stTxt + '</span>';
    }
    var jf = res.justFinished;
    $("stu-just").innerHTML = jf ? '<div class="card" style="margin-top:14px;background:#eefaf1;border-color:#bfe6c9;"><h3 style="margin:0;">تم تسجيل المحاضرة — ' + hrsTxt(jf.minutes) + '</h3><p class="muted" style="margin:6px 0 0;">' + esc(jf.title || "") + ' · ' + ar(jf.at) + '</p></div>' : "";
    var box = $("stu-session");
    if (!res.approved) {
      box.innerHTML = '<div class="card" style="margin-top:14px;"><h3>حسابك لسه تحت المراجعة</h3><p class="muted">أول ما نأكد التحويل هتلاقي حصصك ومحاضراتك هنا.</p></div>';
      $("stu-lessons").innerHTML = "";
      return;
    }
    var s = res.session;
    if (!s) {
      box.innerHTML = '<div class="card" style="margin-top:14px;"><h3>مفيش حصة قريبة</h3><p class="muted">أول ما نضيف حصة لمستواك هتظهر هنا مع ميعاد الزووم.</p></div>';
    } else {
      var html = '<div class="card" style="margin-top:14px;"><h3>' + esc(s.title || "حصة") + '</h3>' +
        '<p class="muted" style="margin:0 0 8px;">' + ar(s.starts_at) + ' · ' + stateBadge(s.state) + '</p>';
      if (s.checked_state) {
        html += '<p style="margin:0 0 8px;">' + attBadge(s.checked_state) + ' — <b>حضورك تم الساعة ' + ar(s.checked_at) + '</b></p>' +
          '<div class="rules"><b>قواعد الحضور:</b> التسجيل بيفتح نص ساعة قبل ميعاد الزووم ويقفل نص ساعة بعده، وبعد كده الزووم بيتقفل. اللي ميسجّلش حضوره في الوقت ده بيتحسب غايب.</div>' +
          '<p class="muted" style="margin:10px 0 4px;">اكتب اسمك في الزووم بالظبط كده عشان المدرّس يتأكد إنك من الطلبة:</p>' +
          '<p style="margin:0 0 8px;font-weight:800;font-size:16px;" dir="ltr">' + esc(state.stu.serial) + ' · ' + esc(state.stu.code) + '</p>';
        if (s.zoom) html += '<a class="btn ok zoom" href="' + esc(s.zoom) + '" target="_blank" rel="noopener">افتح الزووم</a>';
        else html += '<p class="muted">لينك الزووم هيوصلك على واتساب.</p>';
      } else if (s.state === "open") {
        html += '<div class="rules"><b>قواعد الحضور:</b> التسجيل بيفتح نص ساعة قبل ميعاد الزووم ويقفل نص ساعة بعده، وبعد كده الزووم بيتقفل.</div>' +
          '<p class="muted" style="margin:10px 0 4px;">اسمك في الزووم لازم يبقى: <b dir="ltr">' + esc(state.stu.serial) + ' · ' + esc(state.stu.code) + '</b></p>' +
          '<p class="muted" style="margin:0 0 4px;">سجّل حضورك قبل ما الحصة تبدأ. كود الحصة بيقوله المدرّس في أول دقيقة.</p>' +
          '<div class="pinbox"><input id="pin" inputmode="numeric" maxlength="4" placeholder="0000" dir="ltr" autocomplete="off">' +
          '<button class="btn ok" type="button" id="do-attend">سجّل حضوري</button></div>' +
          '<div class="form-status" id="att-msg"></div>';
      } else if (s.state === "soon") {
        html += '<p class="muted">التسجيل بيفتح قبل الحصة بنص ساعة — ' + ar(s.open_at) + '.</p>';
      } else {
        html += '<p class="muted">التسجيل قفل على الحصة دي.</p>';
      }
      html += '</div>';
      box.innerHTML = html;
      var b = $("do-attend");
      if (b) b.addEventListener("click", function () {
        var pin = ($("pin").value || "").replace(/[^0-9]/g, "");
        b.disabled = true; b.textContent = "بنسجّل...";
        post({ action: "attend", data: { serial: state.stu.serial, code: state.stu.code, session_id: s.id, pin: pin, device: device() } })
          .then(function (r) {
            b.disabled = false; b.textContent = "سجّل حضوري";
            if (!r || !r.ok) {
              var er = (r && r.error) || "";
              say("att-msg", er === "pin" ? "كود الحصة مش مظبوط. اسأل المدرّس في الزووم." :
                er === "early" ? "التسجيل لسه ما فتحش." : er === "closed" ? "وقت التسجيل خلص." :
                er === "notapproved" ? "حسابك لسه مش مفعّل." : "حصلت مشكلة، جرّب تاني.", true);
              return;
            }
            post({ action: "myday", data: { serial: state.stu.serial, code: state.stu.code, device: devTok(), ua: devUa() } })
              .then(function (res2) { if (res2 && res2.ok) renderStudent(res2); });
          })
          .catch(function () { b.disabled = false; b.textContent = "سجّل حضوري"; say("att-msg", "النت مش واصل.", true); });
      });
    }
    loadLessons(state.stu);
  }

  function loadLessons(stu) {
    post({ action: "check", data: { serial: stu.serial, code: stu.code, device: devTok(), ua: devUa() } }).then(function (res) {
      var vids = (res && res.videos) || [];
      if (!vids.length) { $("stu-lessons").innerHTML = ""; return; }
      $("stu-lessons").innerHTML = '<div class="card" style="margin-top:14px;"><h3>محاضراتك</h3>' +
        vids.map(function (v) {
          return '<p style="margin:10px 0 0;"><a class="btn ghost" href="https://www.youtube.com/watch?v=' + encodeURIComponent(v.id) + '" target="_blank" rel="noopener">' + esc(v.title || "درس") + '</a></p>';
        }).join("") + '</div>';
    }).catch(function () {});
  }

  var stuOut = $("stu-out");
  if (stuOut) stuOut.addEventListener("click", function () {
    try { sessionStorage.removeItem("mdx-stu"); localStorage.removeItem("mdx-stu"); } catch (e) {}
    if (window.MDX_SESSION) window.MDX_SESSION.clear(); else localStorage.removeItem("mdx_stu");
    location.reload();
  });

  /* ---------- المدرّس والإدارة ---------- */
  var tchForm = $("tch-form");
  var pending = null;

  if (tchForm) tchForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var email = (tchForm.querySelector('[name="email"]').value || "").trim().toLowerCase();
    var pw = tchForm.querySelector('[name="password"]').value || "";
    if (!email || !pw) { say("tch-msg", "اكتب الإيميل وكلمة المرور.", true); return; }
    say("tch-msg", "بندخل...");
    post({ action: "login", data: { email: email, password: pw } })
      .then(function (res) {
        if (res && res.ok === true && res.token) { token = res.token; localStorage.setItem(TOKEN_KEY, token); hide("tch-msg"); loadTeacher(); return; }
        if (res && res.step === "code") { pending = { email: email }; hide("tch-msg"); showCode(email); return; }
        var er = (res && res.error) || "";
        say("tch-msg", er === "bad" ? "الإيميل أو كلمة المرور مش مظبوطين." : er === "locked" ? "الحساب مقفول مؤقتًا بعد محاولات كتير. جرّب بعد ربع ساعة." : "حصلت مشكلة، جرّب تاني.", true);
      })
      .catch(function () { say("tch-msg", "النت مش واصل.", true); });
  });

  function showCode(email) {
    $("code-host").innerHTML = '<div style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px;">' +
      '<h4 style="margin:0 0 6px;font-size:14px;">اكتب الكود اللي وصلك على الإيميل</h4>' +
      '<p class="muted" style="margin:0 0 8px;">كود 6 أرقام على <b dir="ltr">' + esc(email) + '</b>، صالح 10 دقايق.</p>' +
      '<input id="t-code" inputmode="numeric" maxlength="6" dir="ltr" placeholder="000000" autocomplete="one-time-code">' +
      '<div class="acts"><button class="btn ok" type="button" id="t-verify">تأكيد الدخول</button></div>' +
      '<div class="form-status" id="t-code-msg"></div></div>';
    $("t-verify").addEventListener("click", function () {
      var code = ($("t-code").value || "").replace(/[^0-9]/g, "");
      if (code.length !== 6) { say("t-code-msg", "اكتب الكود كامل — 6 أرقام.", true); return; }
      post({ action: "verify", data: { email: pending.email, code: code } })
        .then(function (res) {
          if (!res || res.ok !== true) { say("t-code-msg", "الكود مش مظبوط أو خلص.", true); return; }
          token = res.token; localStorage.setItem(TOKEN_KEY, token);
          hide("t-code-msg"); loadTeacher();
        })
        .catch(function () { say("t-code-msg", "النت مش واصل.", true); });
    });
  }


  /* ===== المحاضرون: لكل محاضر مادة واحدة، والمالك هو اللي بيضيفهم ===== */
  var COURSES = [
    ["medical-translation", "كورس الترجمة الطبية"],
    ["interpreting", "كورس الترجمة الفورية"],
    ["kids-english", "تأسيس إنجليزي"],
    ["conversation", "كورس المحادثة"],
    ["arabic-foreigners", "كورس تأهيل الأعاجم"]
  ];
  function courseName(k) {
    for (var i = 0; i < COURSES.length; i++) if (COURSES[i][0] === k) return COURSES[i][1];
    return k || "—";
  }
  function teachersUI() {
    var host = document.getElementById("adm-teachers");
    if (!host) return;
    host.innerHTML = '<div class="card" style="margin-top:14px;"><h3>المحاضرون</h3>' +
      '<p class="muted" style="margin:0 0 8px;">كل محاضر بيدخل بإيميله وكلمة المرور، وبيشوف مادته هو بس: حضور وغياب طلابه والتحكم في الحصة المباشرة.</p>' +
      '<div class="my-grid">' +
      '<div><label for="lt-email">إيميل المحاضر</label><input id="lt-email" dir="ltr" placeholder="name@example.com"></div>' +
      '<div><label for="lt-pass">كلمة المرور</label><input id="lt-pass" dir="ltr" type="text" placeholder="كلمة مرور مؤقتة"></div>' +
      '<div><label for="lt-subject">المادة</label><select id="lt-subject">' +
      COURSES.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + '</option>'; }).join("") +
      '</select></div>' +
      '</div>' +
      '<div class="acts"><button class="btn ok" type="button" id="lt-save">أضف المحاضر</button></div>' +
      '<div class="form-status" id="lt-msg"></div>' +
      '<div id="lt-list"></div></div>';
    var msg = document.getElementById("lt-msg");
    function sayT(t, bad) { msg.textContent = t; msg.classList.add("show"); if (bad) msg.classList.add("error"); else msg.classList.remove("error"); }
    function fillSubjects(subjects) {
      if (!subjects || !subjects.length) return;
      var sel = document.getElementById("lt-subject");
      if (!sel) return;
      COURSES = subjects.map(function (x) { return [String(x[0]), String(x[1])]; });
      sel.innerHTML = COURSES.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + '</option>'; }).join("");
    }
    function render(list) {
      var box = document.getElementById("lt-list");
      if (!list || !list.length) { box.innerHTML = '<p class="muted" style="margin:10px 0 0;">مفيش محاضرين مضافين لسه.</p>'; return; }
      box.innerHTML = '<div class="card" style="margin-top:10px;padding:0;border:0;background:transparent;">' + list.map(function (t) {
        return '<div class="sess"><div class="row"><h4 dir="ltr" style="margin:0;">' + esc(t.email || "") + '</h4><span class="badge">' + esc(t.subject_name || courseName(t.subject)) + '</span></div>' +
          '<p class="muted" style="margin:6px 0 0;">' + (t.active === false ? "موقوف" : "مفعّل") + '</p>' +
          '<div class="acts"><button class="btn sm ghost" type="button" data-edit="' + esc(t.email || "") + '" data-subject="' + esc(t.subject || "") + '">تعديل</button>' +
          '<button class="btn sm ghost" type="button" data-toggle="' + esc(t.email || "") + '" data-subject="' + esc(t.subject || "") + '" data-active="' + (t.active === false ? "0" : "1") + '">' +
          (t.active === false ? "تفعيل" : "إيقاف") + '</button></div></div>';
      }).join("") + '</div>';
      box.querySelectorAll("[data-edit]").forEach(function (b) {
        b.addEventListener("click", function () {
          document.getElementById("lt-email").value = b.getAttribute("data-edit");
          document.getElementById("lt-subject").value = b.getAttribute("data-subject") || COURSES[0][0];
          document.getElementById("lt-pass").value = "";
          document.getElementById("lt-email").setAttribute("readonly", "readonly");
          document.getElementById("lt-save").textContent = "حفظ التعديل";
          sayT("بتعدّل: " + b.getAttribute("data-edit") + " — سيب كلمة المرور فاضية لو مش عايز تغيّرها.");
        });
      });
      box.querySelectorAll("[data-toggle]").forEach(function (b) {
        b.addEventListener("click", function () {
          call("teacher_save", { email: b.getAttribute("data-toggle"), subject: b.getAttribute("data-subject"), active: b.getAttribute("data-active") !== "1" }).then(function (r) {
            if (r && r.ok) { sayT("اتحدّث."); loadT(); } else sayT("الخدمة غير جاهزة بعد.", true);
          }).catch(function () { sayT("النت مش واصل.", true); });
        });
      });
    }
    function loadT() {
      call("teacher_list").then(function (res) {
        if (res && res.ok && res.teachers) { fillSubjects(res.subjects); render(res.teachers); return; }
        render([]);
        var e = (res && res.error) || "";
        sayT(e === "forbidden" ? "مش مسموح لك بالإجراء ده." : "الخدمة غير جاهزة بعد.", true);
      }).catch(function () { render([]); });
    }
    document.getElementById("lt-save").addEventListener("click", function () {
      var email = (document.getElementById("lt-email").value || "").trim().toLowerCase();
      var pw = (document.getElementById("lt-pass").value || "").trim();
      var subject = document.getElementById("lt-subject").value;
      var editing = document.getElementById("lt-email").getAttribute("readonly") === "readonly";
      if (!email || (!pw && !editing)) { sayT("اكتب الإيميل وكلمة المرور.", true); return; }
      if (pw && pw.length < 8) { sayT("كلمة المرور لازم 8 حروف على الأقل.", true); return; }
      sayT("بنحفظ...");
      var payload = { email: email, subject: subject, active: true };
      if (pw) payload.password = pw;
      call("teacher_save", payload).then(function (res) {
        if (res && res.ok) {
          sayT("اتضاف المحاضر.");
          document.getElementById("lt-email").value = "";
          document.getElementById("lt-pass").value = "";
          document.getElementById("lt-email").removeAttribute("readonly");
          document.getElementById("lt-save").textContent = "أضف المحاضر";
          loadT();
        } else {
          var er = (res && res.error) || "";
          sayT(er === "forbidden" ? "مش مسموح لك بالإجراء ده." : er === "password" ? "كلمة المرور لازم 8 حروف على الأقل." :
               er === "email" ? "الإيميل مش مظبوط." : "الخدمة غير جاهزة بعد.", true);
        }
      }).catch(function () { sayT("النت مش واصل.", true); });
    });
    loadT();
  }


  /* ===== ملفات المحاضرات (PDF) للمحاضر ===== */
  function pdfUI() {
    var host = document.getElementById("tch-pdfs");
    if (!host) return;
    host.innerHTML = '<div class="card" style="margin-top:14px;"><h3>ملفات المحاضرات (PDF)</h3>' +
      '<p class="muted" style="margin:0 0 10px;">ارفع ملف المحاضرة، وهيظهر لطلابك جوه الموقع على طول.</p>' +
      '<label for="pdf-file">ملف PDF</label><input id="pdf-file" type="file" accept="application/pdf">' +
      '<div class="acts"><button class="btn ok" type="button" id="pdf-up">ارفع الملف</button></div>' +
      '<div class="form-status" id="pdf-msg"></div>' +
      '<div id="pdf-list"></div>' +
      '<div id="pdf-view"></div></div>';
    var msg = document.getElementById("pdf-msg");
    function sayP(t, bad) { msg.textContent = t; msg.classList.add("show"); if (bad) msg.classList.add("error"); else msg.classList.remove("error"); }
    function embed(u) {
      var m = /\/d\/([\w-]{10,})/.exec(u) || /[?&]id=([\w-]{10,})/.exec(u);
      return m ? "https://drive.google.com/file/d/" + m[1] + "/preview" : u;
    }
    function download(u) {
      var m = /\/d\/([\w-]{10,})/.exec(u) || /[?&]id=([\w-]{10,})/.exec(u);
      return m ? "https://drive.google.com/uc?export=download&id=" + m[1] : u;
    }
    function render(list) {
      var box = document.getElementById("pdf-list");
      if (!list || !list.length) { box.innerHTML = '<p class="muted" style="margin:10px 0 0;">مفيش ملفات مرفوعة لسه.</p>'; return; }
      box.innerHTML = list.map(function (f, i) {
        return '<div class="sess"><div class="row"><h4 style="margin:0;">' + esc(f.name || "ملف") + '</h4>' +
          '<span class="pdf-acts"><a class="pdf-ico view" href="#" data-view="' + i + '" title="مشاهدة">مشاهدة</a>' +
          '<a class="pdf-ico dl" href="' + download(f.url) + '" data-dl="' + i + '" title="تحميل">تحميل</a></span></div>' +
          '<p class="muted" style="margin:6px 0 0;">' + (f.uploaded_at ? ar(f.uploaded_at) : "") + '</p></div>';
      }).join("");
      box.querySelectorAll("[data-view]").forEach(function (a) {
        a.addEventListener("click", function (e) {
          e.preventDefault();
          var f = list[Number(a.getAttribute("data-view"))];
          document.getElementById("pdf-view").innerHTML =
            '<div class="pdf-scroll" style="margin-top:12px;"><iframe src="' + embed(f.url) + '" title="ملف المحاضرة" loading="lazy"></iframe></div>' +
            '<div class="live-acts"><a class="btn btn-outline btn-sm" href="' + f.url + '" target="_blank" rel="noopener">افتح في تاب جديد</a>' +
            '<a class="btn btn-sm dl-red" href="' + download(f.url) + '">تحميل</a></div>';
        });
      });
    }
    function loadP() {
      call("teacher_pdf_list").then(function (res) {
        if (res && res.ok && res.files) { render(res.files); return; }
        render([]);
        var e = (res && res.error) || "";
        sayP(e === "forbidden" ? "مش مسموح لك بالإجراء ده." : "الخدمة غير جاهزة بعد.", true);
      }).catch(function () { render([]); });
    }
    document.getElementById("pdf-up").addEventListener("click", function () {
      var inp = document.getElementById("pdf-file");
      var f = inp.files && inp.files[0];
      if (!f) { sayP("اختار ملف PDF الأول.", true); return; }
      if (!/pdf$/i.test(f.type) && !/\.pdf$/i.test(f.name)) { sayP("الملف لازم يكون PDF.", true); return; }
      if (f.size > 15 * 1024 * 1024) { sayP("الملف أكبر من 15 ميجا.", true); return; }
      sayP("بنرفع الملف...");
      var fr = new FileReader();
      fr.onload = function () {
        var b64 = String(fr.result || "").split(",")[1] || "";
        call("teacher_pdf_save", { name: f.name, data: b64, mime: "application/pdf" }).then(function (res) {
          if (res && res.ok) { sayP("اترفع الملف."); inp.value = ""; loadP(); }
          else {
            var e = (res && res.error) || "";
            sayP(e === "forbidden" ? "مش مسموح لك بالإجراء ده." : "الخدمة غير جاهزة بعد.", true);
          }
        }).catch(function () { sayP("النت مش واصل.", true); });
      };
      fr.readAsDataURL(f);
    });
    loadP();
  }

  function loadTeacher() {
    if (!$("tch")) return;
    call("sessions").then(function (res) {
      if (!res || !res.ok) {
        if (res && res.error === "auth") { localStorage.removeItem(TOKEN_KEY); token = ""; return; }
        say("tch-msg", "حصلت مشكلة: " + ((res && res.error) || ""), true);
        return;
      }
      state.role = res.role; state.email = res.email; state.sessions = res.sessions || [];
      $("entry").hidden = true; $("tch").hidden = false;
      $("tch-name").textContent = res.email;
      $("tch-sub").textContent = res.role === "teacher" ? "جدول حصصك وطلابك" : "كل الحصص والحضور";
      if (res.role === "owner" || res.role === "admin") { $("adm-create").innerHTML = createForm(); teachersUI(); }
      pdfUI();
      renderSessions();
      bindCreate();
    }).catch(function () { say("tch-msg", "النت مش واصل.", true); });
  }

  function createForm() {
    return '<div class="card" style="margin-top:14px;"><h3>حصة جديدة</h3>' +
      '<div class="my-grid">' +
      '<div><label for="n-level">المستوى</label><select id="n-level"><option value="1">الأول</option><option value="2">الثاني</option></select></div>' +
      '<div><label for="n-subject">المادة</label><select id="n-subject"><option value="">— من غير مادة —</option></select></div>' +
      '<div><label for="n-title">اسم الحصة</label><input id="n-title" placeholder="حصة 3 — الترجمة الطبية"></div>' +
      '<div><label for="n-start">ميعاد الزووم</label><input id="n-start" type="datetime-local"></div>' +
      '<div><label for="n-teacher">إيميل المدرّس (اختياري)</label><input id="n-teacher" dir="ltr" placeholder="teacher@..."></div>' +
      '<div><label for="n-zoom">لينك الزووم</label><input id="n-zoom" dir="ltr" placeholder="https://zoom.us/j/..."></div>' +
      '<div><label for="n-dur">مدة الحصة</label><select id="n-dur"><option value="60">ساعة</option><option value="90">ساعة ونص</option><option value="120">ساعتين</option></select></div>' +
      '<div><label for="n-pin">كود الحصة (فاضي = يتولّد)</label><input id="n-pin" inputmode="numeric" maxlength="4" dir="ltr" placeholder="0000"></div>' +
      '</div><div class="acts"><button class="btn ok" type="button" id="n-save">أضف الحصة</button></div>' +
      '<div class="form-status" id="n-msg"></div></div>';
  }

  function fillSubjects() {
    var sel = $("n-subject");
    if (!sel || sel.getAttribute("data-filled")) return;
    (window.MDX_SUBJECTS || []).forEach(function (s) {
      var o = document.createElement("option"); o.value = s.slug; o.textContent = s.name; sel.appendChild(o);
    });
    sel.setAttribute("data-filled", "1");
  }

  function bindCreate() {
    var b = $("n-save");
    if (!b) return;
    fillSubjects();
    b.addEventListener("click", function () {
      var start = $("n-start").value;
      if (!start) { say("n-msg", "اختار ميعاد الزووم.", true); return; }
      b.disabled = true; b.textContent = "بنحفظ...";
      call("session_save", {
        level: $("n-level").value, title: $("n-title").value, starts_at: start,
        teacher: $("n-teacher").value, zoom: $("n-zoom").value, pin: $("n-pin").value,
        duration_min: $("n-dur").value, subject: ($("n-subject") ? $("n-subject").value : "")
      }).then(function (res) {
        b.disabled = false; b.textContent = "أضف الحصة";
        if (!res || !res.ok) { say("n-msg", "مش اتحفظت: " + ((res && res.error) || ""), true); return; }
        say("n-msg", "اتضافت. كود الحصة: " + res.pin);
        $("n-pin").value = res.pin;
        loadTeacher();
      }).catch(function () { b.disabled = false; b.textContent = "أضف الحصة"; say("n-msg", "النت مش واصل.", true); });
    });
  }

  function renderSessions() {
    var box = $("tch-list");
    if (!state.sessions.length) { box.innerHTML = '<div class="card" style="margin-top:14px;"><h3>مفيش حصص</h3><p class="muted">' + (state.role === "teacher" ? "لسه مفيش حصص متسندة لك." : "أضف أول حصة من الفورم فوق.") + '</p></div>'; return; }
    box.innerHTML = '<div class="card" style="margin-top:14px;"><h3>الحصص</h3>' + state.sessions.map(function (s) {
      var c = s.counts || {};
      return '<div class="sess"><div class="row"><h4>' + esc(s.title || "حصة") + ' · مستوى ' + esc(s.level) + '</h4>' + stateBadge(s.state) + '</div>' +
        '<p class="muted" style="margin:0;">' + ar(s.starts_at) + '</p>' +
        '<p class="muted" style="margin:6px 0 0;">حاضر ' + (c.present || 0) + ' · متأخر ' + (c.late || 0) + ' · غايب ' + (c.absent || 0) + ' · لسه ' + (c.none || 0) +
        (s.pin ? ' · كود الحصة <b dir="ltr">' + esc(s.pin) + '</b>' : '') + '</p>' +
        '<div class="acts"><button class="btn sm ok" type="button" data-open="' + esc(s.id) + '">افتح الحضور</button></div></div>';
    }).join("") + '</div>';
    box.querySelectorAll("[data-open]").forEach(function (b) {
      b.addEventListener("click", function () { openSession(b.getAttribute("data-open")); });
    });
  }

  function openSession(id) {
    call("session_att", { id: id }).then(function (res) {
      if (!res || !res.ok) { $("tch-detail").innerHTML = '<div class="card" style="margin-top:14px;"><p class="muted">مش قادر أفتح الحصة.</p></div>'; return; }
      state.detail = res;
      var c = res.counts || {};
      $("tch-detail").innerHTML = '<div class="card" style="margin-top:14px;"><h3>' + esc(res.session.title || "حصة") + '</h3>' +
        '<p class="muted" style="margin:0 0 6px;">' + ar(res.session.starts_at) + ' · حاضر ' + (c.present || 0) + ' · متأخر ' + (c.late || 0) + ' · غايب ' + (c.absent || 0) + ' · لسه ' + (c.none || 0) + '</p>' +
        '<p class="muted" style="margin:0 0 6px;">كود الحصة: <b dir="ltr">' + esc(res.session.pin || "—") + '</b></p>' +
        (res.roster || []).map(function (r) {
          return '<div class="stu-row"><div><b>' + esc(r.name) + '</b> <span class="muted" dir="ltr">' + esc(r.serial) + '</span><br>' +
            '<span class="muted">اسم الزووم: <b dir="ltr">' + esc(r.display || r.serial) + '</b></span><br>' +
            '<span class="muted">' + (r.at ? ar(r.at) : "—") + '</span></div>' +
            '<div class="acts" style="margin:0;">' +
            '<button class="btn sm ' + (r.state === "present" ? "ok" : "ghost") + '" type="button" data-set="present" data-s="' + esc(r.serial) + '">حاضر</button>' +
            '<button class="btn sm ' + (r.state === "late" ? "ok" : "ghost") + '" type="button" data-set="late" data-s="' + esc(r.serial) + '">متأخر</button>' +
            '<button class="btn sm ' + (r.state === "absent" ? "ok" : "ghost") + '" type="button" data-set="absent" data-s="' + esc(r.serial) + '">غايب</button>' +
            '</div></div>';
        }).join("") + '<div class="acts"><button class="btn sm ghost" type="button" id="d-csv">صدّر CSV</button></div>' +
        '<div class="form-status" id="d-msg"></div></div>';
      $("tch-detail").querySelectorAll("[data-set]").forEach(function (b) {
        b.addEventListener("click", function () {
          b.disabled = true;
          call("att_set", { id: id, serial: b.getAttribute("data-s"), state: b.getAttribute("data-set") })
            .then(function (r2) {
              if (!r2 || !r2.ok) { b.disabled = false; say("d-msg", "مش اتحفظ: " + ((r2 && r2.error) || ""), true); return; }
              openSession(id); loadTeacher();
            })
            .catch(function () { b.disabled = false; say("d-msg", "النت مش واصل.", true); });
        });
      });
      var csvBtn = $("d-csv");
      if (csvBtn) csvBtn.addEventListener("click", function () { downloadCsv(res); });
      var d = $("tch-detail"); if (d) d.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  var tchOut = $("tch-out");
  if (tchOut) tchOut.addEventListener("click", function () {
    localStorage.removeItem(TOKEN_KEY); token = ""; location.reload();
  });

  /* استرجاع الجلسة: لو الطالب دخل قبل كده، الصفحة بتفتح على حسابه من غير ما يكتب حاجة */
  var savedStu = null;
  try { savedStu = (window.MDX_SESSION && window.MDX_SESSION.get) ? window.MDX_SESSION.get() : null; } catch (e) { savedStu = null; }
  if (!savedStu) {
    try { savedStu = JSON.parse(sessionStorage.getItem("mdx-stu") || "null"); } catch (e) { savedStu = null; }
  }
  if (savedStu && savedStu.serial) {
    try {
      var s0 = savedStu;
      var dt0 = s0.d || devTok();
      post({ action: "myday", data: { serial: s0.serial, code: s0.code || "", device: dt0, ua: devUa() } }).then(function (res) {
        if (res && res.ok) {
          devSave(res.device);
          state.stu = s0;
          try { if (window.MDX_SESSION) window.MDX_SESSION.set({ serial: s0.serial, code: s0.code || "", name: s0.name || res.name || "", d: res.device || dt0 }); } catch (e) {}
          var f0 = document.getElementById("stu-form"); if (f0) { var c0 = f0.closest(".card") || f0; c0.hidden = true; c0.style.display = "none"; }
          renderStudent(res);
        } else if (res && res.error === "device") {
          say("stu-msg", "الكود ده مربوط بجهاز تاني — كل طالب بيدخل من جهاز واحد بس. كلّم الأكاديمية على واتساب عشان يفكّوا الربط.", true);
        }
      }).catch(function () {});
    } catch (e) {}
  } else if (token) {
    loadTeacher();
  }
})();
