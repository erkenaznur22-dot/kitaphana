/* Каталог, карточка книги с комментариями, личный кабинет, вопросы и админка */
const C=["#7a2e2e","#2f4a3a","#3a3f6b","#7a5a1f","#4a2f5a","#1f5a5a","#5a3a20","#8a4a2a"];
let BOOKS=[];
let S={lang:"ru",page:"home",tab:0,q:"",fl:"all",gn:"all",era:"all",name:"",my:{},pr:{},at:{},fs:19,dk:false,words:[],tap:true,tgt:null,tipOff:false};
try{Object.assign(S,JSON.parse(localStorage.getItem("lib")||"{}"))}catch(e){}
if(!Array.isArray(S.words))S.words=[];
S.at=S.at||{};
if(S.page=="old"||S.page=="new")S.page="books";
if(!T[S.lang])S.lang="ru";
const saveLocal=()=>{try{localStorage.setItem("lib",JSON.stringify(S))}catch(e){}};
const save=()=>{saveLocal();if(typeof Cloud!="undefined")Cloud.push()};
const t=k=>T[S.lang][k];
const tf=(k,n)=>t(k).replace("{n}",n);
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
const LOC={ru:"ru-RU",kz:"kk-KZ",en:"en-GB"};
const fmtDate=d=>d?new Date(d).toLocaleString(LOC[S.lang],{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):"—";
const bookById=id=>BOOKS.find(x=>x.id==id);
const tag=b=>`<span class="tag">${LANG_TAG[b.l]||"RU"}</span>`;
const coverBg=b=>b.cover?`url('${esc(b.cover)}') center/cover`:C[b.id%8];
const cv=b=>b.cover
 ?`<div class="cover" style="background:${coverBg(b)}">${tag(b)}</div>`
 :`<div class="cover" style="background:linear-gradient(135deg,${C[b.id%8]},#1a0f07)"><small>${esc(b.a)}</small><b>${esc(b.t)}</b>${tag(b)}</div>`;

function pct(b){const p=S.pr[b.id];if(p==null||!(S.my[b.id]||[]).includes("read"))return 0;return Math.round((p+1)/(b.np||1)*100)}
const card=b=>{const p=pct(b);return`<div class="card" onclick="openB(${b.id})">${cv(b)}${p?`<div class="prog" title="${p}% ${t("pct")}"><span style="width:${p}%"></span></div>`:""}<p><b>${esc(b.t)}</b><br>${esc(b.a)}<br><small style="opacity:.7">${t("genres")[b.g]||""}</small></p></div>`};
function list(){const q=S.q.toLowerCase().trim();return BOOKS.filter(b=>(S.era=="all"||b.k==S.era)&&(S.fl=="all"||b.l==S.fl)&&(S.gn=="all"||b.g==S.gn)&&(b.t+" "+b.a).toLowerCase().includes(q))}
const langs=()=>["all",...new Set(BOOKS.map(b=>b.l))];
const genresUsed=()=>["all",...new Set(BOOKS.map(b=>b.g))];
const eras=()=>["all",...new Set(BOOKS.map(b=>b.k))];
const sel=(label,key,vals,name)=>`<select aria-label="${label}" onchange="S.${key}=this.value;draw(1)">${vals.map(v=>`<option value="${v}" ${S[key]==v?"selected":""}>${esc(name(v))}</option>`).join("")}</select>`;
function bar(){return`<div class="bar"><input id="q" type="search" aria-label="${t("s")}" placeholder="${t("s")}" value="${esc(S.q)}" oninput="S.q=this.value;draw(1)">${eras().length>2?sel("era","era",eras(),v=>t("eras")[v]||v):""}${sel("lang","fl",langs(),v=>t(v)||v)}${sel("genre","gn",genresUsed(),v=>t("genres")[v]||v)}</div>`}
const gridOf=()=>{const l=list();return l.length?l.map(card).join(""):`<div class="empty" style="grid-column:1/-1">${t("none")}</div>`};

function draw(keep){
 document.documentElement.lang=S.lang=="kz"?"kk":S.lang;
 $("tTop").textContent=t("top");
 const adm=$("navAdmin");adm.hidden=!(Cloud.on&&Cloud.isAdmin());
 if(S.page=="admin"&&adm.hidden&&Cloud.user)S.page="me";
 document.querySelectorAll("nav [data-p]").forEach(b=>{b.textContent=t(b.dataset.p);b.classList.toggle("on",b.dataset.p==S.page)});
 document.querySelectorAll("[data-l]").forEach(b=>b.classList.toggle("on",b.dataset.l==S.lang));
 const a=$("app");
 if(S.page=="faq")return faq(a);
 if(S.page=="admin")return admin(a);
 if(!BOOKS.length){a.innerHTML=`<main><div class="empty">${t(catalogState=="ok"?"none":catalogState)}</div></main>`;return}
 if(keep&&S.page=="books"&&$("g")){$("g").innerHTML=gridOf();return}
 if(S.page=="home")home(a);
 else if(S.page=="books")a.innerHTML=`<main><h2>${t("booksT")}</h2>${bar()}<div class="grid" id="g">${gridOf()}</div></main>`;
 else me(a);
 if(keep&&$("q")){const q=$("q");q.focus();q.setSelectionRange(99,99)}}

function home(a){
 const bd=BOOKS[new Date().getDate()%BOOKS.length];
 const last=BOOKS.filter(b=>(S.my[b.id]||[]).includes("read")).sort((x,y)=>(S.at[y.id]||0)-(S.at[x.id]||0))[0];
 a.innerHTML=`<div class="hero"><div class="t"><h1>${t("h1")}</h1><p>${t("hp")}</p><p><span class="aihint">Аа → ${t("ai")}</span></p><button class="btn" onclick="go('books')">${t("br")} →</button></div><div class="shelf"></div></div>
<main>${last?`<h2>${t("cont")}</h2><div class="cont" onclick="readB(${last.id})"><div class="mini" style="background:${coverBg(last)}"></div><div style="flex:1;min-width:0"><b>${esc(last.t)}</b><br><small>${esc(last.a)} · ${pct(last)}% ${t("pct")}</small><div class="prog"><span style="width:${pct(last)}%"></span></div></div><span>→</span></div><div style="height:28px"></div>`:""}
<h2>${t("pg")}</h2><div class="grid"><div class="card" onclick="openB(${bd.id})">${cv(bd)}</div></div><h2 style="margin-top:32px">${t("col")}</h2><div class="grid">${BOOKS.slice(0,4).map(card).join("")}</div></main>`}

function faq(a){
 a.innerHTML=`<main><h2>${t("faqT")}</h2><div class="faq">${t("faqs").map(([q,ans])=>`<details><summary>${esc(q)}</summary><p>${esc(ans)}</p></details>`).join("")}</div></main>`}

/* ===== Личный кабинет ===== */
let authMode="login",authMsg="";
function authForm(a){
 const up=authMode=="signup";
 a.innerHTML=`<main><div class="authbox"><h2>${t(up?"signupT":"loginT")}</h2><p class="muted">${t("loginWhy")}</p>
${Cloud.blockedMsg?`<p class="err">${t("blocked")}</p>`:""}${authMsg?`<p class="${authMsg==t("checkMail")?"ok":"err"}">${esc(authMsg)}</p>`:""}
<form id="af">${up?`<label>${t("yourName")}<input name="name" autocomplete="name" required maxlength="60"></label>`:""}
<label>${t("email")}<input name="email" type="email" autocomplete="email" required></label>
<label>${t("pass")}<input name="pass" type="password" minlength="6" autocomplete="${up?"new-password":"current-password"}" required></label>
<button class="btn g" type="submit">${t(up?"signup":"login")}</button></form>
<button class="link" onclick="authMode='${up?"login":"signup"}';authMsg='';draw()">${t(up?"haveAcc":"noAcc")}</button></div></main>`;
 $("af").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),btn=e.target.querySelector("button");btn.disabled=true;Cloud.blockedMsg=false;
  try{
   if(up){const{data,error}=await Cloud.signUp(f.get("email").trim(),f.get("pass"),f.get("name").trim());if(error)throw error;
    if(!data.session){authMsg=t("checkMail");authMode="login";draw();return}
    S.name=f.get("name").trim()}
   else{const{error}=await Cloud.signIn(f.get("email").trim(),f.get("pass"));if(error)throw error}
   authMsg="";authMode="login";
   const{data}=await Cloud.db.auth.getSession();await Cloud.setUser(data.session?.user||null);draw();
  }catch(err){authMsg=authErrText(err);draw()}}}

