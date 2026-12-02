/* Читалка: книги загружаются по одной из books/<id>.json */
let RD=null;
const TEXTS={};
function loadText(id){
 if(!TEXTS[id])TEXTS[id]=fetch(`books/${id}.json`).then(r=>{if(!r.ok)throw r;return r.json()}).then(j=>j.paras).catch(e=>{delete TEXTS[id];throw e});
 return TEXTS[id]}
function pagesOf(b,paras){if(b._p)return b._p;const p=[];let cur=[],n=0;for(const x of paras){cur.push(x);n+=typeof x=="string"?x.length:500;if(n>1500){p.push(cur);cur=[];n=0}}if(cur.length)p.push(cur);b._p=p;b.np=p.length;return p}

async function readB(id){
 const b=bookById(id);$("m").classList.remove("on");
 const d=$("rd");d.className="reader on"+(S.dk?" dk":"");document.body.style.overflow="hidden";
 d.innerHTML=`<div class="rh"><button onclick="rdClose()">← ${t("back")}</button><b>${esc(b.t)}</b></div><div class="rb"><div class="think" style="display:flex;gap:8px;align-items:center"><span class="dot"></span>${t("load")}</div></div>`;
 let paras;
 try{paras=await loadText(id)}catch(e){d.querySelector(".rb").innerHTML=`<p>${t("lerr")}</p><button class="btn g" onclick="readB(${id})">↻</button>`;return}
 const P=pagesOf(b,paras);
 RD={b,P,p:Math.min(S.pr[id]||0,P.length-1)};
 const m=S.my[id]||[];if(!m.includes("done")&&!m.includes("read"))S.my[id]=[...m,"read"];
 S.at[id]=Date.now();
 rdDraw()}

const WPM=180;
const wordsIn=pg=>pg.reduce((n,x)=>n+(typeof x=="string"?(x.match(/\S+/g)||[]).length:0),0);
const fmtMin=m=>m<60?`${m} ${t("min")}`:`${Math.floor(m/60)} ${t("hr")}${m%60?` ${m%60} ${t("min")}`:""}`;
function timeBar(){const{P,p}=RD;
 if(!RD.w)RD.w=P.map(wordsIn);
 const here=Math.max(1,Math.round(RD.w[p]/WPM)),left=Math.round(RD.w.slice(p).reduce((a,b)=>a+b,0)/WPM),pc=Math.round((p+1)/P.length*100);
 return`<div class="rtime"><div class="rbar" title="${pc}%"><span style="width:${pc}%"></span></div><small>⏱ ${tf("pageMin",here)}${p<P.length-1&&left>here?` · ${tf("leftMin",fmtMin(left))}`:""} · ${pc}%</small></div>`}
function rdDraw(){const{b,P,p}=RD,d=$("rd");closeDict();hideFab();
 d.className="reader on"+(S.dk?" dk":"");
 d.innerHTML=`<div class="rh"><button onclick="rdClose()">← ${t("back")}</button><b>${esc(b.t)}</b><button onclick="rdFs(-1)" aria-label="A-">A−</button><button onclick="rdFs(1)" aria-label="A+">A+</button><button onclick="S.dk=!S.dk;save();rdDraw()" aria-label="theme">◐</button><button id="tapb" aria-pressed="${S.tap}" title="${t("tap")}" onclick="S.tap=!S.tap;save();this.setAttribute('aria-pressed',S.tap)">Аа→</button></div>${timeBar()}
<div class="rb${b.poem?" poem":""}" id="rb" lang="${b.l=="kz"?"kk":esc(b.l)}" style="font-size:${S.fs}px">${S.tipOff?"":`<div class="tipbar">Аа→ <span>${t("tip")}</span><button onclick="S.tipOff=true;save();this.parentNode.remove()" aria-label="${t("close")}">✕</button></div>`}${P[p].map(x=>typeof x=="object"?`<img src="${esc(x.i)}" alt="" loading="lazy">`:`<p>${esc(x)}</p>`).join("")}${p==P.length-1?`<div style="text-align:center;margin:30px 0"><button class="btn g" onclick="rdDone()">✔ ${t("done")}</button></div>`:""}${b.src?`<p class="note-pd">${esc(b.src)}</p>`:""}</div>
<div class="rf"><button onclick="rdGo(-1)" ${p==0?"disabled":""}>←</button><input type="range" aria-label="page" min="1" max="${P.length}" value="${p+1}" onchange="RD.p=this.value-1;rdDraw()"><span>${p+1} / ${P.length}</span><button onclick="rdGo(1)" ${p==P.length-1?"disabled":""}>→</button></div>`;
 $("rb").addEventListener("scroll",hideFab,{passive:true});
 S.pr[b.id]=p;save()}

function rdGo(n){RD.p=Math.max(0,Math.min(RD.P.length-1,RD.p+n));rdDraw();$("rb").scrollTop=0}
function rdFs(n){S.fs=Math.max(14,Math.min(32,S.fs+n*2));save();const y=$("rb").scrollTop;rdDraw();$("rb").scrollTop=y}
function rdClose(){$("rd").className="reader";document.body.style.overflow="";closeDict();hideFab();RD=null;save();draw()}
function rdDone(){const id=RD.b.id,m=(S.my[id]||[]).filter(x=>x!="read");if(!m.includes("done"))m.push("done");S.my[id]=m;S.pr[id]=0;save();rdClose()}

document.addEventListener("keydown",e=>{
 if(e.key=="Escape"&&!$("dict").hidden){closeDict();return}
 if(!$("rd").classList.contains("on")||!RD)return;
 if(e.target.tagName=="SELECT"||e.target.tagName=="INPUT")return;
 if(e.key=="ArrowRight")rdGo(1);if(e.key=="ArrowLeft")rdGo(-1);if(e.key=="Escape")rdClose()});
