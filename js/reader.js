/* Читалка: книги загружаются по одной из books/<id>.json.
   Настройки: размер шрифта, фон (белый / сепия / тёмный), шрифт (с засечками / без). */
let RD=null;
const TEXTS={};
function loadText(id){
 if(!TEXTS[id])TEXTS[id]=fetch(`books/${id}.json`).then(r=>{if(!r.ok)throw r;return r.json()}).then(j=>j.paras).catch(e=>{delete TEXTS[id];throw e});
 return TEXTS[id]}
function pagesOf(b,paras){if(b._p)return b._p;const p=[];let cur=[],n=0;for(const x of paras){cur.push(x);n+=typeof x=="string"?x.length:500;if(n>1500){p.push(cur);cur=[];n=0}}if(cur.length)p.push(cur);b._p=p;b.np=p.length;return p}
const rdClass=()=>`reader on t-${S.rt} f-${S.ff}${RD&&RD.b.poem?" poem":""}`;

async function readB(id){
 const b=bookById(id);if(!b){location.hash="#/books";return}
 RD={b,P:null,p:0};
 const d=$("rd");d.className=rdClass();document.body.classList.add("noscroll");
 d.innerHTML=`<div class="rh"><button class="rib" onclick="rdClose()" aria-label="${t("back")}">${IC.back}</button><div class="ttl"><b>${esc(b.t)}</b><small>${esc(b.a)}</small></div><span class="rib"></span></div><div class="rb"><div class="page"><span class="dot"></span> ${t("load")}</div></div>`;
 let paras;
 try{paras=await loadText(id)}catch(e){d.querySelector(".page").innerHTML=`<p>${t("lerr")}</p><button class="btn pri" onclick="RD=null;readB(${id})">↻</button>`;return}
 if(!RD||RD.b.id!=id)return;
 const P=pagesOf(b,paras);
 RD.P=P;RD.p=Math.min(S.pr[id]||0,P.length-1);
 const m=S.my[id]||[];if(!m.includes("done")&&!m.includes("read"))S.my[id]=[...m,"read"];
 S.at[id]=Date.now();
 rdDraw()}

const WPM=180;
const wordsIn=pg=>pg.reduce((n,x)=>n+(typeof x=="string"?(x.match(/\S+/g)||[]).length:0),0);
const fmtMin=m=>m<60?`${m} ${t("min")}`:`${Math.floor(m/60)} ${t("hr")}${m%60?` ${m%60} ${t("min")}`:""}`;
function timeInfo(){const{P,p}=RD;
 if(!RD.w)RD.w=P.map(wordsIn);
 const here=Math.max(1,Math.round(RD.w[p]/WPM)),left=Math.round(RD.w.slice(p).reduce((a,b)=>a+b,0)/WPM),pc=Math.round((p+1)/P.length*100);
 return`${p+1} / ${P.length} · ${pc}% · ${tf("pageMin",here)}${p<P.length-1&&left>here?` · ${tf("leftMin",fmtMin(left))}`:""}`}

