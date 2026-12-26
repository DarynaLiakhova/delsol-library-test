const LEAVE={out:"Выйти",ok:"Записи останутся в облаке. Чтобы открыть их снова, понадобится ваша фраза. Она у вас сохранена?",yes:"Да, выйти",
 show:"Показать фразу",hide:"Скрыть фразу",cancel:"Отмена",unsent:n=>`Ещё не отправлено записей: ${n}. Если выйти сейчас, они пропадут.`,
 wait:"Подождать",copy:"Скачать копию",anyway:"Всё равно выйти",drafts:"Незаконченные черновики удалятся с этого устройства.",
 del:"Удалить все мои записи",del1:"Записи удалятся с сервера и со всех ваших устройств. Вернуть их будет нельзя. Подписка останется.",
 next:"Дальше",label:"Чтобы подтвердить, введите слово УДАЛИТЬ",word:"удалить",go:"Удалить навсегда",off:"Нет интернета. Чтобы удалить записи, нужна связь."};
const LV_WAIT=20000;
const lvOn=()=>typeof VaultSync!=="undefined"&&VaultSync.on();
function lvBlock(){if(!lvOn())return "";return `<div class="dm-out"><button type="button" class="btn ghost" id="recOut">${LEAVE.out}</button></div>
 <p class="dm-del"><button type="button" class="link" id="recDel">${LEAVE.del}</button></p>`}
function lvBind(){const o=$("recOut"),d=$("recDel");if(o)o.onclick=()=>lvOut(o);if(d)d.onclick=()=>lvDel1()}

 
async function lvGo(flag){
 const ok=await VaultBoot.reset();
 if(flag)VaultGate.flag(flag);
 try{demoSession.removeItem("dm-reopen")}catch(e){}  
 if(ok){document.documentElement.classList.add("vw");document.body.replaceChildren()}  
 location.replace(location.href.split("#")[0])}

 
async function lvOut(btn){
 btn.disabled=true;
 try{try{await persist()}catch(e){}await VaultBoot.idle();
  await Promise.race([VaultSync.run().catch(()=>{}),new Promise(r=>setTimeout(r,LV_WAIT))]);  
  const n=await VaultSync.unsent();lvOutShow(n,VaultBoot.drafts()>0)}
 finally{btn.disabled=false}}
function lvOutShow(n,drafts){
 $("outT").textContent=n?LEAVE.unsent(n):LEAVE.ok;$("outDrafts").hidden=!drafts;lvPhraseHide();
 $("outRow").innerHTML=n
  ?`<button type="button" class="btn" data-x="outDlg">${LEAVE.wait}</button><button type="button" class="btn ghost" id="outCopy">${LEAVE.copy}</button><button type="button" class="btn ghost" id="outGo">${LEAVE.anyway}</button>`
  :`<button type="button" class="btn" id="outGo">${LEAVE.yes}</button><button type="button" class="btn ghost" id="outShow" aria-expanded="false" aria-controls="outPhrase">${LEAVE.show}</button><button type="button" class="btn ghost" data-x="outDlg">${LEAVE.cancel}</button>`;
 $("outGo").onclick=e=>{e.currentTarget.disabled=true;lvGo()};
 if($("outCopy"))$("outCopy").onclick=e=>copySave(e.currentTarget).catch(()=>{});
 if($("outShow"))$("outShow").onclick=lvPhrase;
 openD("outDlg")}
async function lvPhrase(){const p=$("outPhrase"),b=$("outShow");if(!p.hidden)return lvPhraseHide();
 const ws=(await VaultStore.showPhrase()).split(" ");p.innerHTML=`<ol class="dm-words">${ws.map((w,i)=>`<li><span>${i+1}</span><b>${esc(w)}</b></li>`).join("")}</ol>`;p.hidden=false;b.textContent=LEAVE.hide;b.setAttribute("aria-expanded","true")}
