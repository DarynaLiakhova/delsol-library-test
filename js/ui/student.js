const stDone=(u,n)=>u.openAll?n<u.cur.stage:n<=5?tested(u,n):n===6&&(u.passed||[]).includes(6);
 
const curStageOf=u=>u.openAll?u.cur.stage:([1,2,3,4,5,6,7].find(n=>!stDone(u,n))||7);
const curOf=u=>{const c=curStageOf(u);
 if(u===S&&role==="student"&&u.cur.stage<c)u.cur={stage:c,lesson:1};  
 return u.cur.stage===c?u.cur:{stage:c,lesson:1}};
function stateOf(n){}
function renderHero(){renderStage()}
const ROM=["I","II","III","IV","V","VI","VII"],STIMG={1:3,2:1,3:4,4:6,5:5,6:7,7:2};
const LOCK='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
function renderPath(sel){}
let panelStage=null;
function renderPanel(n){}
document.documentElement.lang="ru";
function renderAll(){}
const pool=[["Звезда","Надежда возвращается. Что ты сегодня перестанешь откладывать?"],["Отшельник","День для тишины. Запиши первый образ, который пришёл."],["Колесница","Движение вперёд. Куда сегодня направлена твоя воля?"],["Луна","Не всё видно сразу. Доверься тому, что чувствуешь, но проверь факты."],["Туз Кубков","Новое чувство или начинание. Чему ты сегодня откроешься?"]];


 
let L_stage=1,L_idx=1,pTimer=null,pPos=0;
function notesHTML(l){}
function taskHTML(l){}
function openLesson(sn,li){}
function setLSeg(t){}
document.querySelectorAll("#lSeg button").forEach(b=>b.onclick=()=>setLSeg(b.dataset.t));
$("lBack").onclick=()=>showView("path");
function stopPlayer(){clearInterval(pTimer);pTimer=null;document.querySelectorAll("#player .kplayer").forEach(f=>f.remove())}
$("pBtn").onclick=()=>{
 const dur=(ST(L_stage).lessons[L_idx-1]||{}).dur||40;
 if(pTimer){stopPlayer();$("pBtn").textContent="▶";return}
 if(pPos>=100)pPos=0;$("pBtn").textContent="❚❚";
 pTimer=setInterval(()=>{pPos=Math.min(100,pPos+1.25);$("pBar").style.width=pPos+"%";const sec=Math.round(dur*60*pPos/100);$("pTime").textContent=`${Math.floor(sec/60)}:${String(sec%60).padStart(2,"0")} / ${dur}:00`;
  if(pPos>=100){stopPlayer();$("pBtn").textContent="↻";toast("Лекция досмотрена. Загляни в конспект и задание")}},100);
};
function completeLesson(){}

 
function showReward(card,lab,title,text,btns){
 lastFocus=document.activeElement;
 $("rR").textContent=card?card.r:"✦";$("rName").textContent=card?card.t:"";
 $("rLab").textContent=lab;$("rTitle").textContent=title;$("rText").textContent=text;
 $("rBtns").innerHTML=btns.map((b,i)=>`<button class="btn ${i?"ghost":""}" data-i="${i}">${b[0]}</button>`).join("");
 $("rBtns").querySelectorAll("button").forEach(b=>b.onclick=()=>{$("rdlg").hidden=true;btns[+b.dataset.i][1]()});
 const f=$("rFlip");f.classList.remove("on");$("rdlg").hidden=false;
 setTimeout(()=>f.classList.add("on"),window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:350);
 setTimeout(()=>{const b=$("rBtns").querySelector("button");if(b)b.focus()},50);
}
function rewardText(r){}
function showPendingReward(){}

 
let E_stage=1,eImg=null;
const lastExam=sn=>S?S.spreads.filter(x=>x.kind==="exam"&&x.stage===sn).slice(-1)[0]:null;


function itogEntry(n){}
function itogOpen(n){}
 
function renderItogi(){}

 
const ORDA=["","первую","вторую","третью","четвёртую","пятую","шестую","седьмую"];
function examDone(u,from){}
 
const examVers=x=>((x&&x.thread)||[]).filter(m=>m.kind==="exam-v");
const verImg=(x,m)=>m?(m.img||(m.imgFrom?(examVers(x).find(v=>v.v===m.imgFrom)||{}).img||null:null)):null;
 
const examSending=new Map();  
rReidHooks.push((was,now)=>{if(examSending.has(was)){examSending.set(now,examSending.get(was));examSending.delete(was)}});  
const examPath=x=>"s/"+rkey(S.id)+"~"+x.id;
function examSave(x){}
 
let examShown=null;
const examKey=sn=>{};
function examSync(){}
 

function openExam(sn,fix){}


function openTest(sn){}
async function submitTest(sn,qs,need){}
function bindEOpen(ex){}
async function submitExam(qs,need,ret){}
 
const ORDG=["","первой","второй","третьей","четвёртой","пятой","шестой","седьмой"],ORDD=["","","ко второй","к третьей","к четвёртой","к пятой","к шестой","к седьмой"];
function stageNote(u,from){}


function stageToCredit(u,x){}
const creditWhy=(u,x)=>{};
function passStage(u,n,note){}


 
function srcOf(i){}
function renderDeck(){}
let openI=null,lastFocus=null;
function openCard(i){openI=i;lastFocus=document.activeElement;const c=all[i];$("dCard").classList.remove("lk");$("dR").textContent=c.r;$("dName").textContent=c.t;$("dTitle").textContent=c.t;$("dSrc").textContent=srcOf(i);$("dlg").hidden=false;$("dClose").focus()}
function renderNotes(){}

$("dClose").onclick=()=>closeDlg("dlg");
