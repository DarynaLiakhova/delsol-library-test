const hm=at=>{try{return new Date(at).toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit"})}catch(e){return ""}};
function dLong(at){const k=dayOf(at);if(k===TODAY)return "Сегодня";const y=new Date(TODAY+"T12:00:00");y.setDate(y.getDate()-1);if(k===isoDay(y))return "Вчера";
 const d=new Date(at),o={day:"numeric",month:"long"};if(d.getFullYear()!==new Date().getFullYear())o.year="numeric";return d.toLocaleDateString("ru-RU",o)}
const TK1='<svg viewBox="0 0 18 12" width="16" height="11" aria-label="Доставлено"><path d="M1.5 6.5l3.5 3.5 7-8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const TK2='<svg viewBox="0 0 18 12" width="16" height="11" aria-label="Прочитано"><path d="M1.5 6.5l3.5 3.5 7-8M7.5 9.5l.6.5 7-8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PIN_SVG='<svg class="pin-ic" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 3h6l-1 6 3 3v2h-4v6l-1 1-1-1v-6H7v-2l3-3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const hueOf=s=>{let h=0;for(const c of String(s||""))h=(h*31+c.charCodeAt(0))%360;return h};
const FINE=()=>{try{return matchMedia("(pointer:fine)").matches&&!matchMedia("(any-pointer:coarse)").matches}catch(e){return false}};
const autoH=t=>{t.style.height="auto";t.style.height=Math.min(t.scrollHeight,160)+"px"};
let pinOpen=false;
function waveBars(seed){let h=0;for(const c of String(seed||"v"))h=(h*33+c.charCodeAt(0))>>>0;let s="";
 for(let i=0;i<30;i++){h=(h*1103515245+12345)>>>0;const v=4+((h>>>16)%15);s+=`<i style="height:${v}px"></i>`}return s}
 
const VSRC=new Map();
const vKey=v=>{const k=v.vid||("v"+v.src.length+"_"+v.src.slice(-24));VSRC.set(k,v.src);return k};
 
function vSrc(a,then){const raw=a.dataset.vk&&VSRC.get(a.dataset.vk);if(a.getAttribute("src")||!raw)return false;
 if(raw.startsWith("vf:")){VaultFiles.blob(raw).then(u=>{a.src=u;if(then)then()},()=>VaultFiles.miss(a));return true}if(!isSB(raw)){a.src=raw;return false}
 sbUrl(raw).then(u=>{a.src=u;if(then)then()},()=>toast("Голосовое недоступно"));return true}


let sbHyT=0;
function sbHydrate(){sbHyT=0;const els=[...document.querySelectorAll('[src*="#sb:"]')];if(!els.length)return;
 const pathOf=e=>(e.getAttribute("src")||"").split("#sb:")[1];
 sbSign(els.map(pathOf)).then(()=>els.forEach(e=>{const p=pathOf(e);if(!p)return;const c=sbSigned[p];
  if(c)e.src=c.url;else if(e.tagName==="IMG")e.replaceWith(Object.assign(document.createElement("span"),{className:"vid-miss",textContent:"Фото недоступно"}))}),()=>{});}
new MutationObserver(()=>{if(!sbHyT)sbHyT=setTimeout(sbHydrate,0)}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["src"]});
const SB_SIGNED=SB_URL+"/storage/v1/object/sign/chat/";
document.addEventListener("error",e=>{const el=e.target,s=el&&el.getAttribute&&el.getAttribute("src");if(!s||!s.startsWith(SB_SIGNED))return;
 const p=decodeURIComponent(s.slice(SB_SIGNED.length).split("?")[0]);if(el._sbRe&&Date.now()-el._sbRe<60000)return;el._sbRe=Date.now();delete sbSigned[p];
 if(el.tagName==="IMG")el.src=SB_PH+"#sb:"+p;else el.removeAttribute("src")},true);
const TR_OPEN=new Set();
const voiceMsg=m=>m.voice&&m.voice.src?`<div class="vmsg" data-vk="${esc(vKey(m.voice))}"><button type="button" class="vplay" aria-label="Слушать голосовое"><svg class="i-play" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg><svg class="i-pause" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="7" y="5.5" width="3.6" height="13" rx="1" fill="currentColor"/><rect x="13.4" y="5.5" width="3.6" height="13" rx="1" fill="currentColor"/></svg></button><div class="vw"><div class="vwave" style="--p:0">${waveBars(m.voice.vid||m.voice.src.length)}</div><span class="vdur">${fmtT(m.voice.dur||0)}</span></div>${D_VOICE_TEXT?`<button type="button" class="tr-btn${TR_OPEN.has(vKey(m.voice))&&m.voice.tr?" on":""}" aria-expanded="${TR_OPEN.has(vKey(m.voice))&&!!m.voice.tr}" aria-label="Расшифровка" title="Расшифровка">Aa</button>`:""}<audio preload="none" data-vk="${esc(vKey(m.voice))}" data-dur="${+m.voice.dur||0}"></audio>${D_VOICE_TEXT?`<div class="tr-txt${m.voice.tr?"":" none"}${TR_FRESH.has(vKey(m.voice))?" fresh":""}"${TR_OPEN.has(vKey(m.voice))&&m.voice.tr?"":" hidden"}>${m.voice.tr?esc(m.voice.tr):CLOUD?"":"Расшифровка на сервере работает только на настоящем сайте, не в демо."}</div>`:""}</div>`:"";
document.addEventListener("click",e=>{
 const tb=e.target.closest(".tr-btn");
 if(tb&&D_VOICE_TEXT){const box=tb.closest(".vmsg"),t=box.querySelector(".tr-txt");if(!t)return;
   
  if(t.classList.contains("none")&&CLOUD&&!tb.classList.contains("busy")){transcribeVoice(box,tb,t);return}
  const o=t.hidden;t.hidden=!o;tb.setAttribute("aria-expanded",o);tb.classList.toggle("on",o);if(o&&box.dataset.vk)TR_OPEN.add(box.dataset.vk);else TR_OPEN.delete(box.dataset.vk);return}
 const sw=e.target.closest(".vwave");if(sw){vseek(sw,e);return}
 const pb=e.target.closest(".vplay");if(!pb)return;
 const box=pb.closest(".vmsg"),a=box.querySelector("audio"),wv=box.querySelector(".vwave"),dl=box.querySelector(".vdur"),tot=dl.textContent;
 document.querySelectorAll(".vmsg audio").forEach(o=>{if(o!==a&&!o.paused)o.pause()});
 if(!a.paused){a.pause();return}
 const wait=vSrc(a,()=>a.play().catch(()=>toast("Не получилось воспроизвести голосовое")));
 if(!a._b){a._b=1;
  a.addEventListener("timeupdate",()=>{ const d=vLen(a);if(d){const n=Math.round(a.currentTime/d*wv.children.length);[...wv.children].forEach((b,i)=>b.classList.toggle("on",i<n))}dl.textContent=fmtT(Math.floor(a.currentTime))});
  a.addEventListener("play",()=>box.classList.add("playing"));
  a.addEventListener("pause",()=>box.classList.remove("playing"));
  a.addEventListener("ended",()=>{box.classList.remove("playing");[...wv.children].forEach(b=>b.classList.remove("on"));dl.textContent=tot})}
 if(!wait)a.play().catch(()=>toast("Не получилось воспроизвести голосовое"));
});
 
function vseek(wv,e){
 const box=wv.closest(".vmsg");if(!box)return;
 const a=box.querySelector("audio"),dl=box.querySelector(".vdur");if(!a)return;
 vSrc(a,null);
 const r=wv.getBoundingClientRect();
 const cx=e.clientX!=null?e.clientX:((e.touches&&e.touches[0])||{}).clientX||0;
 const frac=Math.max(0,Math.min(1,(cx-r.left)/(r.width||1)));
 const apply=()=>{const d=vLen(a);if(!d)return;a.currentTime=frac*d;const n=Math.round(frac*wv.children.length);[...wv.children].forEach((b,i)=>b.classList.toggle("on",i<n));if(dl)dl.textContent=fmtT(Math.floor(a.currentTime))};
 if(+a.dataset.dur>0||isFinite(a.duration)&&a.duration>0)apply();else{try{a.load()}catch(_){}a.addEventListener("loadedmetadata",apply,{once:true})}
}
const EMO=["😊","😂","🥲","😍","🥰","😘","🤗","🤔","😮","😢","😭","😅","🙏","👍","👎","👏","🙌","💪","❤️","💔","🔥","✨","🌙","☀️","⭐","🌹","🌸","🔮","🃏","🕯️","💫","👀","🤍","💜","😌","😉","🙈","🤞","✅","❗"];
const MAX_IMGS=5,MAX_VID=50*1024*1024;
function albumHTML(m){
 const ims=[m.img,...(m.more||[])].filter(Boolean),vs=m.vids||[],n=ims.length+vs.length;if(!n)return "";
 const cells=ims.map((d,j)=>`<img class="msg-img" src="${mURL(d)}" alt="Фото" loading="lazy" tabindex="0" data-mk="${esc(m.at)}|i${j}">`).concat(vs.map((v,j)=>v.gone?`<span class="vid-miss">Видео недоступно</span>`:`<span class="msg-vid vthumb" role="button" tabindex="0" aria-label="Открыть видео" data-mk="${esc(m.at)}|v${j}"><video muted playsinline preload="metadata" ${v.local?`src="${mURL(v.src)}#t=0.1"`:`data-path="${esc(v.path)}"`}></video><i aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M8 5.5v13l11-6.5z" fill="#fff"/></svg></i></span>`));
 return n===1?cells[0]:`<div class="album n${Math.min(n,4)}">${cells.join("")}</div>`;
}
 
const VURL={};
async function vidURL(path){const c=VURL[path];if(c&&c.exp>Date.now())return c.url;
 const j=await sbRaw(`/storage/v1/object/sign/media/${path.split("/").map(enc).join("/")}`,{method:"POST",body:JSON.stringify({expiresIn:3600})});
 const url=SB_URL+"/storage/v1"+(j.signedURL||j.signedUrl);VURL[path]={url,exp:Date.now()+50*60000};return url}
function hydrateVids(root){(root||document).querySelectorAll("video[data-path]:not([src])").forEach(v=>{vidURL(v.dataset.path).then(u=>{v.src=v.closest(".vthumb")?u+"#t=0.1":u},()=>{v.replaceWith(Object.assign(document.createElement("span"),{className:"vid-miss",textContent:"Видео недоступно"}))})})}


const TUS_CHUNK=6*1024*1024;
function xhrReq(method,url,headers,body,onProg,timeout){}
async function uploadVid(f,onProg){}
async function tusUpload(bucket,path,f,type,onProg){}
let vidBusy=false;
function withVids(fn){
 const vs=cDraft.vids||[];if(!vs.length||cDraft.upl)return fn();
 if(vidBusy){toast("Видео ещё загружается, подожди");return}vidBusy=true;const b=$("cSend")||$("cSendRev2");if(b)b.classList.add("busy");
 const prog=p=>{const box=$("cImgBox");if(!box)return;let el=box.querySelector(".upl");if(!el){el=document.createElement("div");el.className="upl";el.innerHTML='<span class="upl-t"></span><span class="upl-b"><i></i></span>';box.appendChild(el);box.classList.add("uploading")}
  const pc=Math.round(p*100);el.querySelector(".upl-t").textContent=pc<100?`Видео загружается… ${pc}%`:"Почти готово…";el.querySelector("i").style.width=pc+"%"};
 if(CLOUD)prog(0);
 Promise.all(vs.map(v=>uploadVid(v.file,prog))).then(list=>{vidBusy=false;cDraft.upl=list;fn()},e=>{vidBusy=false;if(b)b.classList.remove("busy");const box=$("cImgBox");if(box){box.classList.remove("uploading");const el=box.querySelector(".upl");if(el)el.remove()}
  toast(e&&e.status===413?"Видео слишком большое, максимум 50 МБ":e&&(e.status===400||e.status===404)?"Хранилище не приняло видео"+(e.message&&/mime|type/i.test(e.message)?": такой формат не поддерживается":"")+". Попробуй ещё раз или другой файл":e&&e.timeout?"Загрузка видео оборвалась: слишком медленный интернет. Нажми отправить ещё раз":"Не получилось загрузить видео. Проверь интернет и нажми отправить ещё раз")});
}
function mountChatRec(x){
 const ta=$("cTxt");if(!ta){RC=null;return}
 if(cDraft.sid!==x.id)cDraft={sid:x.id,voice:null,imgs:[],vids:[]};
 cDraft.imgs=cDraft.imgs||[];cDraft.vids=cDraft.vids||[];
 const send=$("cSend")||$("cSendRev2");
 const upd=()=>{const has=!!(ta.value.trim()||cDraft.imgs.length||cDraft.vids.length);if(send)send.hidden=!has;$("cMic").hidden=!!(send&&has)||!!(RC&&RC.active())};
 const saveImgs=()=>{try{const k=dKey("cTxt","imgs");cDraft.imgs.length?DRAFTS.setItem(k,JSON.stringify(cDraft.imgs)):DRAFTS.removeItem(k)}catch(e){}};
 const drawAtt=()=>{const box=$("cImgBox"),n=cDraft.imgs.length+cDraft.vids.length;box.hidden=!n;
  box.innerHTML=cDraft.imgs.map((d,i)=>`<span class="att"><img src="${mURL(d)}" alt=""><button type="button" class="att-x" data-ri="${i}" aria-label="Убрать фото">×</button></span>`).join("")+
   cDraft.vids.map((v,i)=>`<span class="att vid"><video src="${mURL(v.url)}" muted playsinline preload="metadata"></video><i>▶</i><button type="button" class="att-x" data-rv="${i}" aria-label="Убрать видео">×</button></span>`).join("")+
   (n?`<small>${n} ${plural(n,"вложение","вложения","вложений")}</small>`:"");
  box.querySelectorAll("[data-ri]").forEach(b=>b.onclick=()=>{cDraft.imgs.splice(+b.dataset.ri,1);saveImgs();drawAtt()});
  box.querySelectorAll("[data-rv]").forEach(b=>b.onclick=()=>{const v=cDraft.vids.splice(+b.dataset.rv,1)[0];try{URL.revokeObjectURL(v.url)}catch(e){}drawAtt()});
  upd()};
 $("cPhoto").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();$("cPhotoIn").click()}};
 $("cPhotoIn").onchange=e=>{const fs=[...e.target.files];e.target.value="";let skip=0,pend=0;
  fs.forEach(f=>{
   if(f.type.startsWith("video/")){if(cDraft.vids.length){toast("Можно одно видео в сообщении");return}if(f.size>MAX_VID){toast("Видео больше 50 МБ, такое не отправить");return}cDraft.vids.push({file:f,url:URL.createObjectURL(f),name:f.name});drawAtt();if(FINE())ta.focus();return}
   if(f.type.startsWith("image/")){if(cDraft.imgs.length+pend>=MAX_IMGS){skip++;return}pend++;readPhoto(f,d=>{pend--;if(cDraft.imgs.length<MAX_IMGS)cDraft.imgs.push(d);saveImgs();drawAtt();if(FINE())ta.focus()})}
  });
  if(skip)toast(`Можно до ${MAX_IMGS} фото в одном сообщении`)};

 RC=makeRec({ta,mic:$("cMic"),micTxt:$("cMicTxt"),rec:$("cRec"),time:$("cRecT"),interim:$("cInterim"),stop:$("cStop"),clip:$("cClip"),audio:$("cAudio"),del:$("cClipDel"),label:"Голосовое",sink:true,
  onDone:v=>{const b=$("cSend")||$("cSendRev");if(b){b.click()}else toast("Голосовое готово, выбери действие над полем")},
  onChange:v=>{cDraft.voice=v;try{const k=dKey("cTxt","voice");v?DRAFTS.setItem(k,JSON.stringify(v)):DRAFTS.removeItem(k)}catch(e){}}});
 if(!cDraft.imgs.length){try{const a=JSON.parse(dGet(dKey("cTxt","imgs"))||"null");if(Array.isArray(a))cDraft.imgs=a.filter(Boolean);else{const d=dGet(dKey("cTxt","img"));if(d)cDraft.imgs=[d]}}catch(e){}}
 drawAtt();
 if(!cDraft.voice){try{const v=JSON.parse(dGet(dKey("cTxt","voice"))||"null");if(v)cDraft.voice=v}catch(e){}}
 if(cDraft.voice)RC.set(cDraft.voice);
 $("cCancel").onclick=()=>{RC.stop(true);upd();toast("Запись отменена")};
 dRestore(["cTxt"]);
 ta.addEventListener("input",()=>{autoH(ta);upd()});
 ta.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&FINE()){e.preventDefault();const b=$("cSend")||$("cSendRev");if(b)b.click()}});
 autoH(ta);upd();
}
 
