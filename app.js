const state={items:[],query:"",sections:new Set(),tags:new Set(),collapsed:new Set(),filterQuery:"",recent:false};
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function linkify(text){
  return esc(text).replace(/(https?:\/\/[^\s)]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>');
}
function counts(key){
  const m=new Map();
  state.items.forEach(i=>{
    const vals=key==="section"?[i.section]:(i.tags||[]);
    vals.forEach(v=>m.set(v,(m.get(v)||0)+1));
  });
  return [...m.entries()].sort((a,b)=>a[0].localeCompare(b[0]));
}
function visibleItems(){
  const q=state.query.trim().toLowerCase();
  return state.items.filter(i=>{
    if(state.sections.size&&!state.sections.has(i.section))return false;
    if(state.tags.size&&![...state.tags].every(t=>(i.tags||[]).includes(t)))return false;
    if(!q)return true;
    return [i.title,i.details,i.section,i.creator,...(i.tags||[])].join(" ").toLowerCase().includes(q);
  });
}
function renderSelected(){
  const chips=[
    ...[...state.sections].map(v=>({type:"section",v})),
    ...[...state.tags].map(v=>({type:"tag",v}))
  ];
  $("selected").innerHTML=chips.map(c=>
    `<button class="chip" data-remove="${c.type}" data-value="${esc(c.v)}">${esc(c.v)} <span aria-hidden="true">×</span></button>`
  ).join("");
  const n=chips.length;
  $("filterBadge").hidden=!n;
  $("filterBadge").textContent=n;
  $("applyFilters").textContent=`Show ${visibleItems().length} items`;
}
function render(){
  const items=visibleItems();
  $("meta").textContent=`${state.items.length} items · ${new Set(state.items.map(i=>i.section)).size} chapters`;
  if(!items.length){$("content").innerHTML='<p class="empty">Nothing matches.</p>';renderSelected();return;}
  if(state.recent){const list=items.slice().sort((a,b)=>String(b.sharedOn||"").localeCompare(String(a.sharedOn||"")));$("content").innerHTML=`<section class="section"><div class="section-head"><span class="section-num">00</span><span class="section-title">Recently added</span><span class="section-count">${list.length} items</span></div><div class="cards">${list.map(i=>`<article class="card"><h3>${esc(i.title)}</h3><div class="details">${linkify(i.details)}</div><div class="tags">${(i.tags||[]).map(t=>`<button class="tag" data-tag="${esc(t)}">${esc(t)}</button>`).join("")}</div><div class="source"><span>${esc(i.section)}</span><span>${esc(i.sharedOn||"")}</span>${i.creator?`<span>${esc(i.creator)}</span>`:""}${i.url?`<a href="${esc(i.url)}" target="_blank" rel="noopener">Source</a>`:""}<button class="share" data-share="${esc(i.title)}">Share</button></div></article>`).join("")}</div></section>`;renderSelected();return;}
  const groups=new Map();
  items.forEach(i=>{if(!groups.has(i.section))groups.set(i.section,[]);groups.get(i.section).push(i);});
  // Preserve first-appearance section order from data.json, sort within section.
  const order=[...new Set(state.items.map(i=>i.section))].filter(s=>groups.has(s));
  $("content").innerHTML=order.map((section,idx)=>{
    const list=groups.get(section).slice().sort((a,b)=>(a.sortOrder||0)-(b.sortOrder||0));
    const collapsed=state.collapsed.has(section);
    const cards=collapsed?"":`<div class="cards">${list.map(i=>`
      <article class="card">
        <h3>${esc(i.title)}</h3>
        <div class="details">${linkify(i.details)}</div>
        <div class="tags">${(i.tags||[]).map(t=>`<button class="tag" data-tag="${esc(t)}">${esc(t)}</button>`).join("")}</div>
        <div class="source">
          <span>${esc(i.sharedOn||"")}</span>
          ${i.creator?`<span>${esc(i.creator)}</span>`:""}
          ${i.url?`<a href="${esc(i.url)}" target="_blank" rel="noopener">Source</a>`:""}<button class="share" data-share="${esc(i.title)}">Share</button>
        </div>
      </article>`).join("")}</div>`;
    return `<section class="section">
      <button class="section-head" data-section="${esc(section)}" aria-expanded="${!collapsed}">
        <span class="section-num">${String(idx+1).padStart(2,"0")}</span>
        <span class="section-title">${esc(section)}</span>
        <span class="section-count">${list.length} ${list.length===1?"item":"items"}</span>
        <span class="section-toggle" aria-hidden="true">${collapsed?"+":"−"}</span>
      </button>${cards}
    </section>`;
  }).join("");
  renderSelected();
}
function renderFilters(){
  const q=state.filterQuery.trim().toLowerCase();
  const make=(entries,type,selected)=>entries
    .filter(([name])=>!q||name.toLowerCase().includes(q))
    .map(([name,count])=>`<button class="filter-option" data-filter="${type}" data-value="${esc(name)}" aria-pressed="${selected.has(name)}">${esc(name)}<small>${count}</small></button>`)
    .join("")||'<span class="empty">No matches.</span>';
  $("sectionFilters").innerHTML=make(counts("section"),"section",state.sections);
  $("tagFilters").innerHTML=make(counts("tag"),"tag",state.tags);
  renderSelected();
}
function openSheet(){renderFilters();$("sheet").hidden=false;$("sheetBackdrop").hidden=false;document.body.style.overflow="hidden";$("filterSearch").focus();}
function closeSheet(){$("sheet").hidden=true;$("sheetBackdrop").hidden=true;document.body.style.overflow="";}

$("search").addEventListener("input",e=>{state.query=e.target.value;render();});
$("filterBtn").addEventListener("click",openSheet);
$("sheetClose").addEventListener("click",closeSheet);
$("sheetBackdrop").addEventListener("click",closeSheet);
$("applyFilters").addEventListener("click",closeSheet);
$("clearFilters").addEventListener("click",()=>{state.sections.clear();state.tags.clear();renderFilters();render();});
$("filterSearch").addEventListener("input",e=>{state.filterQuery=e.target.value;renderFilters();});
$("recentBtn").addEventListener("click",()=>{state.recent=!state.recent;$("recentBtn").textContent=state.recent?"By chapter":"Recently added";render();});
$("expandAll").addEventListener("click",()=>{state.collapsed.clear();render();});
$("collapseAll").addEventListener("click",()=>{state.collapsed=new Set(state.items.map(i=>i.section));const day=Math.floor(Date.now()/86400000);const d=state.items[day%state.items.length];if(d){const el=$("daily");el.hidden=false;el.innerHTML=`<p class="daily-kicker">Today · ${new Date().toLocaleDateString(undefined,{month:"long",day:"numeric",year:"numeric"})}</p><h2>${esc(d.title)}</h2><p class="daily-chapter">${esc(d.section)} · Added ${esc(d.sharedOn||"")}</p><div class="details">${linkify(d.details)}</div><button class="share" data-share="${esc(d.title)}">Share</button>`;}render();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("sheet").hidden)closeSheet();});
document.addEventListener("click",e=>{
  const head=e.target.closest("[data-section]");
  if(head){const s=head.dataset.section;state.collapsed.has(s)?state.collapsed.delete(s):state.collapsed.add(s);render();return;}
  const share=e.target.closest("[data-share]");
  if(share){const i=state.items.find(x=>x.title===share.dataset.share);if(i){const text=`${i.title}\n${i.section}\n\n${i.details}${i.url?`\n\nSource: ${i.url}`:""}`;if(navigator.share){navigator.share({title:i.title,text}).catch(()=>{});}else{navigator.clipboard&&navigator.clipboard.writeText(text);share.textContent="Copied";setTimeout(()=>share.textContent="Share",1500);}}return;}
  const tag=e.target.closest("[data-tag]");
  if(tag){state.tags.add(tag.dataset.tag);render();window.scrollTo({top:0});return;}
  const remove=e.target.closest("[data-remove]");
  if(remove){(remove.dataset.remove==="section"?state.sections:state.tags).delete(remove.dataset.value);render();return;}
  const opt=e.target.closest("[data-filter]");
  if(opt){
    const set=opt.dataset.filter==="section"?state.sections:state.tags;
    set.has(opt.dataset.value)?set.delete(opt.dataset.value):set.add(opt.dataset.value);
    renderFilters();render();
  }
});

fetch("data.json")
  .then(r=>{if(!r.ok)throw new Error(r.status);return r.json();})
  .then(data=>{state.items=data.items||[];state.collapsed=new Set(state.items.map(i=>i.section));const day=Math.floor(Date.now()/86400000);const d=state.items[day%state.items.length];if(d){const el=$("daily");el.hidden=false;el.innerHTML=`<p class="daily-kicker">Today · ${new Date().toLocaleDateString(undefined,{month:"long",day:"numeric",year:"numeric"})}</p><h2>${esc(d.title)}</h2><p class="daily-chapter">${esc(d.section)} · Added ${esc(d.sharedOn||"")}</p><div class="details">${linkify(d.details)}</div><button class="share" data-share="${esc(d.title)}">Share</button>`;}render();})
  .catch(()=>{$("content").innerHTML='<p class="empty">Could not load data.json. Serve this folder over HTTP, not file://.</p>';});

if("serviceWorker" in navigator){navigator.serviceWorker.register("sw.js").catch(()=>{});}
