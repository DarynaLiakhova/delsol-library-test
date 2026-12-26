const STORE="tarot-proto-v4";
const MASTER={email:"author@example.com",name:"Лена",hash:""};
async function sha256(t){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
let sidN=100;


const newSid=()=>{const t=Date.now()*1000+Math.floor(Math.random()*1000);return sidN=Math.max(sidN+1,Number.isSafeInteger(t)?t:0)};  
const msg=(from,d,t,h)=>({from,t,at:atDays(d,h)});
const sp=(kind,d,q,cards,desc,status,thread,extra)=>Object.assign({id:++sidN,kind,at:atDays(d,10),sentAt:status==="journal"?null:atDays(d,10),q,cards,desc,status,thread:thread||[],img:null,unreadS:false,unreadM:status==="wait"},extra||{});
function mkU(id,name,email,stage,lesson,owned,fb,j,a,extra){return Object.assign({id,name,email,pass:"demo",cur:{stage,lesson},passed:Array.from({length:Math.max(0,stage-1)},(_,i)=>i+1),owned,fbUntil:fb===null?null:addDays(fb),joined:addDays(j),active:addDays(a),streak:0,drawn:"",reward:null,notes:{},spreads:[],sessions:0,prefs:{email:true,tg:false},tg:"",fbWarned:""},extra||{})}
function emptyDB(){return{program:defaultProgram(),users:{},payments:[],payReqs:[],notifs:[],done:0}}
let DB;
const CLOUD=!window.__NO_SB&&!/claude/.test(location.hostname);
try{DB=CLOUD?emptyDB():JSON.parse(demoStore.getItem(STORE))}catch(e){DB=null}
if(!DB||!DB.users||!DB.program){DB=window.__DEMO&&window.__DEMO_DB?window.__DEMO_DB():emptyDB();  
  
 try{const o=JSON.parse(demoStore.getItem("tarot-proto-v3")||"null");
  if(o&&o.users){const d=window.__DEMO_DB?window.__DEMO_DB():emptyDB(),dq=new Set(Object.values(d.users).flatMap(u=>u.spreads.map(x=>x.q)));sidN=100;
   Object.values(o.users).forEach(u=>{
    if(!d.users[u.id]){DB.users[u.id]=u;return}
    const mine=(u.spreads||[]).filter(x=>!dq.has(x.q));
    if(mine.length){u.spreads=mine;DB.users[u.id]=u}});
   (o.payments||[]).forEach(p=>{if(DB.users[p.u]&&!d.users[p.u])DB.payments.push(p)});
   (o.notifs||[]).forEach(n=>{const g=n.go||{};if((n.to==="master"&&DB.users[g.u]&&!d.users[g.u])||(DB.users[n.to]&&!d.users[n.to]))DB.notifs.push(n)});
   if(Object.keys(DB.users).length)demoStore.setItem(STORE,JSON.stringify(DB))}}catch(e){}
}
sidN=Math.max(sidN,0,...Object.values(DB.users).flatMap(u=>u.spreads.map(s=>s.id)));
 
if(!CLOUD)Object.values(DB.users).forEach(u=>{if(!Array.isArray(u.passed))u.passed=Array.from({length:Math.max(0,((u.cur||{}).stage||1)-1)},(_,i)=>i+1)});
 
if(!CLOUD)Object.values(DB.users).forEach(u=>{if(!Array.isArray(u.tested))u.tested=u.passed.filter(n=>n<=5);if(typeof u.done!=="boolean")u.done=u.passed.includes(6)});
let warned=false;
function persist(){if(CLOUD){if(remoteReady)rPush();return}try{demoStore.setItem(STORE,JSON.stringify(DB))}catch(e){if(!warned){warned=true;toast("Фото не поместились в память браузера, изменения сохранятся до перезагрузки")}}}

let role=null,S=null,cur=null,notes=null,spreads=null,got=0;
let FREE=false;  
const stLabel={journal:"в журнале",wait:"ждёт ответа",done:"мастер ответил",returned:"на доработку"};
function notify(to,t,go){DB.notifs.unshift({id:"n"+Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,"0")).join(""),to,t,at:nowISO(),read:false,go})}
const meKey=()=>role==="master"?"master":S&&S.id;
const myNotifs=()=>DB.notifs.filter(n=>n.to===meKey());