let tgStick=true,tgRO=null;
function stickChat(){
 const tb=$("thread");if(!tb)return;
 tb.addEventListener("scroll",()=>{tgStick=tb.scrollHeight-tb.scrollTop-tb.clientHeight<40},{passive:true});
 if(tgRO)tgRO.disconnect();
 if(window.ResizeObserver){tgRO=new ResizeObserver(()=>{if(tgStick)tb.scrollTop=tb.scrollHeight});tgRO.observe(tb)}
 tb.querySelectorAll("img,video").forEach(m=>m.addEventListener(m.tagName==="IMG"?"load":"loadedmetadata",()=>{if(tgStick)tb.scrollTop=tb.scrollHeight},{once:true}));
 hydrateVids(tb);
}

const talkStarted=x=>(x.thread||[]).some(m=>m.from==="master"||m.from==="student");
function submitSp(status){
 const q=$("fQ").value.trim()||(fPrac&&pracLesson(fPrac)?pracLesson(fPrac).l.title:""),desc=$("fDesc").value.trim(),err=$("fErr");
 if(RF.active()){err.textContent="Сначала нажми «Готово», чтобы закончить запись.";err.hidden=false;return}
 if(!q||(!desc&&!RF.voice)){err.textContent="Заполни вопрос и свою трактовку (текстом или голосом), без них разбор не получится.";err.hidden=false;return}
 const bg=$("fBg").value.trim(),cards=$("fCards").value.trim(),ex=editId&&spreads.find(s=>s.id===editId);let x=ex;
 if(ex&&talkStarted(ex)){err.textContent="Этот расклад уже обсуждается с Леной, исходник менять нельзя. Запиши выводы в «Итоговый расклад».";err.hidden=false;return}
 if(ex){Object.assign(ex,{q,bg,cards,desc,img:fImg,voice:RF.voice,cat:fCat});if(status==="wait"&&ex.status==="journal"){ex.status="wait";ex.sentAt=nowISO();ex.unreadM=true}}
 else{x={id:newSid(),kind:"spread",at:nowISO(),sentAt:status==="wait"?nowISO():null,q,bg,cards,desc,status,thread:[],img:fImg,voice:RF.voice,cat:fPrac?null:fCat,...(fPrac?{practice:fPrac}:{}),unreadS:false,unreadM:status==="wait"};spreads.push(x)}
 const sendNow=status==="wait"&&(!ex||ex.sentAt);
 if(sendNow)whenSaved(S.id,x,()=>{notify("master",`${S.name} прислала расклад «${q}»`,{type:"spread",u:S.id,sid:x.id});persist();toast("Расклад отправлен Лене. Ответ придёт в рабочие часы")},()=>toast(NOT_SENT));  
 dClear(FIDS,[["fQ","extra"]]);if(spCat!=="all"&&fCat!==spCat)spCat="all";persist();closeDlg("fdlg");spFilter="all";document.querySelectorAll("#spFilter button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.f==="all"));
 refresh();toast(sendNow&&CLOUD?"Отправляю Лене…":status==="wait"&&!CLOUD?"Расклад отправлен Лене. Ответ придёт в рабочие часы":ex?"Изменения сохранены":"Расклад сохранён в журнал");
}
$("fLockPay").onclick=()=>openPay({kind:"fb"},()=>{const fb=isFb(S);$("fSend").setAttribute("aria-disabled",!fb);$("fLock").hidden=fb;$("fHint").hidden=!fb;if(fb)toast("Обратная связь подключена — можно отправлять Лене")});
$("fSend").onclick=()=>{if(!isFb(S)){toast("Разбор расклада входит в личное сопровождение");return}submitSp("wait")};
$("fSave").onclick=()=>{const ex=editId&&spreads.find(s=>s.id===editId);submitSp(ex?ex.status:"journal")};
$("fClose").onclick=()=>closeDlg("fdlg");

 
let chatU=null,chatS=null,chatRole=null,editMsg=null,finEdit=false;
function openChat(uid,sid,r){
 const u=DB.users[uid];if(!u)return;const x=u.spreads.find(s=>s.id===sid);if(!x||(x.deletedAt&&r==="student")){toast("Этот расклад удалён");return}
 chatU=u;chatS=x;chatRole=r;editMsg=null;pinOpen=false;finEdit=false;selMode=false;SEL.clear();
 if(r==="student")x.unreadS=false;else x.unreadM=false;readFor(uid,sid);persist();
 if($("vdlg").hidden)lastFocus=document.activeElement;
 renderChat();$("vdlg").hidden=false;refresh();
 const t=$("cTxt");(t&&FINE()?t:$("vClose")).focus();
 const th=$("thread");if(th)th.scrollTop=th.scrollHeight;
}
 
let selMode=false;const SEL=new Set();
const RX=["❤️","👍","🙏","🔥","😂","😢"];


function toggleRx(u,x,m,me,em){const side=me?"m":"s";
 m.r=Object.assign({},m.r);m.rt=Object.assign({},m.rt,{[side]:nowISO()});
 if(m.r[side]===em)delete m.r[side];
 else{m.r[side]=em;if(m.from!==(me?"master":"student")){if(me){x.unreadS=true;notify(u.id,`Лена отреагировала ${em} на твоё сообщение в «${x.q}»`,{type:"spread",u:u.id,sid:x.id})}else x.unreadM=true}}
 if(!Object.keys(m.r).length)delete m.r;persist()}
const ownMsg=(m,me)=>!!m&&!m.del&&!m.kind&&m.from===(me?"master":"student");


let ctxKey=null,chatPtr=false,chatPend=0,tapT=null;
function chatSelHeld(){const s=window.getSelection&&getSelection(),v=$("vdlg"),ae=document.activeElement;if(ae&&/^(TEXTAREA|INPUT)$/.test(ae.tagName))return false;return !!s&&!s.isCollapsed&&!!s.anchorNode&&!!v&&v.contains(s.anchorNode)}
function chatHold(){return chatPtr||!!tapT||chatSelHeld()}
 
function keepComp(fn){const who=()=>pcMode?"p"+(chatU&&chatU.id):"s"+(chatU&&chatU.id)+"~"+(chatS&&chatS.id);
 const t=$("cTxt"),k=who(),v=t?t.value:null,a=t?t.selectionStart:0,b=t?t.selectionEnd:0,f=!!t&&document.activeElement===t;
 fn();
 const n=$("cTxt");if(!n||v==null||n===t||who()!==k)return;
 if(n.value!==v){n.value=v;n.dispatchEvent(new Event("input",{bubbles:true}))}
 if(f){n.focus({preventScroll:true});try{n.setSelectionRange(a,b)}catch(_){}}}
function chatRerender(){const k=ctxKey;
 if(pcMode&&chatU){if(pEdit)return;keepComp(renderPersonChat)}else if(chatS&&editMsg==null&&!finEdit)keepComp(renderChat);else return;
 if(k)ctxReopen(k)}
function chatUpdate(){if(chatHold()&&!(chatPend&&Date.now()-chatPend>=15000)){if(!chatPend){chatPend=Date.now();setTimeout(chatFlush,15050)}return}chatPend=0;chatRerender()}
function chatFlush(){if(chatPend&&!$("vdlg").hidden)chatUpdate()}
function ctxReopen(k){const fi=th=>(th||[]).findIndex(m=>m.from===k.from&&m.at===k.at);
 if(k.pc){const x=chatU&&chatU.spreads.find(s=>s.id===k.sid),i=x?fi(x.thread):-1,b=i<0?null:document.querySelector(`#thread .msg[data-mid="${k.sid}:${i}"] .bub`);if(b&&!pcSelMode)pcCtxOpen(k.sid,i,b)}
 else{const i=chatS?fi(chatS.thread):-1,el=i<0?null:$("vBox").querySelector(`.tg-body .msg[data-i="${i}"]`);if(el&&!selMode)openCtx(el)}}
 
function msgTap(e,open){clearTimeout(tapT);tapT=null;
 if(e.detail<=1&&chatSelHeld()){setTimeout(chatFlush,0);return}  
  
 tapT=setTimeout(()=>{tapT=null;if(!chatSelHeld())open();chatFlush()},260)}
document.addEventListener("pointerdown",e=>{if(e.target.closest&&e.target.closest("#vdlg"))chatPtr=true},true);
["pointerup","pointercancel"].forEach(ev=>document.addEventListener(ev,()=>{if(!chatPtr)return;chatPtr=false;setTimeout(chatFlush,0)},true));
document.addEventListener("selectionchange",()=>{if(chatPend&&!chatPtr&&!chatSelHeld())setTimeout(chatFlush,0)});
function rxHTML(m){const r=m.r||{},a=[r.s,r.m].filter(Boolean);if(!a.length)return "";
 const c={};a.forEach(e=>c[e]=(c[e]||0)+1);return `<span class="rxs">${Object.entries(c).map(([e,n])=>`<span class="rx">${esc(e)}${n>1?` <b>${n}</b>`:""}</span>`).join("")}</span>`}
const pinIs=(x,m)=>!!x.pin&&x.pin.at===m.at&&x.pin.from===m.from;
function pinBar(x){if(!x.pin)return "";const m=x.thread.find(mm=>pinIs(x,mm)&&!mm.del);if(!m)return "";
 const what=m.t?esc(m.t):m.vids&&m.vids.length?"Видео":m.img?"Фото":m.voice?"Голосовое":"Сообщение";
 return `<div class="tg-pin tg-pinmsg" id="pinMsg" role="button" tabindex="0"><span class="pin-l"></span><div class="pin-c"><b>Закреплённое сообщение</b><p class="fin-t">${what}</p></div><button type="button" class="tg-x" id="pinOff" aria-label="Открепить">×</button></div>`}
function chatMedia(x){const L=[];
 if(x.img)L.push({k:"o",type:"img",src:x.img,at:x.sentAt||x.at,from:"student"});
 x.thread.forEach(m=>{if(m.del)return;[m.img,...(m.more||[])].filter(Boolean).forEach((d,j)=>L.push({k:`${m.at}|i${j}`,type:"img",src:d,at:m.at,from:m.from}));
  (m.vids||[]).forEach((v,j)=>!v.gone&&L.push({k:`${m.at}|v${j}`,type:"vid",v,at:m.at,from:m.from}))});
 return L}
function openGallery(list,i){
 let g=$("galOv");if(!g){g=document.createElement("div");g.id="galOv";g.className="galov";g.setAttribute("role","dialog");g.setAttribute("aria-label","Просмотр фото и видео");
  g.innerHTML='<div class="gal-top"><span class="gal-n"></span><span class="gal-d"></span><button type="button" class="gal-x" aria-label="Закрыть">×</button></div><div class="gal-st"></div><button type="button" class="gal-p" aria-label="Предыдущее">‹</button><button type="button" class="gal-nx" aria-label="Следующее">›</button>';
  document.body.appendChild(g)}
 let cur=i;const st=g.querySelector(".gal-st");
 const show=()=>{const it=list[cur];st.innerHTML=it.type==="img"?`<img src="${mURL(it.src)}" alt="Фото">`:`<video controls playsinline autoplay ${it.v.local?`src="${mURL(it.v.src)}"`:`data-path="${esc(it.v.path)}"`}></video>`;
  if(it.type==="vid")hydrateVids(st);
  g.querySelector(".gal-n").textContent=list.length>1?`${cur+1} из ${list.length}`:"";
  g.querySelector(".gal-d").textContent=`${it.from==="master"?MASTER.name:chatU?chatU.name:""} · ${fullDT(it.at)}`;
  g.querySelector(".gal-p").hidden=cur<=0;g.querySelector(".gal-nx").hidden=cur>=list.length-1};
 const go=d=>{const n=cur+d;if(n<0||n>=list.length)return;cur=n;show()};
 const close=()=>{g.hidden=true;st.innerHTML="";document.removeEventListener("keydown",key,true)};
 const key=e=>{if(g.hidden)return;if(e.key==="Escape"){close();e.stopImmediatePropagation()}else if(e.key==="ArrowLeft")go(-1);else if(e.key==="ArrowRight")go(1)};
 g.querySelector(".gal-x").onclick=close;g.querySelector(".gal-p").onclick=()=>go(-1);g.querySelector(".gal-nx").onclick=()=>go(1);
 st.onclick=e=>{if(e.target===st)close()};
 let sx=null;st.ontouchstart=e=>{sx=e.touches[0].clientX};st.ontouchend=e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>50)go(dx<0?1:-1)};
 document.addEventListener("keydown",key,true);g.hidden=false;show();g.querySelector(".gal-x").focus();
}
function openMediaGrid(x){
 const list=chatMedia(x);const tg=$("vBox").querySelector(".tg");let sh=$("mediaSheet");if(sh)sh.remove();
 sh=document.createElement("div");sh.id="mediaSheet";sh.className="tg-media";
 sh.innerHTML=`<div class="tg-h"><button type="button" class="tg-back" id="mediaBack" aria-label="Назад"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="tg-ti"><b>Фото и видео</b><small>${list.length} ${plural(list.length,"файл","файла","файлов")}</small></div></div>
  <div class="mgrid">${list.map((it,i)=>`<button type="button" class="mcell" data-gi="${i}" aria-label="${it.type==="img"?"Фото":"Видео"} ${i+1}">${it.type==="img"?`<img src="${mURL(it.src)}" alt="" loading="lazy">`:`<span class="mvid">▶</span>`}</button>`).join("")}</div>`;
 tg.appendChild(sh);
 sh.querySelectorAll("[data-gi]").forEach(b=>b.onclick=()=>openGallery(list,+b.dataset.gi));
 $("mediaBack").onclick=()=>sh.remove();
}
function bindMsgActions(x,u,me){
 const V=$("vBox"),touch=()=>{if(me){x.unreadS=true}else{x.unreadM=true}};
 V.querySelectorAll("[data-rx]").forEach(b=>b.onclick=e=>{e.stopPropagation();toggleRx(u,x,x.thread[+b.dataset.rx],me,b.dataset.e2);renderChat()});
 V.querySelectorAll("[data-pin]").forEach(b=>b.onclick=e=>{e.stopPropagation();const m=x.thread[+b.dataset.pin];
  if(pinIs(x,m)){x.pin=null;toast("Сообщение откреплено")}else{x.pin={at:m.at,from:m.from};toast("Сообщение закреплено вверху чата")}
  touch();persist();renderChat()});
 V.querySelectorAll("[data-del]").forEach(b=>b.onclick=e=>{e.stopPropagation();
  if(b.dataset.c!=="1"){b.dataset.c="1";b.textContent="Точно удалить? Нажми ещё раз";return}
  const m=x.thread[+b.dataset.del];if(!ownMsg(m,me))return;m.del=true;m.ev=(m.ev||0)+1;m.u=nowISO();m.t="";m.img=null;m.more=null;m.voice=null;m.vids=null;if(pinIs(x,m))x.pin=null;
  persist();renderChat();refresh();toast("Сообщение удалено у обоих")});
 const pm=$("pinMsg");if(pm){const go=()=>{const m=x.thread.find(mm=>pinIs(x,mm));const i=x.thread.indexOf(m);const el=V.querySelector(`.msg[data-i="${i}"]`);if(el){el.scrollIntoView({block:"center",behavior:"smooth"});el.classList.add("flash");setTimeout(()=>el.classList.remove("flash"),1400)}};
  pm.onclick=e=>{if(e.target.closest("#pinOff"))return;go()};pm.onkeydown=e=>{if(e.key==="Enter")go()};
  $("pinOff").onclick=e=>{e.stopPropagation();x.pin=null;touch();persist();renderChat();toast("Сообщение откреплено")}}
}
const IC={
 copy:'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
 edit:'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
 pin:'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 3h6l-1 6 3 3v2h-4v6l-1 1-1-1v-6H7v-2l3-3z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
 sel:'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="m8 12.5 3 3 5-6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 del:'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/></svg>'};
 
function closeCtx(){ctxKey=null;const L=document.getElementById("ctxLayer");if(!L)return;const m=L._menu,h=L._home;if(m&&h&&h.isConnected){m.hidden=true;h.appendChild(m)}L.remove()}
function openCtx(msg){
 const menu=msg.querySelector(".bmenu");if(!menu||!menu.querySelector("button"))return;
 closeCtx();{const m0=chatS&&chatS.thread[+msg.dataset.i];ctxKey=m0?{pc:false,from:m0.from,at:m0.at}:null}
 const tg=msg.closest(".tg"),bub=msg.querySelector(".bub"),T=tg.getBoundingClientRect(),B=bub.getBoundingClientRect(),out=msg.classList.contains("out");
 const L=document.createElement("div");L.id="ctxLayer";L.className="ctx-layer";L._menu=menu;L._home=msg;
 const ghost=bub.cloneNode(true);ghost.classList.add("ctx-ghost");if(out)ghost.classList.add("out");
 Object.assign(ghost.style,{left:(B.left-T.left)+"px",top:(B.top-T.top)+"px",width:B.width+"px"});
 L.appendChild(ghost);menu.hidden=false;L.appendChild(menu);tg.appendChild(L);
  
 const rx=menu.querySelector(".rxbar"),card=menu.querySelector(".bm-card"),W=T.width,H=T.height,pad=8;
 const rh=rx?rx.offsetHeight:0,ch=card.offsetHeight,rw=rx?rx.offsetWidth:0,cw=card.offsetWidth;
 const bx=B.left-T.left,by=B.top-T.top,bb=B.bottom-T.top,bw=B.width;
 const hx=w=>Math.max(pad,Math.min(W-w-pad,out?bx+bw-w:bx));
  
 const gw=Math.max(rw,cw),gh=(rx?rh+8:0)+ch,gap=10,fitL=bx-gap-gw>=pad,fitR=bx+bw+gap+gw<=W-pad;
 if((fitL||fitR)&&gh<=H-2*pad){const left=out?(fitL?bx-gap-gw:bx+bw+gap):(fitR?bx+bw+gap:bx-gap-gw);
  const top=Math.max(pad,Math.min(H-pad-gh,by)),al=left===bx+bw+gap?0:gw;
  if(rx)Object.assign(rx.style,{left:(left+(al?gw-rw:0))+"px",top:top+"px"});
  Object.assign(card.style,{left:(left+(al?gw-cw:0))+"px",top:(top+(rx?rh+8:0))+"px"})}
 else{
 let rTop=by-rh-8,cTop=bb+8;
 if(cTop+ch>H-pad){cTop=Math.max(pad+rh+8,by-ch-8);rTop=cTop-rh-8}
 if(rTop<pad){rTop=pad;if(cTop<rTop+rh+8)cTop=rTop+rh+8}
 if(cTop+ch>H-pad)cTop=H-pad-ch;
 if(rx)Object.assign(rx.style,{left:hx(rw)+"px",top:rTop+"px"});
 Object.assign(card.style,{left:hx(cw)+"px",top:cTop+"px"})}
 L.onclick=e=>{if(!e.target.closest(".rxbar,.bm-card"))closeCtx()};
 const k=e=>{if(e.key!=="Escape")return;document.removeEventListener("keydown",k,true);if(!document.getElementById("ctxLayer"))return;e.stopImmediatePropagation();closeCtx()};document.addEventListener("keydown",k,true);
 const f=card.querySelector("button");if(f)f.focus({preventScroll:true});
}
const selHead=x=>`<div class="tg-selh"><button type="button" class="tg-back" id="selX" aria-label="Отменить выбор"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button><b>${SEL.size}</b><button type="button" class="tg-txtbtn" id="selAll">${SEL.size&&SEL.size===x.thread.filter(m=>!m.del&&m.from!=="system").length?"Снять все":"Выбрать все"}</button><button type="button" class="tg-ic" id="selCopy" aria-label="Копировать выбранное"${SEL.size?"":" disabled"}><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button><button type="button" class="tg-ic danger" id="selDel" aria-label="Удалить выбранное"${selOwn()?"":" disabled"}><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></button></div>`;
const selOwn=()=>[...SEL].filter(i=>ownMsg(chatS&&chatS.thread[i],chatRole==="master")).length;
const selFoot=()=>SEL.size?(selOwn()?`<div class="tg-bar selfoot"><button type="button" class="tg-join danger" id="selDel2">Удалить ${selOwn()} ${plural(selOwn(),"своё сообщение","своих сообщения","своих сообщений")}</button></div>`:`<div class="tg-bar selfoot"><span>Удалить можно только свои сообщения</span></div>`):`<div class="tg-bar selfoot"><span>Нажимай на сообщения, чтобы выбрать</span></div>`;
function bindSelect(x,u,me){
 const V=$("vBox"),liveIdx=()=>x.thread.map((m,i)=>[m,i]).filter(([m])=>!m.del&&m.from!=="system"&&m.kind!=="exam-v").map(([,i])=>i);
 V.querySelectorAll("[data-sel]").forEach(b=>b.onclick=e=>{e.stopPropagation();closeCtx();selMode=true;SEL.clear();SEL.add(+b.dataset.sel);renderChat()});
 const ts=$("tgSelect");if(ts)ts.onclick=()=>{selMode=true;SEL.clear();renderChat()};
 const sx=$("selX");if(sx)sx.onclick=()=>{selMode=false;SEL.clear();renderChat()};
 const sa=$("selAll");if(sa)sa.onclick=()=>{const all=liveIdx();if(SEL.size===all.length)SEL.clear();else all.forEach(i=>SEL.add(i));renderChat()};
 const sc=$("selCopy");if(sc)sc.onclick=()=>{const t=[...SEL].sort((a,b)=>a-b).map(i=>x.thread[i]).filter(m=>m.t).map(m=>`${m.from==="master"?MASTER.name:u.name}, ${fullDT(m.at)}:\n${m.t}`).join("\n\n");
  if(!t){toast("В выбранных сообщениях нет текста");return}try{navigator.clipboard.writeText(t).then(()=>toast("Скопировано"),()=>toast("Не получилось скопировать"))}catch(e){toast("Не получилось скопировать")}};
 const del=b=>{if(b.dataset.c!=="1"){b.dataset.c="1";b.classList.add("sure");if(b.id==="selDel2")b.textContent=`Точно удалить ${SEL.size}? Нажми ещё раз`;else toast("Нажми ещё раз, чтобы удалить у обоих");return}
  const now=nowISO();let n=0;SEL.forEach(i=>{const m=x.thread[i];if(!ownMsg(m,me))return;m.del=true;m.ev=(m.ev||0)+1;m.u=now;m.t="";m.img=null;m.more=null;m.voice=null;m.vids=null;if(pinIs(x,m))x.pin=null;n++});
  selMode=false;SEL.clear();if(me)x.unreadS=true;else x.unreadM=true;persist();renderChat();refresh();toast(`Удалено ${n} ${plural(n,"сообщение","сообщения","сообщений")} у обоих`)};
 ["selDel","selDel2"].forEach(id=>{const b=$(id);if(b)b.onclick=()=>del(b)});
}
 
let pcMode=false,pReply=null,pActiveSid=null,pcSelMode=false,pcSel=new Set();
const PC_SEND='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3.4 20.4 21 12 3.4 3.6l.1 6.5L15 12 3.5 13.9z" fill="currentColor"/></svg>';
function pcItems(u){return (u.spreads||[]).filter(x=>x.sentAt&&!x.mDeletedAt&&!(x.deletedAt&&x.mDismissed)&&chTypeOk(x)).slice().sort((a,b)=>lastAct(a).localeCompare(lastAct(b)))}
function pcTitle(x){return x.kind==="question"?(x.lesson?`Вопрос к уроку «${esc(x.lesson.title)}»`:"Вопрос Лене"):esc(x.q||"")}
function pcType(){return chatsType==="question"?"вопросы":"расклады"}
function openPersonChat(uid){}


const xvTog=new Set();
function examVerCard(x,m,me,extra){
 const vs=examVers(x),latest=!!vs.length&&vs[vs.length-1].at===m.at,key=x.id+"|"+m.at,open=latest!==xvTog.has(key);
 const qs=((ST(x.stage)||{}).quiz)||[],img=verImg(x,m),out=!me;
 const head=`${kindName(x)} · версия ${esc(m.v)}`;
 const body=open?`${img?`<img class="msg-img" src="${mURL(img)}" alt="Фото расклада, версия ${esc(m.v)}"${m.img?` data-mk="${esc(m.at)}|i0"`:""}>`:""}
  <b class="o-title">${esc(m.q||"")}</b>
  ${m.cards?`<div class="o-sec"><small>Карты</small><p>${esc(m.cards)}</p></div>`:""}
  ${qs.length&&Array.isArray(m.ans)?`<div class="o-sec"><small>Ответы теста · ${esc(m.score||"")}</small><ol class="xv-ans">${qs.map((q,i)=>{const a=m.ans[i],ok=q.length<3||a===q[2];  return `<li${ok?"":` class="bad"`}><span>${esc(q[0])}</span><b>${a==null?"—":esc(q[1][a]||"")}${ok?"":" ✗"}</b></li>`}).join("")}</ol></div>`:m.score?`<div class="o-sec"><small>Тест</small><p>${esc(m.score)}</p></div>`:""}
  ${m.desc?`<div class="o-sec"><small>${me?"Трактовка ученицы":"Моя трактовка"}</small><p>${esc(m.desc)}</p></div>`:""}`:"";
 return `<div class="msg s ${out?"out":"in"} orig tail xv${open?"":" closed"}" data-v="${esc(m.v)}"><div class="bub"><button type="button" class="xv-h" data-xvk="${esc(key)}" aria-expanded="${open}"><span class="o-kind">${esc(head)}</span><span class="xv-t">${fmtDT(m.at)}${open?"":` · ${esc(m.score||"")} · развернуть`}</span></button>${body}${extra||""}<span class="meta">${hm(m.at)}</span></div></div>`;
}
document.addEventListener("click",e=>{const b=e.target.closest(".xv-h");if(!b)return;const k=b.dataset.xvk;if(xvTog.has(k))xvTog.delete(k);else xvTog.add(k);if(pcMode&&chatU)renderPersonChat();else renderChat()});


const spPath=(uid,sid)=>"s/"+rkey(uid)+"~"+sid;
const xdecPending=new Map();  
const xdKey=(uid,sid)=>`tp-xdec:${uid}:${sid}`;
const xdGet=(uid,sid)=>{try{return demoStore.getItem(xdKey(uid,sid))||""}catch(e){return ""}};
const xdSet=(uid,sid,v)=>{try{v?demoStore.setItem(xdKey(uid,sid),v):demoStore.removeItem(xdKey(uid,sid))}catch(e){}};
let xdFocus=null;  
function xdecPanel(u,x){
 if(xdecPending.has(spPath(u.id,x.id)))return "";
 const k=`${u.id}:${x.id}`;
 return `<div class="xv-dec"><small class="xv-dec-l">Решение по Итогу</small><textarea class="xv-dec-t" data-xd="${esc(k)}" rows="2" placeholder="Комментарий (обязателен при возврате)" aria-label="Комментарий к решению по Итогу">${esc(xdGet(u.id,x.id))}</textarea>
  <p class="xv-dec-err" hidden>Напиши, что доработать: без комментария вернуть нельзя.</p>
  <div class="xv-dec-b"><button type="button" class="btn sm" data-xpass="${esc(k)}">✓ Засчитать</button><button type="button" class="btn sm ghost" data-xret="${esc(k)}">↺ Вернуть на доработку</button></div></div>`;
}
function examDecBubble(u,x,m,me){
 const ret=m.kind==="exam-ret",lab=me?(ret?"↺ Вернула на доработку":"✓ Засчитала Итог"):(ret?"↺ Лена вернула на доработку":"✓ Лена засчитала Итог");
 const d=xdecPending.get(spPath(u.id,x.id)),mine=d&&d.at===m.at;
 const st=!mine?"":d.fail?`<p class="xdec-s bad">Не сохранилось — нет связи</p><button type="button" class="btn sm" data-xretry="${spPath(u.id,x.id)}">Повторить</button>`:`<p class="xdec-s">Сохраняем решение…</p>`;
 const txt=m.t&&!(m.kind==="exam-pass"&&m.t==="Итог засчитан")?`<p>${esc(m.t)}</p>`:"";
 return `<div class="msg m ${me?"out":"in"} tail xdec ${ret?"ret":"pass"}${mine?" pending":""}"><div class="bub"><small class="xdec-l">${lab} · ${ret?"к версии":"версия"} ${esc(m.v||1)}</small>${txt}${st}<span class="meta">${hm(m.at)}</span></div></div>`;
}
function xdecRerender(){if(pcMode&&chatU)renderPersonChat();else if(!$("vdlg").hidden&&chatS)renderChat();refresh()}
function examDecide(k,ok){}
 

document.addEventListener("click",e=>{
 const pb=e.target.closest("[data-xpass],[data-xret]");if(pb){e.preventDefault();pb.disabled=true;if(!examDecide(pb.dataset.xpass||pb.dataset.xret,!!pb.dataset.xpass))pb.disabled=false;return}
 const rb=e.target.closest("[data-xretry]");if(rb){const p=rb.dataset.xretry,d=xdecPending.get(p);if(!d)return;d.fail=false;delete rSaveFail[p];rPush();xdecRerender()}
});
document.addEventListener("input",e=>{const t=e.target;if(!t.classList||!t.classList.contains("xv-dec-t"))return;const [uid,sid]=t.dataset.xd.split(":");xdSet(uid,+sid,t.value);xdFocus={k:t.dataset.xd,pos:t.selectionStart};const er=t.parentElement.querySelector(".xv-dec-err");if(er)er.hidden=true});
document.addEventListener("focusout",e=>{const t=e.target;if(t.classList&&t.classList.contains("xv-dec-t"))setTimeout(()=>{if(t.isConnected&&document.activeElement!==t)xdFocus=null},0)});
document.addEventListener("focusin",e=>{const t=e.target;if(!(t.classList&&t.classList.contains("xv-dec-t"))){xdFocus=null;return}if(!xdFocus||xdFocus.k!==t.dataset.xd)xdFocus={k:t.dataset.xd,pos:t.value.length}});
["click","keyup"].forEach(ev=>document.addEventListener(ev,e=>{const t=e.target;if(t.classList&&t.classList.contains("xv-dec-t"))xdFocus={k:t.dataset.xd,pos:t.selectionStart}}));
 
new MutationObserver(()=>{if(!xdFocus)return;const a=document.activeElement;if(a&&a.classList&&a.classList.contains("xv-dec-t"))return;
 const t=document.querySelector(`.xv-dec-t[data-xd="${xdFocus.k}"]`);if(t){t.focus();try{t.setSelectionRange(xdFocus.pos,xdFocus.pos)}catch(e){}}}).observe(document.body,{childList:true,subtree:true});
function renderPersonChat(){}
function pcSend(){}
function pcExam(sid,ok){}
function pcSelBar(){const n=pcSel.size;return `<div class="comp pc-selbar"><button type="button" class="pc-selx" id="pcSelCancel" aria-label="Отмена">×</button><span class="pc-seln">${n?`${n} ${plural(n,"сообщение","сообщения","сообщений")}`:"Выбери сообщения"}</span><div class="pc-selacts"><button type="button" id="pcSelCopy" ${n?"":"disabled"}>Копировать</button><button type="button" class="danger" id="pcSelDel" ${pcSelOwn()?"":"disabled"} title="Удалить можно только свои сообщения">Удалить${pcSelOwn()&&pcSelOwn()<n?` своих: ${pcSelOwn()}`:""}</button></div></div>`}
function pcCtxClose(){ctxKey=null;const m=$("pcCtx");if(m)m.hidden=true}
const pcMsg=(sid,i)=>{const x=chatU&&chatU.spreads.find(s=>s.id===sid);return [x,x&&x.thread[i]]};
const pcSelOwn=()=>[...pcSel].filter(mid=>{const p=mid.split(":");return ownMsg(pcMsg(+p[0],+p[1])[1],true)}).length;
function pcCtxOpen(sid,i,anchor){
 const u=chatU,[x,m]=pcMsg(sid,i);if(!m||m.del)return;
 const menu=$("pcCtx");if(!menu)return;
 const own=ownMsg(m,true),myR=(m.r||{}).m;
 menu.innerHTML=`<div class="rxbar">${RX.map(e=>`<button type="button" class="${myR===e?"on":""}" data-prx="${e}" aria-label="Реакция ${e}">${e}</button>`).join("")}</div>${m.t?`<button type="button" data-act="copy">${IC.copy}Копировать</button>`:""}${own&&m.t?`<button type="button" data-act="edit">${IC.edit}Изменить</button>`:""}<button type="button" data-act="sel">${IC.sel}Выбрать</button>${own?`<button type="button" class="danger" data-act="del">${IC.del}Удалить</button>`:""}`;
 menu.hidden=false;ctxKey={pc:true,sid,from:m.from,at:m.at};
 const br=anchor.getBoundingClientRect(),mw=menu.offsetWidth,mh=menu.offsetHeight,out=anchor.closest(".msg").classList.contains("out");
  
 const tr=($("thread")||document.body).getBoundingClientRect(),A={l:Math.max(0,tr.left)+8,r:Math.min(window.innerWidth,tr.right)-8,t:Math.max(0,tr.top)+8,b:Math.min(window.innerHeight,tr.bottom)-8};
 const gap=10,fitL=br.left-gap-mw>=A.l,fitR=br.right+gap+mw<=A.r;
 let top,left;
 if((fitL||fitR)&&mh<=A.b-A.t){left=out?(fitL?br.left-gap-mw:br.right+gap):(fitR?br.right+gap:br.left-gap-mw);top=Math.max(A.t,Math.min(A.b-mh,br.top))}
 else{top=br.bottom+6;left=out?br.right-mw:br.left;
  left=Math.max(8,Math.min(left,window.innerWidth-mw-8));
  if(top+mh>window.innerHeight-8)top=Math.max(8,br.top-mh-6)}
  
 menu.style.top="0px";menu.style.left="0px";const o0=menu.getBoundingClientRect();
 menu.style.top=(top-o0.top)+"px";menu.style.left=(left-o0.left)+"px";
 menu.querySelectorAll("[data-prx]").forEach(b=>b.onclick=()=>{pcCtxClose();toggleRx(u,x,m,true,b.dataset.prx);renderPersonChat();refresh()});
 const cp=menu.querySelector("[data-act=copy]");if(cp)cp.onclick=()=>{pcCtxClose();if(m.t){try{navigator.clipboard.writeText(m.t).then(()=>toast("Текст скопирован"),()=>toast("Не получилось скопировать"))}catch(e){toast("Не получилось скопировать")}}};
 const ed=menu.querySelector("[data-act=edit]");if(ed)ed.onclick=()=>{pcCtxClose();pEdit={sid,i};renderPersonChat();const t=$("edT");if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length)}};
 menu.querySelector("[data-act=sel]").onclick=()=>{pcCtxClose();pcSelMode=true;pcSel=new Set([sid+":"+i]);renderPersonChat()};
 const dl=menu.querySelector("[data-act=del]");if(dl)dl.onclick=()=>{pcCtxClose();pcDelOne(sid,i)};
  
 const key=e=>{if(e.key!=="Escape")return;window.removeEventListener("keydown",key,true);if(menu.hidden||!menu.isConnected)return;e.stopImmediatePropagation();e.preventDefault();pcCtxClose()};window.addEventListener("keydown",key,true);
 const t0=Date.now();
 setTimeout(()=>{const close=ev=>{if(!ev.target.closest("#pcCtx")){if(!ev.target.closest(".msg[data-mid] .bub"))pcCtxClose();document.removeEventListener("pointerdown",close,true)}};document.addEventListener("pointerdown",close,true);
  const tb=$("thread");if(tb){const sc=()=>{if(Date.now()-t0<400)return;tb.removeEventListener("scroll",sc);pcCtxClose()};tb.addEventListener("scroll",sc,{passive:true})}},0);
}
 