function authErrText(e){const c=(e&&(e.code||e.message)||"")+"";
 if(/not.?confirmed/i.test(c))return t("errConfirm");
 if(/invalid.?(login|credentials)/i.test(c))return t("errCreds");
 if(/rate.?limit|too many/i.test(c))return t("errRate");
 if(/already.?(registered|exists)/i.test(c))return t("errExists");
 if(/password/i.test(c))return t("errPass");
 return t("authErr")+(e&&e.message?" ("+e.message+")":"")}
function me(a){
 if(Cloud.on&&!Cloud.user)return authForm(a);
 const ks=["read","save","fav","done","words"],my=S.my;
 const cnt=k=>k=="words"?S.words.length:BOOKS.filter(b=>(my[b.id]||[]).includes(k)).length;
 const items=BOOKS.filter(b=>(my[b.id]||[]).includes(ks[S.tab]));
 const body=ks[S.tab]=="words"
  ?(S.words.length?S.words.map((w,i)=>{const b=bookById(w.book);return`<div class="wrow"><b>${esc(w.word)}${w.lemma&&w.lemma.toLowerCase()!=w.word.toLowerCase()?` <small style="font:13px system-ui">(${esc(w.lemma)})</small>`:""}</b><button onclick="delW(${i})">${t("del")}</button><span class="tr">${esc(w.translation)}</span><small>${esc(w.meaning)}${b?` · ${esc(b.t)}`:""}</small></div>`}).join(""):`<div class="empty">${t("wemp")}</div>`)
  :(items.length?items.map(b=>`<div class="row" onclick="openB(${b.id})"><div class="mini" style="background:${coverBg(b)}"></div><div style="flex:1"><b>${esc(b.t)}</b><br><small>${esc(b.a)}${ks[S.tab]=="read"?` · ${pct(b)}%`:""}</small></div>${ks[S.tab]=="done"?`<span class="stamp">${t("stamp")}</span>`:""}</div>`).join(""):`<div class="empty">${t("emp")}</div>`);
 const acct=Cloud.user?`<div class="acct"><span>${esc(Cloud.user.email)}${Cloud.isAdmin()?` · <b>${t("admin")}</b>`:""}</span><button class="btn" onclick="Cloud.signOut()">${t("logout")}</button></div>`:`<p class="muted">${t("noCloud")}</p>`;
 a.innerHTML=`<main>${acct}<div class="folder"><div class="tabs">${t("tabs").map((x,i)=>`<button class="${S.tab==i?"on":""}" onclick="S.tab=${i};save();draw()">${x} (${cnt(ks[i])})</button>`).join("")}</div>
<div class="paper"><div class="libcard"><div><span id="rno">${t("name")}${S.name.length*37+1001}</span><br><input id="nm" placeholder="${t("nm")}" value="${esc(S.name)}"></div>
<div class="stats"><div><b>${cnt("done")}</b>${t("st")}</div><div><b>${cnt("fav")}</b>♥</div><div><b>${S.words.length}</b>${t("words")}</div></div></div>
${body}</div></div></main>`;
 $("nm").oninput=e=>{S.name=e.target.value;save();$("rno").textContent=t("name")+(S.name.length*37+1001)}}

