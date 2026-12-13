(function(){
 const bar=document.querySelector(".toolbar"); if(!bar||!window.visualViewport) return;
 function place(){
  if(window.innerWidth>760){bar.style.bottom="";return;}
  const vv=window.visualViewport;
  const keyboard=Math.max(0,window.innerHeight-(vv.height+vv.offsetTop));
  bar.style.bottom=(keyboard+12)+"px";
 }
 visualViewport.addEventListener("resize",place);
 visualViewport.addEventListener("scroll",place);
 window.addEventListener("resize",place);
 document.addEventListener("focusin",()=>setTimeout(place,50));
 document.addEventListener("focusout",()=>setTimeout(place,50));
 place();
})();
