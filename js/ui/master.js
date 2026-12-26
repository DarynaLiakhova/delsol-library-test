function renderProfile(){}

 
const MON=["янв","февр","мар","апр","мая","июн","июл","авг","сент","окт","нояб","дек"];
let qQuick=null;
function applyQ(q){}
const lastAct=x=>x.thread.length?msgT(x.thread[x.thread.length-1]):(x.sentAt||x.at);
let qStat="all";
const sentAll=()=>Object.values(DB.users).flatMap(u=>u.spreads.filter(x=>x.sentAt&&!x.mDeletedAt&&!(x.deletedAt&&x.mDismissed)).map(x=>({u,x})));
const answeredAll=()=>sentAll().filter(i=>!i.x.deletedAt&&(i.x.status==="done"||i.x.status==="returned"));
 
let chatsFolder="all",chatsType="spread",chatsQuery="";
const chTypeOk=x=>chatsType==="question"?x.kind==="question":chatsType==="exam"?x.kind==="exam":x.kind!=="question"&&x.kind!=="exam";  
const chatsBadge=()=>{const s=new Set();sentAll().forEach(({u,x})=>{if(x.unreadM)s.add(u.id)});return s.size};
function chatRows(){}
function renderChats(){}


function openPerson(uid){}



 
const MCH_WIDE="(min-width:900px)";
function placeChatPane(){}
function syncChatPane(){const e=$("chatEmpty"),dlg=$("vdlg");if(e&&dlg)e.hidden=dlg.classList.contains("embedded")&&!dlg.hidden;}
function unembedChat(){const d=$("vdlg");if(d&&d.classList.contains("embedded")){d.hidden=true;if(d.parentElement!==document.body)document.body.appendChild(d);d.classList.remove("embedded");document.body.classList.remove("chats-embed");chatS=null;}}

function renderQueue(){}




 
let fsQuick=null;
function filtered(){}
function renderStudents(){}

function applyQuick(q){}


 
let cardId=null;
function openStudent(id){}
function renderStudentCard(){}

 
function renderPayReqs(){}
function renderPay(){}

const mpItems=()=>{};
const parseItem=v=>{};





 
const pgOpen=new Set([1]);let saveT;
function saved(){persist();clearTimeout(saveT);saveT=setTimeout(()=>toast("Сохранено"),400)}
function renderProgram(){}
let leN=null,leI=null;
function openLessonEditor(n,i){}




 
function renderStats(){}


 
function goNow(){}
const noteCount=()=>Object.values(notes||{}).reduce((a,l)=>a+l.length,0);
function renderStage(){}
function openDay(){}


function openAuth(mode){}
function setAuth(mode){}






 
function renderJournal(){}




const NEED_PW="tp-need-pw";  


const EMAIL_RE=/^[A-Za-z0-9!#$%&'*+\/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+\/=?^_`{|}~-]+)*@(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?\.)+(?:\p{L}{2,63}|xn--[a-z0-9-]{1,59})$/iu;


function emailAscii(v){}
const EMAIL_MSG={empty:"Введи адрес электронной почты",bad:"Введи корректный адрес электронной почты"};
function emailCheck(v){}
 
function emailErr(id,code){}
 
function emailOk(id,focus=true){}
function bindEmail(id){}

const RESEND_S=60;  
const errCode=x=>String(x&&x.code||"");
function authMsg(x,fallback){}
function showErr(id,t){const e=$(id);e.textContent=t||"";e.hidden=!t}
const btnBusy=(b,on)=>{if(b)b.disabled=on};
 
function cooldown(b,label){let n=RESEND_S;clearTimeout(b._cd);b.disabled=true;
 const t=()=>{if(n<=0){b.disabled=false;b.textContent=label;return}b.textContent=`${label} · через ${n} с`;n--;b._cd=setTimeout(t,1000)};t()}

 


 


 
function upMode(sent,email,shown){}




 
function openKey(title,sub){}
function closeKey(){}
function linkFail(rec){}


function authLink(h){}



 
 
function askPassword(mode,email,save){}
 
function viaPassword(){}
 
async function authGate(user,opts){}

 
function saveProfileName(u){}
async function saveProfilePassword(u){}

 


const EYE_PATH='<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.7"/>';
const eyeSvg=off=>`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">${EYE_PATH}${off?'<path d="M4 4l16 16" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>':""}</svg>`;
function eyeSet(b,i,show){i.type=show?"text":"password";b.setAttribute("aria-pressed",show?"true":"false");
 b.setAttribute("aria-label",show?"Скрыть пароль":"Показать пароль");b.title=show?"Скрыть пароль":"Показать пароль";b.innerHTML=eyeSvg(show)}
function pwEyes(root){(root||document).querySelectorAll("input[type=password]:not([data-pw])").forEach(i=>{
 i.dataset.pw="1";const w=document.createElement("div");w.className="pw";i.parentNode.insertBefore(w,i);w.appendChild(i);
 const b=document.createElement("button");b.type="button";b.className="eye";if(i.id)b.setAttribute("aria-controls",i.id);w.appendChild(b);eyeSet(b,i,false)})}
function eyesHide(root){if(root)root.querySelectorAll("input[data-pw]").forEach(i=>{const b=i.parentNode.querySelector(".eye");if(b)eyeSet(b,i,false)})}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".pw .eye");if(!b)return;const i=b.parentNode.querySelector("input[data-pw]");if(!i)return;
 e.preventDefault();const a=i.selectionStart,z=i.selectionEnd;eyeSet(b,i,i.type==="password");
 if(document.activeElement===i)try{i.setSelectionRange(a,z)}catch(x){}});
 
document.addEventListener("submit",e=>eyesHide(e.target),true);
pwEyes(document);
