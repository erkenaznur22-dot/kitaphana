/* Вход, синхронизация кабинета, комментарии и админка через Supabase.
   Если SUPABASE_URL не задан в js/config.js, сайт работает без входа (всё хранится в браузере). */
const Cloud={on:false,db:null,user:null,profile:null};
if(typeof SUPABASE_URL=="string"&&SUPABASE_URL&&window.supabase){
 Cloud.db=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);Cloud.on=true}

Cloud.isAdmin=()=>Cloud.profile?.role=="admin";

Cloud.start=async()=>{
 if(!Cloud.on)return;
 const{data}=await Cloud.db.auth.getSession();
 await Cloud.setUser(data.session?.user||null);
 Cloud.db.auth.onAuthStateChange((_e,s)=>{const u=s?.user||null;if((u?.id||null)!=(Cloud.user?.id||null))Cloud.setUser(u).then(()=>draw())})};

Cloud.setUser=async u=>{
 Cloud.user=u;Cloud.profile=null;
 if(!u)return;
 let p=null;
 try{const r=await Cloud.db.rpc("ensure_profile");if(!r.error&&r.data&&r.data.id)p=r.data}catch(e){}
 if(!p){const{data}=await Cloud.db.from("profiles").select("*").eq("id",u.id).maybeSingle();p=data}
 Cloud.profile=p||{id:u.id,email:u.email,name:"",role:"user",blocked:false};
 if(Cloud.profile.blocked){Cloud.blockedMsg=true;await Cloud.db.auth.signOut();Cloud.user=null;Cloud.profile=null;return}
 if(!S.name&&Cloud.profile.name)S.name=Cloud.profile.name;
 Cloud.db.from("profiles").update({last_seen:new Date().toISOString()}).eq("id",u.id).then(()=>{});
 await Cloud.pull()};

/* Синхронизация личного кабинета */
const SYNC_KEYS=["my","pr","at","words","name"];
Cloud.pull=async()=>{
 const{data}=await Cloud.db.from("user_state").select("state").eq("user_id",Cloud.user.id).maybeSingle();
 const r=data?.state;
 if(r){S.my={...S.my,...r.my};S.pr={...S.pr,...r.pr};S.at={...S.at,...r.at};
  const seen=new Set(S.words.map(w=>w.word+"|"+w.book+"|"+w.tg));
  S.words=[...S.words,...(r.words||[]).filter(w=>!seen.has(w.word+"|"+w.book+"|"+w.tg))].sort((a,b)=>(b.at||0)-(a.at||0));
  if(r.name)S.name=r.name}
 saveLocal();Cloud.push()};
let pushT=null;
Cloud.push=()=>{if(!Cloud.user)return;clearTimeout(pushT);pushT=setTimeout(()=>{
 const state={};SYNC_KEYS.forEach(k=>state[k]=S[k]);
 Cloud.db.from("user_state").upsert({user_id:Cloud.user.id,state,updated_at:new Date().toISOString()}).then(()=>{});
 if(Cloud.profile&&Cloud.profile.name!=S.name){Cloud.profile.name=S.name;Cloud.db.from("profiles").update({name:S.name}).eq("id",Cloud.user.id).then(()=>{})}
},1200)};

Cloud.signIn=(email,password)=>Cloud.db.auth.signInWithPassword({email,password});
Cloud.signUp=(email,password,name)=>Cloud.db.auth.signUp({email,password,options:{data:{name},emailRedirectTo:location.origin+location.pathname}});
Cloud.signOut=async()=>{await Cloud.db.auth.signOut();Cloud.user=null;Cloud.profile=null;
 Object.assign(S,{my:{},pr:{},at:{},words:[],name:""});saveLocal();authMode="login";authMsg="";draw()};

/* Комментарии */
Cloud.comments=async bookId=>{const{data,error}=await Cloud.db.from("comments").select("id,user_id,author_name,body,created_at").eq("book_id",bookId).order("created_at",{ascending:false}).limit(100);if(error)throw error;return data};
Cloud.addComment=async(bookId,body)=>{const{error}=await Cloud.db.from("comments").insert({book_id:bookId,body});if(error)throw error};
Cloud.delComment=async id=>{const{error}=await Cloud.db.from("comments").delete().eq("id",id);if(error)throw error};

/* Админка */
Cloud.users=async()=>{const{data,error}=await Cloud.db.from("profiles").select("*").order("created_at",{ascending:false});if(error)throw error;return data};
Cloud.setBlocked=async(id,blocked)=>{const{error}=await Cloud.db.from("profiles").update({blocked}).eq("id",id);if(error)throw error};
Cloud.latestComments=async()=>{const{data,error}=await Cloud.db.from("comments").select("id,book_id,author_name,body,created_at").order("created_at",{ascending:false}).limit(30);if(error)throw error;return data};
