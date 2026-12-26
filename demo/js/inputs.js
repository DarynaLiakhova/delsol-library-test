const INPUT_DLG=["fdlg","qdlg","vdlg"];
 
const BOOT_ESC=["xdlg","qdlg","rdlg","paydlg","ldlg","mpdlg","vdlg","fdlg","dlg","dayDlg","cdlg"];
const inShown=el=>!!el&&!el.hidden&&!!(el.offsetParent||el.getClientRects().length);
 
function inWritten(root){if(!root)return false;
 if([...root.querySelectorAll("textarea,input[type=text],input:not([type])")].some(f=>inShown(f)&&!f.disabled&&f.value.trim()))return true;
 return [...root.querySelectorAll(".vclip")].some(c=>!c.hidden)}
const inNe=()=>!!$("nkEd")&&!$("nkEd").hidden;
const inDock=()=>!!$("notesDock")&&!$("notesDock").hidden;
const inMsg=()=>{const v=$("v-secrets"),t=$("msgText");return !!v&&!v.hidden&&!!t&&!t.disabled&&!!t.value.trim()};
 
const inOpen=()=>INPUT_DLG.some(id=>$(id)&&!$(id).hidden)||inNe()||inDock()||inMsg();



let inDown=null,inUp=null;
document.addEventListener("pointerdown",e=>{inDown=e.target;inUp=null},true);document.addEventListener("pointerup",e=>{inUp=e.target},true);
const inBusyV=()=>{const v=$("vdlg");if(inWritten(v)||v.querySelector(".att"))return true;
 try{if(typeof RC!=="undefined"&&RC&&RC.active())return true}catch(e){}
 return typeof cDraft!=="undefined"&&!!cDraft&&!!((cDraft.imgs&&cDraft.imgs.length)||(cDraft.vids&&cDraft.vids.length)||cDraft.voice)};
document.addEventListener("click",e=>{const t=e.target;if(!t||!INPUT_DLG.includes(t.id)||!t.classList.contains("dlg"))return;
 const down=inDown,up=inUp;inDown=inUp=null;e.stopPropagation();
 if(t.id!=="vdlg"||down!==t||up!==t||e.detail>1)return;
 const mn=$("tgMenu");if(mn&&!mn.hidden){mn.hidden=true;const mb=$("tgMenuBtn");if(mb)mb.setAttribute("aria-expanded","false");return}
 if(document.getElementById("ctxLayer")){if(typeof closeCtx==="function")closeCtx();return}
 if(!inBusyV())closeDlg("vdlg")},true);
 
let navOk=0;const allowNav=()=>{navOk=Date.now()};
document.addEventListener("keydown",e=>{if(e.key!=="Escape"||!inNe())return;
 if($("neText").value.trim()){e.preventDefault();e.stopImmediatePropagation()}else allowNav()},true);
 
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;
 if(!$("npanel").hidden||(!$("authDlg").hidden||!$("keyDlg").hidden))return;
 const id=BOOT_ESC.find(i=>$(i)&&!$(i).hidden);
 if(id){if(INPUT_DLG.includes(id)&&inWritten($(id)))e.stopImmediatePropagation();return}
 if(inDock()&&!document.querySelector(".dlg:not([hidden])")&&inWritten($("notesDock")))e.stopImmediatePropagation()});
 
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("#neBack,#neSave"))allowNav()},true);

 
let navCur=history.state;
{const P=history.pushState.bind(history),R=history.replaceState.bind(history);
 history.pushState=function(s,...a){navCur=s;return P(s,...a)};history.replaceState=function(s,...a){navCur=s;return R(s,...a)}}


const inTouch=()=>matchMedia("(pointer:coarse)").matches&&!matchMedia("(pointer:fine)").matches;
addEventListener("popstate",e=>{
 if(Date.now()-navOk<1500||typeof S==="undefined"||!S||!inOpen()){navOk=0;navCur=e.state;return}
 if(inTouch()){
  if(inNe()||(!INPUT_DLG.some(id=>!$(id).hidden)&&!inDock())){navCur=e.state;return}  
  e.stopImmediatePropagation();history.pushState(navCur,"");
  const id=BOOT_ESC.find(i=>$(i)&&!$(i).hidden);if(id)closeDlg(id);else dockClose();return}
 e.stopImmediatePropagation();history.pushState(navCur,"")},true);

 
const REOPEN="dm-reopen";
function inState(){const id=INPUT_DLG.find(i=>$(i)&&!$(i).hidden);if(!id)return null;
 if(id==="fdlg")return {id,sid:typeof editId!=="undefined"?editId:null,cat:typeof fCat==="string"?fCat:null,prac:typeof fPrac!=="undefined"&&fPrac||null};  
 if(id==="qdlg"){const c=typeof qCtx!=="undefined"&&qCtx;return {id,ctx:c?{stage:c.stage||null,idx:c.idx||null,title:c.title||null,cat:c.cat||null}:null}}
 return typeof chatS!=="undefined"&&chatS&&chatU?{id,uid:chatU.id,sid:chatS.id,r:chatRole}:null}
addEventListener("pagehide",()=>{try{const o=inState();if(o)demoSession.setItem(REOPEN,JSON.stringify(o));else demoSession.removeItem(REOPEN)}catch(e){}});
addEventListener("pageshow",e=>{if(e.persisted)try{demoSession.removeItem(REOPEN)}catch(_){}});
function inReopen(){let o=null;try{o=JSON.parse(demoSession.getItem(REOPEN)||"null");demoSession.removeItem(REOPEN)}catch(e){}
 if(!o||!S)return;
 if(o.id==="fdlg"){const x=o.sid&&S.spreads.find(s=>s.id===o.sid);if(o.sid&&!x)return;openForm(x||null,o.prac?{prac:o.prac}:o.cat?{cat:o.cat}:undefined)}
 else if(o.id==="qdlg"){const c=o.ctx&&Object.fromEntries(Object.entries(o.ctx).filter(([,v])=>v!=null));openQ(c&&Object.keys(c).length?c:undefined)}
 else if(o.id==="vdlg"&&o.uid)openChat(o.uid,o.sid,o.r)}
 
{let n=0;const t=setInterval(()=>{if(++n>300){clearInterval(t);return}
 if(typeof openForm!=="function"||typeof S==="undefined"||!S||document.documentElement.classList.contains("vw"))return;
 clearInterval(t);inReopen()},100)}
