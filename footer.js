/* فوتر موحّد لكل صفحات الموقع — مصدر واحد، مينفعش يتفرّق تاني */
(function () {
  var FB = "https://www.facebook.com/profile.php?id=100064192116522";
  var COURSES = [
    ["/s/medical-translation/course.html", "كورس الترجمة الطبية"],
    ["/s/interpreting/details.html", "كورس الترجمة الفورية"],
    ["/s/kids-english/index.html", "تأسيس الإنجليزي"],
    ["/s/conversation/index.html", "كورس المحادثة"],
    ["/s/arabic-foreigners/index.html", "تأهيل الأعاجم"]
  ];
  var ICONS = {""};
  function icon(k){ return ICONS[k]; }
  var ROWA = [["facebook","فيسبوك",FB,"_blank"],["instagram","إنستجرام","#",""],["tiktok","تيك توك","#",""],["linkedin","لينكدإن","#",""],["youtube","قناة الفيديو","#",""],["gmail","medlexisacademy@gmail.com","mailto:medlexisacademy@gmail.com",""]];
  var ROWB = [["support","الدعم الفني","/support.html",""],["whatsapp","واتساب الإدارة","https://wa.me/201289499878","_blank"],["pay","الدفع","/payment.html",""]];
  function anchor(item, extra){
    var k=item[0], t=item[1], h=item[2], tg=item[3];
    var ds = (["facebook","instagram","tiktok","linkedin","youtube"].indexOf(k)>=0) ? 'data-soc="'+k+'"' : 'data-mdx="'+k+'"';
    return '<a class="soc '+extra+'" '+ds+' aria-label="'+t+'" title="'+t+'" href="'+h+'"'+(tg?' target="'+tg+'" rel="noopener"':'')+'>'+icon(k)+'</a>';
  }
  var html =
    '<div class="wrap">' +
      '<div class="foot-brand"><strong>أكاديمية ميدليكسيس</strong><span class="brand-en">Medlexis Academy</span></div>' +
      '<ul class="foot-links foot-courses">' + COURSES.map(function(c){ return '<li><a href="'+c[0]+'">'+c[1]+'</a></li>'; }).join('') + '</ul>' +
      '<div class="foot-iconwrap">' +
        '<div class="soc-row foot-icons row-a" aria-label="حسابات الأكاديمية">' + ROWA.map(function(i){return anchor(i,'');}).join('') + '</div>' +
        '<div class="soc-row foot-icons row-b" aria-label="التواصل والدفع">' + ROWB.map(function(i){return anchor(i,'foot-ico');}).join('') + '</div>' +
      '</div>' +
      '<p class="foot-note">© <span data-year>2026</span> أكاديمية ميدليكسيس. جميع الحقوق محفوظة.</p>' +
    '</div>';
  function render(){
    var f = document.querySelector("footer");
    if (!f) { f = document.createElement("footer"); document.body.appendChild(f); }
    if (f.getAttribute("data-mdx-footer") === "1") return;
    f.innerHTML = html;
    f.setAttribute("data-mdx-footer","1");
    if (window.MDX_SOCIAL) {
      var map = window.MDX_SOCIAL || {};
      f.querySelectorAll("[data-soc]").forEach(function(a){
        var u = map[a.getAttribute("data-soc")];
        if (u) { a.setAttribute("href", u); a.setAttribute("target","_blank"); a.setAttribute("rel","noopener"); }
      });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render); else render();
})();
