function applyPurchase(u,it){
 if(it.kind==="course"){DB.program.forEach(s=>{if(s.n<7&&!u.owned.includes(s.n))u.owned.push(s.n)});u.course=true}  
 else if(it.kind==="stage"){if(!u.owned.includes(it.n))u.owned.push(it.n)}
 else if(it.kind==="fb"){u.fbUntil=addDays(30,isFb(u)?u.fbUntil:TODAY);u.fbWarned=""}
 else u.sessions=(u.sessions||0)+5;
}
 
function payNote(u,it){}
function recordPayment(u,it,method,amount,at){
 DB.payments.push({id:Date.now(),u:u.id,item:it,amount:amount??priceOf(it),method,at:at||nowISO()});
 applyPurchase(u,it);
 if(method!=="Вручную")notify("master",`${u.name} оплатила: ${itemName(it).toLowerCase()} · ${rub(amount??priceOf(it))}`,{type:"student",u:u.id});
 else{const pn=payNote(u,it);notify(u.id,pn?pn[0]:`Лена открыла тебе: ${itemName(it).toLowerCase()}`,pn?pn[1]:{type:"view",v:"profile"})}
}
let payItem=null,payDone=null;
function openPay(it,done){}
 
const itKey=it=>it.kind==="stage"?"stage:"+it.n:it.kind;
const reqs=()=>DB.payReqs||(DB.payReqs=[]);
const DEF_TR={};
function links(){const L=DB.links||(DB.links={});L.tr=Object.assign({},DEF_TR,L.tr||{});L.pp=L.pp||"";L.rate=+L.rate||0;return L}
const eurOf=it=>{const r=links().rate;return r?Math.ceil(priceOf(it)/r):0};
function payLink(){}



 
 
function legacyApplied(u){if(!CLOUD)return[];const ap="a/"+rkey(u.id);if(ap in rRemote||ap in rPend)return[];const lu=rRemote["u/"+rkey(u.id)];return lu&&Array.isArray(lu.appliedReqs)?lu.appliedReqs:[]}
function syncReqs(){let ch=false;
 reqs().forEach(r=>{if(r.st!=="ok")return;const u=DB.users[r.u];if(!u)return;u.appliedReqs=u.appliedReqs||[];
  if(!u.appliedReqs.includes(r.id)&&!legacyApplied(u).includes(r.id)){u.appliedReqs.push(r.id);applyPurchase(u,r.item);ch=true}});
 return ch}
 
