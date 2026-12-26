const FORM_SAVE={fSave:"spread",fSend:"spread",cSend:"chat",cSendRev:"chat",cSendRev2:"chat",edSave:"edit",vecSend:"idea",nkAdd:"note",neSave:"note-ed"};
function snapForm(kind,b){
 if(kind==="spread"){const s={id:editId,v:Object.fromEntries(FIDS.map(i=>[i,$(i).value])),img:fImg,voice:RF.voice,cat:fCat,keys:Object.fromEntries(FIDS.map(i=>[i,dKey(i)]))};
  const kx=dKey("fQ","extra");
  return()=>{FIDS.forEach(i=>{if(s.keys[i]&&s.v[i])DRAFTS.setItem(s.keys[i],s.v[i])});if(kx&&(s.img||s.voice))DRAFTS.setItem(kx,JSON.stringify({img:s.img,voice:s.voice,cat:s.cat}));
   const x=s.id&&spreads.find(y=>y.id===s.id);if($("fdlg").hidden){["vdlg"].forEach(d=>{if(!$(d).hidden)closeDlg(d)});openForm(x||null)}
   FIDS.forEach(i=>{$(i).value=s.v[i]});fImg=s.img;const p=$("fPrev");p.hidden=!fImg;if(fImg)p.src=fImg;$("dropTxt").hidden=!!fImg;RF.set(s.voice);fCat=s.cat;renderFCats()}}
 if(kind==="chat"){const sid=chatS&&chatS.id,t=$("cTxt")?$("cTxt").value:"",imgs=(cDraft.imgs||[]).slice(),voice=RC&&RC.voice,kt=dKey("cTxt"),ki=dKey("cTxt","imgs"),kv=dKey("cTxt","voice");
  return()=>{if(kt&&t)DRAFTS.setItem(kt,t);if(ki&&imgs.length)DRAFTS.setItem(ki,JSON.stringify(imgs));if(kv&&voice)DRAFTS.setItem(kv,JSON.stringify(voice));
   if(!$("vdlg").hidden&&chatS&&chatS.id===sid){cDraft={sid,voice:voice||null,imgs,vids:[]};renderChat();const ta=$("cTxt");if(ta&&!ta.value)ta.value=t}}}
 if(kind==="edit"){const t=$("edT")?$("edT").value:"",k=dKey("edT"),idx=editMsg,sid=chatS&&chatS.id;
  return()=>{if(k&&t)DRAFTS.setItem(k,t);if(!$("vdlg").hidden&&chatS&&chatS.id===sid){editMsg=idx;renderChat();const e=$("edT");if(e)e.value=t}}}
 if(kind==="idea"){const t=$("vecText")?$("vecText").value:"";return()=>{openVec();$("vecText").value=t}}
 if(kind==="note"){const t=$("nkNew").value,l=dockL;return()=>{D().drafts["n:"+l]=t;if(dockL===l){$("nkNew").value=t;notesSync()}}}
 if(kind==="note-ed"){const k=ne&&ne.k,t=$("neText").value;return()=>{if(!k)return;D().drafts[k]=t;if(!ne)neOpen(k);$("neText").value=t}}
}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("button");if(!b)return;
 const kind=FORM_SAVE[b.id]||(b.hasAttribute("data-s")&&b.closest(".nk")?"note-li":null);if(!kind)return;
 if(kind==="note-li"){const li=b.closest(".nk"),id=li.dataset.n,a=li.querySelector(".nk-ed"),t=a?a.value:"";
  VaultBoot.onFail(()=>{D().drafts["e:"+id]=t;notesSync(`[data-n="${id}"] .nk-ed`);const x=document.querySelector(`[data-n="${id}"] .nk-ed`);if(x)x.value=t});return}
 try{const f=snapForm(kind,b);if(f)VaultBoot.onFail(f)}catch(_){ }},true);
 
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#msgSend");if(b)VaultBoot.onFail(()=>{if(!$("v-secrets").hidden)renderSecrets()})},true);

 
 
const formOpen=el=>!!el&&el.isConnected&&!el.disabled&&!el.closest("[hidden]")&&el.getClientRects().length>0;
const draftsNow=()=>{Object.keys(DCTX).forEach(id=>{if(!dT[id])return;clearTimeout(dT[id]);dT[id]=0;const el=$(id),k=dKey(id);if(formOpen(el)&&k)dSet(k,el.value)});persist()};

 
function fBlank(){FIDS.forEach(i=>{$(i).value=""});fImg=null;$("fPhoto").value="";const p=$("fPrev");p.hidden=true;p.removeAttribute("src");$("dropTxt").hidden=false;RF.stop(true);RF.set(null);fCat=null;renderFCats();$("fDraft").hidden=true;fSnap=null}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#fSave,#fSend");if(!b)return;
 setTimeout(()=>{if(!$("fdlg").hidden)return;VaultBoot.saving().then(ok=>{if(ok&&$("fdlg").hidden)fBlank()})},0)});


let fSnap=null;
const fNow=()=>JSON.stringify([FIDS.map(i=>$(i).value),fImg||null,RF.voice||null,fCat||null]);
{const fr=fRestore;fRestore=function(){const r=fr.apply(this,arguments);fSnap=!$("fDraft").hidden?{k:dKey("fQ"),s:fNow()}:null;return r}}
document.addEventListener("vault:draft",e=>{const d=e.detail||{};if(d.v!=null||!fSnap||$("fdlg").hidden)return;
 const ks=FIDS.map(i=>"draft:l:"+dKey(i)).concat("draft:l:"+dKey("fQ","extra"));if(!ks.includes(d.key)||fSnap.k!==dKey("fQ"))return;
 if(fNow()===fSnap.s)fBlank();else fSnap=null});
document.addEventListener("visibilitychange",()=>{if(document.hidden)draftsNow()});addEventListener("pagehide",draftsNow);

 
VaultBoot.holdRefs(()=>{try{return JSON.stringify([typeof fImg!=="undefined"?fImg:null,RF&&RF.voice,typeof cDraft!=="undefined"?cDraft:null,typeof RC!=="undefined"&&RC?RC.voice:null])}catch(e){return ""}});



{const rs=renderSecrets;renderSecrets=function(){rs.apply(this,arguments);const alt=D().drafts&&D().drafts["msg-alt"];if(!alt)return;
 const m=D().msg,edit=m.status==="draft"||m.status==="clarify",p=document.querySelector("#secBody .dm-parch");if(!p)return;
 const box=document.createElement("div");box.className="msg-alt";box.id="msgAlt";
 box.innerHTML=`<b>Другой вариант вашего текста</b><p></p><div class="drow">${edit?'<button class="btn" type="button" data-alt="take">Взять этот</button>':""}<button class="btn ghost" type="button" data-alt="drop">Убрать</button></div>`;
 box.querySelector("p").textContent=alt;p.after(box);
 box.onclick=e=>{const b=e.target.closest("[data-alt]");if(!b)return;if(b.dataset.alt==="take"&&edit)m.text=alt;delete D().drafts["msg-alt"];persist();renderSecrets()}};DVIEW.secrets=renderSecrets}
