/* أكاديمية ميدليكسيس — حفظ رقم الطلب وتذكّره */
(function () {
  var K = 'mdx-serial';
  window.mdxSaveSerial = function (s) { try { s = String(s || '').trim().toUpperCase(); if (s) localStorage.setItem(K, s); } catch (e) {} };
  window.mdxGetSerial = function () { try { return localStorage.getItem(K) || ''; } catch (e) { return ''; } };
  function fill() {
    var v = window.mdxGetSerial();
    if (!v) return;
    var ids = ['p-serial', 's-serial', 'a-serial'];
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (el && !el.value) el.value = v;
    }
    var named = document.querySelectorAll('input[name="serial"]');
    for (var j = 0; j < named.length; j++) { if (!named[j].value) named[j].value = v; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill();
})();