function reqBad(u,r){}
function decideReq(id,ok){}


 
const curView=()=>{const v=[...document.querySelectorAll(".view")].find(x=>!x.hidden);return v?v.id.slice(2):""};
const PAL2=!!window.__PAL2;const HOMEV=()=>PAL2?"home":"path";
const stImg=n=>`assets/stg${n}p.webp`;
function showView(v){if(v!=="lesson"&&typeof stopPlayer==="function")stopPlayer();if(v==="login"&&typeof renderLanding==="function")setTimeout(renderLanding,0);if(v!=="login"&&$("authDlg"))$("authDlg").hidden=true;
 document.querySelectorAll(".view").forEach(x=>x.hidden=!(x.id==="v-"+v||(v==="mech"&&x.id==="v-market")));
 window.scrollTo({top:0});document.body.classList.toggle("stage-on",v==="path"||v==="login");
 if(v==="deck")renderDeck();if(v==="journal")renderJournal();if(v==="spreads")renderSp();if(v==="path")renderAll();if(v==="itogi")renderItogi();if(v==="profile")renderProfile();
 if(v==="mchats")renderChats();else unembedChat();if(v==="mqueue")renderQueue();if(v==="mstudents")renderStudents();if(v==="mpay")renderPay();if(v==="mprog")renderProgram();if(v==="mstats")renderStats();
 renderTabs();
}
function refresh(){
 const v=curView();
 if(v==="spreads")renderSp();if(v==="path")renderAll();if(v==="itogi")renderItogi();if(v==="exam")examSync();if(v==="profile")renderProfile();if(v==="deck")renderDeck();if(v==="journal")renderJournal();
 if(v==="mchats")renderChats();else unembedChat();if(v==="mqueue")renderQueue();if(v==="mstudents")renderStudents();if(v==="mpay")renderPay();if(v==="mstats")renderStats();
 if(!$("cdlg").hidden)renderStudentCard();
 renderTabs();
}
const BELL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
const alive=a=>a.filter(x=>!x.deletedAt);
function waitingAll(){return Object.values(DB.users).flatMap(u=>u.spreads.filter(x=>!x.mDeletedAt&&(x.status==="wait"&&!x.deletedAt)||(x.deletedAt&&x.sentAt&&!x.mDismissed)).map(x=>({u,x})))}
function renderTabs(){
 const top=document.querySelector(".top");top.classList.toggle("out",!role);
 const tabs=role==="master"
  ?[["mchats",`Переписки${chatsBadge()?`<span class="badge">${chatsBadge()}</span>`:""}`],["mstudents","Ученицы"],...(FREE?[]:[["mpay",`Оплаты${reqs().filter(r=>r.st==="wait").length?`<span class="badge">${reqs().filter(r=>r.st==="wait").length}</span>`:""}`]]),["mprog","Программа"],["mstats","Статистика"],["mqueue","Поиск"],["mech","Концепт"]]
  :[...(PAL2?[["home","Главная"],["path","Библиотека"]]:[["path","Мой путь"]]),["deck","Колода"],["spreads",`Расклады${S&&S.spreads.some(x=>x.unreadS)?'<span class="badge">•</span>':""}`],["journal","Журнал"],["secrets","Послание"]];
 const map={fresh:"path",casket:"secrets",lesson:"path",exam:"path",itogi:"path",welcome:"path",market:"mech",profile:""};
 const cv=map[curView()]||curView();
  
 const tb=$("tabs"),bs=[...tb.children];
 if(role&&bs.length===tabs.length&&tabs.every(([v],i)=>bs[i].dataset.v===v))tabs.forEach(([v,l],i)=>{const b=bs[i];if(b.innerHTML!==l)b.innerHTML=l;const s=String(v===cv);if(b.getAttribute("aria-selected")!==s)b.setAttribute("aria-selected",s)});
 else{tb.innerHTML=role?tabs.map(([v,l])=>`<button role="tab" data-v="${v}" aria-selected="${v===cv}">${l}</button>`).join(""):"";
  document.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>showView(b.dataset.v))}
 const un=role?myNotifs().filter(n=>!n.read).length:0;
 $("who").innerHTML=role?`<button class="bell ${un?"has":""}" id="bell" aria-label="Уведомления${un?`, новых: ${un}`:""}" aria-expanded="${!$("npanel").hidden}">${BELL}${un?`<b>${un}</b>`:""}</button><div class="ubox"><button class="ubtn" id="ubtn" aria-haspopup="menu" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3a9 9 0 1 0 6 15.5A7.2 7.2 0 0 1 15 3z" fill="#e9c879" stroke="#a77b2a" stroke-width=".8"/><circle cx="18.5" cy="6" r=".9" fill="#f0d49a"/><circle cx="20.5" cy="10" r=".6" fill="#f0d49a"/></svg><span><b class="nm">${role==="master"?MASTER.name:esc(S.name)||"Личный кабинет"}</b></span><i aria-hidden="true">⌄</i></button><div class="umenu" id="umenu" role="menu" hidden>${role==="student"?cabMenu():""}</div></div>`:`<button class="hlink" type="button" data-auth="in">Войти</button><button class="btn sm hreg" type="button" data-auth="up">Регистрация</button>`;
 if(role){$("bell").onclick=e=>{e.stopPropagation();toggleNotifs()};
  $("ubtn").onclick=e=>{e.stopPropagation();const m=$("umenu");m.hidden=!m.hidden;$("ubtn").setAttribute("aria-expanded",!m.hidden);if(!m.hidden)m.querySelector("button").focus()};
  $("umenu").querySelectorAll("[data-u]").forEach(b=>b.onclick=e=>{e.stopPropagation();$("umenu").hidden=true;b.dataset.u==="logout"?logout():showView("profile")})}
 if(!$("npanel").hidden)renderNotifs();
 renderNews();
}
function renderNews(){
 const nb=$("newsBar"),list=role?myNotifs().filter(n=>!n.read):[];
 const v=curView();
 if(!list.length||(v!=="path"&&v!=="mqueue")){nb.hidden=true;nb.innerHTML="";return}
 nb.hidden=false;
 const ps=$("pathStage");if(v==="path"){const sl=$("newsSlot");if(nb.parentElement!==sl)sl.appendChild(nb)}else if(v==="mqueue"){const anchor=document.querySelector("#v-mqueue .sech");if(nb.previousElementSibling!==anchor)anchor.after(nb)}else if(nb.parentElement!==document.querySelector("main.wrap")||nb.previousElementSibling)document.querySelector("main.wrap").prepend(nb);
 nb.innerHTML=`<div class="newsbar-h"><b>Новое<span>${list.length}</span></b><button class="link" id="nbAll">Отметить всё прочитанным</button></div>`+
  list.slice(0,3).map(n=>`<div class="news-i"><i></i><span>${esc(n.t)}<small>${ago(n.at)}</small></span>${n.go?`<button class="btn sm" data-n="${esc(n.id)}">${esc(n.go.label||"Открыть")}</button>`:""}</div>`).join("")+
  (list.length>3?`<button class="link" id="nbMore" style="justify-self:start">Ещё ${list.length-3} в колокольчике</button>`:"");
 $("nbAll").onclick=()=>{myNotifs().forEach(n=>n.read=true);persist();renderTabs()};
 const m=$("nbMore");if(m)m.onclick=e=>{e.stopPropagation();toggleNotifs()};
 nb.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{const n=DB.notifs.find(x=>String(x.id)===b.dataset.n);if(!n)return;n.read=true;persist();renderTabs();goTo(n.go)});
}
 
