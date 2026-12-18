const state={items:[],query:"",sections:new Set(),tags:new Set(),collapsed:new Set(),filterQuery:"",recent:false};
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function linkify(text){
  return esc(text).replace(/(https?:\/\/[^\s)]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>');
}

function formatDetails(text){
  let raw=String(text??"").trim();
  // Split inline numbered lists onto their own lines, per line only,
  // and only when the numbers form a real sequence (1,2,3 or 10,9,8)
  raw=raw.split("\n").map(line=>{
    const marks=[...line.matchAll(/(?:^|\s)(\d{1,2})[.)]\s+(?=[A-Z(])/g)];
    if(marks.length<2)return line;
    const nums=marks.map(m=>Number(m[1]));
    const seq=nums.every((n,i)=>i===0||n===nums[i-1]+1||n===nums[i-1]-1);
    if(!seq)return line;
    return line.replace(/\s+(?=\d{1,2}[.)]\s+[A-Z(])/g,"\n");
  }).join("\n");
  const lines=raw.split(/\n+/).map(s=>s.trim()).filter(Boolean);
  let html="",list=null;
  const closeList=()=>{if(list){html+=list==="ol"?"</ol>":"</ul>";list=null;}};
  const inline=s=>{
    let t=esc(s);
    t=t.replace(/(https?:\/\/[^\s)]+)/g,(u)=>`<a href="${u}" target="_blank" rel="noopener">${/youtube|youtu\.be/.test(u)?"Watch":"Open link"} ↗</a>`);
    // Bold a short leading label: "Daily wear: ..." / "Ignore: ..."
    t=t.replace(/^([^:<]{2,48}):\s+/,(m,label)=>{
      if(/[.!?]/.test(label))return m;
      return `<strong>${label}:</strong> `;
    });
    return t;
  };
  for(const line of lines){
    const num=line.match(/^(\d{1,2})[.)]\s+(.*)$/);
    const bul=line.match(/^[-•]\s+(.*)$/);
    if(num){if(list!=="ol"){closeList();html+='<ol class="d-list">';list="ol";}html+=`<li value="${num[1]}">${inline(num[2])}</li>`;continue;}
    if(bul){if(list!=="ul"){closeList();html+='<ul class="d-list">';list="ul";}html+=`<li>${inline(bul[1])}</li>`;continue;}
    closeList();
    if(line.length<=64&&/:$/.test(line)){html+=`<h4 class="d-head">${esc(line.replace(/:$/,""))}</h4>`;continue;}
    // Long paragraphs: break into readable chunks of about 2 sentences
    if(line.length>430){
      const sentences=line.match(/[^.!?]+[.!?]+["']?\s*/g)||[line];
      let chunk="";
      for(const s of sentences){
        chunk+=s;
        if(chunk.length>300){html+=`<p>${inline(chunk.trim())}</p>`;chunk="";}
      }
      if(chunk.trim())html+=`<p>${inline(chunk.trim())}</p>`;
    }else{
      html+=`<p>${inline(line)}</p>`;
    }
  }
  closeList();
  return html;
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
  if(state.recent){const list=items.slice().sort((a,b)=>String(b.sharedOn||"").localeCompare(String(a.sharedOn||"")));$("content").innerHTML=`<section class="section"><div class="section-head"><span class="section-num">00</span><span class="section-title">Recently added</span><span class="section-count">${list.length} items</span></div><div class="cards">${list.map(i=>`<article class="card"><h3>${esc(i.title)}</h3><div class="details">${formatDetails(i.details)}</div><div class="tags">${(i.tags||[]).map(t=>`<button class="tag" data-tag="${esc(t)}">${esc(t)}</button>`).join("")}</div><div class="source"><span>${esc(i.section)}</span><span>${esc(i.sharedOn||"")}</span>${i.creator?`<span>${esc(i.creator)}</span>`:""}${i.url?`<a href="${esc(i.url)}" target="_blank" rel="noopener">Source</a>`:""}</div></article>`).join("")}</div></section>`;renderSelected();return;}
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
        <div class="details">${formatDetails(i.details)}</div>
        <div class="tags">${(i.tags||[]).map(t=>`<button class="tag" data-tag="${esc(t)}">${esc(t)}</button>`).join("")}</div>
        <div class="source">
          <span>${esc(i.sharedOn||"")}</span>
          ${i.creator?`<span>${esc(i.creator)}</span>`:""}
          ${i.url?`<a href="${esc(i.url)}" target="_blank" rel="noopener">Source</a>`:""}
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

$("search").addEventListener("input",e=>{state.query=e.target.value;render();window.scrollTo({top:0,behavior:"instant"});});
$("filterBtn").addEventListener("click",openSheet);
$("sheetClose").addEventListener("click",closeSheet);
$("sheetBackdrop").addEventListener("click",closeSheet);
$("applyFilters").addEventListener("click",closeSheet);
$("clearFilters").addEventListener("click",()=>{state.sections.clear();state.tags.clear();renderFilters();render();});
$("filterSearch").addEventListener("input",e=>{state.filterQuery=e.target.value;renderFilters();});
$("recentBtn").addEventListener("click",()=>{state.recent=!state.recent;$("recentBtn").textContent=state.recent?"By chapter":"Recently added";render();});
$("expandAll").addEventListener("click",()=>{state.collapsed.clear();render();});
$("collapseAll").addEventListener("click",()=>{state.collapsed=new Set(state.items.map(i=>i.section));render();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("sheet").hidden)closeSheet();});
document.addEventListener("click",e=>{
  const head=e.target.closest("[data-section]");
  if(head){const s=head.dataset.section;state.collapsed.has(s)?state.collapsed.delete(s):state.collapsed.add(s);render();return;}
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
  .then(data=>{state.items=data.items||[];state.collapsed=new Set(state.items.map(i=>i.section));render();})
  .catch(()=>{$("content").innerHTML='<p class="empty">Could not load data.json. Serve this folder over HTTP, not file://.</p>';});

if("serviceWorker" in navigator){navigator.serviceWorker.register("sw.js").catch(()=>{});}
