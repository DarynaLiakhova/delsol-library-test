const PRAC={btn:"Выполнить задание",mine:"Открыть мою практику",free:"Практика не входит в 5 личных разборов.",again:"Практику к этой лекции вы уже отправляли.",
 st:{journal:"В журнале",wait:"У Лены",done:"Лена ответила"},label:"Практика",toLesson:"К лекции",
 subView:"Этот расклад пока только в вашем журнале. Лена разбирает расклады на тарифе «Комбо».",subForm:"Лена разбирает расклады на тарифе «Комбо».",toCombo:"Перейти на «Комбо»",
 jSend:"Расклад пока только в вашем журнале. Отправьте его Лене кнопкой внизу.",jOnly:"Расклад пока только в вашем журнале."};
const SP_PRAC=" практика";  
let fPrac=null;  
 
function pracLesson(id){if(!id||!DB.program)return null;for(const s of DB.program){const i=(s.lessons||[]).findIndex(l=>l.id===id);if(i>-1)return {sn:s.n,li:i+1,l:s.lessons[i]}}return null}
const pracOf=x=>x&&x.practice?pracLesson(x.practice):null;
 
const pracSent=(id,except)=>((D().care&&D().care.log)||[]).some(e=>e&&e.p===id&&e.id!==except)||S.spreads.some(s=>s.practice===id&&s.sentAt&&s.id!==except);
 
const spFull=x=>pracOf(x)?pracSent(x.practice,x.id):careFull();
const pracName=x=>{const p=pracOf(x);return p?PRAC.label+" · "+p.l.title:""};
const pracKind=x=>pracName(x)||kindName(x);
 
const pracTag=x=>{const p=pracOf(x);if(!p)return "";const own=!!x.q&&x.q.trim()!==p.l.title,t=own?pracName(x):PRAC.label;return `<span class="ctag dm-prtag"${own?` title="${esc(t)}"`:""}>${esc(t)}</span>`};
function pracPill(){const n=alive(S.spreads).filter(x=>pracOf(x)).length;if(!n&&spCat===SP_PRAC)spCat="all";
 return n?`<button type="button" class="cat dm-pracf ${spCat===SP_PRAC?"on":""}" data-c="${esc(SP_PRAC)}" aria-pressed="${spCat===SP_PRAC}">${PRAC.label}<em>${n}</em></button>`:""}
 
function jLine(x,u){if(!isFb(u))return `${esc(PRAC.subView)} <button type="button" class="btn sm dm-tocombo" id="vCombo">${PRAC.toCombo}</button>`;
 if(x.mDeletedAt)return esc(PRAC.jOnly);if(pracOf(x)&&pracSent(x.practice,x.id))return esc(PRAC.again);return esc(spFull(x)?PRAC.jOnly:PRAC.jSend)}
 
function pracMine(id){const l=alive(S.spreads).filter(x=>x.practice===id);return l.sort((a,b)=>(b.at||"").localeCompare(a.at||""))[0]||null}
const pracSt=x=>x.status==="done"||x.status==="returned"||x.thread.some(m=>m.from==="master")?PRAC.st.done:x.status==="wait"?PRAC.st.wait:PRAC.st.journal;

 
function pracTab(l){const box=$("lTask");if(!box||!l||!l.do)return;const x=pracMine(l.id),row=box.querySelector(".drow");if(!row)return;
 const j=$("taskJ");if(x){if(j)j.remove();row.insertAdjacentHTML("afterbegin",`<span class="st ${x.status} dm-taskst" id="taskSt">${esc(pracSt(x))}</span><button class="btn" id="taskMine" type="button">${PRAC.mine}</button>`);
  $("taskMine").onclick=()=>openChat(S.id,x.id,"student")}
 else if(j){j.textContent=PRAC.btn;j.onclick=()=>openForm(null,{prac:l.id})}}

 
