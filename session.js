/* أكاديمية ميدليكسيس — جلسة الطالب على كل الصفحات */
(function () {
  var KEY = "mdx_stu", KEY2 = "mdx-stu";
  function read() {
    try {
      var a = JSON.parse(localStorage.getItem(KEY) || "null");
      if (a && a.serial) return a;
      var b = JSON.parse(localStorage.getItem(KEY2) || "null");
      return (b && b.serial) ? b : null;
    } catch (e) { return null; }
  }
  window.MDX_SESSION = {
    get: read,
    set: function (o) {
      var v = JSON.stringify(o || {});
      try { localStorage.setItem(KEY, v); localStorage.setItem(KEY2, v); } catch (e) {}
    },
    clear: function () { try { localStorage.removeItem(KEY); localStorage.removeItem(KEY2); } catch (e) {} },
    signedIn: function () { var s = read(); return !!(s && s.serial && s.code); }
  };
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function bar() {
    var s = read();
    if (!s || !s.serial) return;
    var head = document.querySelector(".site-head");
    if (!head || document.getElementById("mdx-out")) return;
    var d = document.createElement("div");
    d.className = "sess-bar";
    d.innerHTML = '<span class="sess-name">' + esc(s.name || s.serial) + '</span>' +
      '<a href="#" id="mdx-out" class="sess-out">تسجيل خروج</a>';
    head.appendChild(d);
    document.getElementById("mdx-out").addEventListener("click", function (e) {
      e.preventDefault();
      window.MDX_SESSION.clear();
      location.reload();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bar);
  else bar();
})();
