/* 글자 크기 단추: 보통, 크게, 아주 크게. 고른 크기는 이 브라우저에 저장해 다른 쪽에서도 이어진다.
   머리글(head)에서 먼저 불러 첫 화면이 그려지기 전에 크기를 정한다. */
(function(){
  var KEY = "pentech-fs", SIZES = ["normal", "large", "xl"];
  function saved(){
    try { var v = localStorage.getItem(KEY); return SIZES.indexOf(v) >= 0 ? v : "normal"; }
    catch(e){ return "normal"; }
  }
  function apply(v){
    document.documentElement.setAttribute("data-fs", v);
    var b = document.querySelectorAll("[data-fs-set]");
    for(var i = 0; i < b.length; i++){ b[i].setAttribute("aria-pressed", String(b[i].getAttribute("data-fs-set") === v)); }
  }
  apply(saved());
  document.addEventListener("DOMContentLoaded", function(){ apply(saved()); });
  document.addEventListener("click", function(e){
    var t = e.target.closest ? e.target.closest("[data-fs-set]") : null;
    if(!t) return;
    var v = t.getAttribute("data-fs-set");
    if(SIZES.indexOf(v) < 0) return;
    try { localStorage.setItem(KEY, v); } catch(err){}
    apply(v);
  });
})();
