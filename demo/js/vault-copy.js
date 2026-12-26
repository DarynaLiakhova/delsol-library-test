const COPY={
 save:"Скачать копию",saveNote:"В файле ваши записи в открытом виде. Храните его там, где его не увидят другие.",
 load:"Загрузить копию",loadNote:"Добавит записи из скачанного файла. То, что уже есть, не изменится.",
 ask:(d,s,n)=>`В копии от ${d}: раскладов ${s}, заметок ${n}. Добавить к вашим записям?`,add:"Добавить",cancel:"Отмена",
 done:(s,n)=>`Добавлено: раскладов ${s}, заметок ${n}.`,same:"Все записи из этой копии у вас уже есть.",
 bad:"Не получилось прочитать копию. Ваши записи не изменились.",lost:n=>`В копию не попало фото и голосовых: ${n}. Проверьте интернет и скачайте копию ещё раз.`,big:"Копия не помещается. Ваши записи не изменились."};
const CP={FORMAT:"delsol-copy",V:1,WAIT:30000,MAX_FILE:100*1024*1024,MAX_MEDIA:1887436,VAULT_BYTES:50*1024*1024,VAULT_RECORDS:5000,RECORD:190*1024,
 MARK:'<script type="application/json" id="delsol-copy">',
 IMG:["image/jpeg","image/png","image/webp","image/gif"],AUD:["audio/webm","audio/mp4","audio/ogg","audio/wav","audio/mpeg","audio/aac","audio/x-m4a"],
 KINDS:["spread","quest","exam","question"],SKIP:["id","unreadS","unreadM","read"]};

 
