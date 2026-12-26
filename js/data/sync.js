const ACCESS_KEYS=["owned","fbUntil","free","sessions","appliedReqs","course"];
 
const rFail={},rSaveFail={},rSavedHooks=[],rWroteAt={},rFixHooks=[],rConflictHooks=[];      
const accessOf=u=>{u=u||{};return{owned:Array.isArray(u.owned)?u.owned.slice():[],fbUntil:u.fbUntil||null,free:!!u.free,sessions:+u.sessions||0,appliedReqs:Array.isArray(u.appliedReqs)?u.appliedReqs.slice():[],...(u.course===true?{course:true}:{})}};  
const accessSet=x=>!!(x.owned.length||x.fbUntil||x.free||x.sessions||x.appliedReqs.length);
function ownerOf(p,d){
 if(p.startsWith("p/")||p.startsWith("v/"))return null;
 if(p.startsWith("u/")||p.startsWith("a/")||p.startsWith("c/"))return p.slice(2);
 if(p.startsWith("s/")||p.startsWith("m/"))return p.slice(2).split("~")[0];
 if(p.startsWith("pay/")||p.startsWith("pr/"))return d.u||ME;
 if(p.startsWith("n/"))return d.to==="master"?(d.go&&d.go.u)||ME:d.to;
 return ME;
}
function rSerialize(db){
 const o={},pg=JSON.parse(JSON.stringify(db.program||null));o["p/program"]={program:pg,links:db.links||null};
  
 (pg||[]).forEach(s=>{const vs={},vp="v/"+s.n;(s.lessons||[]).forEach(l=>{if(l.video)vs[l.id]=l.video;if(!l.video||vp in rRemote)delete l.video});o[vp]={videos:vs}});
 Object.values(db.users).forEach(u=>{
  const rest=Object.assign({},u),ap="a/"+rkey(u.id),hasA=ap in rRemote||ap in rPend,lu=rRemote["u/"+rkey(u.id)];delete rest.spreads;delete rest.pass;delete rest.free;delete rest.passed;delete rest.legacy;delete rest.openAll;delete rest.tested;delete rest.done;delete rest.course;
   
  if(!hasA&&lu)ACCESS_KEYS.forEach(k=>{if(k in lu)rest[k]=lu[k]});
  o["u/"+rkey(u.id)]=JSON.parse(JSON.stringify(rest));
   
  const ac=accessOf(u);if(!IS_M||accessSet(ac)||hasA)o[ap]=ac;
   
  const cp="c/"+rkey(u.id),pd=Array.isArray(u.passed)?u.passed.slice():[];if(IS_M&&(pd.length||cp in rRemote))o[cp]=Object.assign({},rRemote[cp]||{},{passed:pd},u.done===true?{done:true}:{});
  (u.spreads||[]).forEach(x=>{
   const b=JSON.parse(JSON.stringify(x)),k=rkey(u.id)+"~"+x.id;b.uid=u.id;
   const put=(f,str)=>{const n=Math.ceil(str.length/RCH);for(let i=0;i<n;i++)o[`m/${k}~${f}~${i}`]={d:str.slice(i*RCH,(i+1)*RCH)};return n};
   if(b.img&&!isSB(b.img)){b.imgN=put("img",b.img);b.img=null}
   if(b.voice&&b.voice.src&&!isSB(b.voice.src)){b.voiceN=put("voice",b.voice.src);b.voice.src=""}
   if(b.final&&b.final.voice&&b.final.voice.src&&!isSB(b.final.voice.src)){const fv=b.final.voice;fv.vid=rkey(fv.vid||"fin");fv.n=put("tv"+fv.vid,fv.src);fv.src=""}
   (b.thread||[]).forEach(m=>{if(m.img&&!isSB(m.img)){const iid=rkey(m.iid||m.at);m.iid=iid;m.imgN=put("ti"+iid,m.img);m.img=null}
    if(m.more&&m.more.length&&!m.more.some(isSB)){const iid=m.iid||(m.iid=rkey(m.at));m.moreN=m.more.map((d,j)=>put("ti"+iid+"m"+j,d));delete m.more}
    if(m.vids)m.vids=m.vids.filter(v=>!v.local)});
   (b.thread||[]).forEach(m=>{if(m.voice&&m.voice.src&&!isSB(m.voice.src)){const vid=rkey(m.voice.vid||m.at);m.voice.vid=vid;m.voice.n=put("tv"+vid,m.voice.src);m.voice.src=""}});
   o["s/"+k]=b});
 });
 db.payments.forEach(p=>o["pay/"+rkey(p.id)]=p);
 (db.payReqs||[]).forEach(r=>o["pr/"+rkey(r.id)]=r);
 db.notifs.forEach(n=>o["n/"+rkey(n.id)]=n);
 return o;
}
function rDeserialize(m){
 const db={program:JSON.parse(JSON.stringify((m["p/program"]||{}).program||null)),links:(m["p/program"]||{}).links||null,users:{},payments:[],payReqs:[],notifs:[],done:0};
 for(const p in m)if(p.startsWith("u/")){const d=JSON.parse(JSON.stringify(m[p]));d.spreads=[];if(!d.notes)d.notes={};db.users[d.id]=d}
  
 (db.program||[]).forEach(s=>{const v=m["v/"+s.n];(s.lessons||[]).forEach(l=>l.video=(v?(v.videos||{})[l.id]:l.video)||"")});
  
 for(const id in db.users){const ac=accessOf(m["a/"+rkey(id)]);ACCESS_KEYS.forEach(k=>db.users[id][k]=ac[k]);const u=db.users[id],c=m["c/"+rkey(id)]||{},num=x=>Array.isArray(x)?x.filter(v=>typeof v==="number"):[];
   
  if("c/_progress" in m){u.passed=num(c.passed);u.legacy=num(c.legacy);u.openAll=c.all===true}else{u.passed=Array.from({length:Math.max(0,((u.cur||{}).stage||1)-1)},(_,i)=>i+1);u.legacy=[];u.openAll=false}
  

  if("c/_progress" in m){u.tested=num(TESTS[id]);u.done=c.done===true}else{u.tested=u.passed.filter(n=>n<=5);u.done=u.passed.includes(6)}}
 for(const p in m){const d=m[p];
  if(p.startsWith("s/")){const u=db.users[d.uid];if(!u)continue;const x=JSON.parse(JSON.stringify(d)),k=p.slice(2);delete x.uid;
   for(const f of ["img","voice"]){const n=x[f+"N"];delete x[f+"N"];if(!n)continue;let s="";
    for(let i=0;i<n;i++){const c=m[`m/${k}~${f}~${i}`];if(!c){s=null;break}s+=c.d}
    if(f==="img")x.img=s;else if(x.voice)x.voice.src=s||""}
   if(x.final&&x.final.voice&&x.final.voice.n){const fv=x.final.voice;let s="";for(let i=0;i<fv.n;i++){const c=m[`m/${k}~tv${fv.vid}~${i}`];if(!c){s="";break}s+=c.d}fv.src=s;delete fv.n}
   (x.thread||[]).forEach(mm=>{if(mm.imgN){let s="";for(let i=0;i<mm.imgN;i++){const c=m[`m/${k}~ti${mm.iid}~${i}`];if(!c){s="";break}s+=c.d}mm.img=s||null;delete mm.imgN}
    if(mm.moreN){mm.more=mm.moreN.map((n,j)=>{let s="";for(let i=0;i<n;i++){const c=m[`m/${k}~ti${mm.iid}m${j}~${i}`];if(!c)return "";s+=c.d}return s}).filter(Boolean);delete mm.moreN}});
   (x.thread||[]).forEach(mm=>{if(mm.voice&&mm.voice.n){let s="";for(let i=0;i<mm.voice.n;i++){const c=m[`m/${k}~tv${mm.voice.vid}~${i}`];if(!c){s="";break}s+=c.d}mm.voice.src=s;delete mm.voice.n}});
   u.spreads.push(x)}
  else if(p.startsWith("pay/"))db.payments.push(JSON.parse(JSON.stringify(d)));
  else if(p.startsWith("pr/"))db.payReqs.push(JSON.parse(JSON.stringify(d)));
  else if(p.startsWith("n/"))db.notifs.push(JSON.parse(JSON.stringify(d)));
 }
 Object.values(db.users).forEach(u=>u.spreads.sort((a,b)=>a.id-b.id));
 db.notifs.sort((a,b)=>(b.at||"").localeCompare(a.at||""));
 db.payments.sort((a,b)=>(a.at||"").localeCompare(b.at||""));
 return db;
}
const mayWrite=p=>IS_M||/^(u|s|m|n|pr)\//.test(p);  
const mayDelete=p=>mayWrite(p)&&!/^(a|v|c)\//.test(p);  



