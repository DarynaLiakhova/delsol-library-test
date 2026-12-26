const DEMO_V=1;
function demoProgram(){
 const L=(arr,f)=>arr.map(l=>Object.assign({},l,{title:l.t,dur:l.min||0,kind:l.kind||"lecture",video:l.video||"",notes:l.notes||""},f?f(l):{}));
 const P=D_SECTIONS.map((s,i)=>({n:i+1,title:s.title,about:s.about,art:s.art,hint:s.hint,price:0,exam:"",reward:"",quiz:[],
  lessons:L(s.topics.flatMap(t=>t.lessons.map(l=>Object.assign({topic:t.title},l))))}));
 P.push({n:7,title:"Новые материалы",about:"Новые видеоуроки, конспекты, гайды, практические разборы и авторские наработки. Здесь же периодически появляются новые зашифрованные послания.",art:4,hint:"Свежие публикации",price:0,exam:"",reward:"",quiz:[],lessons:L(D_FRESH,()=>({topic:""}))});
 P.push({n:8,title:"Лекции приглашённых специалистов",about:"Подарок участникам «Нового Солнца»",art:2,price:0,exam:"",reward:"",quiz:[],lessons:L(D_GIFTS,()=>({topic:""}))});
 return P}
 
const DEMO_ID="me";


const planOf=u=>u&&u.demo&&u.demo.plan==="combo"?"combo":"sub";
 
const PLAN_KEY="tp-demo-plan";
function setPlan(p,u){u=u||DB.users[DEMO_ID];u.demo.plan=p==="combo"?"combo":"sub";if(u.demo.plan==="combo"&&!u.demo.comboAt)u.demo.comboAt=TODAY;try{demoStore.setItem(PLAN_KEY,u.demo.plan)}catch(e){}}
const planLive=u=>{delete u.fbUntil;Object.defineProperty(u,"fbUntil",{get(){return planOf(u)==="combo"?addDays(30):null},set(){},configurable:true,enumerable:false})};


function progressById(d){const id={},by={};DB.program.forEach(s=>s.lessons.forEach(l=>{id[l.title]=l.id;by[l.id]=l}));
 const key=t=>by[t]?t:id[t],video=l=>!D_KINDS[l.kind]||l.kind==="video"||l.kind==="talk",pos={};
 Object.entries(d.pos||{}).forEach(([t,p])=>{const k=key(t);if(k&&p>0)pos[k]=Math.max(pos[k]||0,p)});
 d.seen=[...new Set((d.seen||[]).map(key).filter(k=>k&&((pos[k]||0)>=.9||!video(by[k]))))];
 d.last=d.last&&key(d.last)||null;d.pos=pos;d.pv=1}
 
function careMigrate(u){const c=u.demo.care||{};if(Array.isArray(c.log))return;const by=Object.fromEntries(u.spreads.map(x=>[x.id,x]));
 u.demo.care={log:(c.ids||[]).filter(id=>by[id]&&by[id].sentAt).map(id=>({id,at:by[id].sentAt}))}}
function demoSeed(){
 const user=Object.assign(mkU(DEMO_ID,"","",1,1,[],null,0,0,{openAll:true,done:false,passed:[],tested:[]}),{cats:null,demo:{v:DEMO_V,
  plan:"sub",msg:{status:"draft",note:"",text:"",remark:""},reward:null,casket:false,
  care:{log:[]},
  lnotes:[],drafts:{},seen:[],last:null,pos:{},pv:1}});
 return {program:[],users:{[DEMO_ID]:user},payments:[],payReqs:[],notifs:[],done:0}}
 
{DB=Object.assign(demoSeed(),{program:demoProgram()});
 const a=DB.users[DEMO_ID];VaultBoot.fill(a,DB.notifs);
 if(!a.demo.drafts)a.demo.drafts={};
 let plan=null;try{plan=demoStore.getItem(PLAN_KEY)}catch(e){}
 setPlan(plan||a.demo.plan,a);careMigrate(a);if(a.demo.pv!==1)progressById(a.demo);delete a.demo.sub;delete a.demo.solar;planLive(a);
 sidN=Math.max(sidN,...a.spreads.map(s=>s.id));
 try{demoStore.setItem("tp-local-sess",DEMO_ID);demoStore.setItem("tp-last-active",String(Date.now()))}catch(e){}}
persist=()=>VaultBoot.persist();
 
{const t0=toast;VaultBoot.setSay(t0);toast=function(m){if(!VaultBoot.busy())return t0.apply(this,arguments);const a=arguments,self=this;VaultBoot.current().then(ok=>{if(ok)t0.apply(self,a)})}}