const cpHex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join("");
const cpSha=async u8=>cpHex(await crypto.subtle.digest("SHA-256",u8));
const cpB64=u8=>{let s="";for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)};
const cpUnB64=t=>{const s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
const cpDay=d=>{const x=new Date(d);return isNaN(x)?"":`${String(x.getDate()).padStart(2,"0")}.${String(x.getMonth()+1).padStart(2,"0")}.${x.getFullYear()}`};
const cpEsc=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cpClone=x=>x==null?null:JSON.parse(JSON.stringify(x));
const isRef=s=>typeof s==="string"&&/^vf:[0-9a-f]{32}:[a-z]+\/[a-z0-9.+-]+$/.test(s);
const isData=s=>typeof s==="string"&&/^data:(?:image|audio)\/[a-z0-9.+-]+(?:;[a-z0-9.+=-]+)*;base64,/i.test(s);
 
async function cpMap(v,f){const o=cpClone(v),vals=new Set();if(o==null)return o;VaultBoot.mediaIn(o,s=>{vals.add(s);return s});
 const to=new Map();for(const s of vals)to.set(s,await f(s));VaultBoot.mediaIn(o,s=>to.get(s));return o}
 
async function cpBytes(s){if(isRef(s)){const {data,mime}=await VaultFiles.bytes(s);return {u8:data,mime}}
 const m=/^data:([a-z]+\/[a-z0-9.+-]+)[^,]*;base64,(.*)$/i.exec(s);return {u8:cpUnB64(m[2]),mime:m[1].toLowerCase()}}

 
const cpLive=()=>S.spreads.filter(x=>!x.deletedAt);
async function copyData(){
 const media=new Map(),known=new Map(),lost=new Set();  
 const d=D(),me=DB.notifs.filter(n=>n.to===S.id);
  
 const refs=new Set();await cpMap(cpLive(),s=>{if(isRef(s)||isData(s))refs.add(s);return s});await cpMap(d.msg||null,s=>{if(isRef(s)||isData(s))refs.add(s);return s});
 const end=new Promise(r=>setTimeout(()=>r(null),CP.WAIT));
 await Promise.all([...refs].map(async s=>{const got=await Promise.race([cpBytes(s).catch(()=>null),end]);
  if(!got){lost.add(s);return}const h=await cpSha(got.u8);if(!media.has(h))media.set(h,{mime:got.mime,b64:cpB64(got.u8)});known.set(s,h)}));
 const swap=s=>known.has(s)?"m:"+known.get(s):(isRef(s)||isData(s))?null:s;
 const data={format:CP.FORMAT,v:CP.V,at:new Date().toISOString(),
  spreads:await cpMap(cpClone(cpLive()),swap),notes:cpClone(d.lnotes||[]),ideas:cpClone(d.ideas||[]),notices:cpClone(me),
  message:await cpMap(cpClone(d.msg||null),swap),
  progress:{seen:d.seen||[],last:d.last||null,pos:d.pos||{},pv:d.pv,reward:d.reward||null,casket:!!d.casket},
  care:{log:cpClone((d.care&&d.care.log)||[]),comboAt:d.comboAt||null},settings:{cats:cpClone(S.cats||null),name:S.name||""}};
 return {data,media,lost:lost.size}}
 
function copyHtml(data,media){
 const used=new Set(),M=(ref,kind)=>{const h=typeof ref==="string"&&ref.startsWith("m:")?ref.slice(2):null,f=h&&media.get(h);if(!f)return "";
  const src=`data:${f.mime};base64,${f.b64}`;used.add(h);
  return kind==="a"?`<audio controls preload="none" data-m="${h}" src="${src}"></audio>`:`<img alt="Фото" data-m="${h}" src="${src}">`};
 const voice=v=>v&&v.src?`<div class="v">${M(v.src,"a")}<span>${cpEsc(fmtT(+v.dur||0))}</span></div>`:"";
 const imgs=m=>[m.img,...(m.more||[])].filter(Boolean).map(x=>M(x,"i")).join("");
 const field=(l,t)=>t&&String(t).trim()?`<p><b>${l}</b><br>${cpEsc(t)}</p>`:"";
 const sp=x=>`<article><h3>${cpEsc(x.q||"Без вопроса")}</h3><p class="m">${cpEsc(cpDay(x.at))}${typeof pracName==="function"&&pracName(x)?" · "+cpEsc(pracName(x)):""}${x.cat?" · "+cpEsc(x.cat):""}</p>
  ${x.img?`<div class="ph">${M(x.img,"i")}</div>`:""}${field("Карты",x.cards)}${field("Предыстория",x.bg)}${field("Моя трактовка",x.desc)}${voice(x.voice)}
  ${(x.thread||[]).length?`<h4>Переписка</h4>${x.thread.map(m=>`<div class="msg ${m.from==="master"?"l":"y"}"><p class="m">${m.from==="master"?"Лена":"Вы"} · ${cpEsc(cpDay(m.at))}</p>${m.t?`<p>${cpEsc(m.t)}</p>`:""}${imgs(m)}${voice(m.voice)}</div>`).join("")}`:""}
  ${x.final?`<h4>Итоговый расклад</h4>${field("",x.final.t).replace("<b></b><br>","")}${voice(x.final.voice)}`:""}</article>`;
 const les=id=>{const l=typeof lessonById==="function"&&lessonById(id);return l?l.l.title:String(id||"")};
 const notes=[...data.notes].sort((a,b)=>String(a.at).localeCompare(String(b.at)));
 const groups=new Map();notes.forEach(n=>{const k=les(n.lesson);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(n)});
 const msg=data.message&&String(data.message.text||"").trim()?`<section><h2>Послание</h2><p>${cpEsc(data.message.text)}</p></section>`:"";
 const body=`<h1>Del’ Sol’ Tarot · мои записи</h1><p class="m">${cpEsc(cpDay(data.at))}</p>
  ${data.spreads.length?`<section><h2>Расклады</h2>${data.spreads.map(sp).join("")}</section>`:""}
  ${groups.size?`<section><h2>Конспекты лекций</h2>${[...groups].map(([t,ns])=>`<h3>${cpEsc(t)}</h3>${ns.map(n=>`<p class="note">${cpEsc(n.t)}<span class="m"> · ${cpEsc(cpDay(n.at))}</span></p>`).join("")}`).join("")}</section>`:""}
  ${data.ideas.length?`<section><h2>Вектор знаний</h2>${data.ideas.map(i=>`<p class="note">${cpEsc(i.text)}<span class="m"> · ${cpEsc(cpDay(i.at))}</span></p>`).join("")}</section>`:""}${msg}`;
  
 const rest=[...media.keys()].filter(h=>!used.has(h)).map(h=>M("m:"+h,media.get(h).mime.startsWith("audio/")?"a":"i")).join("");
 const json=JSON.stringify(data).replace(/</g,"\\u003c").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");
 return `<!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; media-src data:; style-src 'unsafe-inline'">
<meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Del’ Sol’ Tarot · мои записи · ${cpEsc(cpDay(data.at))}</title>
<style>body{font:16px/1.55 Georgia,serif;color:#3a1f22;background:#fbf3e8;max-width:760px;margin:0 auto;padding:24px 18px 60px}h1{font-size:28px;margin:0}h2{margin:36px 0 10px;border-bottom:1px solid #d9b98a;padding-bottom:6px}
h3{margin:22px 0 4px}h4{margin:14px 0 6px;color:#8a2742}article h3{margin-top:0}article{background:#fff9f1;border:1px solid #e6cfa8;border-radius:12px;padding:14px 16px;margin:14px 0}.m{color:#8a6a3a;font-size:13.5px;margin:2px 0}
p{white-space:pre-wrap;overflow-wrap:anywhere}img{max-width:100%;border-radius:8px;display:block;margin:8px 0}.v{display:flex;align-items:center;gap:10px;margin:6px 0}audio{max-width:100%}
.msg{border-left:3px solid #d9b98a;padding:4px 10px;margin:8px 0}.msg.l{border-color:#8a2742}.note{margin:6px 0}.rest{display:none}</style></head>
<body>${body}${rest?`<div class="rest">${rest}</div>`:""}
${CP.MARK}${json}</script>
</body></html>`}
function copyName(){const d=new Date(),p=n=>String(n).padStart(2,"0");return `del-sol-tarot-${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}.html`}
const cpIOS=()=>/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
 
async function copySave(btn){
 if(btn)btn.disabled=true;
 try{const {data,media,lost}=await copyData(),html=copyHtml(data,media),name=copyName(),blob=new Blob([html],{type:"text/html"});
  if(lost)cpTell(COPY.lost(lost));
  if(cpIOS()&&navigator.canShare&&typeof File==="function"){const f=new File([blob],name,{type:"text/html"});
   if(navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return true}catch(e){if(e&&e.name==="AbortError")return false}}}
  const a=document.createElement("a"),u=URL.createObjectURL(blob);a.href=u;a.download=name;a.rel="noopener";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);return true}
 finally{if(btn)btn.disabled=false}}

 