/* ===== Админка ===== */
async function admin(a){
 if(!Cloud.on||!Cloud.isAdmin()){a.innerHTML=`<main><div class="empty">${t("admOnly")}</div></main>`;return}
 a.innerHTML=`<main><h2>${t("admT")}</h2><div class="empty"><span class="dot"></span></div></main>`;
 try{
  const [us,cs]=await Promise.all([Cloud.users(),Cloud.latestComments()]);
  if(S.page!="admin")return;
  a.innerHTML=`<main><h2>${t("admT")} (${us.length})</h2><div class="tablewrap"><table class="adm"><thead><tr><th>${t("admUser")}</th><th>${t("admReg")}</th><th>${t("admSeen")}</th><th>${t("admState")}</th><th></th></tr></thead><tbody>
${us.map(u=>`<tr class="${u.blocked?"blk":""}"><td><b>${esc(u.name||"—")}</b><br><small>${esc(u.email)}</small>${u.role=="admin"?` <span class="pill">${t("admin")}</span>`:""}</td><td>${fmtDate(u.created_at)}</td><td>${fmtDate(u.last_seen)}</td><td>${t(u.blocked?"admBlk":"admOk")}</td>
<td>${u.id==Cloud.user.id?`<small>${t("admYou")}</small>`:`<button class="btn ${u.blocked?"g":""}" onclick="admBlock('${u.id}',${!u.blocked})">${t(u.blocked?"admUnblock":"admBlock")}</button>`}</td></tr>`).join("")}
</tbody></table></div>
<h2 style="margin-top:32px">${t("admCom")}</h2><div class="comlist">${cs.length?cs.map(c=>comRow(c,true)).join(""):`<div class="empty">${t("comNone")}</div>`}</div></main>`;
 }catch(e){a.innerHTML=`<main><div class="empty">${t("comErr")}</div></main>`}}
