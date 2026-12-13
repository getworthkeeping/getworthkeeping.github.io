const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const linkify=t=>esc(t).replace(/(https?:\/\/[^\s)]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>');
const SYNTH={
"Self Improvement":"The centre of the collection. Become consistent first: body, mind, appearance, speech, money, and drama are treated as one system, then keep learning the mental models underneath it, game theory, biases, consumption, nations, art, and statistics.",
"Money":"Money is handled as allocation, not income alone. Split every inflow before spending, protect the long term share, and treat forecasts as forecasts, never facts.",
"Jobs and Career":"Career leverage comes from reaching the person, not only the posting. Tools can help find that route, but paid shortcuts stay labelled as advertisements.",
"AI and Tech Tools":"Use free, official, and open tools first. Learn agents from the source, read repositories faster, and turn code into context instead of guessing.",
"Spirituality and Routine":"Inner steadiness is daily practice: exact words, clean intent, and ending the day without master or servant, success or failure owning the mind.",
"Movies and Series to Watch":"Watch complete stories first. Short, finished, and true beats long, cancelled, and unresolved, unless the long commitment is chosen on purpose.",
"Puzzles and Logic":"Binary thinking solves scale: ten strips, one thousand bottles, one answer hidden in the pattern of red."
};
fetch("data.json").then(r=>r.json()).then(data=>{
 const items=data.items||[];
 const chapters=[...new Set(items.map(i=>i.section))];
 document.getElementById("reportMeta").textContent=`${items.length} essentials · ${chapters.length} chapters · Updated ${new Date().toLocaleDateString(undefined,{month:"long",day:"numeric",year:"numeric"})}`;
 const tags=[...new Set(items.flatMap(i=>i.tags||[]))];
 document.getElementById("report").innerHTML=`
 <section class="report-lead"><p>Read together, this is not a pile of reels. It is an operating system in chapters: improve the person, allocate the money, reach the opportunity, use the tools, steady the mind, choose stories well, and think in patterns. Self Improvement leads because every other chapter compounds from it.</p>
 <p>The through line is consistency with verification. Habits repeat daily, money splits every paycheck, learning runs thirty days, forecasts get fact checked, links go to official sources, and unfinished series get skipped. Keep what is complete, useful, and true enough to act on.</p></section>
 ${chapters.map((ch,idx)=>{const list=items.filter(i=>i.section===ch);return `<section class="section report-section"><button class="section-head" data-report-section="${esc(ch)}" aria-expanded="false"><span class="section-num">${String(idx+1).padStart(2,"0")}</span><span class="section-title">${esc(ch)}</span><span class="section-count">${list.length} items</span><span class="section-toggle" aria-hidden="true">+</span></button><div class="report-body" hidden>
 <p class="report-synth">${esc(SYNTH[ch]||"New chapter, kept because it earned its place.")}</p>
 ${list.map(i=>`<article class="report-item"><h3>${esc(i.title)}</h3><div class="details">${linkify(i.details)}</div><div class="tags">${(i.tags||[]).map(t=>`<span class="tag">${esc(t)}</span>`).join("")}</div></article>`).join("")}
 </div></section>`}).join("")}
 <section class="section report-section"><button class="section-head" data-report-section="closing" aria-expanded="false"><span class="section-num">∞</span><span class="section-title">What it all asks of you</span><span class="section-toggle" aria-hidden="true">+</span></button><div class="report-body" hidden>
 <p class="report-synth">Do the daily things, split the money, learn the models, verify the claim, finish what you start, and keep only what still deserves keeping. ${tags.length} tags, ${items.length} essentials, one standard: retained because it helps.</p></div></section>`;
}).catch(()=>{document.getElementById("report").innerHTML='<p class="empty">Could not load.</p>'});
if("serviceWorker" in navigator){navigator.serviceWorker.register("sw.js").catch(()=>{});}

let hits=[],hitIdx=-1;
function setSection(sec,open){const b=sec.querySelector(".report-body"),h=sec.querySelector(".section-head"),t=sec.querySelector(".section-toggle");if(!b)return;b.hidden=!open;h.setAttribute("aria-expanded",open);if(t)t.textContent=open?"−":"+";}
document.addEventListener("click",e=>{const h=e.target.closest("[data-report-section]");if(h){const sec=h.closest(".report-section");setSection(sec,sec.querySelector(".report-body").hidden);}});
const expandBtn=document.getElementById("reportExpand"),collapseBtn=document.getElementById("reportCollapse"),nextBtn=document.getElementById("reportNext"),searchInput=document.getElementById("reportSearch"),hitsEl=document.getElementById("reportHits");
if(expandBtn)expandBtn.onclick=()=>document.querySelectorAll(".report-section").forEach(s=>setSection(s,true));
if(collapseBtn)collapseBtn.onclick=()=>document.querySelectorAll(".report-section").forEach(s=>setSection(s,false));
function clearMarks(){document.querySelectorAll("mark.report-hit").forEach(m=>m.replaceWith(document.createTextNode(m.textContent)));hits=[];hitIdx=-1;}
function doSearch(){clearMarks();const q=searchInput.value.trim();if(q.length<2){hitsEl.textContent="";return;}
 document.querySelectorAll(".report-section").forEach(sec=>{if(sec.textContent.toLowerCase().includes(q.toLowerCase()))setSection(sec,true);});
 const walker=document.createTreeWalker(document.getElementById("report"),NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest("script,style,mark")?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
 const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 const re=new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"gi");
 nodes.forEach(n=>{if(!re.test(n.textContent))return;re.lastIndex=0;const frag=document.createDocumentFragment();let last=0,m;while((m=re.exec(n.textContent))){frag.append(document.createTextNode(n.textContent.slice(last,m.index)));const mark=document.createElement("mark");mark.className="report-hit";mark.textContent=m[0];frag.append(mark);hits.push(mark);last=m.index+m[0].length;}frag.append(document.createTextNode(n.textContent.slice(last)));n.replaceWith(frag);});
 hitsEl.textContent=hits.length?`${hits.length} found`:"No matches";if(!hits.length)window.scrollTo({top:0,behavior:"instant"});
 if(hits.length)goHit(0);
}
function goHit(i){if(!hits.length)return;hitIdx=(i+hits.length)%hits.length;hits.forEach((h,j)=>h.classList.toggle("current",j===hitIdx));hits[hitIdx].scrollIntoView({behavior:"smooth",block:"center"});hitsEl.textContent=`${hitIdx+1} of ${hits.length}`;}
if(searchInput){let timer;searchInput.addEventListener("input",()=>{clearTimeout(timer);timer=setTimeout(doSearch,250);});searchInput.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();hits.length?goHit(hitIdx+1):doSearch();}});}
if(nextBtn)nextBtn.onclick=()=>goHit(hitIdx+1);
