const CABS=[["sub","Моя подписка"],["care","Личное сопровождение"],["shop","Услуги и колода"]];
let cabTab="sub";
 
const NAVS=[["home","Главная"],["path","Библиотека"],["deck","Колода"],["spreads","Расклады"],["journal","Журнал"],["secrets","Послание"]];
function cabMenu(){return NAVS.map(([v,t])=>`<button role="menuitem" type="button" class="um-mob" data-nav="${v}">${t}</button>`).join("")+'<div class="um-mob um-sep" role="separator"></div>'
 +'<button type="button" class="um-mob um-lab" id="umCabT" aria-expanded="false" aria-controls="umCab"><span>Личный кабинет</span><svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'
 +'<div class="um-cab" id="umCab"><div>'+cabs().map(([k,t])=>`<button role="menuitem" type="button" data-cab="${k}">${t}</button>`).join("")+'</div></div>'}
 
const umCab=o=>{const t=$("umCabT");if(!t)return;t.setAttribute("aria-expanded",o);$("umCab").classList.toggle("open",o)};
document.addEventListener("click",e=>{if(e.target.closest("#umCabT")){e.stopPropagation();umCab($("umCabT").getAttribute("aria-expanded")!=="true");return}const n=e.target.closest("#umenu [data-nav]");if(n){$("umenu").hidden=true;$("ubtn").setAttribute("aria-expanded","false");showView(n.dataset.nav);return}
 const b=e.target.closest("#umenu [data-cab]");if(!b)return;$("umenu").hidden=true;openCab(b.dataset.cab)});
 
document.addEventListener("click",e=>{if(!e.target.closest("#ubtn"))return;setTimeout(()=>{const m=$("umenu");if(m.hidden)return;umCab(false);const cur=$("tabs").querySelector('[aria-selected="true"]'),v=document.querySelector("section.view:not([hidden])");
 m.querySelectorAll("[data-nav]").forEach(b=>b.toggleAttribute("aria-current",false));const act=v&&m.querySelector(`[data-nav="${({lesson:"path",fresh:"path"})[v.id.slice(2)]||v.id.slice(2)}"]`);if(act)act.setAttribute("aria-current","page");
 const f=[...m.querySelectorAll("button")].find(x=>x.getClientRects().length);if(f)f.focus()})},true);
new MutationObserver(()=>{const b=$("ubtn");if(b&&b.getAttribute("aria-label")!=="Меню")b.setAttribute("aria-label","Меню")}).observe(document.getElementById("who")||document.body,{childList:true,subtree:true});
function openCab(c){cabTab=c;showView("profile")}