let pEdit=null;
function pcEditBar(){if(!pEdit)return "";const [x,m]=pcMsg(pEdit.sid,pEdit.i);if(!ownMsg(m,true)||!m.t){pEdit=null;return ""}
 return `<div class="comp tg-comp"><div class="tg-edit"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg><div><b>Редактирование</b><small>${esc(m.t)}</small></div><button type="button" class="tg-x" id="edCancel" aria-label="Отменить">×</button></div>
   <div class="tg-row"><textarea id="edT" rows="1" aria-label="Текст сообщения">${esc(m.t)}</textarea><button type="button" class="tg-send on" id="edSave" aria-label="Сохранить"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></div>`}
function pcEditBind(){const t=$("edT");if(!pEdit||!t)return;dRestore(["edT"]);autoH(t);t.addEventListener("input",()=>autoH(t));
 const done=()=>{pEdit=null;renderPersonChat()};
 t.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&FINE()){e.preventDefault();$("edSave").click()}else if(e.key==="Escape"){e.stopPropagation();e.preventDefault();$("edCancel").click()}});
 $("edCancel").onclick=()=>{dClear(["edT"]);done()};
 $("edSave").onclick=()=>{const v=t.value.trim();if(!v){toast("Сообщение не может быть пустым");return}const u=chatU,[x,m]=pcMsg(pEdit.sid,pEdit.i);dClear(["edT"]);
  if(!ownMsg(m,true)||m.t===v){done();return}
  m.t=v;m.edited=true;m.ev=(m.ev||0)+1;m.u=nowISO();x.unreadS=true;notify(u.id,`Лена изменила сообщение в «${x.q}»`,{type:"spread",u:u.id,sid:x.id});
  persist();done();refresh();toast("Сообщение изменено")}}
