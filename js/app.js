/* Каталог, карточка книги и читательский формуляр */
const C=["#7a2e2e","#2f4a3a","#3a3f6b","#7a5a1f","#4a2f5a","#1f5a5a","#5a3a20","#8a4a2a"];
let BOOKS=[];
let S={lang:"ru",page:"home",tab:0,q:"",fl:"all",gn:"all",name:"",my:{},pr:{},at:{},fs:19,dk:false,words:[],tap:true,tgt:null,tipOff:false};
try{Object.assign(S,JSON.parse(localStorage.getItem("lib")||"{}"))}catch(e){}
if(!Array.isArray(S.words))S.words=[];
S.at=S.at||{};
const save=()=>{try{localStorage.setItem("lib",JSON.stringify(S))}catch(e){}};
const t=k=>T[S.lang][k];
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
const bookById=id=>BOOKS.find(x=>x.id==id);
const tag=b=>`<span class="tag">${LANG_TAG[b.l]||"RU"}</span>`;
const coverBg=b=>b.cover?`url('${esc(b.cover)}') center/cover`:C[b.id%8];
const cv=b=>b.cover
 ?`<div class="cover" style="background:${coverBg(b)}">${tag(b)}</div>`
 :`<div class="cover" style="background:linear-gradient(135deg,${C[b.id%8]},#1a0f07)"><small>${esc(b.a)}</small><b>${esc(b.t)}</b>${tag(b)}</div>`;

function pct(b){const p=S.pr[b.id];if(p==null||!(S.my[b.id]||[]).includes("read"))return 0;return Math.round((p+1)/(b.np||1)*100)}
const card=b=>{const p=pct(b);return`<div class="card" onclick="openB(${b.id})">${cv(b)}${p?`<div class="prog" title="${p}% ${t("pct")}"><span style="width:${p}%"></span></div>`:""}<p><b>${esc(b.t)}</b><br>${esc(b.a)}<br><small style="opacity:.7">${t("genres")[b.g]||""}</small></p></div>`};
function list(k){const q=S.q.toLowerCase().trim();return BOOKS.filter(b=>(!k||b.k==k)&&(S.fl=="all"||b.l==S.fl)&&(S.gn=="all"||b.g==S.gn)&&(b.t+" "+b.a).toLowerCase().includes(q))}
const langs=()=>["all",...new Set(BOOKS.map(b=>b.l))];
const genresUsed=()=>["all",...new Set(BOOKS.map(b=>b.g))];
function bar(){return`<div class="bar"><input id="q" type="search" aria-label="${t("s")}" placeholder="${t("s")}" value="${esc(S.q)}" oninput="S.q=this.value;draw(1)"><select aria-label="lang" onchange="S.fl=this.value;draw(1)">${langs().map(v=>`<option value="${v}" ${S.fl==v?"selected":""}>${t(v)||v}</option>`).join("")}</select><select aria-label="genre" onchange="S.gn=this.value;draw(1)">${genresUsed().map(v=>`<option value="${v}" ${S.gn==v?"selected":""}>${t("genres")[v]||v}</option>`).join("")}</select></div>`}
const gridOf=k=>{const l=list(k);return l.length?l.map(card).join(""):`<div class="empty" style="grid-column:1/-1">${t("none")}</div>`};
const shelf=(k,h)=>`<main><h2>${h}</h2>${bar()}<div class="grid" id="g">${gridOf(k)}</div></main>`;

function draw(keep){
 document.documentElement.lang=S.lang=="kz"?"kk":"ru";
 $("tTop").textContent=t("top");
 document.querySelectorAll("nav [data-p]").forEach(b=>{b.textContent=t(b.dataset.p);b.classList.toggle("on",b.dataset.p==S.page)});
 document.querySelectorAll("[data-l]").forEach(b=>b.classList.toggle("on",b.dataset.l==S.lang));
 const a=$("app");
 if(!BOOKS.length){a.innerHTML=`<main><div class="empty">${t(catalogState=="ok"?"none":catalogState)}</div></main>`;return}
 if(keep&&S.page!="home"&&S.page!="me"){$("g").innerHTML=gridOf(S.page);return}
 if(S.page=="home")home(a);
 else if(S.page=="old")a.innerHTML=shelf("old",t("oldT"));
 else if(S.page=="new")a.innerHTML=shelf("new",t("newT"));
 else me(a);
 if(keep&&$("q")){const q=$("q");q.focus();q.setSelectionRange(99,99)}}