const cpErr=(code)=>{const e=new Error(code);e.code=code;return e};
const KEY_OK=/^[\w.$:~-]{1,80}$/,KEY_BAD=new Set(["__proto__","constructor","prototype"]);
 
function cpSafe(v,media,depth=0){
 if(depth>12)throw cpErr("deep");
 if(v===null||typeof v==="boolean")return v;
 if(typeof v==="number"){if(!isFinite(v))throw cpErr("num");return v}
 if(typeof v==="string"){if(v.length>200000)throw cpErr("long");return v}
 if(Array.isArray(v)){if(v.length>20000)throw cpErr("len");return v.map(x=>cpSafe(x,media,depth+1))}
 if(typeof v==="object"){const o={};for(const k of Object.keys(v)){if(!KEY_OK.test(k)||KEY_BAD.has(k))throw cpErr("key");o[k]=cpSafe(v[k],media,depth+1)}return o}
 throw cpErr("type")}
const cpMagic=(u8,mime)=>{const b=(i)=>u8[i],s=(i,n)=>String.fromCharCode(...u8.subarray(i,i+n));
 if(mime==="image/jpeg")return b(0)===0xff&&b(1)===0xd8&&b(2)===0xff;if(mime==="image/png")return b(0)===0x89&&s(1,3)==="PNG";
 if(mime==="image/webp")return s(0,4)==="RIFF"&&s(8,4)==="WEBP";if(mime==="image/gif")return s(0,4)==="GIF8";
 if(mime==="audio/webm")return b(0)===0x1a&&b(1)===0x45&&b(2)===0xdf&&b(3)===0xa3;if(mime==="audio/mp4"||mime==="audio/x-m4a"||mime==="audio/aac")return s(4,4)==="ftyp"||(b(0)===0xff&&(b(1)&0xf6)===0xf0);
 if(mime==="audio/ogg")return s(0,4)==="OggS";if(mime==="audio/wav")return s(0,4)==="RIFF"&&s(8,4)==="WAVE";
 if(mime==="audio/mpeg")return s(0,3)==="ID3"||(b(0)===0xff&&(b(1)&0xe0)===0xe0);return false};
const isoOk=t=>typeof t==="string"&&t.length<40&&!isNaN(Date.parse(t));
 
