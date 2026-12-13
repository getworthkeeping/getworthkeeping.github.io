(function(){
 const bar=document.querySelector(".toolbar"); if(!bar||!window.visualViewport) return;
 let raf=0;
 function place(){
  cancelAnimationFrame(raf);
  raf=requestAnimationFrame(()=>{
   if(window.innerWidth>760){bar.style.bottom="";return;}
   const focused=bar.contains(document.activeElement);
   const covered=window.innerHeight-window.visualViewport.height;
   const keyboard=focused&&covered>120?covered:0;
   bar.style.bottom=(keyboard+12)+"px";
  });
 }
 visualViewport.addEventListener("resize",place);
 window.addEventListener("orientationchange",place);
 document.addEventListener("focusin",place);
 document.addEventListener("focusout",()=>setTimeout(place,80));
 place();
})();
