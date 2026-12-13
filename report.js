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
 ${chapters.map((ch,idx)=>{const list=items.filter(i=>i.section===ch);return `<section class="section"><div class="section-head"><span class="section-num">${String(idx+1).padStart(2,"0")}</span><span class="section-title">${esc(ch)}</span><span class="section-count">${list.length} items</span></div>
 <p class="report-synth">${esc(SYNTH[ch]||"New chapter, kept because it earned its place.")}</p>
 ${list.map(i=>`<article class="report-item"><h3>${esc(i.title)}</h3><div class="details">${linkify(i.details)}</div><div class="tags">${(i.tags||[]).map(t=>`<span class="tag">${esc(t)}</span>`).join("")}</div></article>`).join("")}
 </section>`}).join("")}
 <section class="section"><div class="section-head"><span class="section-num">∞</span><span class="section-title">What it all asks of you</span></div>
 <p class="report-synth">Do the daily things, split the money, learn the models, verify the claim, finish what you start, and keep only what still deserves keeping. ${tags.length} tags, ${items.length} essentials, one standard: retained because it helps.</p></section>`;
}).catch(()=>{document.getElementById("report").innerHTML='<p class="empty">Could not load.</p>'});
if("serviceWorker" in navigator){navigator.serviceWorker.register("sw.js").catch(()=>{});}
