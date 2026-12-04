/* Витрина, каталог, страница книги, «Моя полка», вопросы и админка.
   Адреса страниц: #/  #/books  #/book/<id>  #/read/<id>  #/me  #/faq  #/admin */
const PAL=[["#2b2d42","#ef8354"],["#1d3557","#7fc8d6"],["#3d2c8d","#f6c453"],["#0b525b","#e9d8a6"],["#6a040f","#ffba08"],["#283618","#dda15e"],["#22223b","#c9ada7"],["#5f0f40","#fb8b24"]];
let BOOKS=[];
let S={lang:"ru",page:"home",tab:0,q:"",fl:"all",gn:"all",sort:"pop",name:"",my:{},pr:{},at:{},fs:19,rt:"light",ff:"serif",words:[],tap:true,tgt:null,tipOff:false};
try{Object.assign(S,JSON.parse(localStorage.getItem("lib")||"{}"))}catch(e){}
if(!Array.isArray(S.words))S.words=[];
S.at=S.at||{};
if(S.dk){S.rt="dark";delete S.dk}
if(!T[S.lang])S.lang="ru";
const saveLocal=()=>{try{localStorage.setItem("lib",JSON.stringify(S))}catch(e){}};
const save=()=>{saveLocal();if(typeof Cloud!="undefined")Cloud.push()};
const t=k=>T[S.lang][k]??T.ru[k]??k;
const tf=(k,n)=>t(k).replace("{n}",n);
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
const LOC={ru:"ru-RU",kz:"kk-KZ",en:"en-GB"};
const fmtDate=d=>d?new Date(d).toLocaleString(LOC[S.lang],{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):"—";
const bookById=id=>BOOKS.find(x=>x.id==id);
const has=(id,k)=>(S.my[id]||[]).includes(k);
const gname=g=>t("genres")[g]||g;

const IC={
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
 books:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
 me:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
 faq:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/></svg>',
 admin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3 4 6v6c0 4.5 3.4 8.2 8 9 4.6-.8 8-4.5 8-9V6z"/></svg>',
 user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
 next:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
 ai:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8zM19 14l.9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9z"/></svg>'
};

/* ===== Обложки и карточки ===== */
function cover(b){
 if(b.cover)return`<div class="cvw"><div class="cv" style="background-image:url('${esc(b.cover)}')"></div></div>`;
 const[bg,ac]=PAL[b.id%PAL.length];
 return`<div class="cvw"><div class="cv gen" style="--bg-c:${bg};--ac:${ac}"><span class="cv-a">${esc(b.a)}</span><span class="cv-t">${esc(b.t)}</span><span class="cv-l">${LANG_TAG[b.l]||""}</span></div></div>`}
function pct(b){const p=S.pr[b.id];if(p==null||!has(b.id,"read"))return 0;return Math.round((p+1)/(b.np||1)*100)}
const card=b=>{const p=pct(b);return`<a class="card card-w" href="#/book/${b.id}">${has(b.id,"done")?`<span class="done-badge">✓</span>`:""}${cover(b)}${p?`<div class="pbar"><span style="width:${p}%"></span></div>`:""}<div class="ct">${esc(b.t)}</div><div class="ca">${esc(b.a)}</div></a>`};
const shelf=(title,list,link)=>list.length?`<section class="shelf"><div class="sh"><h2>${link?`<a href="${link}">${esc(title)} <span class="chev">›</span></a>`:esc(title)}</h2><div class="arr"><button onclick="scrollShelf(this,-1)" aria-label="‹">‹</button><button onclick="scrollShelf(this,1)" aria-label="›">›</button></div></div><div class="row">${list.map(card).join("")}</div></section>`:"";
function scrollShelf(btn,d){const r=btn.closest(".shelf").querySelector(".row");r.scrollBy({left:d*r.clientWidth*.8,behavior:"smooth"})}
const reading=()=>BOOKS.filter(b=>has(b.id,"read")).sort((x,y)=>(S.at[y.id]||0)-(S.at[x.id]||0));
const ccard=b=>`<a class="ccard" href="#/read/${b.id}">${cover(b)}<div class="info"><b>${esc(b.t)}</b><small>${esc(b.a)}</small><div class="pbar"><span style="width:${pct(b)}%"></span></div><small>${pct(b)}% ${t("pct")}</small></div><span class="play">${IC.play}</span></a>`;

/* ===== Маршруты ===== */
function parseHash(){const h=location.hash.replace(/^#\/?/,"");const[path,qs]=h.split("?");const[p,arg]=path.split("/");return{p:p||"home",arg,qs:new URLSearchParams(qs||"")}}
function draw(){
 const r=parseHash();
 document.documentElement.lang=S.lang=="kz"?"kk":S.lang;
 if(r.p=="read"){if(BOOKS.length&&(!RD||RD.b.id!=r.arg))readB(+r.arg);return}
 if($("rd").classList.contains("on"))rdHide();
 S.page=r.p;
 if(r.p=="books"&&r.qs.toString()){["q","fl","gn"].forEach(k=>{if(r.qs.has(k))S[k]=r.qs.get(k)});["fl","gn"].forEach(k=>{if(!r.qs.has(k))S[k]="all"});if(!r.qs.has("q"))S.q=""}
 chrome();
 const a=$("app");
 if(r.p=="faq")return faq(a);
 if(r.p=="admin")return admin(a);
 if(r.p=="me")return me(a);
 if(!BOOKS.length){a.innerHTML=`<main><div class="empty">${catalogState=="load"?'<span class="dot"></span>':t(catalogState=="ok"?"none":catalogState)}</div></main>`;return}
 if(r.p=="book")return bookPage(a,+r.arg);
 if(r.p=="books")return catalog(a);
 home(a)}
function chrome(){
 const adm=Cloud.on&&Cloud.isAdmin();
 const items=[["home","home"],["books","books"],["me","me"],["faq","faq"],...(adm?[["admin","admin"]]:[])];
 const act=S.page=="book"?"books":S.page;
 const lbl=k=>t(k=="me"?"shelfNav":k=="books"?"catNav":k);
 $("nav").innerHTML=items.map(([k])=>`<a href="#/${k=="home"?"":k}" class="${act==k?"on":""}">${lbl(k)}</a>`).join("");
 $("tabbar").innerHTML=items.map(([k,i])=>`<a href="#/${k=="home"?"":k}" class="${act==k?"on":""}">${IC[i]}<span>${lbl(k)}</span></a>`).join("");
 document.querySelectorAll("[data-l]").forEach(b=>b.classList.toggle("on",b.dataset.l==S.lang));
 const gs=$("gs");gs.placeholder=t("s");if(document.activeElement!=gs)gs.value=S.q;
 const ava=$("ava");const nm=(S.name||Cloud.user?.email||"").trim();
 ava.innerHTML=nm?esc(nm[0].toUpperCase()):IC.user;ava.title=t("me")}

/* ===== Главная ===== */
function home(a){
 const day=BOOKS[new Date().getDate()%BOOKS.length];
 const feat=[BOOKS[(day.id+1)%BOOKS.length],day,BOOKS[(day.id+3)%BOOKS.length]];
 const rd=reading();
 const byL=l=>BOOKS.filter(b=>b.l==l);
 const gens=[...new Set(BOOKS.map(b=>b.g))];
 a.innerHTML=`<main>
<section class="hero"><div class="hero-t"><span class="eyebrow">${t("heroEy")}</span><h1>${t("h1")}</h1><p>${t("hp2")}</p>
<div class="hero-b"><a class="btn pri big" href="#/book/${day.id}">${t("heroRead")}</a><a class="btn ghost big" href="#/books">${t("br")}</a></div>
<span class="aipill">${IC.ai.replace("<svg",'<svg width="16" height="16"')} ${t("ai")}</span></div>
<div class="hero-c">${feat.map(cover).join("")}</div></section>
<div class="chips genres">${gens.map(g=>`<a class="chip" href="#/books?gn=${g}">${esc(gname(g))}</a>`).join("")}${["kz","ru","en"].filter(l=>byL(l).length).map(l=>`<a class="chip" href="#/books?fl=${l}">${LANG_TAG[l]} · ${t(l)}</a>`).join("")}</div>
${rd.length?`<section class="shelf"><div class="sh"><h2>${t("cont")}</h2></div><div class="cont">${rd.slice(0,4).map(ccard).join("")}</div></section>`:""}
${shelf(t("shelfKz"),byL("kz"),"#/books?fl=kz")}
${shelf(t("shelfRu"),byL("ru"),"#/books?fl=ru")}
<section class="shelf"><div class="day">${cover(day)}<div><span class="eyebrow">${t("pg")}</span><h3>${esc(day.t)}</h3><p>${esc(day.a)}${day.y?" · "+day.y:""} · ${esc(gname(day.g))}${day.d?"<br>"+esc(day.d):""}</p><a class="btn pri" href="#/read/${day.id}">${IC.play.replace("<svg",'<svg width="16" height="16"')} ${t("open")}</a></div></div></section>
${shelf(t("shelfEn"),byL("en"),"#/books?fl=en")}
${shelf(t("shelfPoetry"),BOOKS.filter(b=>b.g=="poetry"),"#/books?gn=poetry")}
${shelf(t("shelfProse"),BOOKS.filter(b=>b.g!="poetry"))}
</main>${foot()}`}
const foot=()=>`<footer><span>© Кітапхана · ${t("footNote")}</span><a href="#/faq">${t("faq")}</a></footer>`;

/* ===== Каталог ===== */
function list(){const q=S.q.toLowerCase().trim();
 const l=BOOKS.filter(b=>(S.fl=="all"||b.l==S.fl)&&(S.gn=="all"||b.g==S.gn)&&(b.t+" "+b.a).toLowerCase().includes(q));
 if(S.sort=="title")l.sort((x,y)=>x.t.localeCompare(y.t));if(S.sort=="year")l.sort((x,y)=>(x.y||0)-(y.y||0));return l}
function catalog(a){
 const langs=["all",...new Set(BOOKS.map(b=>b.l))],gens=["all",...new Set(BOOKS.map(b=>b.g))];
 const chip=(k,v,label)=>`<button class="chip ${S[k]==v?"on":""}" onclick="S.${k}='${v}';save();catalog($('app'))">${esc(label)}</button>`;
 a.innerHTML=`<main><h1 class="pt">${S.q?`${t("resFor")} «${esc(S.q)}»`:t("booksT")}</h1>
<div class="fil"><div class="chips">${gens.map(g=>chip("gn",g,gname(g))).join("")}</div>
<div class="fil-row"><div class="chips">${langs.map(l=>chip("fl",l,l=="all"?t("all"):t(l))).join("")}</div>
<select aria-label="sort" onchange="S.sort=this.value;save();fillGrid()">${["pop","title","year"].map(v=>`<option value="${v}" ${S.sort==v?"selected":""}>${t("sort_"+v)}</option>`).join("")}</select></div></div>
<p class="cnt" id="cnt"></p><div class="grid" id="g"></div></main>`;
 fillGrid()}
function fillGrid(){const l=list(),g=$("g");if(!g)return;
 $("cnt").textContent=tf("found",l.length);
 g.innerHTML=l.length?l.map(card).join(""):`<div class="empty" style="grid-column:1/-1">${t("none")}</div>`}
$("gs").addEventListener("input",e=>{S.q=e.target.value;saveLocal();
 if(parseHash().p!="books"){history.replaceState(null,"","#/books");draw();$("gs").focus()}
 else{const h=$("app").querySelector(".pt");if(h)h.innerHTML=S.q?`${t("resFor")} «${esc(S.q)}»`:t("booksT");fillGrid()}});
$("gs").addEventListener("keydown",e=>{if(e.key=="Enter")e.target.blur()});

/* ===== Страница книги ===== */
const COMS={};
function bookPage(a,id){const b=bookById(id);
 if(!b){a.innerHTML=`<main><div class="empty">${t("none")}</div></main>`;return}
 const p=pct(b),done=has(id,"done");
 const similar=BOOKS.filter(x=>x.id!=id&&(x.g==b.g||x.a==b.a||x.l==b.l)).sort((x,y)=>(y.a==b.a)-(x.a==b.a)||(y.g==b.g)-(x.g==b.g));
 a.innerHTML=`<main>
<div class="bk-top"><div class="bk-cv">${cover(b)}</div><div class="bk-info">
<nav class="crumbs"><a href="#/books">${t("catNav")}</a> / <a href="#/books?gn=${b.g}">${esc(gname(b.g))}</a></nav>
<h1>${esc(b.t)}</h1><a class="bk-a" href="#/books?q=${encodeURIComponent(b.a)}">${esc(b.a)}</a>
<div class="meta">${b.y?`<span><small>${t("yearL")}</small>${b.y}</span>`:""}<span><small>${t("langL")}</small>${esc(t(b.l))}</span><span><small>${t("genreL")}</small>${esc(gname(b.g))}</span><span><small>${t("pagesL")}</small>${b.np||1}</span></div>
${p?`<div class="bk-prog"><div class="pbar"><span style="width:${p}%"></span></div><small>${p}% ${t("pct")}</small></div>`:""}
<div class="acts"><a class="btn pri big" href="#/read/${id}">${IC.play.replace("<svg",'<svg width="18" height="18"')} ${t(p?"cont":"open")}</a>
<button class="btn ${has(id,"save")?"on":""}" onclick="tog(${id},'save')">${has(id,"save")?"✓ ":"+ "}${t("wantRead")}</button>
<button class="btn ${done?"on":""}" onclick="tog(${id},'done')">${done?"✓ ":""}${t("done")}</button>
<button class="icb ${has(id,"fav")?"on":""}" onclick="tog(${id},'fav')" aria-label="${t("fav")}" title="${t("fav")}">♥</button></div>
<div class="aihint">${IC.ai.replace("<svg",'<svg width="22" height="22" style="color:var(--accent);flex:none"')}<span><b>${t("aiT")}</b><br>${t("aiBook")}</span></div>
</div></div>
<section class="about"><h2>${t("aboutT")}</h2>${b.d?`<p>${esc(b.d)}</p>`:""}<dl><dt>${t("authorL")}</dt><dd>${esc(b.a)}</dd>${b.y?`<dt>${t("yearL")}</dt><dd>${b.y}</dd>`:""}<dt>${t("langL")}</dt><dd>${esc(t(b.l))}</dd>${b.src?`<dt>${t("srcL")}</dt><dd>${esc(b.src)}</dd>`:""}</dl></section>
${shelf(t("similar"),similar.slice(0,12))}
${comSection(id)}</main>`;
 if(!Cloud.on)return;
 if(COMS[id]!=null)$("coms").innerHTML=COMS[id];loadComments(id);
 const f=$("cf");if(f)f.onsubmit=async e=>{e.preventDefault();const ta=f.elements.body,v=ta.value.trim();if(!v)return;const btn=f.querySelector("button");btn.disabled=true;
  try{await Cloud.addComment(id,v);ta.value="";await loadComments(id)}catch(err){alertBox(t("comErr"))}btn.disabled=false}}
function tog(id,k){const m=S.my[id]||[];S.my[id]=m.includes(k)?m.filter(x=>x!=k):[...m,k];if(k=="done"&&S.my[id].includes("done"))S.my[id]=S.my[id].filter(x=>x!="read");save();const y=scrollY;draw();scrollTo(0,y)}

/* ===== Вопросы ===== */
function faq(a){
 a.innerHTML=`<main><h1 class="pt">${t("faqT")}</h1><div class="faq">${t("faqs").map(([q,ans])=>`<details><summary>${esc(q)}</summary><p>${esc(ans)}</p></details>`).join("")}</div></main>${foot()}`}

/* ===== Вход и «Моя полка» ===== */
let authMode="login",authMsg="";
function authForm(a){
 const up=authMode=="signup";
 a.innerHTML=`<main><div class="authbox"><h1>${t(up?"signupT":"loginT")}</h1><p class="muted">${t("loginWhy")}</p>
${Cloud.blockedMsg?`<p class="err">${t("blocked")}</p>`:""}${authMsg?`<p class="${authMsg==t("checkMail")?"ok":"err"}">${esc(authMsg)}</p>`:""}
<form id="af">${up?`<label>${t("yourName")}<input name="name" autocomplete="name" required maxlength="60"></label>`:""}
<label>${t("email")}<input name="email" type="email" autocomplete="email" required></label>
<label>${t("pass")}<input name="pass" type="password" minlength="6" autocomplete="${up?"new-password":"current-password"}" required></label>
<button class="btn pri big" type="submit">${t(up?"signup":"login")}</button></form>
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
 const ks=["read","save","fav","done","words"];
 const cnt=k=>k=="words"?S.words.length:BOOKS.filter(b=>has(b.id,k)).length;
 const k=ks[S.tab]||"read",items=BOOKS.filter(b=>has(b.id,k));
 const body=k=="words"
  ?(S.words.length?S.words.map((w,i)=>{const b=bookById(w.book);return`<div class="wrow"><b>${esc(w.word)}${w.lemma&&w.lemma.toLowerCase()!=w.word.toLowerCase()?` <small style="font-weight:500;color:var(--muted)">(${esc(w.lemma)})</small>`:""}</b><button onclick="delW(${i})">${t("del")}</button><span class="tr">${esc(w.translation)}</span><small>${esc(w.meaning)}${b?` · ${esc(b.t)}`:""}</small></div>`}).join(""):`<div class="empty">${t("wemp")}</div>`)
  :(items.length?`<div class="grid">${items.map(card).join("")}</div>`:`<div class="empty">${t("emp")}<br><br><a class="btn pri" href="#/books">${t("br")}</a></div>`);
 const nm=(S.name||Cloud.user?.email||"?").trim();
 a.innerHTML=`<main><div class="prof"><div class="ava">${esc(nm[0].toUpperCase())}</div><div class="prof-n"><input id="nm" placeholder="${t("nm")}" value="${esc(S.name)}" aria-label="${t("nm")}"><br><small>${Cloud.user?esc(Cloud.user.email)+(Cloud.isAdmin()?` · <b>${t("admin")}</b>`:""):t("noCloud")}</small></div>${Cloud.user?`<button class="btn" onclick="Cloud.signOut()">${t("logout")}</button>`:""}</div>
<div class="stats"><div><b>${cnt("done")}</b><small>${t("st")}</small></div><div><b>${cnt("read")}</b><small>${t("read")}</small></div><div><b>${S.words.length}</b><small>${t("words")}</small></div></div>
<div class="chips seg">${t("tabs").map((x,i)=>`<button class="chip ${S.tab==i?"on":""}" onclick="S.tab=${i};save();draw()">${x} · ${cnt(ks[i])}</button>`).join("")}</div>
${body}</main>`;
 $("nm").oninput=e=>{S.name=e.target.value;save()};$("nm").onchange=()=>chrome()}
function delW(i){S.words.splice(i,1);save();draw()}

/* ===== Админка ===== */
async function admin(a){
 if(!Cloud.on||!Cloud.isAdmin()){a.innerHTML=`<main><div class="empty">${t("admOnly")}</div></main>`;return}
 a.innerHTML=`<main><h1 class="pt">${t("admT")}</h1><div class="empty"><span class="dot"></span></div></main>`;
 try{
  const[us,cs]=await Promise.all([Cloud.users(),Cloud.latestComments()]);
  if(S.page!="admin")return;
  a.innerHTML=`<main><h1 class="pt">${t("admT")} · ${us.length}</h1><div class="tablewrap"><table class="adm"><thead><tr><th>${t("admUser")}</th><th>${t("admReg")}</th><th>${t("admSeen")}</th><th>${t("admState")}</th><th></th></tr></thead><tbody>
${us.map(u=>`<tr class="${u.blocked?"blk":""}"><td><b>${esc(u.name||"—")}</b><br><small>${esc(u.email)}</small>${u.role=="admin"?` <span class="pill">${t("admin")}</span>`:""}</td><td>${fmtDate(u.created_at)}</td><td>${fmtDate(u.last_seen)}</td><td>${t(u.blocked?"admBlk":"admOk")}</td>
<td>${u.id==Cloud.user.id?`<small>${t("admYou")}</small>`:`<button class="btn ${u.blocked?"pri":""}" onclick="admBlock('${u.id}',${!u.blocked})">${t(u.blocked?"admUnblock":"admBlock")}</button>`}</td></tr>`).join("")}
</tbody></table></div>
<div class="comments"><h2>${t("admCom")}</h2><div class="comlist">${cs.length?cs.map(c=>comRow(c,true)).join(""):`<div class="empty">${t("comNone")}</div>`}</div></div></main>`;
 }catch(e){a.innerHTML=`<main><div class="empty">${t("comErr")}</div></main>`}}
async function admBlock(id,v){try{await Cloud.setBlocked(id,v)}catch(e){}draw()}

/* ===== Комментарии ===== */
const comRow=(c,showBook)=>{const mine=Cloud.user&&(c.user_id==Cloud.user.id||Cloud.isAdmin());const b=showBook&&bookById(c.book_id);
 return`<div class="com"><div class="comhd"><b>${esc(c.author_name)}</b><small>${fmtDate(c.created_at)}${b?` · <a href="#/book/${b.id}">${esc(b.t)}</a>`:""}</small>${mine?`<button onclick="delCom(${c.id},${c.book_id})">${t("del")}</button>`:""}</div><p>${esc(c.body)}</p></div>`};
async function loadComments(id){
 try{const cs=await Cloud.comments(id);COMS[id]=cs.length?cs.map(c=>comRow(c)).join(""):`<p class="muted">${t("comNone")}</p>`}
 catch(e){COMS[id]=`<p class="muted">${t("comErr")}</p>`}
 const box=$("coms");if(box&&parseHash().arg==id)box.innerHTML=COMS[id]}
async function delCom(id,bookId){try{await Cloud.delComment(id)}catch(e){}if(S.page=="admin")draw();else loadComments(bookId)}
function comSection(id){
 if(!Cloud.on)return"";
 const form=Cloud.user?`<form id="cf" class="comform"><textarea name="body" maxlength="2000" required placeholder="${t("comPh")}"></textarea><button class="btn pri" type="submit">${t("comSend")}</button></form>`
  :`<a class="link" href="#/me">${t("comLogin")} →</a>`;
 return`<section class="comments"><h2>${t("comT")}</h2>${form}<div id="coms"><span class="dot"></span></div></section>`}
function alertBox(msg){const c=$("coms");if(c)c.insertAdjacentHTML("afterbegin",`<p class="err">${esc(msg)}</p>`)}

document.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{S.lang=b.dataset.l;save();if(RD)rdDraw();draw()});
addEventListener("hashchange",()=>{const p=parseHash().p;draw();if(p!="read")scrollTo(0,0)});

let catalogState="load";
document.addEventListener("DOMContentLoaded",()=>{if(catalogState=="load")draw()});
Promise.all([
 fetch("books/catalog.json").then(r=>{if(!r.ok)throw r;return r.json()}).then(l=>{BOOKS=l;catalogState="ok"}).catch(()=>{catalogState="lerr"}),
 Cloud.start().catch(()=>{})
]).then(()=>{if(document.readyState=="loading")document.addEventListener("DOMContentLoaded",draw);else draw()});