function home(a){
 const bd=BOOKS[new Date().getDate()%BOOKS.length];
 const last=BOOKS.filter(b=>(S.my[b.id]||[]).includes("read")).sort((x,y)=>(S.at[y.id]||0)-(S.at[x.id]||0))[0];
 a.innerHTML=`<div class="hero"><div class="t"><h1>${t("h1")}</h1><p>${t("hp")}</p><p><span class="aihint">Аа → ${t("ai")}</span></p><button class="btn" onclick="go('old')">${t("br")} →</button></div><div class="shelf"></div></div>
<main>${last?`<h2>${t("cont")}</h2><div class="cont" onclick="readB(${last.id})"><div class="mini" style="background:${coverBg(last)}"></div><div style="flex:1;min-width:0"><b>${esc(last.t)}</b><br><small>${esc(last.a)} · ${pct(last)}% ${t("pct")}</small><div class="prog"><span style="width:${pct(last)}%"></span></div></div><span>→</span></div><div style="height:28px"></div>`:""}
<h2>${t("pg")}</h2><div class="grid"><div class="card" onclick="openB(${bd.id})">${cv(bd)}</div></div><h2 style="margin-top:32px">${t("col")}</h2><div class="grid">${BOOKS.slice(0,4).map(card).join("")}</div></main>`}

function me(a){
 const ks=["read","save","fav","done","words"],my=S.my;
 const cnt=k=>k=="words"?S.words.length:BOOKS.filter(b=>(my[b.id]||[]).includes(k)).length;
 const items=BOOKS.filter(b=>(my[b.id]||[]).includes(ks[S.tab]));
 const body=ks[S.tab]=="words"
  ?(S.words.length?S.words.map((w,i)=>{const b=bookById(w.book);return`<div class="wrow"><b>${esc(w.word)}${w.lemma&&w.lemma.toLowerCase()!=w.word.toLowerCase()?` <small style="font:13px system-ui">(${esc(w.lemma)})</small>`:""}</b><button onclick="delW(${i})">${t("del")}</button><span class="tr">${esc(w.translation)}</span><small>${esc(w.meaning)}${b?` · ${esc(b.t)}`:""}</small></div>`}).join(""):`<div class="empty">${t("wemp")}</div>`)
  :(items.length?items.map(b=>`<div class="row" onclick="openB(${b.id})"><div class="mini" style="background:${coverBg(b)}"></div><div style="flex:1"><b>${esc(b.t)}</b><br><small>${esc(b.a)}${ks[S.tab]=="read"?` · ${pct(b)}%`:""}</small></div>${ks[S.tab]=="done"?`<span class="stamp">${t("stamp")}</span>`:""}</div>`).join(""):`<div class="empty">${t("emp")}</div>`);
 a.innerHTML=`<main><div class="folder"><div class="tabs">${t("tabs").map((x,i)=>`<button class="${S.tab==i?"on":""}" onclick="S.tab=${i};save();draw()">${x} (${cnt(ks[i])})</button>`).join("")}</div>
<div class="paper"><div class="libcard"><div><span id="rno">${t("name")}${S.name.length*37+1001}</span><br><input id="nm" placeholder="${t("nm")}" value="${esc(S.name)}"></div>
<div class="stats"><div><b>${cnt("done")}</b>${t("st")}</div><div><b>${cnt("fav")}</b>♥</div><div><b>${S.words.length}</b>${t("words")}</div></div></div>
${body}</div></div></main>`;
 $("nm").oninput=e=>{S.name=e.target.value;save();$("rno").textContent=t("name")+(S.name.length*37+1001)}}

function delW(i){S.words.splice(i,1);save();draw()}
function go(p){S.page=p;save();draw();scrollTo(0,0)}
function tog(id,k){const m=S.my[id]||[];S.my[id]=m.includes(k)?m.filter(x=>x!=k):[...m,k];if(k=="done"&&S.my[id].includes("done"))S.my[id]=S.my[id].filter(x=>x!="read");save();openB(id);draw(1)}
function openB(id){const b=bookById(id),m=S.my[id]||[],p=pct(b);
 $("mb").innerHTML=`<h3>${esc(b.t)}</h3><p>${esc(b.a)}${b.y?", "+b.y:""} · ${t(b.l)||b.l} · ${t("genres")[b.g]||""}</p>
${b.d?`<p style="font-size:14px;line-height:1.5;opacity:.85">${esc(b.d)}</p>`:""}
${p?`<div class="prog" style="background:#0002"><span style="width:${p}%"></span></div><p style="font-size:13px;margin:4px 0 12px">${p}% ${t("pct")}</p>`:""}
<button class="btn g" onclick="readB(${id})">${t(p?"cont":"open")}</button>
<div class="acts">${[["read","📖"],["save","🔖"],["fav","♥"],["done","✔"]].map(([k,i])=>`<button class="${m.includes(k)?"on":""}" onclick="tog(${id},'${k}')">${i} ${t(k)}</button>`).join("")}</div>
<div class="acts"><button onclick="$('m').classList.remove('on')">${t("close")}</button></div>`;
 $("m").classList.add("on")}

$("m").onclick=e=>{if(e.target.id=="m")e.target.classList.remove("on")};
document.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>go(b.dataset.p));
document.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{S.lang=b.dataset.l;save();draw()});

let catalogState="load";
fetch("books/catalog.json").then(r=>{if(!r.ok)throw r;return r.json()}).then(list=>{BOOKS=list;catalogState="ok";draw()}).catch(()=>{catalogState="lerr";draw()});
draw();
