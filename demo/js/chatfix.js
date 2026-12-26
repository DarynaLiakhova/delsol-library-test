const chatDraftNow=()=>{const t=$("cTxt");if(t&&chatS&&!$("vdlg").hidden){clearTimeout(dT.cTxt);dSet(dKey("cTxt"),t.value)}};
 
document.addEventListener("vault:ready",()=>{const cd=closeDlg;closeDlg=function(id){if(id==="vdlg")chatDraftNow();return cd.apply(this,arguments)}});
document.addEventListener("visibilitychange",()=>{if(document.hidden)chatDraftNow()});addEventListener("pagehide",chatDraftNow);

 



let pickSid=null;
const cErrShow=m=>{const e=$("cErr");if(e){e.textContent=m||"";e.hidden=!m}};
document.addEventListener("click",e=>{if(e.target.id==="cPhotoIn")pickSid=chatS?chatS.id:null},true);
document.addEventListener("change",e=>{const inp=e.target;if(inp.id!=="cPhotoIn")return;
 const from=pickSid,drop=()=>{e.stopImmediatePropagation();inp.value=""};pickSid=null;
 if($("vdlg").hidden||!chatS||from!=null&&from!==chatS.id)return drop();
 const fs=[...inp.files],no=fs.filter(f=>!f.type.startsWith("image/"));cErrShow(no.length?"Можно прикрепить только фото":"");
 if(!no.length)return;const ok=fs.filter(f=>!no.includes(f));if(!ok.length)return drop();
 try{const dt=new DataTransfer();ok.forEach(f=>dt.items.add(f));inp.files=dt.files}catch(_){drop()}},true);
document.addEventListener("input",e=>{if(e.target.id==="cTxt")cErrShow("")});