function readFor(uid,sid){DB.notifs.forEach(n=>{if(n.to===meKey()&&n.go&&n.go.sid===sid&&String(n.go.u)===String(uid))n.read=true})}
function toggleNotifs(){const p=$("npanel");p.hidden=!p.hidden;if(!p.hidden)renderNotifs();renderTabs()}
function renderNotifs(){
 const list=myNotifs().slice(0,30),p=$("npanel");
 p.innerHTML=`<div class="np-h"><b>Уведомления</b>${list.some(n=>!n.read)?`<button class="link" id="npAll">Прочитать все</button>`:""}</div>`+
  (list.length?list.map(n=>`<button class="np-i ${n.read?"":"un"}" data-id="${esc(n.id)}"><i></i><span>${esc(n.t)}<small>${ago(n.at)}</small></span></button>`).join(""):`<div class="np-e">Пока тихо. Здесь появятся ответы ${role==="master"?"учениц и новые оплаты":"Лены и новости о доступе"}.</div>`)+
  `<div class="np-f">${role==="master"?"В рабочей версии уведомления дублируются в Телеграм.":"Здесь собраны ответы Лены и новости платформы."}</div>`;
 const a=$("npAll");if(a)a.onclick=e=>{e.stopPropagation();myNotifs().forEach(n=>n.read=true);persist();renderTabs()};
 p.querySelectorAll(".np-i").forEach(b=>b.onclick=e=>{e.stopPropagation();const n=DB.notifs.find(x=>String(x.id)===b.dataset.id);if(!n)return;n.read=true;persist();p.hidden=true;renderTabs();goTo(n.go)});
}
document.addEventListener("click",e=>{const um=$("umenu");if(um&&!um.hidden&&!e.target.closest(".ubox")){um.hidden=true;$("ubtn").setAttribute("aria-expanded","false")}const p=$("npanel");if(!p.hidden&&!p.contains(e.target)&&!e.target.closest("#bell")){p.hidden=true;renderTabs()}});
function goTo(g){
 if(!g)return;
 if(g.type==="spread"){if(role==="master")openChat(g.u,g.sid,"master");else{const x=S&&S.spreads.find(s=>s.id===g.sid);showView(x&&x.kind==="exam"?"path":"spreads");openChat(S.id,g.sid,"student")}}  
 else if(g.type==="view")showView(role==="master"&&g.v==="profile"?"mstudents":g.v);
 else if(g.type==="stage"){showView("path");if(role==="student"){renderPath(g.n);renderPanel(g.n);$("panel").scrollIntoView({behavior:"smooth",block:"start"})}}
 else if(g.type==="buy"){if(role==="student")openPay({kind:"stage",n:g.n},()=>renderAll());else showView("mpay")}
 else if(g.type==="student"&&role==="master"){showView("mstudents");openStudent(g.u)}
}

 

let wantPay=null;
function buyFlow(it){}

function loginStudent(u){
 touchActive(true);if(!CLOUD)try{demoStore.setItem(LOCAL_SESS,u.id)}catch(e){}
 if(wantPay){const w=wantPay;wantPay=null;if(!noPay(u))setTimeout(()=>openPay(w,()=>showView("path")),120)}
 u.active=TODAY;
 if(!FREE&&isFb(u)&&daysLeft(u.fbUntil)<=3&&u.fbWarned!==u.fbUntil){u.fbWarned=u.fbUntil;notify(u.id,`Личное сопровождение действует до ${fmt(u.fbUntil)}`,{type:"view",v:"profile"})}
 FREE=noPay(u);document.body.classList.toggle("free",FREE);
 persist();panelStage=null;role="student";S=u;cur=curOf(u);notes=u.notes;spreads=u.spreads;got=gotOf(u);spFilter="all";
}
 
function loginMaster(){touchActive(true);if(!CLOUD)try{demoStore.setItem(LOCAL_SESS,"master")}catch(e){}role="master";S=null;showView("mchats");const un=myNotifs().filter(n=>!n.read).length;toast(un?`Здравствуй, Лена. Новых уведомлений: ${un}`:"Здравствуй, Лена")}

const wl=$("wLook");if(wl)wl.onclick=()=>showView("path");
function logout(){try{demoStore.removeItem(LOCAL_SESS);demoStore.removeItem(ACT_KEY)}catch(e){}FREE=false;document.body.classList.remove("free");if(CLOUD){sb.signOut();rReset()}role=null;S=null;["dlg","fdlg","vdlg","rdlg","paydlg","cdlg","ldlg","mpdlg","dayDlg"].forEach(id=>$(id).hidden=true);$("npanel").hidden=true;showView("login");$("inEmail").value="";$("inPass").value=""}
