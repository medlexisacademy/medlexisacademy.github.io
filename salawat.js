/* تذكير هادي بأذكار — تحت شمال، ٥ ثواني، وبيرجع بعد دقيقة بذكر تاني */
(function () {
  var ITEMS = [
    { t: "سبحان الله وبحمده", m: "مئة مرة في اليوم تُحَطّ بها الخطايا", s: "البخاري ٦٤٠٥ · مسلم ٢٦٩٤" },
    { t: "سبحان الله العظيم", m: "كلمتان خفيفتان على اللسان، ثقيلتان في الميزان", s: "البخاري ٦٦٨٢" },
    { t: "الحمد لله", m: "تملأ الميزان", s: "مسلم ٢٢٣" },
    { t: "لا حول ولا قوة إلا بالله", m: "كنز من كنوز الجنة", s: "البخاري ٦٣٨٤" },
    { t: "أستغفر الله وأتوب إليه", m: "كان النبي ﷺ يقولها في اليوم أكثر من سبعين مرة", s: "البخاري ٦٣٠٧" },
    { t: "لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير", m: "مئة مرة في اليوم تعدل عشر رقاب", s: "البخاري ٣٢٩٣" },
    { t: "سبحان الله والحمد لله ولا إله إلا الله والله أكبر", m: "أحب الكلام إلى الله أربع", s: "مسلم ٢٦٩٥" },
    { t: "سبحان الله وبحمده، عدد خلقه، ورضا نفسه، وزنة عرشه، ومداد كلماته", m: "كلمات لو وُزنت بما قالته من الذكر لرجحت", s: "مسلم ٢٧٢٦" },
    { t: "اللهم صل وسلم وبارك على سيدنا محمد", m: "من صلّى عليه صلاة صلّى الله عليه بها عشرًا", s: "مسلم ٤٠٨" }
  ];
  var KEY = "mdx-dhikr-i";
  var box = null, tShow = null, tHide = null;

  function nextIndex() {
    var i = 0;
    try { i = Number(localStorage.getItem(KEY) || 0); } catch (e) { i = 0; }
    var n = (i + 1) % ITEMS.length;
    try { localStorage.setItem(KEY, String(n)); } catch (e) {}
    return n;
  }

  function build() {
    if (box) return box;
    var st = document.createElement("style");
    st.textContent = "#mdx-dhikr{position:fixed;left:12px;bottom:14px;z-index:60;max-width:min(80vw,300px);background:#fff;" +
      "border:1px solid #cfdcea;border-radius:14px;box-shadow:0 10px 26px -16px rgba(13,47,79,.55);padding:9px 12px;" +
      "font-family:system-ui,-apple-system,'Segoe UI',Tahoma,sans-serif;text-align:right;pointer-events:none;" +
      "opacity:0;transform:translateY(8px);transition:opacity .4s ease, transform .4s ease}" +
      "#mdx-dhikr.on{opacity:1;transform:translateY(0)}" +
      "#mdx-dhikr .d1{display:block;font-size:12.5px;font-weight:800;color:#1d5fd0;line-height:1.7}" +
      "#mdx-dhikr .d2{display:block;font-size:11px;color:#0d2f4f;margin-top:3px;line-height:1.6}" +
      "#mdx-dhikr .d3{display:block;font-size:9.5px;color:#8aa0b6;margin-top:4px}" +
      "@media print{#mdx-dhikr{display:none}}";
    document.head.appendChild(st);
    box = document.createElement("div");
    box.id = "mdx-dhikr";
    box.setAttribute("role", "note");
    document.body.appendChild(box);
    return box;
  }

  function show() {
    var ae = document.activeElement;
    if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) { tShow = setTimeout(show, 30000); return; }
    var it = ITEMS[nextIndex()];
    build();
    box.innerHTML = '<span class="d1">' + it.t + '</span><span class="d2">' + it.m + '</span><span class="d3">' + it.s + '</span>';
    box.classList.add("on");
    tHide = setTimeout(function () { box.classList.remove("on"); }, 5000);
    tShow = setTimeout(show, 50000);
  }

  function start() { tShow = setTimeout(show, 12000); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
