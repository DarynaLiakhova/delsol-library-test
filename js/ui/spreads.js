let spFilter="all";
function fakeImg(cards,q){const a=(cards||"").split(",").map(x=>x.trim()).filter(Boolean).slice(0,3);const b=a.length?a:[(q||"?")];return `<div class="ph-fake">${b.map(x=>`<i>${esc(x[0]||"?")}</i>`).join("")}</div>`}
const imgOf=x=>x.kind==="question"&&!x.img?`<div class="ph-fake qq"><i>?</i></div>`:x.img?`<img class="ph-img" src="${mURL(x.img)}" alt="Фото расклада" loading="lazy">`:fakeImg(x.cards,x.q);



 
let xU=null;
const xs=u=>(role==="master"?u.spreads:alive(u.spreads)).filter(x=>x.kind!=="exam");  
const NOCAT="Без темы";
const fullDate=d=>new Date(d).toLocaleDateString("ru-RU",{day:"numeric",month:"long",year:"numeric"}).replace(" г.","");
const fullDT=d=>fullDate(d)+", "+new Date(d).toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit"});
const byNew=(a,b)=>(b.at||"").localeCompare(a.at||"");
function xCats(u){const list=(u.cats||[]).slice();if(xs(u).some(x=>!x.cat||!list.includes(x.cat)))list.push(NOCAT);return list}
const catOf=(u,x)=>x.cat&&(u.cats||[]).includes(x.cat)?x.cat:NOCAT;
function openExport(u,pre){
 xU=u;if(!xs(u).length){toast("Пока нечего выгружать: добавь первый расклад");return}
 const sp=xs(u).slice().sort(byNew);
 $("xOne").innerHTML=sp.map(x=>`<option value="${esc(x.id)}">${esc(fmt(x.at))} · ${esc(x.q.length>48?x.q.slice(0,47)+"…":x.q)}</option>`).join("");
 $("xCat").innerHTML=xCats(u).map(c=>{const n=xs(u).filter(x=>catOf(u,x)===c).length;return `<option value="${esc(c)}" ${n?"":"disabled"}>${esc(c)} · ${n}</option>`}).join("");
 $("xAllN").textContent=`${xs(u).length} ${plural(xs(u).length,"расклад","расклада","раскладов")}, по темам и датам`;
 let scope="all";
 if(pre&&pre.one){scope="one";$("xOne").value=pre.one}
 else if(pre&&pre.cat){scope="cat";$("xCat").value=pre.cat}
 document.querySelector(`input[name=xs][value=${scope}]`).checked=true;
 if($("xdlg").hidden)lastFocus=document.activeElement;
 $("xdlg").hidden=false;xSum();document.querySelector("input[name=xs]:checked").focus();
}
function xPick(){
 const u=xU,sc=document.querySelector("input[name=xs]:checked").value;
 if(sc==="one"){const x=xs(u).find(s=>s.id===+$("xOne").value);return {sc,title:x?x.q:"Разбор",groups:x?[[catOf(u,x),[x]]]:[]}}
 if(sc==="cat"){const c=$("xCat").value;return {sc,title:`Тема «${c}»`,groups:[[c,xs(u).filter(x=>catOf(u,x)===c).sort(byNew)]]}}
 return {sc,title:"Все расклады",groups:xCats(u).map(c=>[c,xs(u).filter(x=>catOf(u,x)===c).sort(byNew)]).filter(g=>g[1].length)}
}
function xSum(){const p=xPick(),n=p.groups.reduce((a,g)=>a+g[1].length,0),hasV=p.groups.some(g=>g[1].some(x=>x.voice));
 $("xSum").textContent=`${n} ${plural(n,"расклад","расклада","раскладов")}`+(p.sc==="all"?` в ${p.groups.length} ${plural(p.groups.length,"теме","темах","темах")}`:"")+(hasV&&document.querySelector("input[name=xf]:checked").value==="txt"?" · голосовые в текст не попадут, только их расшифровка":"")}