async function copyParse(text){
 const a=text.indexOf(CP.MARK);if(a<0)throw cpErr("mark");
 const b=text.indexOf("</script>",a);if(b<0)throw cpErr("mark");
 let raw;try{raw=JSON.parse(text.slice(a+CP.MARK.length,b))}catch(e){throw cpErr("json")}
 if(!raw||typeof raw!=="object"||Array.isArray(raw)||raw.format!==CP.FORMAT||raw.v!==CP.V||!isoOk(raw.at))throw cpErr("head");
  
 const media=new Map(),re=/<(img|audio)\b[^>]*?\sdata-m="([0-9a-f]{64})"\s+src="data:([a-z]+\/[a-z0-9.+-]+);base64,([A-Za-z0-9+\/=]{4,})"/g;
 for(const m of text.slice(0,a).matchAll(re)){const [,tag,h,mime,b64]=m;if(media.has(h))continue;
  if(!(tag==="img"?CP.IMG:CP.AUD).includes(mime))throw cpErr("mime");
  if(b64.length*3/4>CP.MAX_MEDIA+4)throw cpErr("mediabig");
  let u8;try{u8=cpUnB64(b64)}catch(e){throw cpErr("b64")}
  if(u8.length>CP.MAX_MEDIA||!cpMagic(u8,mime)||await cpSha(u8)!==h)throw cpErr("mediabad");
  media.set(h,`data:${mime};base64,${b64}`)}
 const arr=(x)=>{if(x==null)return [];if(!Array.isArray(x)||x.length>CP.VAULT_RECORDS)throw cpErr("arr");return x};
 const obj=(x)=>{if(!x||typeof x!=="object"||Array.isArray(x))throw cpErr("obj");return x};
  
 const files=(x)=>{VaultBoot.mediaIn(x,s=>{if(s===""||s==null)return s;if(typeof s!=="string"||!/^m:[0-9a-f]{64}$/.test(s)||!media.has(s.slice(2)))throw cpErr("media");return s});
  const bad=v=>{if(Array.isArray(v))return v.forEach(bad);if(v&&typeof v==="object")for(const k of Object.keys(v)){const y=v[k];
   if(k==="voice"&&y!=null&&(typeof y!=="object"||Array.isArray(y)))throw cpErr("media");if((k==="img")&&y!=null&&typeof y!=="string")throw cpErr("media");
   if((k==="more"||k==="imgs")&&y!=null&&!Array.isArray(y))throw cpErr("media");bad(y)}};bad(x);return x};
 const small=(x)=>{if(JSON.stringify(x).length>CP.RECORD)throw cpErr("record");return files(x)};
 const statuses=typeof stLabel==="object"&&stLabel?Object.keys(stLabel):[];
 const spreads=arr(raw.spreads).map(x=>{x=small(cpSafe(obj(x),media));
  if(!Number.isSafeInteger(x.id)||(x.kind!=null&&!CP.KINDS.includes(x.kind))||(x.status!=null&&statuses.length&&!statuses.includes(x.status))||!isoOk(x.at))throw cpErr("spread");
  ["q","bg","cards","desc","cat"].forEach(k=>{if(x[k]!=null&&typeof x[k]!=="string")throw cpErr("spread")});
  if(x.thread!=null&&!Array.isArray(x.thread))throw cpErr("spread");
  (x.thread||[]).forEach(m=>{obj(m);if(m.from!=null&&!["student","master"].includes(m.from))throw cpErr("thread");if(m.t!=null&&typeof m.t!=="string")throw cpErr("thread")});
  return x});
 const notes=arr(raw.notes).map(n=>{n=small(cpSafe(obj(n),media));if(typeof n.t!=="string"||typeof n.lesson!=="string"||!isoOk(n.at))throw cpErr("note");return n});
 const ideas=arr(raw.ideas).map(i=>{i=small(cpSafe(obj(i),media));if(typeof i.text!=="string")throw cpErr("idea");return i});
 const notices=arr(raw.notices).map(n=>{n=small(cpSafe(obj(n),media));if(typeof n.t!=="string")throw cpErr("notice");
  if(n.go!=null){const g=obj(n.go);if(!(g.type==="spread"&&Number.isSafeInteger(g.sid))&&!(g.type==="view"&&typeof g.v==="string"&&/^[a-z]{1,20}$/.test(g.v)))n.go=null}return n});
 const one=(x,f)=>{if(x==null)return null;x=small(cpSafe(obj(x),media));f(x);return x};
 const message=one(raw.message,m=>{if(m.text!=null&&typeof m.text!=="string")throw cpErr("message")});
 const progress=one(raw.progress,p=>{if(p.seen!=null&&!Array.isArray(p.seen))throw cpErr("progress");if(p.pos!=null&&(typeof p.pos!=="object"||Array.isArray(p.pos)))throw cpErr("progress")});
 const care=one(raw.care,c=>{if(c.log!=null&&!Array.isArray(c.log))throw cpErr("care");(c.log||[]).forEach(e=>{obj(e);if(!isoOk(e.at))throw cpErr("care")})});
 const settings=one(raw.settings,s=>{if(s.cats!=null&&(!Array.isArray(s.cats)||s.cats.some(c=>typeof c!=="string"||c.length>60)))throw cpErr("settings");if(s.name!=null&&typeof s.name!=="string")throw cpErr("settings")});
 return {at:raw.at,spreads,notes,ideas,notices,message,progress,care,settings,media}}

 
 
