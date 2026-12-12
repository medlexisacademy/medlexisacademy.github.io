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
  var ICONS = {"facebook": "<svg viewBox=\"0 0 24 24\"><defs><linearGradient id=\"mfb\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#63b0ff\"/><stop offset=\"1\" stop-color=\"#1877f2\"/></linearGradient></defs><rect x=\"1\" y=\"1\" width=\"22\" height=\"22\" rx=\"6.5\" fill=\"url(#mfb)\"/><path d=\"M15.9 12.7h-2.5V21h-3.1v-8.3H8.5V10h1.8V8.4c0-2.3 1.1-3.6 3.6-3.6h1.9v2.6h-1.2c-.8 0-.9.3-.9 1V10h2.3z\" fill=\"#fff\"/></svg>", "instagram": "<svg viewBox=\"0 0 24 24\"><defs><linearGradient id=\"mig\" x1=\"0\" y1=\"1\" x2=\"1\" y2=\"0\"><stop offset=\"0\" stop-color=\"#feda75\"/><stop offset=\".35\" stop-color=\"#fa7e1e\"/><stop offset=\".65\" stop-color=\"#d62976\"/><stop offset=\"1\" stop-color=\"#962fbf\"/></linearGradient></defs><rect x=\"1\" y=\"1\" width=\"22\" height=\"22\" rx=\"7\" fill=\"url(#mig)\"/><rect x=\"5.4\" y=\"5.4\" width=\"13.2\" height=\"13.2\" rx=\"4.2\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.7\"/><circle cx=\"12\" cy=\"12\" r=\"3.3\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.7\"/><circle cx=\"16.6\" cy=\"7.5\" r=\"1.1\" fill=\"#fff\"/></svg>", "tiktok": "<svg viewBox=\"0 0 24 24\"><defs><linearGradient id=\"mtt\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#2b2b2b\"/><stop offset=\"1\" stop-color=\"#000\"/></linearGradient></defs><rect x=\"1\" y=\"1\" width=\"22\" height=\"22\" rx=\"6.5\" fill=\"url(#mtt)\"/><path d=\"M15.2 5.4h1.9c.2 1.6 1.2 2.7 2.9 2.9v2c-1.1 0-2.1-.3-2.9-.9v4.7c0 2.7-2 4.6-4.6 4.6-2.4 0-4.3-1.9-4.3-4.3 0-2.5 2.1-4.5 4.7-4.2v2.1c-.3-.1-.6-.1-.9-.1-1.3 0-2.3 1-2.3 2.2 0 1.3 1 2.3 2.3 2.3 1.4 0 2.3-1 2.3-2.4z\" fill=\"#fff\"/></svg>", "linkedin": "<svg viewBox=\"0 0 24 24\"><defs><linearGradient id=\"mli\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#3aa3e0\"/><stop offset=\"1\" stop-color=\"#0a66c2\"/></linearGradient></defs><rect x=\"1\" y=\"1\" width=\"22\" height=\"22\" rx=\"5\" fill=\"url(#mli)\"/><path d=\"M6.4 9.6h2.4V18H6.4zM7.6 5.6a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8zM10.6 9.6h2.3v1.1c.4-.7 1.3-1.3 2.5-1.3 2 0 2.9 1.2 2.9 3.4V18h-2.4v-4.4c0-1.1-.4-1.7-1.3-1.7-.9 0-1.6.6-1.6 1.8V18h-2.4z\" fill=\"#fff\"/></svg>", "youtube": "<svg viewBox=\"0 0 24 24\"><defs><linearGradient id=\"myt\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ff5a5a\"/><stop offset=\"1\" stop-color=\"#d90000\"/></linearGradient></defs><rect x=\"1\" y=\"4\" width=\"22\" height=\"16\" rx=\"5\" fill=\"url(#myt)\"/><path d=\"M10.2 8.6 16 12l-5.8 3.4z\" fill=\"#fff\"/></svg>", "gmail": "<svg viewBox=\"0 0 24 24\"><rect x=\"1.6\" y=\"4.6\" width=\"20.8\" height=\"14.8\" rx=\"2.6\" fill=\"#fff\" stroke=\"#e3e3e3\" stroke-width=\".7\"/><path d=\"M2.4 6.1v11.6h3.2V9.4z\" fill=\"#4285f4\"/><path d=\"M21.6 6.1v11.6h-3.2V9.4z\" fill=\"#34a853\"/><path d=\"M2.4 6.1 12 13.6l9.6-7.5V5.2c0-.4-.5-.7-.9-.4L12 11.3 3.3 4.8c-.4-.3-.9 0-.9.4z\" fill=\"#ea4335\"/></svg>", "support": "<svg viewBox=\"0 0 24 24\"><defs><linearGradient id=\"msup\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#f2554f\"/><stop offset=\"1\" stop-color=\"#c01818\"/></linearGradient></defs><circle cx=\"12\" cy=\"12\" r=\"10.6\" fill=\"url(#msup)\"/><circle cx=\"12\" cy=\"9.4\" r=\"2.9\" fill=\"#fff\"/><path d=\"M6.2 13.4v-1.6a5.8 5.8 0 0 1 11.6 0v1.6\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.7\"/><rect x=\"5\" y=\"13.2\" width=\"2.1\" height=\"4.2\" rx=\"1\" fill=\"#fff\"/><rect x=\"16.9\" y=\"13.2\" width=\"2.1\" height=\"4.2\" rx=\"1\" fill=\"#fff\"/><path d=\"M17.9 17.4v.7a2.4 2.4 0 0 1-2.4 2.4h-1.9\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.6\"/><circle cx=\"12.9\" cy=\"20.5\" r=\"1.1\" fill=\"#fff\"/></svg>", "whatsapp": "<svg viewBox=\"0 0 24 24\"><defs><linearGradient id=\"mwa\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#5ff08a\"/><stop offset=\"1\" stop-color=\"#1faa53\"/></linearGradient></defs><circle cx=\"12\" cy=\"12\" r=\"10.6\" fill=\"url(#mwa)\"/><path d=\"M12 5.2a6.8 6.8 0 0 0-5.8 10.3l-.9 3.3 3.4-.9A6.8 6.8 0 1 0 12 5.2zm0 1.5a5.3 5.3 0 0 1 0 10.6 5.2 5.2 0 0 1-2.7-.8l-.3-.2-1.9.5.5-1.8-.2-.3A5.3 5.3 0 0 1 12 6.7zm-1.8 2.4c-.2 0-.4.1-.5.3-.2.2-.5.6-.5 1.2 0 .7.5 1.4.6 1.5.1.2 1 1.6 2.5 2.2 1.2.5 1.5.4 1.8.4.3 0 .8-.4 1-.7.1-.4.1-.7.1-.7l-.4-.2c-.2-.1-.8-.4-.9-.4-.1-.1-.2-.1-.3.1l-.4.5c-.1.1-.1.2-.3.1-.1-.1-.6-.2-1.2-.8-.4-.4-.7-.9-.8-1.1-.1-.1 0-.2.1-.3l.2-.3c.1-.1.1-.2.1-.3v-.3l-.4-1c-.1-.2-.2-.2-.3-.2z\" fill=\"#fff\"/></svg>", "pay": "<svg viewBox=\"0 0 24 24\"><defs><linearGradient id=\"mpay\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#f2554f\"/><stop offset=\"1\" stop-color=\"#b81313\"/></linearGradient><linearGradient id=\"mmny\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6ee68f\"/><stop offset=\"1\" stop-color=\"#189c46\"/></linearGradient></defs><rect x=\"2.2\" y=\"7.4\" width=\"19.6\" height=\"12.4\" rx=\"2.8\" fill=\"url(#mpay)\"/><path d=\"M2.2 11h19.6\" stroke=\"#8f0f0f\" stroke-width=\"1.4\" opacity=\".55\"/><rect x=\"6.4\" y=\"3.2\" width=\"8.2\" height=\"5\" rx=\"1.2\" fill=\"url(#mmny)\" transform=\"rotate(-12 10.5 5.7)\"/><rect x=\"10.2\" y=\"12.6\" width=\"9.2\" height=\"5\" rx=\"1.2\" fill=\"url(#mmny)\"/><path d=\"M12.4 14.4h4.6M12.4 16.2h3.2\" stroke=\"#0c6b30\" stroke-width=\"1\" opacity=\".7\"/></svg>"};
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