document.querySelectorAll("#xdlg input,#xdlg select").forEach(el=>el.addEventListener("change",()=>{if(el.tagName==="SELECT"){const r=el.closest(".xopt").querySelector("input");r.checked=true}xSum()}));
const who=m=>m.from==="master"?"Лена":m.from==="system"?"Система":(xU&&xU.name)||"Ученица";
function xTxt(p){
 const u=xU,L=[];L.push(`DEL’ SOL’ TAROT · ЖУРНАЛ РАСКЛАДОВ`,`${u.name} · ${p.title}`,`Выгружено ${fullDate(nowISO())}`,"");
 p.groups.forEach(([c,list])=>{if(p.sc!=="one"){L.push("","═".repeat(40),`${c.toUpperCase()} · ${list.length} ${plural(list.length,"расклад","расклада","раскладов")}`,"═".repeat(40))}
  list.forEach(x=>{L.push("",`— ${fullDate(x.at)} —`,x.q,`Тема: ${catOf(u,x)} · ${pracKind(x)} · ${stLabel[x.status]||""}`);if(x.bg)L.push("","Предыстория:",x.bg);if(x.cards)L.push("",`Карты: ${x.cards}`);
   if(x.desc)L.push("","Моя трактовка:",x.desc);if(x.voice)L.push(`(голосовое ${fmtT(x.voice.dur||0)} — есть в версии с фото)`);
   const th=x.thread.filter(m=>m.t||m.img||m.voice);if(th.length){L.push("","Переписка:");th.forEach(m=>L.push(`  ${who(m)}, ${fullDT(m.at)}: ${m.voice?`[голосовое ${fmtT(m.voice.dur||0)}${D_VOICE_TEXT&&m.voice.tr?`: «${m.voice.tr}»`:""}] `:""}${m.t||""}`))}
   if(x.final)L.push("",`Итоговый расклад (${fullDT(x.final.at)}):`,x.final.t||"(голосом)");
   L.push("","· · ·")})});
 return L.join("\n")}
function xHtml(p){
 const u=xU,e=esc;
 const card=x=>`<article><div class="d">${e(fullDate(x.at))}</div><h3>${e(x.q)}</h3><div class="m"><span class="t">${e(catOf(u,x))}</span><span>${e(pracKind(x))}</span><span>${e(stLabel[x.status]||"")}</span></div>
  ${x.bg?`<h4>Предыстория</h4><p class="tx">${e(x.bg)}</p>`:""}${x.cards?`<p class="c"><b>Карты:</b> ${e(x.cards)}</p>`:""}${x.img?`<img src="${mURL(x.img)}" alt="Фото расклада">`:""}
  ${x.desc?`<h4>Моя трактовка</h4><p class="tx">${e(x.desc)}</p>`:""}${x.voice?`<h4>Голосовое · ${fmtT(x.voice.dur||0)}</h4><audio controls src="${mURL(x.voice.src)}"></audio>`:""}
  ${x.thread.filter(m=>m.t||m.img).length?`<h4>Переписка</h4>${x.thread.filter(m=>m.t||m.img).map(m=>`<div class="msg ${esc(m.from)}"><b>${e(who(m))}</b> <small>${e(fullDT(m.at))}</small>${m.img?`<img src="${mURL(m.img)}" alt="">`:""}<p>${e(m.t)}</p></div>`).join("")}`:""}${x.final?`<h4>Итоговый расклад · ${e(fullDT(x.final.at))}</h4>${x.final.voice&&x.final.voice.src?`<audio controls src="${mURL(x.final.voice.src)}"></audio>`:""}<p class="tx">${e(x.final.t||"")}</p>`:""}</article>`;
 const toc=p.sc==="all"?`<nav><b>Темы</b>${p.groups.map(([c,l],i)=>`<a href="#g${i}">${e(c)} <small>${l.length}</small></a>`).join("")}</nav>`:"";
 return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(p.title)} · ${e(u.name)}</title><style>
