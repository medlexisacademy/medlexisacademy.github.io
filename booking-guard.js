/* حماية من تكرار الطلب: الرقم الواحد ما يبعتش طلب جديد قبل ما يعدّي وقت الانتظار من آخر طلب */
(function () {
  var COOLDOWN_MIN = 60; /* ← الإعداد الوحيد: مدة الانتظار بالدقايق */

  var KEY = "mdx_lastorder_v1";

  function pk(p) { return String(p || "").replace(/\D/g, "").replace(/^20/, "0"); }
  function all() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }

  function fmt(ts) {
    var d = new Date(ts), h = d.getHours(), m = d.getMinutes();
    var ap = h < 12 ? "ص" : "م", h12 = h % 12;
    if (h12 === 0) h12 = 12;
    return h12 + ":" + ((m < 10 ? "0" : "") + m) + " " + ap;
  }

  window.MdxGuard = {
    minutes: COOLDOWN_MIN,

    /* بيرجّع رسالة لو الرقم بعت طلب لكورس تاني قبل وقت الانتظار. نفس الكورس سايبه للسيرفر
       عشان الطالب يسمع «طلبك موجود بالفعل» مش رسالة انتظار */
    check: function (phone, course) {
      var k = pk(phone);
      if (k.length < 10) return "";
      var rec = all()[k];
      if (!rec) return "";
      if (course && rec.c && String(rec.c) === String(course)) return "";
      var t = Number(rec.t || rec) || 0;
      if (!t) return "";
      var until = t + COOLDOWN_MIN * 60000;
      if (until <= Date.now()) return "";
      var mins = Math.ceil((until - Date.now()) / 60000);
      return "الرقم ده بعت طلب الساعة " + fmt(t) + "، ولسه فاضل " + mins +
        " دقيقة قبل ما تقدر تبعت طلب جديد. تقدر تبعت تاني بعد " + fmt(until) + ".";
    },

    mark: function (phone, course) {
      var k = pk(phone);
      if (k.length < 10) return;
      var o = all();
      o[k] = { t: Date.now(), c: String(course || "") };
      var cut = Date.now() - 7 * 24 * 3600 * 1000;
      Object.keys(o).forEach(function (x) {
        var tt = Number((o[x] && o[x].t) || o[x]) || 0;
        if (!tt || tt < cut) delete o[x];
      });
      save(o);
    }
  };
})();
