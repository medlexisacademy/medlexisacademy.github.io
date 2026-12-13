/* جدول محاضرات الكورس على صفحة اللايف */
(function () {
  var API = "https://script.google.com/macros/s/AKfycbxrle0Rpx9pDVc9OVGadc9gTUtUUG8aC8xdd3AOErvmN3Cib_4huSmyPnnU2Amr-Ptc/exec";
  var m = location.pathname.match(/\/s\/([a-z0-9-]+)\//);
  var course = m ? m[1] : "course";
  function esc(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
  function fmt(iso){
    try { var d=new Date(iso); return d.toLocaleDateString("ar-EG",{weekday:"short",day:"numeric",month:"long"})+" — "+d.toLocaleTimeString("ar-EG",{hour:"2-digit",minute:"2-digit"}); }
    catch(e){ return String(iso||""); }
  }
  function go(){
    var box=document.getElementById("lg-sched"); if(!box) return;
    fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:"schedule",data:{subject:course}})})
    .then(function(r){return r.json();})
    .then(function(res){
      var list=(res&&(res.sessions||res.list))||[];
      if(!list.length){ box.innerHTML='<p class="muted">الجدول لسه ما اتنشرش. كلّمنا على واتساب لو قرب ميعاد المحاضرة.</p>'; return; }
      var rows=list.map(function(x){
        return '<tr><td>'+esc(fmt(x.starts_at||x.start||""))+'</td><td>'+esc(x.title||x.name||"")+'</td><td>'+esc(x.teacher||"")+'</td></tr>';
      }).join("");
      box.innerHTML='<table style="width:100%;border-collapse:collapse;font-size:12.5px;"><thead><tr><th style="text-align:right;padding:6px;border-bottom:1px solid #dbe6f2;">الميعاد</th><th style="text-align:right;padding:6px;border-bottom:1px solid #dbe6f2;">المحاضرة</th><th style="text-align:right;padding:6px;border-bottom:1px solid #dbe6f2;">المدرّس</th></tr></thead><tbody>'+rows+'</tbody></table>';
    }).catch(function(){ box.innerHTML='<p class="muted">الجدول مش راضي يحمّل دلوقتي. جرّب تحديث الصفحة.</p>'; });
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",go); else go();
})();