body{margin:0;background:#f7efe4;color:#2e1520;font:16px/1.55 Georgia,"Times New Roman",serif}
.w{max-width:760px;margin:0 auto;padding:48px 24px 80px}
header{border-bottom:2px solid #c9a24e;padding-bottom:18px;margin-bottom:26px}
header small{letter-spacing:.2em;text-transform:uppercase;color:#9a6f22;font:12px/1 Arial,sans-serif}
h1{font-size:34px;margin:10px 0 4px;font-weight:normal}h2{font-size:24px;font-weight:normal;color:#8a2742;border-bottom:1px solid #e2cfa8;padding-bottom:6px;margin:44px 0 18px}
h3{font-size:21px;margin:4px 0 8px;font-weight:normal}h4{font:600 12px/1 Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#9a6f22;margin:18px 0 6px}
.sub{color:#7a4a52;font:14px Arial,sans-serif}
nav{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font:14px Arial,sans-serif;margin:0 0 10px}nav a{color:#8a2742;border:1px solid #d9bf8a;border-radius:99px;padding:4px 12px;text-decoration:none}nav small{color:#9a6f22}
article{background:#fffaf3;border:1px solid #e2cfa8;border-radius:12px;padding:20px 22px;margin:0 0 16px;break-inside:avoid}
.d{font:600 13px Arial,sans-serif;color:#9a6f22}.m{display:flex;flex-wrap:wrap;gap:6px;font:12px Arial,sans-serif;color:#7a4a52}.m span{border:1px solid #e2cfa8;border-radius:99px;padding:2px 9px}.m .t{background:#8a2742;border-color:#8a2742;color:#fff}
.c{font-size:15px}img{display:block;max-width:100%;max-height:420px;border-radius:8px;margin:12px 0}.tx{white-space:pre-wrap;margin:0}audio{width:100%}
.msg{border-left:3px solid #e2cfa8;padding:4px 0 4px 12px;margin:8px 0;font-size:15px}.msg.master{border-color:#8a2742}.msg small{color:#9a6f22;font:12px Arial,sans-serif}.msg p{margin:2px 0 0;white-space:pre-wrap}
@media print{body{background:#fff}article{border-color:#ccc}audio,nav{display:none}h2{break-after:avoid}}
</style></head><body><div class="w"><header><small>Del’ Sol’ Tarot · журнал раскладов</small><h1>${e(p.title)}</h1><div class="sub">${e(u.name)} · выгружено ${e(fullDate(nowISO()))}</div></header>${toc}
${p.groups.map(([c,l],i)=>`${p.sc==="one"?"":`<h2 id="g${i}">${e(c)} <small style="font-size:15px;color:#9a6f22">· ${l.length}</small></h2>`}${l.map(card).join("")}`).join("")}
</div></body></html>`}
async function xSave(name,data){
 try{const d=await claude.use("downloads");if(d){await d.save({filename:name,data});return "ok"}}catch(err){if(err&&err.code==="declined")return "declined";if(err&&err.code==="rate_limited"){toast("Окно сохранения уже открыто");return "declined"}}
 try{const b=new Blob([data],{type:name.endsWith(".txt")?"text/plain;charset=utf-8":"text/html;charset=utf-8"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);return "ok"}catch(_){return "fail"}
}
 
async function sbEmbed(h){const ps=[...new Set([...h.matchAll(/#sb:([^"'\s)]+)/g)].map(m=>m[1]))];if(!ps.length)return h;
 try{await sbSign(ps)}catch(e){}
 for(const q of ps){let d="";try{const c=sbSigned[q];if(c){const b=await (await fetch(c.url)).blob();d=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.onerror=()=>r("");fr.readAsDataURL(b)})}}catch(e){}
  h=h.split(SB_PH+"#sb:"+q).join(d||SB_PH)}
 return h}
$("xGo").onclick=async()=>{
 const p=xPick(),f=document.querySelector("input[name=xf]:checked").value;if(!p.groups.length){toast("Здесь пока пусто");return}
 const slug=(p.sc==="all"?"все-расклады":p.sc==="cat"?"тема-"+p.groups[0][0]:"разбор-"+p.title).toLowerCase().replace(/[^a-zа-яё0-9]+/gi,"-").replace(/^-|-$/g,"").slice(0,40);
 const name=`${slug}-${new Date().toISOString().slice(0,10)}.${f}`;
 let html;if(f==="txt")html=xTxt(p);else{sbNoCache=true;try{html=xHtml(p)}finally{sbNoCache=false}html=await VaultFiles.embed(await sbEmbed(html))}
 const r=await xSave(name,html);
 if(r==="ok"){closeDlg("xdlg");toast("Файл готов: "+name)}else if(r==="fail")toast("Не получилось сохранить файл в этом окне");
};
$("xClose").onclick=$("xCancel").onclick=()=>closeDlg("xdlg");
$("spExp").onclick=()=>openExport(S,spCat!=="all"?{cat:spCat}:null);
document.addEventListener("click",e=>{const b=e.target.closest("[data-exp]");if(b&&chatU)openExport(chatU,{one:+b.dataset.exp})});
document.addEventListener("click",e=>{if(e.target.id==="cDismiss"&&chatS&&!chatS.mDismissed){chatS.mDismissed=true;chatS.unreadM=false;persist();closeDlg("vdlg");refresh();toast("Убрано из очереди. Расклад остался в карточке ученицы")}});
 
let spCat="all",catEdit=false,fCat=null;
function cats(){if(!Array.isArray(S.cats))S.cats=["Отношения","Работа","Деньги","Переезд"];return S.cats}
function addCat(name){name=(name||"").trim().replace(/\s+/g," ");if(!name)return null;name=name.charAt(0).toUpperCase()+name.slice(1);
 if(name.length>24){toast("Короче, до 24 знаков");return null}
 const ex=cats().find(c=>c.toLowerCase()===name.toLowerCase());if(ex)return ex;cats().push(name);persist();return name}
function delCat(name){S.cats=cats().filter(c=>c!==name);spreads.forEach(x=>{if(x.cat===name)x.cat=null});if(spCat===name)spCat="all";persist()}
function catInput(onDone){const w=document.createElement("span");w.className="catnew";w.innerHTML='<input maxlength="24" placeholder="Название темы" aria-label="Название категории"><button type="button" class="cok" aria-label="Добавить">✓</button>';
 const i=w.querySelector("input"),ok=()=>{const n=addCat(i.value);onDone(n)};
 i.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();ok()}if(e.key==="Escape"){e.stopPropagation();onDone(null)}};w.querySelector(".cok").onclick=ok;
 setTimeout(()=>i.focus(),0);return w}
function renderCats(){
 const box=$("spCats"),cnt=n=>alive(spreads).filter(x=>x.cat===n).length;
 box.classList.toggle("editing",catEdit);
 box.innerHTML=`<button type="button" class="cat ${spCat==="all"?"on":""}" data-c="all" aria-pressed="${spCat==="all"}">Все темы</button>`+pracPill()+
  cats().map(c=>`<span class="catw"><button type="button" class="cat ${spCat===c?"on":""}" data-c="${esc(c)}" aria-pressed="${spCat===c}">${esc(c)}<em>${cnt(c)||""}</em></button>${catEdit?`<button type="button" class="cdel" data-del="${esc(c)}" aria-label="Удалить категорию ${esc(c)}">×</button>`:""}</span>`).join("")+
  `<button type="button" class="cat add" id="catAdd">+ Своя тема</button>`+(cats().length?`<button type="button" class="link catedit" id="catEditBtn">${catEdit?"Готово":"Изменить"}</button>`:"");
 box.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{spCat=b.dataset.c;renderSp()});
 box.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{const n=b.dataset.del,k=cnt(n);delCat(n);toast(k?`Тема «${n}» удалена, ${k} ${plural(k,"расклад остался","расклада остались","раскладов остались")} без темы`:`Тема «${n}» удалена`);renderSp()});
 $("catAdd").onclick=()=>{$("catAdd").replaceWith(catInput(n=>{if(n){spCat=n;toast(`Тема «${n}» добавлена`)}renderSp()}))};
 const ce=$("catEditBtn");if(ce)ce.onclick=()=>{catEdit=!catEdit;renderCats()};
}
function renderFCats(){
 const box=$("fCats");
 box.innerHTML=`<button type="button" class="cat ${!fCat?"on":""}" role="radio" aria-checked="${!fCat}" data-c="">Без темы</button>`+cats().map(c=>`<button type="button" class="cat ${fCat===c?"on":""}" role="radio" aria-checked="${fCat===c}" data-c="${esc(c)}">${esc(c)}</button>`).join("")+`<button type="button" class="cat add" id="fCatAdd">+ Своя</button>`;
 box.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{fCat=b.dataset.c||null;renderFCats();fExtraSave()});
 $("fCatAdd").onclick=()=>{$("fCatAdd").replaceWith(catInput(n=>{if(n)fCat=n;renderFCats()}))};
}
function renderSp(){
 renderCats();
  
 const mineSp=alive(spreads).filter(x=>x.kind!=="exam");
 const list=mineSp.filter(x=>spCat==="all"||(spCat===SP_PRAC?!!pracOf(x):x.cat===spCat)).filter(x=>spFilter==="all"||(spFilter==="done"?x.status==="done"||x.status==="returned":x.status===spFilter)).slice().sort((a,b)=>(b.unreadS-a.unreadS)||(b.at||"").localeCompare(a.at||""));
 $("spTarif").innerHTML=FREE?"":isFb(S)?`Личное сопровождение: разборы <b style="color:var(--gold2);font-weight:500">${Math.min(careUsed(),careMax())} из ${careMax()}</b>`:`<button class="link" id="spFb">Личное сопровождение</button>`;
 const fb=$("spFb");if(fb)fb.onclick=()=>openPay({kind:"fb"});
 $("spGrid").innerHTML=(mineSp.length?"":`<p class="sp-empty">Здесь будут твои расклады и вопросы Лене. Начни с кнопок выше.</p>`)+
  list.map(x=>{const lm=x.thread.length?x.thread[x.thread.length-1]:null;
   return `<button class="sp ${x.unreadS?"new":""} ${x.kind==="question"&&!x.img?"spq":""}" data-id="${esc(x.id)}">${x.unreadS?'<span class="newtag">новый ответ</span>':""}${x.kind==="question"&&!x.img?`<div class="qpanel"><span class="qmark">?</span><small>${x.lesson?"вопрос к уроку":"вопрос Лене"}</small></div>`:imgOf(x)}<div class="sp-b">${pracTag(x)}${x.cat?`<span class="ctag">${esc(x.cat)}</span>`:""}<b>${esc(x.q)}</b><p>${esc(lm&&lm.from!=="system"?(lm.from==="master"?"Лена: ":"Ты: ")+(lm.t||(lm.voice?"голосовое":lm.img?"фото":"")):x.kind==="question"?(x.desc||"").replace(x.q,"").trim():x.desc)}</p><div class="sp-m"><span>${fmt(x.at)}${x.kind!=="spread"?` · ${kindName(x)}`:""}</span>${x.mDeletedAt?`<span class="gone-tag">удалён Леной</span>`:`<span class="st ${x.status==="returned"?"wait":x.status}">${stLabel[x.status]}</span>`}</div></div></button>`}).join("");
 if(!list.length&&mineSp.length)$("spGrid").insertAdjacentHTML("beforeend",`<p class="sp-empty">${spCat!=="all"?`В теме «${esc(spCat===SP_PRAC?"Практика":spCat)}» пока нет раскладов${spFilter!=="all"?" с таким статусом":""}.`:"Нет раскладов с таким статусом."}</p>`);
 $("spAsk").onclick=()=>openQ(spCat!=="all"&&spCat!==SP_PRAC?{cat:spCat}:null);
 $("spAdd").onclick=()=>openForm(null,spCat!=="all"&&spCat!==SP_PRAC?{cat:spCat}:null);
 document.querySelectorAll(".sp").forEach(b=>b.onclick=()=>openChat(S.id,+b.dataset.id,"student"));
}
document.querySelectorAll("#spFilter button").forEach(b=>b.onclick=()=>{spFilter=b.dataset.f;document.querySelectorAll("#spFilter button").forEach(x=>x.setAttribute("aria-pressed",x===b));renderSp()});
let fImg=null,editId=null;
function openForm(x,pre){
 editId=x?x.id:null;lastFocus=document.activeElement;fImg=x?x.img||null:null;RF.stop(true);RF.set(x&&x.voice||null);fCat=x?x.cat||null:pre&&pre.cat||null;renderFCats();
 $("fQ").value=x?x.q:pre&&pre.q||"";$("fCards").value=x?x.cards:"";$("fBg").value=x?x.bg||"":"";$("fDesc").value=x?x.desc:"";
 const p=$("fPrev");p.hidden=!fImg;if(fImg)p.src=mURL(fImg);$("dropTxt").hidden=!!fImg;$("fErr").hidden=true;
 $("fTitle").textContent=x?"Изменить расклад":"Добавить в журнал";
 const canSend=!x||x.status==="journal",fb=isFb(S),send=$("fSend");
 send.hidden=!canSend;send.textContent=x?"Сохранить и отправить Лене":"Отправить Лене на разбор";
 $("fSave").textContent=x?"Сохранить изменения":"Сохранить в журнал";
 send.setAttribute("aria-disabled",!fb);$("fLock").hidden=fb||!canSend;$("fHint").hidden=!fb||!canSend;
 $("fdlg").hidden=false;fRestore();
 $("fDraftClr").onclick=()=>{dClear(FIDS,[["fQ","extra"]]);FIDS.forEach(i=>$(i).value="");RF.set(null);fImg=null;$("fPrev").hidden=true;$("dropTxt").hidden=false;fCat=null;renderFCats();$("fDraft").hidden=true;$("fQ").focus()};$(pre&&pre.q?"fCards":"fQ").focus();
}
function readPhoto(file,cb){
 if(!file||!file.type.startsWith("image/")){toast("Нужен файл с фото");return}
 const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);let x=c,q=.8,d=x.toDataURL("image/jpeg",q);const big=t=>(t.length-t.indexOf(",")-1)*.75>1887436;while(big(d)){if(q>.45)q-=.15;else{const n=document.createElement("canvas");n.width=Math.max(1,Math.round(x.width*.8));n.height=Math.max(1,Math.round(x.height*.8));n.getContext("2d").drawImage(x,0,0,n.width,n.height);x=n}d=x.toDataURL("image/jpeg",q)}cb(d)};im.src=r.result};r.readAsDataURL(file);
}
const setF=d=>{fImg=d;const p=$("fPrev");p.src=mURL(d);p.hidden=false;$("dropTxt").hidden=true;if(typeof fExtraSave==="function")fExtraSave()};
$("fPhoto").onchange=e=>readPhoto(e.target.files[0],setF);
const drop=$("drop");
drop.ondragover=e=>{e.preventDefault();drop.classList.add("over")};drop.ondragleave=()=>drop.classList.remove("over");
drop.ondrop=e=>{e.preventDefault();drop.classList.remove("over");readPhoto(e.dataTransfer.files[0],setF)};

 
 
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const fmtT=sec=>Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0");
let RACTIVE=null;
function makeRec(o){
  
 const R={voice:null,mr:null,g:null,t0:0,timer:null,chunks:[],stream:null};
 R.active=()=>!!(R.mr&&R.mr.state==="recording");
 R.set=v=>{R.voice=v;o.clip.hidden=!v;if(v)o.audio.src=mURL(v.src);else o.audio.removeAttribute("src");vClip(o.audio,v);o.micTxt.textContent=v?"Перезаписать":(o.label||"Записать голосом");if(o.onChange)o.onChange(v)};
 R.start=async()=>{
  if(RACTIVE&&RACTIVE!==R)RACTIVE.stop();
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder){toast("Этот браузер не умеет записывать звук. Попробуй Chrome или Safari");return}
  try{R.stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){toast("Нет доступа к микрофону. Разреши его для этой страницы в настройках браузера");return}
  R.chunks=[];try{R.mr=new MediaRecorder(R.stream,{audioBitsPerSecond:32000})}catch(_){R.mr=new MediaRecorder(R.stream)}
  const mr=R.mr,stream=R.stream;RACTIVE=R;
  let got=0;mr.ondataavailable=e=>{if(!e.data||!e.data.size)return;R.chunks.push(e.data);got+=e.data.size;if(!mr._long&&R.mr===mr&&got+2*e.data.size>=1887436){mr._long=true;R.stop()}};
  mr.onstop=()=>{stream.getTracks().forEach(t=>t.stop());if(R.stream===stream)R.stream=null;if(mr._discard||!R.chunks.length)return;
   let dur=Math.max(1,Math.round((Date.now()-R.t0)/1000)),b=new Blob(R.chunks,{type:mr.mimeType||"audio/webm"}),fr=new FileReader();
   fr.onload=()=>Promise.all([R._gDone,vRealDur(b)]).then(([,rd])=>{R._gDone=null;if(rd)dur=rd;const v={src:fr.result,dur,at:nowISO(),vid:Date.now().toString(36)+Math.random().toString(36).slice(2,6)};if(o.sink)v.tr=(R.tr||"").trim();R.set(v);if(o.onDone)o.onDone(v);if(mr._long)toast("Запись слишком длинная. Мы сохранили её начало.");else if(!o.onDone)toast(o.done||(SR?"Голосовое прикреплено, текст расшифрован":"Голосовое прикреплено"))});fr.readAsDataURL(b)};
  mr.start(1000);R.t0=Date.now();
  o.rec.hidden=false;o.mic.hidden=true;o.time.textContent="0:00";
  R.tr="";o.interim.textContent=o.sink?"Идёт запись…":SR?"Идёт запись, текст появляется в поле выше":"Идёт запись голосового";
  R.timer=setInterval(()=>{o.time.textContent=fmtT(Math.round((Date.now()-R.t0)/1000))},300);
  if(SR){const ta=o.ta;let base=o.sink?"":ta.value.replace(/\s+$/,""),fin="";
   const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
   const ANDR=/Android/i.test(navigator.userAgent);
   const join=(a,b)=>!a?b:!b?a:a+(/[.!?…]$/.test(a)?" ":". ")+b;
   const g=new SR();R.g=g;g.lang="ru-RU"; g.continuous=!ANDR;g.interimResults=true;
   g.onresult=e=>{
     
    const parts=[];let tmp="";
    for(let i=0;i<e.results.length;i++){const t=e.results[i][0].transcript.trim();if(!t)continue;
     if(e.results[i].isFinal){const last=parts[parts.length-1];
       
      if(ANDR&&last&&t.length>last.length&&t.toLowerCase().startsWith(last.toLowerCase()))parts[parts.length-1]=t;
      else if(ANDR&&last&&t.toLowerCase()===last.toLowerCase()&&i===e.results.length-1&&e.resultIndex<i)continue;
      else parts.push(t)}
     else tmp=tmp?tmp+" "+t:t}
    fin=parts.map(cap).reduce(join,"");
    const live=tmp&&!(fin.toLowerCase().endsWith(tmp.toLowerCase()))?(fin?tmp:cap(tmp)):"";
    const done=join(base,fin),full=live?(done?done+" "+live:live):done;
    if(o.sink){R.tr=full;return}
    ta.value=full;ta.scrollTop=ta.scrollHeight;
    ta.dispatchEvent(new Event("input",{bubbles:true}))};
   g.onerror=e=>{if(e.error==="not-allowed"||e.error==="service-not-allowed"||e.error==="network"){R.g=null;o.interim.textContent="Расшифровка здесь недоступна, но голосовое запишется."}};
   g.onend=()=>{base=join(base,fin);fin="";if(o.sink)R.tr=base||R.tr;else ta.value=base;if(R.g===g&&R.active()){try{g.start()}catch(_){}}};
   try{g.start()}catch(_){}}
 };
 R.stop=discard=>{
  clearInterval(R.timer);R.timer=null;const g=R.g;R.g=null;
   
  if(g){R._gDone=new Promise(res=>{const t=setTimeout(res,1500);g.addEventListener("end",()=>{clearTimeout(t);setTimeout(res,50)})});try{g.stop()}catch(_){}}
  if(R.active()){R.mr._discard=!!discard;R.mr.stop()}else if(R.stream){R.stream.getTracks().forEach(t=>t.stop());R.stream=null}
  R.mr=null;if(RACTIVE===R)RACTIVE=null;o.rec.hidden=true;o.mic.hidden=false;
 };
 o.mic.onclick=()=>R.start();o.stop.onclick=()=>R.stop();
 o.del.onclick=()=>{R.set(null);toast("Голосовое удалено, текст остался")};
 return R;
}
const RF=makeRec({ta:$("fDesc"),mic:$("fMic"),micTxt:$("fMicTxt"),rec:$("fRec"),time:$("fRecT"),interim:$("fInterim"),stop:$("fStop"),clip:$("fClip"),audio:$("fAudio"),del:$("fClipDel"),onChange:()=>{if(typeof fExtraSave==="function")fExtraSave()},done:SR?"Голосовое прикреплено, текст расшифрован в поле":"Голосовое прикреплено к раскладу"});
const MIC_SVG='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
 
const DCTX={
 fQ:()=>"f"+(editId||"new"),fBg:()=>"f"+(editId||"new"),fCards:()=>"f"+(editId||"new"),fDesc:()=>"f"+(editId||"new"),
 cTxt:()=>chatS&&chatU?"c"+chatU.id+"~"+chatS.id:null,
 edT:()=>chatS&&editMsg!=null?"ed"+chatS.id+"~"+editMsg:null,
 dText:()=>openI!=null?"n"+openI:null,
 dayNote:()=>"day"+TODAY,
 eQ:()=>"e"+E_stage,eCards:()=>"e"+E_stage,eDesc:()=>"e"+E_stage,
 taskAns:()=>"t"+L_stage+"~"+L_idx,
 finT:()=>chatS?"fin"+chatS.id:null
};
function dWho(){return (typeof ME!=="undefined"&&ME)||(S&&S.id)||(role==="master"?"master":"guest")}
function dKey(id,suffix){const f=DCTX[id];const k=f&&f();return k?"tp-d:"+dWho()+":"+k+":"+(suffix||id):null}
const dGet=k=>{try{return k?DRAFTS.getItem(k):null}catch(e){return null}};
const dSet=(k,v)=>{if(!k)return;try{v==null||v===""?DRAFTS.removeItem(k):DRAFTS.setItem(k,v)}catch(e){}};
let dT={};
document.addEventListener("input",e=>{const el=e.target;if(!el||!el.id||!DCTX[el.id])return;const k=dKey(el.id);clearTimeout(dT[el.id]);dT[el.id]=setTimeout(()=>{dT[el.id]=0;dSet(k,el.value)},250)});
function dRestore(ids){let n=0;ids.forEach(id=>{const el=$(id);if(!el)return;const v=dGet(dKey(id));if(v&&!el.value.trim()){el.value=v;n++}});return n}
function dClear(ids,extra){ids.forEach(id=>{clearTimeout(dT[id]);dT[id]=0;dSet(dKey(id),null)});(extra||[]).forEach(([id,suf])=>dSet(dKey(id,suf),null))}
 
const FIDS=["fQ","fBg","fCards","fDesc"];
function fExtraSave(){if(!$("fdlg")||$("fdlg").hidden)return;const k=dKey("fQ","extra");try{DRAFTS.setItem(k,JSON.stringify({img:fImg,voice:RF.voice,cat:fCat}))}catch(e){}}
function fRestore(){
 let n=dRestore(FIDS);
 try{const x=JSON.parse(dGet(dKey("fQ","extra"))||"null");if(x){if(x.img&&!fImg){setF(x.img);n++}if(x.voice&&!RF.voice){RF.set(x.voice);n++}if(x.cat&&!fCat){fCat=x.cat;renderFCats()}}}catch(e){}
 $("fDraft").hidden=!n;
}


function openZoom(src){let z=$("zoomOv");if(!z){z=document.createElement("div");z.id="zoomOv";z.className="zoomov";z.innerHTML='<img alt="Фото"><button class="dx" aria-label="Закрыть">×</button>';document.body.appendChild(z);z.onclick=()=>z.hidden=true}z.querySelector("img").src=src;z.hidden=false}
document.addEventListener("keydown",e=>{const z=$("zoomOv");if(e.key==="Escape"&&z&&!z.hidden){z.hidden=true;e.stopImmediatePropagation()}},true);


 
 function renderLanding(){}
 
function masterDelete(u,x){}
 
let qCtx=null,qCat=null;
function renderQCats(){const box=$("qCats");box.innerHTML=`<button type="button" class="cat ${!qCat?"on":""}" data-c="">Без темы</button>`+cats().map(c=>`<button type="button" class="cat ${qCat===c?"on":""}" data-c="${esc(c)}">${esc(c)}</button>`).join("")+`<button type="button" class="cat add" id="qCatAdd">+ Своя</button>`;
 box.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{qCat=b.dataset.c||null;renderQCats()});$("qCatAdd").onclick=()=>{$("qCatAdd").replaceWith(catInput(n=>{if(n)qCat=n;renderQCats()}))}}
const RQ=makeRec({ta:$("qT"),mic:$("qMic"),micTxt:$("qMicTxt"),rec:$("qRec"),time:$("qRecT"),interim:$("qInterim"),stop:$("qStop"),clip:$("qClip"),audio:$("qAudio"),del:$("qClipDel"),done:SR?"Голосовое готово, текст в поле — поправь и отправь":"Голосовое прикреплено"});
DCTX.qT=()=>"q"+(qCtx&&qCtx.stage?qCtx.stage+"~"+qCtx.idx:"gen");
function openQ(ctx){
 qCtx=ctx||null;qCat=(ctx&&ctx.cat)||null;renderQCats();lastFocus=document.activeElement;RQ.stop(true);RQ.set(null);$("qT").value="";$("qErr").hidden=true;
 $("qCtx").innerHTML=ctx&&ctx.stage?`К уроку «${esc(ctx.title)}». Лена увидит, о каком уроке речь.`:"Любой вопрос про Таро, карты, практику или материалы библиотеки.";
 const fb=isFb(S);$("qLock").hidden=fb;$("qSend").setAttribute("aria-disabled",!fb);
 $("qdlg").hidden=false;dRestore(["qT"]);$("qT").focus();
}
$("qClose").onclick=()=>closeDlg("qdlg");
$("qLockPay").onclick=()=>openPay({kind:"fb"},()=>{const fb=isFb(S);$("qLock").hidden=fb;$("qSend").setAttribute("aria-disabled",!fb);if(fb)toast("Обратная связь подключена — можно спрашивать")});
$("lAsk").onclick=()=>{const l=ST(L_stage).lessons[L_idx-1];openQ({stage:L_stage,idx:L_idx,title:l?l.title:""})};
$("qSend").onclick=()=>{
 const err=$("qErr");if(!isFb(S)){err.textContent="Вопросы Лене входят в личное сопровождение.";err.hidden=false;return}
 if(RQ.active()){err.textContent="Сначала нажми «Готово», чтобы закончить запись.";err.hidden=false;return}
 const t=$("qT").value.trim();if(!t&&!RQ.voice){err.textContent="Напиши вопрос или запиши его голосом.";err.hidden=false;$("qT").focus();return}
 const short=(t||"Голосовой вопрос").split(/\n/)[0].slice(0,90);
 const v=RQ.voice;const x={id:newSid(),kind:"question",at:nowISO(),sentAt:nowISO(),q:short,cards:"",desc:t,voice:v?{src:v.src,dur:v.dur,vid:v.vid}:null,lesson:qCtx&&qCtx.stage?{stage:qCtx.stage,idx:qCtx.idx,title:qCtx.title}:null,status:"wait",thread:[],img:null,cat:qCat,unreadS:false,unreadM:true};
 spreads.push(x);const qc=qCtx;
 whenSaved(S.id,x,()=>{notify("master",`${S.name} задала вопрос${qc&&qc.stage?` к лекции «${qc.title}»`:""}: «${short}»`,{type:"spread",u:S.id,sid:x.id});persist();toast("Вопрос отправлен Лене. Ответ придёт в «Расклады»")},()=>toast(NOT_SENT));
 dClear(["qT"]);RQ.set(null);persist();closeDlg("qdlg");refresh();if(CLOUD)toast("Отправляю вопрос Лене…");
};
 
let RC=null,cDraft={sid:null,voice:null,img:null};
