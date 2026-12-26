(function(){const vv=window.visualViewport;if(!vv)return;const r=document.documentElement;
 const fit=()=>{r.style.setProperty('--vvh',Math.round(vv.height)+'px');r.style.setProperty('--vvt',Math.round(vv.offsetTop)+'px')};
 vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit);
 document.addEventListener('focusin',()=>setTimeout(fit,60));
 document.addEventListener('focusout',()=>setTimeout(fit,60));
 fit();})();
function closeDlg(id){if(id==="authDlg")wantPay=null;if(id==="fdlg")RF.stop(true);if(id==="qdlg"&&typeof RQ!=="undefined")RQ.stop(true);if(id==="vdlg"){finEdit=false;if(RC)RC.stop(true);cDraft={sid:null,voice:null,img:null}}$(id).hidden=true;if(id==="dlg"&&!$("v-journal").hidden)renderJournal();if(id==="dayDlg"&&S)renderStage();if(id==="dlg")openI=null;if(id==="vdlg"){chatS=null;editMsg=null;pcMode=false;pReply=null;pcSelMode=false;pcSel.clear();if(typeof syncChatPane==="function")syncChatPane();if(typeof renderChats==="function"&&curView()==="mchats"&&$("vdlg").classList.contains("embedded"))renderChats()}if(lastFocus&&document.contains(lastFocus))lastFocus.focus()}


["dlg","fdlg","vdlg","paydlg","cdlg","ldlg","mpdlg","dayDlg","xdlg","qdlg"].forEach(id=>$(id).addEventListener("click",e=>{if(e.target.id===id)closeDlg(id)}));
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(!$("npanel").hidden){$("npanel").hidden=true;renderTabs();return}
 if(!$("authDlg").hidden||!$("keyDlg").hidden)return;  
 for(const id of ["xdlg","qdlg","rdlg","paydlg","ldlg","mpdlg","vdlg","fdlg","dlg","dayDlg","cdlg"])if(!$(id).hidden){closeDlg(id);return}});


 
const ACT_KEY="tp-last-active",LOCAL_SESS="tp-local-sess",STALE_MS=3*24*3600*1000;
const staleSession=()=>{let t=0;try{t=+demoStore.getItem(ACT_KEY)||0}catch(e){}return t>0&&Date.now()-t>STALE_MS};
let actT=0;function touchActive(force){const n=Date.now();if(!force&&n-actT<60000)return;actT=n;try{demoStore.setItem(ACT_KEY,String(n))}catch(e){}}
["click","keydown","touchstart"].forEach(ev=>document.addEventListener(ev,()=>{if(role)touchActive()},{passive:true,capture:true}));
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&role)touchActive()});
try{SBX.sess=JSON.parse(demoStore.getItem(SESS)||"null")}catch(e){}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)rPoll()});
 
(function(){
 if(!REMOTE)return;
 const h=new URLSearchParams(location.hash.slice(1));
 if(authLink(h))return;  
 if(h.get("access_token")){sbSave({access_token:h.get("access_token"),refresh_token:h.get("refresh_token"),expires_in:+h.get("expires_in")||3600});const rec=h.get("type")==="recovery";history.replaceState(null,"",location.pathname+location.search);
  sb.user().then(u=>afterAuth(u,{recovery:rec}),()=>sbSave(null));return}
 if(SBX.sess){if(staleSession()){sbSave(null);return}
  const tryRestore=(n)=>sb.user().then(u=>afterAuth(u),e=>{if(e&&(e.status===401||e.status===403||(e.status>=400&&e.status<500))){sbSave(null);return}
   if(n<3)setTimeout(()=>tryRestore(n+1),2000*(n+1));else toast("Нет связи с сервером. Обнови страницу, когда появится интернет")});
  tryRestore(0)}
})();
 
addEventListener("hashchange",()=>{if(REMOTE&&/(^#|&)tp_th=/.test(location.hash))location.reload()});

renderTabs();showView("login");
 
if(!CLOUD){try{const k=demoStore.getItem(LOCAL_SESS);
 if(k&&staleSession())demoStore.removeItem(LOCAL_SESS);
 else if(k==="master")loginMaster();
 else if(k&&DB.users[k]){loginStudent(DB.users[k]);showView(HOMEV())}}catch(e){}}

 
(function(){const vv=window.visualViewport,R=document.documentElement;if(!vv)return;
 let last=0,raf=0;
 const f=()=>{raf=0;const h=Math.round(vv.height);if(Math.abs(h-last)<2)return;last=h;R.style.setProperty("--vvh",h+"px");R.classList.toggle("kb",h<window.innerHeight*.78)};
 vv.addEventListener("resize",()=>{if(!raf)raf=requestAnimationFrame(f)});f()})();
document.addEventListener("focusin",e=>{const t=e.target;if(!t.matches||!t.matches("input,textarea,select")||!t.closest(".dlg")||t.closest(".tg"))return;
 setTimeout(()=>{if(document.activeElement!==t)return;const r=t.getBoundingClientRect(),vh=window.visualViewport?visualViewport.height:innerHeight;if(r.top<0||r.bottom>vh)try{t.scrollIntoView({block:"nearest"})}catch(_){}},350)});

 
(function(){const R=document.documentElement,ds=[...document.querySelectorAll(".dlg")];
 const f=()=>{R.classList.toggle("dlg-on",ds.some(d=>!d.hidden));const v=document.getElementById("vdlg");R.classList.toggle("vdlg-on",!!v&&!v.hidden)};
 const mo=new MutationObserver(f);ds.forEach(d=>mo.observe(d,{attributes:true,attributeFilter:["hidden"]}));f()})();

 
document.addEventListener("keydown",e=>{
 if(e.key!=="Enter"||e.shiftKey||e.isComposing||!FINE())return;const v=$("vdlg");if(!v||v.hidden||document.getElementById("ctxLayer")||document.getElementById("galOv")&&!$("galOv").hidden)return;
 const a=document.activeElement;if(a&&a.matches&&a.matches("input,textarea,select,button,a,[contenteditable],label"))return;
 const b=$("cSend")||$("cSendRev");if(b&&!b.hidden){e.preventDefault();b.click()}});

 
 
{document.documentElement.classList.add("pal2");
  
 const cart=()=>document.querySelectorAll("#v-path .panel,#v-path .qc,#v-path .newsbar").forEach(e=>{e.classList.add("tp-cart");if(!e.querySelector(":scope>.tp-star"))e.insertAdjacentHTML("afterbegin",'<span class="tp-star" aria-hidden="true">✦</span>')});
 cart();new MutationObserver(cart).observe(document.getElementById("v-path"),{childList:true,subtree:true})}
(function(){const g=document.getElementById("sceneGo");if(!g)return;
 g.onclick=()=>{const b=document.getElementById("stGo");if(b)b.click()};
 document.querySelectorAll(".stile").forEach(b=>b.onclick=()=>{const v=b.dataset.sv;
  showView(v==="learn"?"path":v)})})();

 
(function(){const f=()=>{const t=document.querySelector(".top");if(t)document.documentElement.style.setProperty("--toph",t.getBoundingClientRect().height+"px")};
 addEventListener("resize",f);f();setTimeout(f,300)})();