const isSB=v=>typeof v==="string"&&v.startsWith("sb:");
const SB_PH="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";  
const sbSigned={};let sbNoCache=false;  


const SAFE_DATA=/^data:(image|audio|video)\/[a-z0-9.+-]+(;[a-z0-9.+=-]+)*;base64,[a-z0-9+\/=\s]*$/i,SAFE_PATH=/^[A-Za-z0-9._~-]+(\/[A-Za-z0-9._~-]+)*$/;
const safeSrc=v=>typeof v==="string"&&(SAFE_DATA.test(v)||((/^blob:https?:\/\//i.test(v)||/^https:\/\//i.test(v)||v.startsWith(SB_URL+"/"))&&!/[\s"'<>`]/.test(v)))?v:SB_PH;
const mURL=v=>{if(typeof v==="string"&&v.startsWith("vf:"))return VaultFiles.url(v,sbNoCache);if(!isSB(v))return safeSrc(v);const p=v.slice(3);if(!SAFE_PATH.test(p))return SB_PH;const c=sbSigned[p];return !sbNoCache&&c&&c.exp>Date.now()?safeSrc(c.url):SB_PH+"#sb:"+p};
async function sbSign(paths){}
async function sbUrl(v){if(!isSB(v))return v;await sbSign([v.slice(3)]);const c=sbSigned[v.slice(3)];if(!c)throw{status:404};return c.url}
const MEDIA_DB_MAX=3*1024*1024;
let offBusy=false,offOff=false,mediaTry=0,mediaSince=0,mediaT=null;const sbInline=new Set();
 
function mediaSaved(k,f,v){const c=rRemote[`m/${k}~${f}~0`];if(c&&typeof c.d==="string"&&c.d&&v.startsWith(c.d))return true;
 const s=rRemote["s/"+k];if(!s)return false;const js=JSON.stringify(s);return js.includes("data:")&&js.includes(v)}
function pendingMedia(){const L=[];if(!CLOUD||!ME)return L;const meM=role==="master",side=meM?"master":"student";
 Object.values(DB.users).forEach(u=>(u.spreads||[]).forEach(x=>{
  const own=!meM&&S&&u.id===S.id;if(!own&&!meM)return;const k=rkey(u.id)+"~"+x.id;
  const add=(f,get,set)=>{const v=get();if(typeof v==="string"&&v.startsWith("data:")&&v.length>1500&&!v.endsWith("#")&&!sbInline.has(v)&&!mediaSaved(k,f,v))L.push({u,x,get,set})};
  if(own){add("img",()=>x.img,v=>x.img=v);if(x.voice)add("voice",()=>x.voice.src,v=>x.voice.src=v);if(x.final&&x.final.voice)add("tv"+rkey(x.final.voice.vid||"fin"),()=>x.final.voice.src,v=>x.final.voice.src=v)}
  (x.thread||[]).forEach(m=>{if(m.from!==side||m.del)return;const ti="ti"+rkey(m.iid||m.at);add(ti,()=>m.img,v=>m.img=v);
   (m.more||[]).forEach((d,j)=>add("ti"+(m.iid||rkey(m.at))+"m"+j,()=>m.more[j],v=>m.more[j]=v));if(m.voice)add("tv"+rkey(m.voice.vid||m.at),()=>m.voice.src,v=>m.voice.src=v)})}));
 return L}
async function offloadMedia(){
 for(const it of pendingMedia()){const d=it.get();let blob;
  try{blob=await (await fetch(d)).blob()}catch(_){it.set(d+"#");continue}  
  const ty=(blob.type||"").split(";")[0]||"application/octet-stream";
  const ext=/jpe?g/.test(ty)?"jpg":/png/.test(ty)?"png":/webp/.test(ty)?"webp":/gif/.test(ty)?"gif":/webm/.test(ty)?"webm":/ogg/.test(ty)?"ogg":/mp4|m4a|aac/.test(ty)?"m4a":/mpeg|mp3/.test(ty)?"mp3":/wav/.test(ty)?"wav":"bin";
  const hx=[...new Uint8Array(await crypto.subtle.digest("SHA-256",await blob.arrayBuffer()))].map(b=>b.toString(16).padStart(2,"0")).join("").slice(0,40);
  const path=`${it.u.id}/${hx}.${ext}`;
   
  try{await tusUpload("chat",path,blob,ty,null)}catch(e){if(!(e&&(e.status===409||(e.status===400&&/exist|duplicate/i.test(e.message||"")))))throw e}
  sbSigned[path]={url:d,exp:Date.now()+55*60000};  
  if(it.get()===d)it.set("sb:"+path)}
}
 
const heldOf=p=>p.startsWith("s/")?p:p.startsWith("m/")?"s/"+p.slice(2).split("~").slice(0,2).join("~"):null;
function mediaRelease(){for(const p of Object.keys(rPend))if(rPend[p].j==="hold"){delete rPend[p];if(p in rRemote)rState[p]=stable(rRemote[p]);else delete rState[p]}}
 
function unsaved(){if(!CLOUD||!ME)return false;if(Object.keys(rPend).length||Object.keys(rFail).length||offBusy)return true;try{return pendingMedia().length>0}catch(e){return false}}
function rPush(){
 if(!ME)return;
  
 const pm=offOff?[]:pendingMedia(),hold=new Set(pm.map(it=>"s/"+rkey(it.u.id)+"~"+it.x.id));
 if(pm.length&&!offBusy){offBusy=true;clearTimeout(mediaT);
  offloadMedia().then(()=>{offBusy=false;mediaTry=0;mediaSince=0;mediaRelease();rPush()},e=>{offBusy=false;
   if(e&&e.status>=400&&e.status<500&&e.status!==408&&e.status!==429){offOff=true;mediaRelease();rPush();return}   
   if(!mediaSince)mediaSince=Date.now();
   if(Date.now()-mediaSince>=120000){pendingMedia().forEach(it=>{const v=it.get();if(v.length<=MEDIA_DB_MAX)sbInline.add(v)});mediaSince=0;mediaTry=0;mediaRelease();rPush();return}  
    
   hold.forEach(p=>{rSaveFail[p]=true;rSavedHooks.forEach(f=>f(p,false))});
   mediaTry++;mediaT=setTimeout(rPush,Math.min(120000,15000*2**(mediaTry-1)));
   if(mediaTry===1)toast("Фото или голосовое ещё не ушло — нет связи с хранилищем. Не закрывай страницу: отправлю, как только связь появится")})}
 const m=rSerialize(DB),seen=new Set(),later=[];
 for(const p in m){if(!mayWrite(p))continue;seen.add(p);const j=stable(m[p]);
  if(hold.has(heldOf(p))){if(rState[p]!==j)rPend[p]={data:m[p],j:"hold"};continue}
  if(rState[p]===j)continue;
  if(p.startsWith("s/")){later.push([p,j]);continue}
  rState[p]=j;rWrite(p,m[p],j)}
  
 for(const [p,j] of later){const pre="m/"+p.slice(2)+"~",deps=Object.keys(rPend).filter(q=>q.startsWith(pre));
  rState[p]=j;
  if(!deps.length){rWrite(p,m[p],j);continue}
  rPend[p]={data:m[p],j};delete rSaveFail[p];
  Promise.all(deps.map(q=>rQ[q])).then(()=>{if(!rPend[p]||rPend[p].j!==j)return;
   if(deps.some(q=>rFail[q])){rFail[p]=true;if(rState[p]===j)delete rState[p];rSaveFail[p]=true;rSavedHooks.forEach(f=>f(p,false));return}
   rWrite(p,m[p],j)})}
 

 const uKeys=new Set(Object.values(DB.users||{}).map(u=>rkey(u.id))),known=new Set(Object.keys(rState).filter(q=>q.startsWith("s/")));
 for(const p of Object.keys(rState))if(mayDelete(p)&&!seen.has(p)){
  if(p.startsWith("m/")&&!seen.has(heldOf(p))&&!known.has(heldOf(p)))continue;  
  if(p.startsWith("s/")&&!uKeys.has(p.slice(2).split("~")[0]))continue;
  delete rState[p];rWrite(p,null,null)}
}


const newMid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10);
const msgKey=m=>m&&m.mid?"id|"+m.mid:(m&&m.from)+"|"+(m&&m.at);
 
const msgT=m=>m&&(m.sat||m.at)||"";


 
const fieldT=v=>v&&typeof v==="object"?String(v.u||v.at||""):"";
function merge3(server,mine,base,skip){server=server||{};mine=mine||{};if(!base)return Object.assign({},server,mine);
 const r=Object.assign({},server);new Set([...Object.keys(server),...Object.keys(mine),...Object.keys(base)]).forEach(k=>{if(skip&&skip.includes(k))return;
  if(stable(mine[k])===stable(base[k]))return;  
  

  if(stable(server[k])!==stable(base[k])&&stable(server[k])!==stable(mine[k])&&fieldT(server[k])&&fieldT(mine[k])&&fieldT(server[k])>fieldT(mine[k]))return;
  if(mine[k]===undefined)delete r[k];else r[k]=mine[k]});return r}


function mergeNotes(server,mine,base){server=server||{};mine=mine||{};base=base||{};const out={};
 new Set([...Object.keys(server),...Object.keys(mine),...Object.keys(base)]).forEach(i=>{
   
  const by=a=>new Map((Array.isArray(a)?a:[]).map(n=>[n&&n.nid?"id|"+n.nid:String(n&&n.at)+"|"+(n&&n.day?1:0),n])),S=by(server[i]),M=by(mine[i]),B=by(base[i]),list=[];
  new Set([...S.keys(),...M.keys()]).forEach(k=>{const s=S.get(k),m=M.get(k),b=B.get(k);
   if(b&&(!s||!m))return;  
   list.push(!s?m:!m?s:stable(m)!==stable(b||null)?m:s)});
  list.sort((a,b)=>String(a.at||"").localeCompare(String(b.at||"")));if(list.length||i in server||i in mine)out[i]=list});
 return out}
 
function mergeDoc(p,server,mine,base){const r=merge3(server,mine,base,p.startsWith("u/")?["notes"]:null);
 if(p.startsWith("u/")&&base)r.notes=mergeNotes(server&&server.notes,mine&&mine.notes,base.notes);return r}
 
const mergeable=p=>/^(u|n|c|a|pr)\//.test(p);
 
const msgBody=m=>stable({t:m.t||"",del:!!m.del,img:m.img||null,more:m.more||null,voice:m.voice?m.voice.src||m.voice.n||null:null,vids:(m.vids||[]).map(v=>v.path||v),reply:m.reply||null});
const msgEv=m=>+(m&&m.ev)||0;


function pickMsg(a,m){const ea=msgEv(a),em=msgEv(m);if(ea!==em)return em>ea?m:a;
 if(msgBody(a)!==msgBody(m))return ea||em?a:((m.u||"")>(a.u||"")?m:a);
 return (m.u||"")>(a.u||"")?m:a}
 
function mergeSpread(server,mine,base){
 const key=msgKey,idx=new Map(),th=[];
  
 [...(server.thread||[]),...(mine.thread||[])].forEach(m=>{const k=key(m),j=idx.get(k);if(j==null){idx.set(k,th.length);th.push(m);return}
  const a=th[j],w=pickMsg(a,m);
   
  if(!a.rt&&!m.rt){th[j]=w;return}
  const r={},rt={};["s","m"].forEach(sd=>{const ta=(a.rt||{})[sd]||"",tm=(m.rt||{})[sd]||"",src=ta===tm?w:tm>ta?m:a;
   if(src.r&&src.r[sd])r[sd]=src.r[sd];if(src.rt&&src.rt[sd])rt[sd]=src.rt[sd]});
  const o=Object.assign({},w,{rt});if(Object.keys(r).length)o.r=r;else delete o.r;th[j]=o});
 th.sort((a,b)=>msgT(a).localeCompare(msgT(b)));
 const r=Object.assign(merge3(server,mine,base,["thread"]),{thread:th});
 if(server.status==="done"&&mine.status==="wait"&&!(mine.thread||[]).some(m=>m.from==="student"&&!(server.thread||[]).some(s=>key(s)===key(m))))r.status="done";
  
 if(r.kind==="exam"&&th.some(m=>m.kind==="exam-v")){let last=null,st="wait";
  th.forEach(m=>{if(m.kind==="exam-v"){last=m;st="wait"}else if(m.kind==="exam-ret")st="returned";else if(m.kind==="exam-pass")st="done"});
  Object.assign(r,{q:last.q,cards:last.cards,desc:last.desc,score:last.score,ans:last.ans,sentAt:last.at,status:st})}
 return r;
}


const rAfter=[],rReidHooks=[];  
function whenSaved(uid,x,ok,fail){if(!CLOUD||!ME){ok();return}rAfter.push({uid,x,ok,fail,warned:false})}
rSavedHooks.push((p,good)=>{for(const w of rAfter.slice()){if("s/"+rkey(w.uid)+"~"+w.x.id!==p)continue;
 if(good){rAfter.splice(rAfter.indexOf(w),1);w.ok()}else if(!w.warned){w.warned=true;if(w.fail)w.fail()}}});


function clashReid(p){const [uk,sk]=p.slice(2).split("~"),u=Object.values(DB.users||{}).find(v=>rkey(v.id)===uk),x=u&&(u.spreads||[]).find(s=>String(s.id)===sk);
 if(!x)return false;const was=x.id;x.id=newSid();rReidHooks.forEach(f=>f(was,x.id));delete rState[p];delete rPend[p];delete rFail[p];delete rSaveFail[p];
 const pre="m/"+p.slice(2)+"~";for(const q of Object.keys(rState).concat(Object.keys(rPend)))if(q.startsWith(pre)){delete rState[q];delete rPend[q];delete rFail[q]}  
 console.warn("номер работы занят, новый номер",p,x.id);rPush();return true}
function rWrite(p,data,j){}
var rT=null,rVT=null;const rApplySoon=()=>{clearTimeout(rT);rT=setTimeout(rApply,60)};
 
const vFix=()=>{if(IS_M&&((rRemote["p/program"]||{}).program||[]).some(s=>"v/"+s.n in rRemote&&(s.lessons||[]).some(l=>"video" in l))){clearTimeout(rVT);rVT=setTimeout(rPush,50)}};
function rApply(){
 const m=Object.assign({},rRemote);
  
 for(const p in rPend){const d=rPend[p].data;if(!d){delete m[p];continue}m[p]=rPend[p].j==="hold"&&p.startsWith("s/")&&rRemote[p]?mergeSpread(rRemote[p],d):d}
 const nd=rDeserialize(m);if(!nd.program)nd.program=DB.program||defaultProgram();
 rState={};for(const p in m)if(!rFail[p])rState[p]=stable(m[p]);
 

 const nb={};for(const p in rRemote)nb[p]=p in rPend&&p in rBase?rBase[p]:rRemote[p];rBase=nb;
 DB=nd;if(IS_M&&syncReqs())setTimeout(persist,0);vFix();sidN=Math.max(100,...Object.values(DB.users).flatMap(u=>u.spreads.map(s=>s.id)));
 rRebind();
}
async function rLoadAll(){}


let progRpc=false,progVer=null,progTry=0;
const progSafe=(p,d)=>{
 if(IS_M||p!=="p/program"||!d||!Array.isArray(d.program))return d;
 return Object.assign({},d,{program:d.program.map(s=>s&&Array.isArray(s.quiz)?Object.assign({},s,{quiz:s.quiz.map(q=>Array.isArray(q)?q.slice(0,2):q)}):s)});
};
async function progLoad(){}


let TESTS={};
async function testsLoad(){}
 
async function quizDone(){if(!REMOTE)return;await testsLoad();if(!IS_M)await progLoad();rApply()}


async function quizSubmit(n,ans){}
 
let rPollHold=null,rPollPend=false;
async function rPoll(){if(!ME)return;}
function rReset(){clearInterval(pollT);ME=null;IS_M=false;progRpc=false;progVer=null;progTry=0;TESTS={};remoteReady=false;rState={};rRemote={};rVer={};rPend={};rBase={};DB=emptyDB();
 offOff=false;mediaTry=0;mediaSince=0;clearTimeout(mediaT);sbInline.clear();for(const k in sbSigned)delete sbSigned[k]}
