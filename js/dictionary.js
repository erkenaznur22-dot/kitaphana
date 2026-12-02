/* ===== ИИ-словарь: нажми на слово или выдели фразу ===== */
const WCH=/[\p{L}\p{M}'’\-]/u;
function wordAt(x,y){let node,off;
 if(document.caretPositionFromPoint){const p=document.caretPositionFromPoint(x,y);if(!p)return null;node=p.offsetNode;off=p.offset}
 else if(document.caretRangeFromPoint){const r=document.caretRangeFromPoint(x,y);if(!r)return null;node=r.startContainer;off=r.startOffset}
 if(!node||node.nodeType!==3)return null;const s=node.textContent;let a=off,z=off;
 while(a>0&&WCH.test(s[a-1]))a--;while(z<s.length&&WCH.test(s[z]))z++;
 while(a<z&&/['’\-]/.test(s[a]))a++;while(z>a&&/['’\-]/.test(s[z-1]))z--;
 if(z-a<1)return null;const r=document.createRange();r.setStart(node,a);r.setEnd(node,z);
 const q=r.getBoundingClientRect();if(x<q.left-4||x>q.right+4||y<q.top-4||y>q.bottom+4)return null;return r}
function ctxOf(r){const p=r.startContainer.parentElement?.closest("p");const full=(p?p.textContent:r.toString()).replace(/\s+/g," ").trim();const w=r.toString(),i=full.indexOf(w);
 if(full.length<=320||i<0)return full.slice(0,320);const a=Math.max(0,i-150);return(a>0?"…":"")+full.slice(a,a+300)+"…"}
let down=null,pend=null,selT,quietUntil=0;
const inText=n=>{const rb=$("rb");return RD&&rb&&n&&rb.contains(n)&&!n.parentElement?.closest(".tipbar,button")};
document.addEventListener("pointerdown",e=>{down={x:e.clientX,y:e.clientY,t:Date.now()}});
document.addEventListener("pointerup",e=>{if(!inText(e.target)||e.target.closest?.("button,img"))return;
 const moved=down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>8;
 setTimeout(()=>{const sel=getSelection();
  if(sel&&!sel.isCollapsed&&inText(sel.anchorNode)){showFab(sel.getRangeAt(0).cloneRange());return}
  if(!moved&&S.tap&&down&&Date.now()-down.t<500){const r=wordAt(e.clientX,e.clientY);if(r){quietUntil=Date.now()+900;clearTimeout(selT);sel.removeAllRanges();sel.addRange(r);hideFab();ask(r.toString(),ctxOf(r))}}},30)});
document.addEventListener("selectionchange",()=>{const sel=getSelection();if(!sel||sel.isCollapsed||!inText(sel.anchorNode))return;
 if(Date.now()<quietUntil)return;clearTimeout(selT);selT=setTimeout(()=>{if(Date.now()<quietUntil)return;if(!sel.isCollapsed&&sel.rangeCount&&inText(sel.anchorNode))showFab(sel.getRangeAt(0).cloneRange())},450)});
function showFab(r){const s=r.toString().trim();if(!s||s.length>200){hideFab();return}pend=r;
 const q=r.getBoundingClientRect(),f=$("fab");f.textContent="Аа→ "+t("tr");f.hidden=false;
 const w=f.offsetWidth;f.style.left=Math.max(12,Math.min(innerWidth-w-12,q.left+q.width/2-w/2))+"px";
 f.style.top=Math.min(innerHeight-110,q.bottom+10)+"px"}
function hideFab(){$("fab").hidden=true}
$("fab").addEventListener("pointerdown",e=>e.preventDefault());
$("fab").onclick=()=>{if(pend)ask(pend.toString().replace(/\s+/g," ").trim(),ctxOf(pend));hideFab()};

let samplePr=null,ctl=null,lastQ=null;
const getSample=()=>samplePr||(samplePr=window.claude?.use?window.claude.use("sample").catch(()=>null):Promise.resolve(null));
getSample();
/* Бесплатный перевод без ключа (MyMemory). Работает на любом хостинге.
   Даёт перевод слова и предложения; подробное объяснение — только с ИИ-сервером. */
const MM={ru:"ru",kz:"kk",en:"en"};
async function mmTranslate(text,from,to,signal){
 const u="https://api.mymemory.translated.net/get?q="+encodeURIComponent(text.slice(0,450))+"&langpair="+MM[from]+"|"+MM[to];
 const r=await fetch(u,{signal});if(!r.ok)throw{code:r.status==429?"rate_limited":"fail"};
 const j=await r.json();if(j.responseStatus==429||j.quotaFinished)throw{code:"rate_limited"};
 const tx=j.responseData?.translatedText||"";if(!tx||/MYMEMORY WARNING/i.test(tx))throw{code:"rate_limited"};
 return tx}
async function freeJSON(q,signal){
 let to=q.to;const same=q.from==to;
 if(same)to=q.from=="ru"?"kz":"ru";
 const isPhrase=/\s/.test(q.word.trim());
 const [tr,ctx]=await Promise.all([mmTranslate(q.word,q.from,to,signal),isPhrase?Promise.resolve(""):mmTranslate(q.ctx.replace(/^…|…$/g,""),q.from,to,signal).catch(()=>"")]);
 return{lemma:q.word,partOfSpeech:"",translation:tr,meaning:ctx,note:same?t("freeSame"):""}}
async function aiJSON(prompt,signal,q){
 const sample=await getSample();
 if(sample)return sample.json(prompt,{modelTier:"quick",signal});
 if(AI_ENDPOINT){const r=await fetch(AI_ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt}),signal});if(!r.ok)throw{code:r.status==429?"rate_limited":"fail"};return r.json()}
 if(q&&MM[q.from]&&MM[q.to])return freeJSON(q,signal);
 throw{code:"no_ai"}}