async function cpSig(x,getHash){const strip=v=>{if(Array.isArray(v))return v.map(strip);if(v&&typeof v==="object"){const o={};Object.keys(v).sort().forEach(k=>{if(!CP.SKIP.includes(k))o[k]=strip(v[k])});return o}return v};
 return JSON.stringify(await cpMap(strip(x),async s=>(isRef(s)||isData(s)||String(s).startsWith("m:"))?"m:"+await getHash(s):s))}
async function copyPlan(c){
 const cache=new Map(),hashOf=async s=>{if(s.startsWith("m:"))return s.slice(2);if(cache.has(s))return cache.get(s);let h="?";try{h=await cpSha((await cpBytes(s)).u8)}catch(e){}cache.set(s,h);return h};
 const textOnly=async s=>"M";  
 const pick=async(list,mine)=>{const quick=new Map();for(const y of mine){const k=await cpSig(y,textOnly);if(!quick.has(k))quick.set(k,[]);quick.get(k).push(y)}
  const out=[];for(const x of list){const same=quick.get(await cpSig(x,textOnly))||[];let hit=null;
   for(const y of same){if(await cpSig(y,hashOf)===await cpSig(x,hashOf)){hit=y;break}}out.push({x,hit})}return out};
 const d=D();
 const spreads=await pick(c.spreads,cpLive()),notes=await pick(c.notes,d.lnotes||[]),ideas=await pick(c.ideas,d.ideas||[]);
  
 return {spreads,notes,ideas,pickNotices:list=>pick(list,DB.notifs.filter(n=>n.to===S.id))}}

 
async function copyApply(c){
 const plan=await copyPlan(c),d=D(),add={spreads:[],notes:[],ideas:[],notices:[]},sid=new Map();
 const toData=v=>cpMap(v,async s=>typeof s==="string"&&s.startsWith("m:")?c.media.get(s.slice(2)):s);
 const live=new Set(cpLive().map(x=>x.id));
 for(const {x,hit} of plan.spreads){if(hit){sid.set(x.id,{to:hit.id});continue}
  const y=await toData(cpClone(x)),was=x.id;y.id=newSid();sid.set(was,{to:y.id,same:live.has(was)?was:null});y.unreadS=false;y.unreadM=false;add.spreads.push(y)}
 for(const {x,hit} of plan.notes)if(!hit){const n=cpClone(x);n.id="n"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);add.notes.push(n)}
 for(const {x,hit} of plan.ideas)if(!hit){const i=cpClone(x);i.id="i"+Date.now()+Math.random().toString(36).slice(2,6);add.ideas.push(i)}
 const mapped=c.notices.map(n=>{const o=cpClone(n);o.to=S.id;if(o.go&&o.go.type==="spread"){const m=sid.get(o.go.sid);o.go.sid=m?m.to:o.go.sid;o.go.u=S.id}return o});
 for(const {x,hit} of await plan.pickNotices(mapped))if(!hit){const o=cpClone(x);o.id=Date.now()+Math.random();o.read=true;add.notices.push(o)}
  
 const log=((c.care&&c.care.log)||[]).map(e=>{const m=sid.get(e.id);if(!m)return {...e};return m.same!=null?{...e,id:m.to,same:m.same}:{...e,id:m.to}});
 return {plan,add,log}}
 
async function copyFits(add){
 const u=await VaultStore.usage();let bytes=0,count=0;const seen=new Set();
 const files=v=>{const o=cpClone(v);VaultBoot.mediaIn(o,s=>{if(!isData(s))return s;if(!seen.has(s)){seen.add(s);bytes+=s.length*3/4+80;count++}return "vf:"+"0".repeat(32)+":image/jpeg"});
  bytes+=JSON.stringify(o).length+80;count++};
 [...add.spreads,...add.notes,...add.ideas,...add.notices].forEach(files);
 if(u.bytes+bytes>CP.VAULT_BYTES||u.records+count>CP.VAULT_RECORDS)return false;
 try{if(navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate();if(e.quota&&e.quota-(e.usage||0)<bytes*1.5+1e6)return false}}catch(e){}
 return true}
 