function pcDelOne(sid,i){const u=chatU,x=u&&u.spreads.find(s=>s.id===sid),m=x&&x.thread[i];if(!ownMsg(m,true))return;m.del=true;m.ev=(m.ev||0)+1;m.u=nowISO();m.t="";m.img=null;m.more=null;m.voice=null;m.vids=null;if(m.from==="master")x.unreadS=true;else x.unreadM=true;persist();renderPersonChat();refresh();toast("Сообщение удалено")}
function pcSelCopy(){const u=chatU,parts=[];[...pcSel].forEach(mid=>{const p=mid.split(":"),x=u.spreads.find(s=>s.id===+p[0]),m=x&&x.thread[+p[1]];if(m&&m.t)parts.push(m.t)});if(parts.length){try{navigator.clipboard.writeText(parts.join("\n")).then(()=>toast("Скопировано"),()=>toast("Не получилось скопировать"))}catch(e){toast("Не получилось скопировать")}}pcSelMode=false;pcSel.clear();renderPersonChat()}
function pcSelDel(){const u=chatU;let n=0;[...pcSel].forEach(mid=>{const p=mid.split(":"),x=u.spreads.find(s=>s.id===+p[0]),m=x&&x.thread[+p[1]];if(ownMsg(m,true)){m.del=true;m.ev=(m.ev||0)+1;m.u=nowISO();m.t="";m.img=null;m.more=null;m.voice=null;m.vids=null;if(m.from==="master")x.unreadS=true;else x.unreadM=true;n++}});pcSelMode=false;pcSel.clear();persist();renderPersonChat();refresh();if(n)toast(`Удалено: ${n}`)}
function renderChat(){ctxKey=null;
 const u=chatU,x=chatS,r=chatRole,me=r==="master";
 const tbOld=$("thread"),atBottom=!tbOld||tbOld.scrollHeight-tbOld.scrollTop-tbOld.clientHeight<90,prevTop=tbOld?tbOld.scrollTop:0;
 const mine=m=>me?m.from==="master":m.from==="student";
  
 const otherUnread=me?!!x.unreadS:!!x.unreadM;
 let lastOther=-1;x.thread.forEach((m,i)=>{if(m.from!=="system"&&!mine(m))lastOther=i});
 const ticks=(i,out)=>out?`<i class="tk ${otherUnread&&i>lastOther?"":"rd"}">${otherUnread&&i>lastOther?TK1:TK2}</i>`:"";
 const meta=(at,ed,i,out)=>`<span class="meta">${ed?"изменено ":""}${hm(at)}${ticks(i,out)}</span>`;
  
 const oOut=!me,oAt=x.sentAt||x.at;
 const origin=`<div class="msg s ${oOut?"out":"in"} orig tail"><div class="bub">${x.img?`<img class="msg-img" src="${mURL(x.img)}" alt="Фото расклада" tabindex="0" data-mk="o">`:""}
  <div class="o-kind">${esc(kindName(x))}${x.cat?` · <span class="ctag">${esc(x.cat)}</span>`:""}</div>
  <b class="o-title" id="vTitle">${x.kind==="question"?(x.lesson?`Вопрос к уроку «${esc(x.lesson.title)}»`:"Вопрос Лене"):esc(x.q)}</b>
  ${x.bg?`<div class="o-sec"><small>Предыстория</small><p>${esc(x.bg)}</p></div>`:""}
  ${x.cards?`<div class="o-sec"><small>Карты</small><p>${esc(x.cards)}</p></div>`:""}
  ${x.score?`<div class="o-sec"><small>Тест</small><p>${esc(x.score)}</p></div>`:""}
  ${x.desc?`<div class="o-sec"><small>${x.kind==="question"?(me?"Вопрос ученицы":"Мой вопрос"):me?"Трактовка ученицы":"Моя трактовка"}</small><p>${esc(x.desc)}</p></div>`:""}
  ${x.voice&&x.voice.src?voiceMsg({voice:x.voice}):""}${meta(oAt,false,-0.5,oOut&&!!x.sentAt)}</div></div>`;
 let html="",day=dayOf(oAt);html+=`<div class="tg-day"><span>${dLong(oAt)}</span></div>`+(examVers(x).length?"":origin);
 const live=x.thread.map((m,i)=>[m,i]);
 live.forEach(([m,i],li)=>{
  if(m.del&&me)return;  
  const d=dayOf(m.at);if(d!==day){day=d;html+=`<div class="tg-day"><span>${dLong(m.at)}</span></div>`}
  if(m.del){const o=mine(m);html+=`<div class="msg ${m.from==="master"?"m":"s"} ${o?"out":"in"} tail"><div class="bub del"><p class="del-note">Сообщение удалено</p>${meta(m.at,false,i,false)}</div></div>`;return}
  if(m.kind==="exam-v"){const vs=examVers(x),lt=vs[vs.length-1].at===m.at;html+=examVerCard(x,m,me,me&&lt&&x.status==="wait"&&!x.deletedAt?xdecPanel(u,x):"");return}
  if(m.from==="master"&&(m.kind==="exam-ret"||m.kind==="exam-pass")){html+=examDecBubble(u,x,m,me);return}
  if(m.from==="system"){html+=`<div class="msg sys"><span>${esc(m.t)}</span></div>`;return}
  const out=mine(m),nx=(live[li+1]||[])[0],tail=!nx||nx.from!==m.from||dayOf(nx.at)!==d;
  const open=!x.mDeletedAt&&!(me&&x.deletedAt)&&editMsg==null,canEd=open&&out&&!!m.t,pinned=pinIs(x,m);
  const myR=(m.r||{})[me?"m":"s"];
  const only=(m.img||(m.vids&&m.vids.length)||(m.voice&&m.voice.src))&&!m.t;
  html+=`<div class="msg ${m.from==="master"?"m":"s"} ${out?"out":"in"}${tail?" tail":""}${editMsg===i?" editing":""}${SEL.has(i)?" picked":""}" data-i="${i}">${selMode?`<span class="selc" aria-hidden="true"></span>`:""}<div class="bub${only?" media":""}">${albumHTML(m)}${voiceMsg(m)}${m.t?`<p>${esc(m.t)}</p>`:""}${rxHTML(m)}${meta(m.at,m.edited,i,out)}</div>
   <div class="bmenu" hidden>${open?`<div class="rxbar">${RX.map(e=>`<button type="button" class="${myR===e?"on":""}" data-rx="${i}" data-e2="${e}" aria-label="Реакция ${e}">${e}</button>`).join("")}</div>`:""}<div class="bm-card">${m.t?`<button type="button" data-copy="${i}">${IC.copy}Копировать</button>`:""}${canEd?`<button type="button" data-e="${i}">${IC.edit}Изменить</button>`:""}${open?`<button type="button" data-pin="${i}">${IC.pin}${pinned?"Открепить":"Закрепить"}</button>`:""}${open?`<button type="button" data-sel="${i}">${IC.sel}Выбрать</button>`:""}${open&&out?`<button type="button" class="danger" data-del="${i}">${IC.del}Удалить</button>`:""}</div></div></div>`;
 });
 if(!x.thread.length&&x.status==="wait")html+=`<div class="msg sys"><span>${me?(x.kind==="question"?"Ученица ждёт ответа":"Ученица ждёт разбора"):(x.kind==="question"?"Вопрос":"Расклад")+" у Лены. Когда она ответит, придёт уведомление"}</span></div>`;
 if(!x.thread.length&&x.status==="journal"&&!me)html+=`<div class="msg sys"><span>${jLine(x,u)}</span></div>`;
  
 const SEND_SVG='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3.4 20.4 21 12 3.4 3.6l.1 6.5L15 12 3.5 13.9z" fill="currentColor"/></svg>';
 const comp=(keys,send)=>`<div class="comp tg-comp">
  <div class="tg-att" id="cImgBox" hidden></div>
  <div class="vclip" id="cClip" hidden><span class="vlab">${MIC_SVG}Голосовое готово</span><audio id="cAudio" preload="metadata"></audio><button type="button" class="link danger" id="cClipDel">Удалить</button></div>
  ${keys?`<div class="tg-keys">${keys}</div>`:""}
  <div class="tg-row">
   <textarea id="cTxt" rows="1" placeholder="Сообщение" aria-label="Сообщение"></textarea>
   <label class="tg-ic" id="cPhoto" for="cPhotoIn" role="button" tabindex="0" aria-label="Прикрепить фото (до 5)"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M16.5 6.5 8.4 14.6a2 2 0 0 0 2.8 2.8l8.1-8.1a4 4 0 0 0-5.7-5.7l-8.1 8.1a6 6 0 0 0 8.5 8.5l6.3-6.3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></label><input type="file" id="cPhotoIn" accept="image/*" multiple class="vh-file">
   <button type="button" class="tg-ic tg-mic" id="cMic" aria-label="Записать голосовое"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span id="cMicTxt" hidden></span></button>
   ${send?`<button type="button" class="tg-send on" id="${send}" aria-label="Отправить" hidden>${SEND_SVG}</button>`:""}</div>
  <div class="tg-rec" id="cRec" hidden><span class="rdot" aria-hidden="true"></span><span class="rt" id="cRecT">0:00</span><span class="interim" id="cInterim" aria-live="polite"></span><button type="button" class="tg-cancel" id="cCancel">Отмена</button><button type="button" class="tg-send on" id="cStop" aria-label="Отправить голосовое">${SEND_SVG}</button></div>
  <p class="ferr" id="cErr" hidden></p></div>`;
 let foot="";
 if(x.mDeletedAt&&!me)foot=`<div class="tg-bar gone-note"><b>Лена удалила ${x.kind==="question"?"этот вопрос":"этот расклад"} ${fullDT(x.mDeletedAt)}.</b> Писать сюда больше нельзя. Сохранить переписку можно через меню ⋮ → «Экспорт».</div>`;
 else if(x.deletedAt&&me)foot=`<div class="tg-bar gone-note"><b>${esc(u.name)} удалила этот расклад ${fullDT(x.deletedAt)}.</b> Ученица его больше не видит, ответить нельзя.<button type="button" class="tg-join" id="cDismiss">${x.mDismissed?"Уже убран из очереди":"Убрать из очереди"}</button></div>`;
 else if(editMsg!=null&&x.thread[editMsg]){const m=x.thread[editMsg];
  foot=`<div class="comp tg-comp"><div class="tg-edit"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg><div><b>Редактирование</b><small>${esc(m.t)}</small></div><button type="button" class="tg-x" id="edCancel" aria-label="Отменить">×</button></div>
   <div class="tg-row"><textarea id="edT" rows="1" aria-label="Текст сообщения">${esc(m.t)}</textarea><button type="button" class="tg-send on" id="edSave" aria-label="Сохранить"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></div>`}
 else if(me){
  if(x.kind==="exam"&&x.status==="wait"&&!examVers(x).length)foot=comp(`<button type="button" class="tg-key" id="cPass">✓ Засчитать Итог</button><button type="button" class="tg-key" id="cRet">↺ Вернуть на доработку</button>`,"");
  else foot=comp("","cSend");
 }else if(!x.mDeletedAt){
   
  if(!isFb(u)&&x.status==="journal"&&x.kind!=="exam")foot="";else if((!isFb(u)||(x.status==="journal"&&spFull(x)))&&x.kind!=="exam")foot=`<div class="tg-bar lockline"><button type="button" class="tg-join" id="cBuy">${isFb(u)?(pracOf(x)?"Практику к этой лекции вы уже отправляли.":"Разборы этого месяца использованы"):"О личном сопровождении"}</button></div>`;
  else if(x.status==="journal")foot=comp(`<button type="button" class="tg-key" id="cSendRev">Отправить Лене на разбор</button>`,"cSendRev2");
  else if(x.kind==="exam"&&x.status==="returned")foot=`<div class="tg-bar"><button type="button" class="tg-join" id="cFix">Исправить Итог</button></div>`;
  else foot=comp("","cSend");
 }
  
 const own=!me&&!x.deletedAt&&x.kind!=="exam",locked=talkStarted(x);
 const hasM=x.thread.some(m=>m.from==="master"),fin=x.final,finOk=!x.mDeletedAt&&(hasM||fin)&&x.kind!=="exam"&&x.kind!=="question";
 let pin="";
 if(finOk&&finEdit)pin=`<div class="finbox tg-sheet" id="finBox"><div class="tg-sheet-h"><b>Итоговый расклад</b><small>после разбора с Леной</small></div><div class="fld-h chat-h"><span></span><button type="button" class="micbtn" id="finMic">${MIC_SVG}<span id="finMicTxt">Записать голосом</span></button></div><textarea id="finT" placeholder="Как ты теперь читаешь этот расклад: что поменялось после разбора, к какому выводу пришла">${fin?esc(fin.t):""}</textarea><div class="vrec" id="finRec" hidden><span class="rdot"></span><span class="rt" id="finRecT">0:00</span><span class="interim" id="finInterim"></span><button type="button" class="btn sm" id="finStop">Готово</button></div><div class="vclip" id="finClip" hidden><span class="vlab">${MIC_SVG}Голосовое</span><audio id="finAudio" controls></audio><button type="button" class="link danger" id="finDel">Удалить</button></div><div class="drow"><button class="btn sm" id="finSave">Сохранить итог</button><button class="btn ghost sm" id="finCancel">Отмена</button></div></div>`;
 else if(finOk&&fin)pin=`<div class="finbox tg-pin${pinOpen?" open":""}" id="finBox" tabindex="0" role="button" aria-expanded="${pinOpen}"><span class="pin-l"></span><div class="pin-c"><b>Итоговый расклад</b><p class="fin-t">${esc(fin.t||"Голосовое")}</p>${pinOpen?`${fin.voice&&fin.voice.src?voiceMsg({voice:fin.voice}):""}<small class="fin-d">${fullDT(fin.at)}${fin.edited?" · изменено":""}</small>${own?` <button type="button" class="link" id="finOpen">изменить</button>`:""}`:""}</div>${PIN_SVG}</div>`;
 else if(finOk&&own)pin=`<div class="finbox tg-pin" id="finBox"><span class="pin-l"></span><div class="pin-c"><b>Итоговый расклад</b><button type="button" class="link" id="finOpen">Записать, как ты теперь читаешь расклад</button></div>${PIN_SVG}</div>`;
  
 const mi=[];
 if(me)mi.push(`<button type="button" id="cWho">Карточка ученицы</button>`);
 {const n=chatMedia(x).length;if(n)mi.push(`<button type="button" id="tgMedia">Фото и видео · ${n}</button>`)}
 mi.push(`<button type="button" class="cexp" data-exp="${esc(x.id)}">Экспорт</button>`);
 if(own&&x.kind!=="question"&&!x.mDeletedAt)mi.push(locked?`<p class="lockhint">Исходный расклад уже обсуждается с Леной, менять его нельзя. Выводы запиши в «Итоговый расклад».</p>`:`<button type="button" id="vEdit">Изменить расклад</button>`);
 if(own)mi.push(`<button type="button" class="danger" id="vDel">Удалить ${x.kind==="question"?"вопрос":"расклад"}</button>`);
 if(me)mi.push(`<button type="button" class="danger" id="mDel">Удалить навсегда</button>`);
 if(!x.mDeletedAt&&!(me&&x.deletedAt)&&x.thread.some(m=>!m.del&&m.from!=="system"))mi.push(`<button type="button" id="tgSelect">Выбрать сообщения</button>`);
 mi.push(`<button type="button" id="vClose2">Закрыть чат</button>`);
 const other=me?u.name:MASTER.name;
  
 const kindShort=s=>s.kind==="question"?"вопрос":s.kind==="exam"?"Итог":"расклад";
 const sibs=me?u.spreads.filter(s=>s!==x&&s.sentAt&&!s.deletedAt&&!s.mDeletedAt&&(s.status==="wait"||s.unreadM)).sort((a,b)=>lastAct(b).localeCompare(lastAct(a))):[];
 const moreBar=sibs.length?`<div class="tg-more" id="tgMore"><span class="tgm-lab">Ещё ждут (${sibs.length}):</span>${sibs.slice(0,6).map(s=>`<button type="button" class="tgm-chip ${s.unreadM?"un":""}" data-sib="${esc(s.id)}" title="${esc(s.q||"")}">${kindShort(s)} · ${esc((s.q||"").slice(0,30))}</button>`).join("")}</div>`:"";
 $("vBox").className="dbox tgbox";
 $("vBox").innerHTML=`<div class="tg">
  ${selMode?selHead(x):""}
  <header class="tg-h"${selMode?" hidden":""}><button type="button" class="tg-back" id="vClose" aria-label="Закрыть"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
   <span class="tg-ava" style="--h:${hueOf(other)}">${esc((other||"?").trim().charAt(0).toUpperCase())}</span>
   <div class="tg-ti"><b>${esc(other)}</b><small><span class="st ${x.status==="returned"?"wait":x.status}">${stLabel[x.status]}</span> · ${esc(kindName(x))}</small></div>
   <button type="button" class="tg-ic" id="tgMenuBtn" aria-label="Меню" aria-expanded="false"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="5.5" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="18.5" r="1.8" fill="currentColor"/></svg></button>
   <div class="tg-menu" id="tgMenu" hidden>${mi.join("")}</div></header>
  ${!selMode?moreBar:""}
  ${pinBar(x)}${pin}
  <div class="tg-body${selMode?" selmode":""}" id="thread">${html}</div>
  ${selMode?selFoot():foot}</div>`;
 const tb=$("thread");if(atBottom)tb.scrollTop=tb.scrollHeight;else tb.scrollTop=prevTop;
  
 try{const bi=getComputedStyle(document.body).backgroundImage;if(bi&&bi!=="none"){tb.style.backgroundImage=bi;tb.style.backgroundColor=document.documentElement.classList.contains("pal2")?"#21493f":"#13302c";tb.style.backgroundSize="auto"}}catch(_){}tgStick=atBottom;stickChat();
  
 const mb=$("tgMenuBtn"),mn=$("tgMenu");
 mb.onclick=e=>{e.stopPropagation();mn.hidden=!mn.hidden;mb.setAttribute("aria-expanded",!mn.hidden)};
 $("vBox").onclick=e=>{
  if(selMode){const mm=e.target.closest(".tg-body .msg[data-i]");if(mm){e.preventDefault();e.stopPropagation();const i=+mm.dataset.i;SEL.has(i)?SEL.delete(i):SEL.add(i);
    
   mm.classList.toggle("picked",SEL.has(i));const hd=$("vBox").querySelector(".tg-selh"),ft=$("vBox").querySelector(".selfoot");
   if(hd)hd.outerHTML=selHead(x);if(ft)ft.outerHTML=selFoot();bindSelect(x,u,me)}return}
  const mbt=e.target.closest("#tgMenu > button");if(!mn.hidden&&e.target.isConnected&&(!e.target.closest("#tgMenu")||(mbt&&mbt.id!=="vDel"&&mbt.id!=="mDel"))){mn.hidden=true;mb.setAttribute("aria-expanded","false")}
  const b=e.target.closest(".tg-body .msg .bub");
  if(b&&!e.target.closest("button,audio,img,video,a,.vmsg")){msgTap(e,()=>{if(b.isConnected)openCtx(b.parentNode)})}};
 $("vBox").oncontextmenu=e=>{if(selMode)return;const b=e.target.closest(".tg-body .msg .bub");if(!b)return;e.preventDefault();openCtx(b.parentNode)};
 $("vBox").querySelectorAll("[data-copy]").forEach(b=>b.onclick=()=>{const t=x.thread[+b.dataset.copy].t;try{navigator.clipboard.writeText(t).then(()=>toast("Текст скопирован"),()=>toast("Не получилось скопировать"))}catch(e){toast("Не получилось скопировать")}closeCtx()});
 $("vClose").onclick=()=>closeDlg("vdlg");$("vClose2").onclick=()=>closeDlg("vdlg");
 {const mo=$("tgMore");if(mo)mo.querySelectorAll("[data-sib]").forEach(b=>b.onclick=()=>openChat(u.id,+b.dataset.sib,"master"))}
 {const md=$("mDel");if(md)md.onclick=()=>{if(md.dataset.c!=="1"){md.dataset.c="1";md.textContent="Точно удалить? Нажми ещё раз";md.classList.add("sure");setTimeout(()=>{if(md.isConnected){md.dataset.c="";md.textContent="Удалить навсегда";md.classList.remove("sure")}},5000);return}masterDelete(u,x);closeDlg("vdlg")}}
 mountChatRec(x);
 {const vc=$("vCats");if(vc){const draw=()=>{vc.innerHTML=`<button type="button" class="cat ${!x.cat?"on":""}" data-c="">Без темы</button>`+cats().map(c=>`<button type="button" class="cat ${x.cat===c?"on":""}" data-c="${esc(c)}">${esc(c)}</button>`).join("")+`<button type="button" class="cat add" id="vCatAdd">+ Своя</button>`;
   vc.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{x.cat=b.dataset.c||null;persist();draw();refresh();toast(x.cat?`Тема: ${x.cat}`:"Без темы")});
   $("vCatAdd").onclick=()=>{$("vCatAdd").replaceWith(catInput(n=>{if(n){x.cat=n;persist();refresh();toast(`Тема: ${n}`)}draw()}))}};draw()}}
 {const all=chatMedia(x);$("vBox").querySelectorAll(".tg-body .msg-img,.tg-body .vthumb").forEach(el=>{const k=el.dataset.mk;{const z=()=>selMode||openGallery(all,Math.max(0,all.findIndex(a=>a.k===k)));el.onclick=z;el.onkeydown=e=>{if(e.key==="Enter")z()}}})}
 {const b=$("tgMedia");if(b)b.onclick=()=>openMediaGrid(x)}
 bindMsgActions(x,u,me);bindSelect(x,u,me);
 {const pb=$("finBox");if(pb&&pb.classList.contains("tg-pin")&&fin)pb.onclick=e=>{if(e.target.closest("button,audio,.vmsg"))return;pinOpen=!pinOpen;renderChat()}}
 {const fo=$("finOpen");if(fo)fo.onclick=e=>{e.stopPropagation();finEdit=true;renderChat();const t=$("finT");if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length)}}}
 if(finEdit&&$("finT")){dRestore(["finT"]);
  const FR=makeRec({ta:$("finT"),mic:$("finMic"),micTxt:$("finMicTxt"),rec:$("finRec"),time:$("finRecT"),interim:$("finInterim"),stop:$("finStop"),clip:$("finClip"),audio:$("finAudio"),del:$("finDel"),label:"Записать голосом",done:"Готово, текст в поле"});
  if(x.final&&x.final.voice&&x.final.voice.src)FR.set(x.final.voice);
  $("finCancel").onclick=()=>{FR.stop(true);finEdit=false;renderChat()};
  $("finSave").onclick=()=>{if(FR.active()){toast("Сначала нажми «Готово»");return}const t=$("finT").value.trim();if(!t&&!FR.voice){$("finT").focus();toast("Напиши итог или надиктуй его");return}
   const was=!!x.final;x.final={t,at:nowISO(),edited:was,voice:FR.voice?{src:FR.voice.src,dur:FR.voice.dur,vid:FR.voice.vid||("f"+Date.now().toString(36))}:null};
   x.unreadM=true;dClear(["finT"]);finEdit=false;pinOpen=false;
   notify("master",`${u.name} ${was?"обновила":"записала"} итоговый расклад к «${x.q}»`,{type:"spread",u:u.id,sid:x.id});
   persist();renderChat();refresh();toast("Итог сохранён и закреплён вверху чата")};
 }
 const w=$("cWho");if(w)w.onclick=()=>{closeDlg("vdlg");openStudent(u.id)};
 $("vBox").querySelectorAll("[data-e]").forEach(b=>b.onclick=e=>{e.stopPropagation();editMsg=+b.dataset.e;renderChat();const t=$("edT");if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length)}});
 if($("edT")){const t=$("edT");dRestore(["edT"]);autoH(t);t.addEventListener("input",()=>autoH(t));
  t.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&FINE()){e.preventDefault();$("edSave").click()}else if(e.key==="Escape"){e.stopPropagation();$("edCancel").click()}})}
 const es=$("edSave");if(es)es.onclick=()=>{const t=$("edT").value.trim();if(!t){toast("Сообщение не может быть пустым");return}dClear(["edT"]);const m=x.thread[editMsg];if(m.t===t){editMsg=null;renderChat();return}m.t=t;m.edited=true;m.ev=(m.ev||0)+1;m.u=nowISO();editMsg=null;
  if(me){x.unreadS=true;notify(u.id,`Лена изменила сообщение в «${x.q}»`,{type:"spread",u:u.id,sid:x.id})}else{x.unreadM=true;notify("master",`${u.name} изменила сообщение в «${x.q}»`,{type:"spread",u:u.id,sid:x.id})}
  persist();renderChat();refresh();toast("Сообщение изменено")};
 const ec=$("edCancel");if(ec)ec.onclick=()=>{dClear(["edT"]);editMsg=null;renderChat()};
 const txt=()=>($("cTxt")?$("cTxt").value.trim():"");
 const hasV=()=>!!(RC&&RC.voice)||!!(cDraft.imgs&&cDraft.imgs.length)||!!(cDraft.vids&&cDraft.vids.length);
 const post=(from,t)=>{const v=RC&&RC.voice;if(RC&&RC.active()){toast("Сначала отправь или отмени запись");throw "rec"}
  const ims=cDraft.imgs||[],vs=cDraft.upl||[];if(t||v||ims.length||vs.length){const m={from,t:t||"",at:nowISO(),mid:newMid()};if(v)m.voice={src:v.src,dur:v.dur,vid:v.vid,tr:v.tr||""};if(ims.length){m.img=ims[0];if(ims.length>1)m.more=ims.slice(1);m.iid=Date.now().toString(36)+Math.random().toString(36).slice(2,5)}if(vs.length)m.vids=vs;x.thread.push(m)}cDraft.voice=null;cDraft.imgs=[];cDraft.vids=[];cDraft.upl=null;dClear(["cTxt"],[["cTxt","voice"],["cTxt","img"],["cTxt","imgs"]]);};
 const done=m=>{persist();renderChat();refresh();if(m)toast(m);const th=$("thread");if(th)th.scrollTop=th.scrollHeight};
 const cErr=m=>{const e=$("cErr");e.textContent=m;e.hidden=false;$("cTxt").focus()};
 if(me){
  const s=$("cSend");if(s)s.onclick=()=>{const t=txt();if(!t&&!hasV())return;try{post("master",t)}catch(e){return}if(x.status==="wait"&&x.kind!=="exam")x.status="done"; x.unreadS=true;DB.done++;
   notify(u.id,`Лена ответила ${x.kind==="exam"?"по Итогу":"на расклад"} «${x.q}»`,{type:"spread",u:u.id,sid:x.id});done()};
  
  
 }else{
  const b=$("cBuy");if(b)b.onclick=()=>openPay({kind:"fb"},()=>{renderChat();refresh()});
  const sendRev=()=>{try{post("student",txt())}catch(e){return}x.status="wait";x.sentAt=nowISO();x.unreadM=true;
   whenSaved(u.id,x,()=>{notify("master",`${u.name} прислала ${"расклад"} «${x.q}»`,{type:"spread",u:u.id,sid:x.id});persist();toast("Отправлено Лене")},()=>toast(NOT_SENT));done(CLOUD?"Отправляю Лене…":"Отправлено Лене")};
  const sr=$("cSendRev");if(sr)sr.onclick=sendRev;const sr2=$("cSendRev2");if(sr2)sr2.onclick=sendRev;
  const s=$("cSend");if(s)s.onclick=()=>{const t=txt();if(!t&&!hasV()){$("cTxt").focus();return}try{post("student",t)}catch(e){return}const wasDone=x.status!=="wait";if(x.kind!=="exam"||x.status==="wait"){x.status="wait";if(wasDone)x.sentAt=nowISO()}x.unreadM=true;
   whenSaved(u.id,x,()=>{notify("master",`${u.name} ${wasDone?"задала вопрос":"дописала"} к «${x.q}»`,{type:"spread",u:u.id,sid:x.id});persist()},()=>toast(NOT_SENT));done()};
  const f=$("cFix");if(f)f.onclick=()=>{closeDlg("vdlg");openExam(x.stage,true)};  
  const ve=$("vEdit");if(ve)ve.onclick=()=>{$("vdlg").hidden=true;openForm(x)};
  const vd=$("vDel");if(vd)vd.onclick=()=>{if(vd.dataset.c!=="1"){vd.dataset.c="1";vd.textContent=x.mDeletedAt?"Нажми ещё раз, чтобы удалить":x.sentAt?"Нажми ещё раз · Лена увидит, что расклад удалён":"Нажми ещё раз, чтобы удалить";return}
   if(x.mDeletedAt){const k=spreads.findIndex(s=>s.id===x.id);if(k>-1)spreads.splice(k,1)}
   else if(x.sentAt){x.deletedAt=nowISO();x.unreadM=true;x.mDismissed=false;notify("master",`${S.name} удалила расклад «${x.q}»`,{type:"spread",u:S.id,sid:x.id})}
   else{const k=spreads.findIndex(s=>s.id===x.id);if(k>-1)spreads.splice(k,1)}
   persist();closeDlg("vdlg");refresh();toast("Расклад удалён")};
 }
 ["cSend","cPass","cRet","cSendRev","cSendRev2"].forEach(id=>{const b=$(id);if(!b||!b.onclick)return;const f=b.onclick;b.onclick=()=>withVids(f)});
}

 
const TR_FRESH=new Set();
function voiceByKey(vk){const x=chatS;if(!x)return null;if(x.voice&&x.voice.src&&vKey(x.voice)===vk)return x.voice;
 for(const m of x.thread){if(m.voice&&m.voice.src&&vKey(m.voice)===vk)return m.voice}if(x.final&&x.final.voice&&x.final.voice.src&&vKey(x.final.voice)===vk)return x.final.voice;return null}
function msgByVoice(v){const x=chatS;return x?x.thread.find(m=>m.voice===v)||null:null}
async function transcribeVoice(box,tb,t){}