async function admBlock(id,v){try{await Cloud.setBlocked(id,v)}catch(e){}draw()}

/* ===== Комментарии ===== */
const comRow=(c,showBook)=>{const mine=Cloud.user&&(c.user_id==Cloud.user.id||Cloud.isAdmin());const b=showBook&&bookById(c.book_id);
 return`<div class="com"><div class="comhd"><b>${esc(c.author_name)}</b><small>${fmtDate(c.created_at)}${b?` · ${esc(b.t)}`:""}</small>${mine?`<button onclick="delCom(${c.id},${c.book_id})" aria-label="${t("del")}">${t("del")}</button>`:""}</div><p>${esc(c.body)}</p></div>`};
async function loadComments(id){
 const box=$("coms");if(!box)return;
 try{const cs=await Cloud.comments(id);if(!$("coms"))return;box.innerHTML=cs.length?cs.map(c=>comRow(c)).join(""):`<p class="muted">${t("comNone")}</p>`}
 catch(e){box.innerHTML=`<p class="muted">${t("comErr")}</p>`}}
async function delCom(id,bookId){try{await Cloud.delComment(id)}catch(e){}if(S.page=="admin"&&!$("m").classList.contains("on"))draw();else loadComments(bookId)}
function comSection(id){
 if(!Cloud.on)return"";
 const form=Cloud.user?`<form id="cf" class="comform"><textarea name="body" maxlength="2000" required placeholder="${t("comPh")}"></textarea><button class="btn g" type="submit">${t("comSend")}</button></form>`
  :`<button class="link" onclick="$('m').classList.remove('on');go('me')">${t("comLogin")} →</button>`;
 return`<div class="comments"><h4>${t("comT")}</h4>${form}<div id="coms"><span class="dot"></span></div></div>`}

function delW(i){S.words.splice(i,1);save();draw()}
function go(p){S.page=p;save();draw();scrollTo(0,0)}
function tog(id,k){const m=S.my[id]||[];S.my[id]=m.includes(k)?m.filter(x=>x!=k):[...m,k];if(k=="done"&&S.my[id].includes("done"))S.my[id]=S.my[id].filter(x=>x!="read");save();openB(id,true);draw(1)}
function openB(id,keepComments){const b=bookById(id),m=S.my[id]||[],p=pct(b);
 const old=keepComments&&$("coms")?$("coms").innerHTML:null;
 $("mb").innerHTML=`<h3>${esc(b.t)}</h3><p>${esc(b.a)}${b.y?", "+b.y:""} · ${t(b.l)||b.l} · ${t("genres")[b.g]||""}</p>
${b.d?`<p style="font-size:14px;line-height:1.5;opacity:.85">${esc(b.d)}</p>`:""}
${p?`<div class="prog" style="background:#0002"><span style="width:${p}%"></span></div><p style="font-size:13px;margin:4px 0 12px">${p}% ${t("pct")}</p>`:""}
<button class="btn g" onclick="readB(${id})">${t(p?"cont":"open")}</button>
<div class="acts">${[["read","📖"],["save","🔖"],["fav","♥"],["done","✔"]].map(([k,i])=>`<button class="${m.includes(k)?"on":""}" onclick="tog(${id},'${k}')">${i} ${t(k)}</button>`).join("")}</div>
${comSection(id)}
<div class="acts"><button onclick="$('m').classList.remove('on')">${t("close")}</button></div>`;
 $("m").classList.add("on");
 if(!Cloud.on)return;
 if(old!=null)$("coms").innerHTML=old;else loadComments(id);
 const f=$("cf");if(f)f.onsubmit=async e=>{e.preventDefault();const ta=f.elements.body,v=ta.value.trim();if(!v)return;const btn=f.querySelector("button");btn.disabled=true;
  try{await Cloud.addComment(id,v);ta.value="";await loadComments(id)}catch(err){alertBox(t("comErr"))}btn.disabled=false}}
function alertBox(msg){const c=$("coms");if(c)c.insertAdjacentHTML("afterbegin",`<p class="err">${esc(msg)}</p>`)}

$("m").onclick=e=>{if(e.target.id=="m")e.target.classList.remove("on")};
document.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>go(b.dataset.p));
document.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{S.lang=b.dataset.l;save();draw()});

let catalogState="load";
draw();
Promise.all([
 fetch("books/catalog.json").then(r=>{if(!r.ok)throw r;return r.json()}).then(list=>{BOOKS=list;catalogState="ok"}).catch(()=>{catalogState="lerr"}),
 Cloud.start().catch(()=>{})
]).then(()=>draw());