function lvPhraseHide(){const p=$("outPhrase"),b=$("outShow");if(p){p.hidden=true;p.textContent=""}if(b){b.textContent=LEAVE.show;b.setAttribute("aria-expanded","false")}}

 
function lvDel1(){$("delStep1").hidden=false;$("delStep2").hidden=true;$("delErr").hidden=true;$("delWord").value="";$("delGo").disabled=true;openD("delDlg");$("delNext").focus()}
function lvDel2(){$("delStep1").hidden=true;$("delStep2").hidden=false;$("delWord").focus()}
const lvWordOk=()=>$("delWord").value.trim().toLowerCase().replace(/ё/g,"е")===LEAVE.word;
async function lvDelete(){
 const err=$("delErr"),b=$("delGo"),say=t=>{err.textContent=t;err.hidden=false;err.focus()};
 if(!lvWordOk())return;err.hidden=true;
 if(navigator.onLine===false)return say(LEAVE.off);  
 b.disabled=true;
 try{await VaultSync.wipe()}catch(e){b.disabled=false;return say(e&&e.code==="offline"?LEAVE.off:VaultGate.T.server)}
 closeD("delDlg");lvGo("erased")}

 
let lvGoneOn=false;
function lvGone(){if(lvGoneOn||!lvOn())return;lvGoneOn=true;document.querySelectorAll(".dlg").forEach(d=>{if(!d.hidden)DDLG.includes(d.id)?closeD(d.id):closeDlg(d.id)});
 VaultGate.gone({copy:b=>copySave(b).catch(()=>{}),restart:()=>lvGo()})}
document.addEventListener("vault:sync",e=>{const d=e.detail||{};if(d.status==="error"&&d.code==="wiped")lvGone()});

 
{const mk=(id,label,html)=>{const w=document.createElement("div");w.className="dlg";w.id=id;w.hidden=true;w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");w.setAttribute("aria-labelledby",label);
  w.innerHTML=html;document.body.append(w);DDLG.push(id);w.addEventListener("click",e=>{if(e.detail>1)return;if(e.target.id===id||e.target.closest("[data-x]"))closeD(id)});return w};
 mk("outDlg","outT",`<div class="dbox paybox dm-planbox"><div class="dm-dh"><h3 id="outT"></h3><button class="dx" type="button" data-x="outDlg" aria-label="Закрыть">×</button></div>
  <p class="hint2 dm-outnote" id="outDrafts" hidden>${LEAVE.drafts}</p><div class="dm-phrase" id="outPhrase" hidden></div><div class="drow dm-outrow" id="outRow"></div></div>`);
 mk("delDlg","delT",`<div class="dbox paybox dm-planbox"><div class="dm-dh"><h3 id="delT">${LEAVE.del}</h3><button class="dx" type="button" data-x="delDlg" aria-label="Закрыть">×</button></div>
  <div id="delStep1"><p class="dm-deltext">${LEAVE.del1}</p><div class="drow"><button type="button" class="btn" id="delNext">${LEAVE.next}</button><button type="button" class="btn ghost" data-x="delDlg">${LEAVE.cancel}</button></div></div>
  <form id="delStep2" hidden novalidate><label class="dm-dellabel" for="delWord">${LEAVE.label}</label><input id="delWord" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false">
   <p class="vg-err dm-delerr" id="delErr" role="alert" tabindex="-1" hidden></p>
   <div class="drow"><button type="submit" class="btn" id="delGo" disabled>${LEAVE.go}</button><button type="button" class="btn ghost" data-x="delDlg">${LEAVE.cancel}</button></div></form></div>`);
 $("delNext").onclick=lvDel2;$("delWord").oninput=()=>{$("delGo").disabled=!lvWordOk()};$("delStep2").onsubmit=e=>{e.preventDefault();lvDelete()};
 new MutationObserver(()=>{if($("outDlg").hidden)lvPhraseHide()}).observe($("outDlg"),{attributes:true,attributeFilter:["hidden"]})}