function rdDraw(){if(!RD||!RD.P)return;const{b,P,p}=RD,d=$("rd");closeDict();hideFab();
 const open=$("rset")&&!$("rset").hidden;
 d.className=rdClass();
 const seg=(key,vals,lab)=>`<div class="rs-row">${vals.map(v=>`<button class="${key}-${v} ${S[key=="th"?"rt":"ff"]==v?"on":""}" onclick="rdOpt('${key=="th"?"rt":"ff"}','${v}')">${lab(v)}</button>`).join("")}</div>`;
 d.innerHTML=`<div class="rh"><button class="rib" onclick="rdClose()" aria-label="${t("back")}">${IC.back}</button><div class="ttl"><b>${esc(b.t)}</b><small>${esc(b.a)}</small></div>
<button class="rib" id="tapb" aria-pressed="${S.tap}" title="${t("tap")}" aria-label="${t("tap")}" onclick="S.tap=!S.tap;save();this.setAttribute('aria-pressed',S.tap)">${IC.ai}</button>
<button class="rib" onclick="$('rset').hidden=!$('rset').hidden" aria-label="${t("rSet")}" title="${t("rSet")}">Aa</button></div>
<div class="rset" id="rset" ${open?"":"hidden"}>
<div><label>${t("rSize")}</label><div class="rs-row"><button onclick="rdFs(-1)">A−</button><button disabled style="opacity:1">${S.fs}</button><button onclick="rdFs(1)">A+</button></div></div>
<div><label>${t("rTheme")}</label>${seg("th",["light","sepia","dark"],v=>t("th_"+v))}</div>
<div><label>${t("rFont")}</label>${seg("ff",["serif","sans"],v=>t("ff_"+v))}</div></div>
<div class="rb" id="rb" lang="${b.l=="kz"?"kk":esc(b.l)}"><article class="page" style="font-size:${S.fs}px">
${S.tipOff?"":`<div class="tipbar">${IC.ai.replace("<svg",'<svg width="18" height="18" style="color:var(--accent);flex:none"')}<span><b>${t("aiT")}</b><br>${t("tip")}</span><button onclick="S.tipOff=true;save();this.parentNode.remove()" aria-label="${t("close")}">✕</button></div>`}
${p==0?`<h1>${esc(b.t)}</h1><div class="by">${esc(b.a)}${b.y?", "+b.y:""}</div>`:""}
${P[p].map(x=>typeof x=="object"?`<img src="${esc(x.i)}" alt="" loading="lazy">`:`<p>${esc(x)}</p>`).join("")}
${p==P.length-1?`<div class="fin"><button class="btn pri big" onclick="rdDone()">✓ ${t("done")}</button></div>${b.src?`<p class="note-pd">${esc(b.src)}</p>`:""}`:""}</article></div>
<div class="rf"><button class="rib" onclick="rdGo(-1)" ${p==0?"disabled":""} aria-label="←">${IC.back}</button><div class="mid"><input type="range" aria-label="page" min="1" max="${P.length}" value="${p+1}" onchange="RD.p=this.value-1;rdDraw()"><small>${timeInfo()}</small></div><button class="rib" onclick="rdGo(1)" ${p==P.length-1?"disabled":""} aria-label="→">${IC.next}</button></div>`;
 $("rb").addEventListener("scroll",hideFab,{passive:true});
 $("rb").addEventListener("pointerdown",()=>{const s=$("rset");if(s)s.hidden=true});
 S.pr[b.id]=p;save()}

function rdOpt(k,v){S[k]=v;save();const y=$("rb").scrollTop;rdDraw();$("rb").scrollTop=y}
function rdGo(n){RD.p=Math.max(0,Math.min(RD.P.length-1,RD.p+n));rdDraw();$("rb").scrollTop=0}
function rdFs(n){S.fs=Math.max(14,Math.min(32,S.fs+n*2));save();const y=$("rb").scrollTop;rdDraw();$("rb").scrollTop=y}
function rdHide(){$("rd").className="reader";$("rd").innerHTML="";document.body.classList.remove("noscroll");closeDict();hideFab();RD=null;save()}
function rdClose(){const id=RD?.b.id;rdHide();location.hash=id?"#/book/"+id:"#/"}
function rdDone(){const id=RD.b.id,m=(S.my[id]||[]).filter(x=>x!="read");if(!m.includes("done"))m.push("done");S.my[id]=m;S.pr[id]=0;save();rdClose()}

document.addEventListener("keydown",e=>{
 if(e.key=="Escape"&&!$("dict").hidden){closeDict();return}
 if(!$("rd").classList.contains("on")||!RD||!RD.P)return;
 if(e.target.tagName=="SELECT"||e.target.tagName=="INPUT"||e.target.tagName=="TEXTAREA")return;
 if(e.key=="ArrowRight")rdGo(1);if(e.key=="ArrowLeft")rdGo(-1);if(e.key=="Escape")rdClose()});