const careMax=()=>D_PLANS.combo.careMax;
const ymd=(Y,M,d)=>`${Y}-${String(M+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
function careMonth(){const [y,m,d]=(D().comboAt||TODAY).split("-").map(Number),[ty,tm]=TODAY.split("-").map(Number);
 const at=k=>{const mm=m-1+k,Y=y+Math.floor(mm/12),M=mm-Math.floor(mm/12)*12;return ymd(Y,M,Math.min(d,new Date(Date.UTC(Y,M+1,0)).getUTCDate()))};
 let k=Math.max(0,(ty-y)*12+tm-m);if(k>0&&at(k)>TODAY)k--;return {from:at(k),to:at(k+1)}}
 
function careSync(){const l=D().care.log;let ch=false;S.spreads.forEach(x=>{if(x.kind==="spread"&&x.sentAt&&!l.some(e=>e.id===x.id)){l.push(x.practice?{id:x.id,at:x.sentAt,p:x.practice}:{id:x.id,at:x.sentAt});ch=true}});return ch}
const careUsed=()=>{if(!S)return 0;careSync();const {from,to}=careMonth();const one=new Set();D().care.log.forEach(e=>{if(e&&e.p)return;const d=dayOf(e.at);if(d>=from&&d<to)one.add(String(e.same!=null?e.same:e.id))});return one.size};  
const careFull=()=>careUsed()>=careMax();
 
{const p=persist;persist=function(){if(S&&S.demo&&S.demo.care)careSync();return p.apply(this,arguments)}}
{const old=openForm;
  
 openForm=function(x,pre){old(x,pre);const fb=isFb(S),pr=typeof fPrac!=="undefined"&&fPrac,full=pr?pracSent(fPrac,editId):careFull(),lock=!fb||full,can=!$("fSend").hidden;
  $("fSend").hidden=!can||!fb;
  $("fSend").setAttribute("aria-disabled",String(lock));$("fLock").hidden=!lock||!can;$("fHint").hidden=lock||!can;
  $("fLockTxt").innerHTML=!fb?esc(PRAC.subForm):pr?esc(PRAC.again):`В этом месяце использовано <b>${careMax()} из ${careMax()}</b> разборов. Сохрани расклад в журнал и отправь его в следующем месяце.`;
  $("fLockPay").hidden=fb;$("fLockPay").textContent=PRAC.toCombo;if(!lock)$("fHint").textContent=pr?PRAC.free:`Разборы в этом месяце: ${careUsed()} из ${careMax()}`}}
$("fSend").onclick=()=>{const pr=typeof fPrac!=="undefined"&&fPrac;if(!isFb(S)||(pr?pracSent(fPrac,editId):careFull())){toast(!isFb(S)?PRAC.subForm:pr?PRAC.again:"Сохрани расклад в журнал: разборы этого месяца использованы");return}submitSp("wait")};
$("fLockPay").onclick=()=>{closeDlg("fdlg");openSwitch("combo")};
 
const extBtn=(href,t,cls="btn",id="")=>href?`<a class="${cls}" ${id?`id="${id}" `:""}href="${esc(href)}" target="_blank" rel="noopener">${t}</a>`:"";
 
const cabs=()=>CABS.filter(([k])=>k!=="care"||isFb(S));
 
function openCombo(){openCab("sub");setTimeout(()=>{const c=$("comboCard");if(c&&!$("v-profile").hidden){c.scrollIntoView({block:"center"});c.focus({preventScroll:true})}})}
openPay=function(){["fdlg","qdlg","vdlg"].forEach(i=>{if(!$(i).hidden)closeDlg(i)});isFb(S)?openCab("care"):openCombo()};

const card=(h,b,c="",at="")=>`<div class="pcard ${c}"${at}>${h?`<h3>${h}</h3>`:""}${b}</div>`;
const price=P=>`<p class="dm-price"><b>${rubl(P.price)}</b><span>/ мес</span><s>${rubl(P.full)}</s></p>`;
const incBtn=(t,go)=>`<li><button type="button" class="link" data-go="${go}">${esc(t)}</button></li>`;
let talkF="all";  
const CAB={
 

 sub(){const k=planOf(S);
  const one=p=>{const P=D_PLANS[p],on=p===k,W=D_SWITCH[p];
   return card("",`<div class="lab"><i></i>${esc(D_OFFER)}</div><div class="dm-plan"><h3${on?' id="planName"':""}>${esc(P.name)}</h3>${on?`<span class="dm-ok">${esc(P.active)}</span>`:""}</div>${P.sub?`<p class="dm-plansub">${esc(P.sub)}</p>`:""}${price(P)}
    <ul class="dm-ul dm-inc">${D_INC[p].map(([t,g])=>on?incBtn(t,g):`<li>${esc(t)}</li>`).join("")}</ul>
    <div class="drow">${on?extBtn(D_LINKS[p],"Управлять подпиской","btn","subManage"):`<button type="button" class="btn ghost" id="planSwitch" data-to="${p}">${esc(W.btn)}</button>`}</div>`,
    `dm-plancard dm-tariff${on?" on":""}`,` id="${p}Card" data-plan="${p}"${on?' aria-current="true"':' tabindex="-1"'}`)};
  return `<div class="dm-cab2 dm-tariffs">${one("sub")}${one("combo")}</div><p class="hint2 dm-plannote">${esc(D_PLAN_NOTE)}</p>${recBlock()}`},
 care(){const M=careMax(),u=Math.min(careUsed(),M),full=careFull(),next=careMonth().to;
  const all=alive(S.spreads).filter(x=>x.sentAt&&(x.kind==="spread"||x.kind==="question")).sort((a,b)=>b.sentAt.localeCompare(a.sentAt)),list=all.filter(x=>talkF==="all"||(talkF==="prac"?!!pracOf(x):talkF==="spread"?x.kind==="spread"&&!pracOf(x):x.kind===talkF));
  const F=[["all","Все"],["spread","Расклады"],["question","Вопросы"],...(all.some(x=>pracOf(x))?[["prac","Практика"]]:[])];
   
  return `<div class="dm-cab2 dm-care3">${card("",`<div class="lab"><i></i>Личное сопровождение</div><div class="dm-plan"><h3>Работа с Леной лично</h3><span class="dm-ok">${esc(D_PLANS.combo.active)}</span></div><ul class="dm-ul">${D_INC.combo.slice(1).map(([t])=>`<li>${esc(t)}</li>`).join("")}</ul>`,"tp-cart dm-plancard dm-carework")}
   ${card("Разборы в этом месяце",`<p class="dm-bal"><b id="careUsed" class="num">${u} из ${M}</b></p><div class="dm-pips" aria-hidden="true">${Array.from({length:M},(_,i)=>`<i class="${i<u?"on":""}">✦</i>`).join("")}</div><p>${full?"Все разборы этого месяца использованы. Вопросы можно задавать как обычно.":`Осталось ${M-u} ${plural(M-u,"разбор","разбора","разборов")}. Пришли расклад со своей трактовкой, и Лена ответит.`}</p><div class="drow"><button class="btn" id="careSpread" type="button">${full?"Записать расклад в журнал":"Отправить расклад"}</button><button class="btn ghost" id="careAsk" type="button">Задать вопрос</button></div><p class="hint2" id="careNext">Новые разборы с ${new Date(next+"T12:00:00Z").toLocaleDateString("ru-RU",{day:"numeric",month:"long"})}</p>`)}
   ${card("Переписка с Леной",`<div class="cats dm-talkf" id="talkF" role="group" aria-label="Переписка">${F.map(([f,t])=>`<button type="button" class="cat ${f===talkF?"on":""}" data-f="${f}" aria-pressed="${f===talkF}">${t}</button>`).join("")}</div>
    ${all.length?`<ul class="dm-log dm-talk">${list.map(x=>`<li><time>${fmt(x.sentAt)}</time><span><button type="button" class="link" data-chat="${x.id}">${esc(x.q)}</button></span><em class="st ${x.status}">${stLabel[x.status]}</em></li>`).join("")}</ul>`:`<p class="sp-empty" id="talkEmpty">Здесь будут твои расклады и вопросы Лене. Начни с кнопок выше.</p>`}`,"wide")}</div>`},
 shop(){return `<div class="dm-cab2"><div class="pcard prod"><span class="dm-prodart" style="${artBg("eye")}"></span><h3>Индивидуальный расклад</h3><p>Расклад от Елены лично для тебя, на твой запрос. Заказывается отдельно от подписки.</p>${extBtn(D_LINKS.tg,"Связаться со мной в Telegram","btn","shopTg")}</div>
   <div class="pcard prod"><span class="dm-prodart" style="${artBg("cards")}"></span><h3>Авторская колода</h3><p>Колода Del’ Sol’ Tarot, созданная для этой системы. Презентация и открытие продаж — в анонсах.</p>${extBtn(D_LINKS.channel,"Telegram-канал","btn ghost","shopCh")}</div></div>`}};
const GO={path:()=>showView("path"),deck:()=>showView("deck"),secrets:()=>showView("secrets"),care:()=>openCab("care"),gifts:()=>{showView("home");const g=$("dmGifts");if(g)g.scrollIntoView({block:"start"})}};
const CABB={
 sub(){recBind();const b=$("cabBody");b.querySelectorAll("[data-go]").forEach(x=>x.onclick=()=>GO[x.dataset.go]());const s=$("planSwitch");if(s)s.onclick=()=>openSwitch(s.dataset.to)},
 care(){$("careSpread").onclick=()=>openForm();$("careAsk").onclick=()=>openQ();const b=$("cabBody");
  b.querySelectorAll("[data-f]").forEach(x=>x.onclick=()=>{talkF=x.dataset.f;renderProfile();$("talkF").querySelector(`[data-f="${talkF}"]`).focus()});
  b.querySelectorAll("[data-chat]").forEach(x=>x.onclick=()=>openChat(S.id,+x.dataset.chat,"student"))},
 shop(){}};


const REC={who:"Ваши записи видите только вы. Лена видит только те расклады, которые вы сами отправили ей на разбор.",show:"Показать фразу",hide:"Скрыть фразу",
 copy:"Скопировать",copied:"Скопировано",qr:"Открыть на телефоне",qrText:"Наведите камеру телефона. Никому не показывайте этот код: он открывает ваши записи.",
 st:{ok:"Все записи сохранены",run:"Сохраняем…",off:"Нет интернета. Записи сохранены на этом устройстве и отправятся, когда появится связь.",err:"Не удалось отправить записи. Они сохранены на этом устройстве, мы попробуем ещё раз."}};
const recOn=()=>typeof VaultSync!=="undefined"&&VaultSync.on();
function recText(s){s=s||VaultSync.state();return s.status==="offline"?REC.st.off:s.status==="error"?REC.st.err:s.status==="running"||s.unsent>0||VaultSync.paused()?REC.st.run:REC.st.ok}
function recBlock(){return card("Мои записи",`<p class="dm-recwho">${esc(REC.who)}</p>${recOn()?`<p class="dm-recst" id="recState" role="status">${esc(recText())}</p>`:""}
  <div class="dm-phrase" id="recPhrase" hidden></div><div class="drow"><button type="button" class="btn ghost" id="recShow" aria-expanded="false" aria-controls="recPhrase">${REC.show}</button><button type="button" class="btn ghost" id="recPhCopy" hidden>${REC.copy}</button>${recDesk()?`<button type="button" class="btn ghost" id="recQr" aria-expanded="false" aria-controls="recQrBox">${REC.qr}</button>`:""}</div>
  <div class="dm-qr" id="recQrBox" hidden></div>
  ${copyBlock()}${lvBlock()}<div id="cabRecover" hidden></div>${recBuild()}`,"wide dm-rec"," id=\"recCard\"")}
 
function recBuild(){const m=document.querySelector('meta[name="delsol-build"]');return m&&m.content?`<p class="dm-build" id="recBuild">Сборка ${esc(m.content)}</p>`:""}
function recHide(){const p=$("recPhrase"),b=$("recShow"),c=$("recPhCopy");if(p){p.hidden=true;p.textContent=""}if(b){b.textContent=REC.show;b.setAttribute("aria-expanded","false")}if(c){c.hidden=true;c.textContent=REC.copy}}


const recDesk=()=>{try{return matchMedia("(hover:hover) and (pointer:fine)").matches&&!matchMedia("(any-pointer:coarse)").matches}catch(e){return false}};
let recQrT=0;
function recQrHide(){clearTimeout(recQrT);recQrT=0;const x=$("recQrBox"),b=$("recQr");if(x){x.hidden=true;x.textContent=""}if(b)b.setAttribute("aria-expanded","false")}
async function recQrShow(){const x=$("recQrBox"),b=$("recQr");if(!x||!b)return;
 const q=qrcode(0,"M");q.addData(VaultLink.url(await VaultStore.showPhrase()));q.make();
 const n=q.getModuleCount(),Z=4,k=Math.max(4,Math.ceil(240/(n+2*Z))),c=document.createElement("canvas"),g=c.getContext("2d");c.width=c.height=(n+2*Z)*k;
 g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.fillStyle="#000";for(let r=0;r<n;r++)for(let s=0;s<n;s++)if(q.isDark(r,s))g.fillRect((s+Z)*k,(r+Z)*k,k,k);
 c.setAttribute("role","img");c.setAttribute("aria-label","QR-код");
 x.textContent="";x.appendChild(c);const t=document.createElement("p");t.id="recQrText";t.className="hint2";t.textContent=REC.qrText;x.appendChild(t);
 x.hidden=false;b.setAttribute("aria-expanded","true");clearTimeout(recQrT);recQrT=setTimeout(recQrHide,60000)}
 
function recCopyWords(e){const s=getSelection(),p=$("recPhrase");if(!s||s.isCollapsed||!p||!p.contains(s.anchorNode)&&!p.contains(s.focusNode))return;
 const t=s.toString().replace(/[^\p{L}]+/gu," ").trim();if(!t||!e.clipboardData)return;e.preventDefault();e.clipboardData.setData("text/plain",t)}
document.addEventListener("copy",recCopyWords);
function recBind(){copyBind();lvBind();const b=$("recShow");if(!b)return;b.onclick=async()=>{const p=$("recPhrase");if(!p.hidden)return recHide();
  const ws=(await VaultStore.showPhrase()).split(" ");p.innerHTML=`<ol class="dm-words">${ws.map((w,i)=>`<li><span>${i+1}</span><b>${esc(w)}</b></li>`).join("")}</ol>`;p.hidden=false;b.textContent=REC.hide;b.setAttribute("aria-expanded","true");$("recPhCopy").hidden=false};
  $("recPhCopy").onclick=async()=>{const c=$("recPhCopy");try{await navigator.clipboard.writeText(await VaultStore.showPhrase());c.textContent=REC.copied;setTimeout(()=>{if(c.isConnected&&!c.hidden)c.textContent=REC.copy},2500)}catch(e){ }};
  const q=$("recQr");if(q)q.onclick=()=>{if(!$("recQrBox").hidden)recQrHide();else recQrShow().catch(()=>{})}}
document.addEventListener("vault:sync",e=>{const x=$("recState");if(x){const t=recText(e.detail);if(x.textContent!==t)x.textContent=t}});
 
new MutationObserver(()=>{if($("v-profile").hidden){recHide();recQrHide()}}).observe($("v-profile"),{attributes:true,attributeFilter:["hidden"]});
document.addEventListener("visibilitychange",()=>{if(document.hidden){recHide();recQrHide()}});addEventListener("pagehide",()=>{recHide();recQrHide()});
 
 
function openSwitch(to){const W=D_SWITCH[to],own=W.steps.some(s=>typeof s==="object");$("planT").textContent=W.title;
 $("planBody").innerHTML=`${W.lead?`<p id="planLead">${esc(W.lead)}</p>`:""}${own?W.steps.map(s=>`<div class="dm-swstep"><p>${esc(s.t)}</p>${extBtn(D_LINKS[s.link],esc(s.btn),"btn",s.id)}</div>`).join(""):`<ol class="dm-steps">${W.steps.map(s=>`<li>${esc(s)}</li>`).join("")}</ol>`}${W.note?`<p class="hint2" id="planNote">${esc(W.note)}</p>`:""}${own?"":`<div class="drow">${extBtn(D_LINKS[to],"Открыть Tribute","btn","planTribute")}</div>`}`;
 openD("planDlg");if(!$("planTribute"))$("planDlg").querySelector(".dx").focus()}
DDLG.push("planDlg");$("planDlg").addEventListener("click",e=>{if(e.detail>1)return;if(e.target.id==="planDlg"||e.target.closest("[data-x]"))closeD("planDlg")});
renderProfile=function(){
 const keep=document.activeElement&&document.activeElement.id==="comboCard";  
 if(!CAB[cabTab]||!cabs().some(([k])=>k===cabTab))cabTab="sub";  
 $("prTitle").textContent=S.name||"Мой кабинет";
 $("cabTabs").innerHTML=cabs().map(([k,t])=>`<button type="button" class="cat ${k===cabTab?"on":""}" data-c="${k}" aria-pressed="${k===cabTab}">${t}</button>`).join("");
 $("cabTabs").querySelectorAll("button").forEach(b=>b.onclick=()=>openCab(b.dataset.c));{const x=$("cabTabs"),b=x.querySelector(".on");x.scrollLeft=b.offsetLeft-x.offsetLeft-40}
 $("cabBody").innerHTML=CAB[cabTab]();CABB[cabTab]();if(keep&&$("comboCard"))$("comboCard").focus({preventScroll:true})};