["fQ","fBg","fCards","fDesc"].forEach(id=>{DCTX[id]=()=>"f"+(editId||(fPrac?"p"+fPrac:"new"))});
{const box=document.querySelector("#fdlg .fgrid");box.insertAdjacentHTML("beforebegin",'<div class="dm-fprac" id="fPrac" hidden><div class="lab"><i></i>Практика</div><b id="fPracT"></b><p id="fPracDo"></p></div>');
 $("fQ").closest(".fld").querySelector("label").insertAdjacentHTML("beforeend",' <small class="opt" id="fQOpt" hidden>необязательно</small>')}
{const old=openForm;
 openForm=function(x,pre){const p=x?pracOf(x):pre&&pre.prac?pracLesson(pre.prac):null;fPrac=p?p.l.id:null;
  old(x,pre&&pre.prac?{...pre,cat:null}:pre);
  $("fPrac").hidden=!p;$("fQOpt").hidden=!p;$("fCats").closest(".fld").hidden=!!p;
  if(p){$("fPracT").textContent=p.l.title;$("fPracDo").textContent=p.l.do||"";fCat=null}}}
document.addEventListener("vault:ready",()=>{const old=closeDlg;closeDlg=function(id){
  if(id==="fdlg")["fQ","fBg","fCards","fDesc"].forEach(f=>{if(!dT[f])return;clearTimeout(dT[f]);dT[f]=0;dSet(dKey(f),$(f).value)});  
  const r=old.apply(this,arguments);if(id==="fdlg")fPrac=null;return r}});  

 
{const old=renderChat;
 renderChat=function(){const r=old.apply(this,arguments);const x=typeof chatS!=="undefined"&&chatS,p=pracOf(x),box=$("vBox");
  if(p&&box&&!box.querySelector(".dm-vprac")){const at=box.querySelector(".tg-body")||box;
   at.insertAdjacentHTML("afterbegin",`<div class="dm-vprac"><span>${esc(pracName(x))}</span><button type="button" class="link" id="vPracGo">${PRAC.toLesson}</button></div>`);
   $("vPracGo").onclick=()=>{closeDlg("vdlg");openLesson(p.sn,p.li)}}
  const c=$("vCombo");if(c)c.onclick=()=>{closeDlg("vdlg");openSwitch("combo")};
  return r}}



const BOTH_KEY="tp-demo-both",BOTH_OFF="tp-demo-both-off";
const BOTH={t:"У вас сейчас два тарифа: «Комбо» и «Подписка». «Комбо» уже включает всё. Отключите продление «Подписки», чтобы не платить за оба.",tribute:"Открыть Tribute",off:"Уже отключено"};
const bothPlans=()=>{try{return demoStore.getItem(BOTH_KEY)==="1"}catch(e){return false}};
function setBoth(on){try{const was=bothPlans();if(on){demoStore.setItem(BOTH_KEY,"1");if(!was)demoStore.removeItem(BOTH_OFF)}else demoStore.removeItem(BOTH_KEY)}catch(e){}}
const bothShow=()=>{try{return bothPlans()&&demoStore.getItem(BOTH_OFF)!=="1"}catch(e){return false}};
const bothHTML=()=>bothShow()?`<div class="pcard dm-both" role="status"><p>${esc(BOTH.t)}</p><div class="drow">${extBtn(D_LINKS.sub,BOTH.tribute,"btn sm")}<button type="button" class="btn ghost sm" data-both-off>${BOTH.off}</button></div></div>`:"";
function bothPut(host,where){if(!host)return;host.querySelectorAll(".dm-both").forEach(e=>e.remove());const h=bothHTML();if(!h)return;host.insertAdjacentHTML(where,h);
 host.querySelector("[data-both-off]").onclick=()=>{try{demoStore.setItem(BOTH_OFF,"1")}catch(e){}document.querySelectorAll(".dm-both").forEach(e=>e.remove())}}
{const h=DVIEW.home;DVIEW.home=function(){const r=h.apply(this,arguments);bothPut($("dmHome"),"afterbegin");return r};if(h.live)DVIEW.home.live=h.live}
{const ob=CABB.sub;CABB.sub=function(){const r=ob.apply(this,arguments);const b=$("cabBody");if(b)bothPut(b,"afterbegin");return r}}