async function copyWrite(c,r){
 const d=D(),B=10,{add}=r,comboAt=(c.care&&c.care.comboAt)||null,mine=new Set(add.spreads.map(x=>x.id));
  
 VaultBoot.absorb("care",{log:r.log.filter(e=>!mine.has(e.id)),comboAt});
 for(let i=0;i<add.spreads.length;i+=B){const part=add.spreads.slice(i,i+B),ids=new Set(part.map(x=>x.id));
  VaultBoot.absorb("care",{log:r.log.filter(e=>ids.has(e.id)),comboAt});S.spreads.push(...part);if(!(await persist()))return false}
 d.lnotes=d.lnotes||[];d.lnotes.push(...add.notes);d.ideas=d.ideas||[];d.ideas.push(...add.ideas);DB.notifs.push(...add.notices);
 if(Array.isArray(c.settings&&c.settings.cats)){const cs=cats();c.settings.cats.forEach(x=>{if(x&&!cs.includes(x))cs.push(x)})}
 if(c.settings&&c.settings.name&&!S.name)S.name=c.settings.name;
 if(c.progress)VaultBoot.absorb("progress",c.progress);
 if(comboAt&&(!d.comboAt||comboAt<d.comboAt))d.comboAt=comboAt;  
 if(c.message)VaultBoot.absorb("message",await cpMap(c.message,async s=>typeof s==="string"&&s.startsWith("m:")?c.media.get(s.slice(2)):s));
 return await persist()}

 
const cpTell=t=>toast(t);
async function copyLoad(file){
 if(!file)return;
 if(file.size>CP.MAX_FILE){cpTell(COPY.big);return}
 let c;try{c=await copyParse(await file.text())}catch(e){cpTell(COPY.bad);return}
 const nSp=c.spreads.length,nNo=c.notes.length;
 $("copyT").textContent=COPY.ask(cpDay(c.at),nSp,nNo);openD("copyDlg");
 $("copyYes").onclick=async()=>{const b=$("copyYes");b.disabled=true;
  try{const r=await copyApply(c);
   if(!(await copyFits(r.add))){closeD("copyDlg");cpTell(COPY.big);return}
   const ok=await copyWrite(c,r);closeD("copyDlg");if(!ok)return;  
   const s=r.add.spreads.length,n=r.add.notes.length;
   cpTell(s||n||r.add.ideas.length||r.add.notices.length?COPY.done(s,n):COPY.same);
   if(typeof refresh==="function")refresh()}
  catch(e){closeD("copyDlg");cpTell(COPY.bad)}finally{b.disabled=false}}}
function copyBlock(){return `<div class="dm-copy"><div class="dm-copyrow"><button type="button" class="btn ghost" id="recCopy">${COPY.save}</button><p class="hint2">${esc(COPY.saveNote)}</p></div>
 <div class="dm-copyrow"><button type="button" class="btn ghost" id="recLoad">${COPY.load}</button><p class="hint2">${esc(COPY.loadNote)}</p><input type="file" id="recFile" accept=".html,text/html" hidden></div></div>`}
function copyBind(){const s=$("recCopy"),l=$("recLoad"),f=$("recFile");if(!s)return;
 s.onclick=()=>copySave(s).catch(()=>{});l.onclick=()=>{f.value="";f.click()};f.onchange=()=>copyLoad(f.files&&f.files[0])}
 
{const w=document.createElement("div");w.className="dlg";w.id="copyDlg";w.hidden=true;w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");w.setAttribute("aria-labelledby","copyT");
 w.innerHTML=`<div class="dbox paybox dm-planbox"><div class="dm-dh"><h3 id="copyT"></h3><button class="dx" type="button" data-x="copyDlg" aria-label="Закрыть">×</button></div><div class="drow"><button type="button" class="btn" id="copyYes">${COPY.add}</button><button type="button" class="btn ghost" data-x="copyDlg">${COPY.cancel}</button></div></div>`;
 document.body.append(w);DDLG.push("copyDlg");w.addEventListener("click",e=>{if(e.detail>1)return;if(e.target.id==="copyDlg"||e.target.closest("[data-x]"))closeD("copyDlg")})}