function closeDict(){ctl?.abort();const d=$("dict");if(d)d.hidden=true}
function defTarget(){return S.tgt||(RD&&RD.b.l=="kz"?"ru":S.lang=="kz"?"kz":"ru")}
async function ask(word,ctx){if(!word||!RD)return;const b=RD.b;lastQ={word,ctx};
 ctl?.abort();ctl=new AbortController();const tg=defTarget();
 const d=$("dict");d.hidden=false;
 d.innerHTML=`<div class="grip"></div><div class="hd"><small>${t("to")}</small><select id="tgt" aria-label="target">${Object.entries(TARGETS).map(([k,v])=>`<option value="${k}" ${k==tg?"selected":""}>${v[0]}</option>`).join("")}</select><button class="x" onclick="closeDict()" aria-label="${t("close")}">✕</button></div>
 <div class="w" id="dw"></div><div id="dbody"><div class="think"><span class="dot"></span>${t("think")}</div></div>`;
 $("dw").textContent=word;
 $("tgt").onchange=e=>{S.tgt=e.target.value;save();ask(lastQ.word,lastQ.ctx)};
 const LN={ru:"русский",kz:"казахский",en:"английский"}[b.l]||b.l;
 const prompt=`Ты словарь-помощник в онлайн-библиотеке. Читатель выделил в тексте книги фрагмент и хочет его понять.
Книга: «${b.t}», ${b.a}${b.y?", "+b.y:""}. Язык текста: ${LN}.
Выделено: «${word}»
Контекст: «${ctx}»

Ответь на ${TARGETS[tg][1]} языке, просто и понятно, как для школьника. Объясняй смысл именно в этом контексте.
Верни только JSON:
{"lemma":"начальная форма слова (для фразы — как в тексте)","partOfSpeech":"часть речи коротко, для фразы пустая строка","translation":"короткий перевод или синоним, 1-4 слова","meaning":"что это значит здесь, 1-2 предложения","note":"если слово устаревшее, поэтическое, диалектное или редкое — скажи и дай современный вариант; иначе пустая строка"}`;
 const body=$("dbody");
 try{const r=await aiJSON(prompt,ctl.signal,{word,ctx,from:b.l,to:tg});body.innerHTML="";
  const add=(cls,txt,tagN="div")=>{if(!txt)return;const n=document.createElement(tagN);n.className=cls;n.textContent=txt;body.append(n)};
  if(r.lemma&&r.lemma.toLowerCase()!=word.toLowerCase())$("dw").textContent=word+" → "+r.lemma;
  add("pos",r.partOfSpeech);add("tr",r.translation);add("mean",r.meaning,"p");add("note",r.note);add("ctx",ctx);
  const has=S.words.some(x=>x.word==word&&x.book==b.id&&x.tg==tg);
  const btn=document.createElement("button");btn.className="btn g sv";btn.textContent=has?t("swd"):"＋ "+t("sw");btn.disabled=has;
  btn.onclick=()=>{S.words.unshift({word,lemma:r.lemma||word,translation:r.translation||"",meaning:r.meaning||"",book:b.id,tg,at:Date.now()});save();btn.textContent=t("swd");btn.disabled=true};
  body.append(btn);
 }catch(e){if(e?.code=="cancelled"||e?.name=="AbortError")return;
  const p=document.createElement("p");p.style.opacity=.8;p.textContent=t({no_ai:"noai",not_granted:"deny",rate_limited:"rate"}[e?.code]||"fail");body.replaceChildren(p)}}
