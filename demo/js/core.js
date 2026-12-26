const D=()=>S.demo;
stLabel.done="Лена ответила";stLabel.wait="у Лены";
let demoResetting=false;
{const old=persist;persist=function(){return demoResetting?Promise.resolve(true):old()}}
 
async function demoReset(){demoResetting=true;await VaultBoot.reset();try{demoStore.clear();demoSession.clear();history.replaceState(null,"")}catch(e){}location.replace(location.pathname)}

const ART={sunMirror:"demo/assets/gift-sun-mirror.svg",sunOrbit:"demo/assets/gift-sun-orbit.svg",sunBloom:"demo/assets/gift-sun-bloom.svg",globe:"demo/assets/card1.webp",sun:"demo/assets/card2.webp",cards:"demo/assets/card3.webp",crystal:"demo/assets/card4.webp",heart:"demo/assets/card5.webp",path:"demo/assets/card6.webp",moon:"demo/assets/card7.webp",eye:"assets/st1p.jpg"};
const artBg=a=>`background-image:url(${typeof a==="number"?`demo/assets/card${a}.webp`:ART[a]||ART.sun})`;
const nbsp=n=>Number(n).toLocaleString("ru-RU").replace(/\s/g," ");
const rubl=n=>nbsp(n)+" ₽";
const dLongY=d=>new Date(d).toLocaleDateString("ru-RU",{day:"numeric",month:"long",year:"numeric"}).replace(" г.","");
const minTxt=n=>`${n} мин`;
 
function findLesson(t){for(const s of DB.program){const i=s.lessons.findIndex(l=>l.title===t);if(i>-1)return[s.n,i+1]}return null}

 
let navMove=false,navBoot=true;
function navGo(st){navMove=true;
 document.querySelectorAll(".dlg").forEach(d=>{if(!d.hidden)DDLG.includes(d.id)?closeD(d.id):closeDlg(d.id)});
 try{if(st.v==="lesson")openLesson(...st.l);else if(st.v==="profile")openCab(st.c);else if(st.v==="journal")openJour();else{if(st.v==="path")panelStage=st.p;showView(st.v)}}finally{navMove=false}}
function navSave(v){
 if(demoResetting)return;const old=history.state&&history.state.v?history.state:null;
 if(navBoot){navBoot=false;if(old&&v==="home"&&old.v!=="home"){setTimeout(()=>navGo(old));return}}
 if(navMove)return;
 const st={v,l:v==="lesson"?[L_stage,L_idx]:null,c:v==="profile"?cabTab:null,p:panelStage};
 if(old&&old.v===v&&String(old.l)===String(st.l)&&old.c===st.c)return;
 history[old?"pushState":"replaceState"](st,"")}
addEventListener("popstate",e=>{if(typeof nePop==="function"&&nePop())return;if(S&&e.state&&e.state.v)navGo(e.state)});

 
const DVIEW={};
{const sv=showView,rf=refresh,gt=goTo;
 showView=function(v){sv(v);if(S&&DVIEW[v])DVIEW[v]();if(S)navSave(v)};
 refresh=function(){rf();const v=curView();if(S&&DVIEW[v]&&DVIEW[v].live)DVIEW[v]()};
 goTo=function(g){if(g&&g.type==="cab")return openCab(g.v);gt(g)}}

 
const DDLG=["welDlg","vecDlg"],DCLOSE={};
function openD(id){lastFocus=document.activeElement;$(id).hidden=false;const b=$(id).querySelector("button:not(.dx)");if(b)b.focus()}
function closeD(id){$(id).hidden=true;if(DCLOSE[id])DCLOSE[id]();if(lastFocus&&document.contains(lastFocus))lastFocus.focus()}
 
DDLG.forEach(id=>$(id).addEventListener("click",e=>{if(e.detail>1)return;if(e.target.id===id||e.target.closest("[data-x]"))closeD(id)}));
document.addEventListener("keydown",e=>{
 if(e.key==="Tab"){const d=DDLG.map(i=>$(i)).find(x=>!x.hidden);if(!d)return;const f=[...d.querySelectorAll("button,input,textarea,a[href],[tabindex='0']")].filter(x=>!x.disabled&&x.offsetParent),a=document.activeElement,end=e.shiftKey?f[0]:f[f.length-1];
  if(f.length&&(a===end||!d.contains(a))){e.preventDefault();(e.shiftKey?f[f.length-1]:f[0]).focus()}return}
 if(e.key!=="Escape")return;const id=DDLG.find(i=>!$(i).hidden);if(id){closeD(id);e.stopImmediatePropagation()}});
 
["v-login","v-welcome","v-itogi","v-exam","v-mech","v-market","dayDlg","jDay"].forEach(i=>$(i).classList.add("dm-off"));
document.querySelector('.qc[data-q="day"]').classList.add("dm-off");openDay=function(){};  
