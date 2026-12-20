/* تنبيه الدفع — بانر مشترك فوق الفوتر في كل الصفحات */
(function () {
  function payCourse(){ try { var m=(location.pathname.match(/\/s\/([a-z0-9-]+)\//)||[])[1]; return m ? ('?c=' + m) : ''; } catch(e){ return ''; } }
  if (document.getElementById("mdx-paywarn")) return;
  if (/\/payment\.html$/.test(location.pathname)) return;
  var base = "/";
  var box = document.createElement("div");
  box.id = "mdx-paywarn";
  box.className = "pay-banner";
  box.setAttribute("role", "note");
  box.innerHTML =
    '<div class="pb-in"><svg class="pb-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.2 21.3 19.4a1.2 1.2 0 0 1-1 1.8H3.7a1.2 1.2 0 0 1-1-1.8z" fill="#e11d1d"/><path d="M12 9v4.6" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17" r="1.15" fill="#fff"/></svg>' +
    '<span class="pb-txt">حرصًا على أموالك، لا يتم دفع أي مبلغ للكورس إلا من ' +
    '<a class="pb-here" href="' + base + 'pay.html' + payCourse() + '">هنا</a>' +
    '، موقع الأكاديمية، أو من الأرقام الموجودة في موقع الأكاديمية فقط.</span></div>';
  var f = document.querySelector("footer");
  var tgt = null;
  if (/\/booking\.html$/.test(location.pathname)) {
    var fromEl = document.getElementById("b-from");
    var card = fromEl && fromEl.closest ? fromEl.closest(".card") : null;
    if (card && card.parentNode) tgt = card;
  }
  if (tgt) tgt.parentNode.insertBefore(box, tgt);
  else if (f && f.parentNode) f.parentNode.insertBefore(box, f);
  else document.body.appendChild(box);
})();
