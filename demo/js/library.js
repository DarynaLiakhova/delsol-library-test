stateOf=()=>"open";srcOf=i=>D_CARDS[i][1];
const isVideo=l=>!D_KINDS[l.kind]||l.kind==="video"||l.kind==="talk";
const kindTxt=l=>D_KINDS[l.kind]?D_KINDS[l.kind][0]:l.kind==="practice"?"Практика":"Урок";
const lMeta=l=>l.min?`${kindTxt(l)} · ${minTxt(l.min)}`:kindTxt(l);
 
const topicRow=(s,i)=>{const t=s.lessons[i].topic;return t&&(!i||s.lessons[i-1].topic!==t)?`<li class="dm-topic">${esc(t)}</li>`:""};
const topicCls=(s,i)=>s.lessons[i].topic?"dm-sub":i&&s.lessons[i-1].topic?"dm-out":"";

renderPath=function(sel){
 $("stages").innerHTML=DB.program.slice(0,7).map(s=>`<button class="stg open${s.n===sel?" sel":""}" type="button" data-s="${s.n}" aria-pressed="${s.n===sel}" style="${artBg(s.art)}"><span class="dnm">${esc(s.title)}</span></button>`).join("");
 $("stages").querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{pickSection(+b.dataset.s);$("panel").scrollIntoView({behavior:"smooth",block:"start"})})};
function pickSection(n){renderPath(n);renderPanel(n)}
 
let fromMap=false;
{const sv=showView;showView=function(v){if(v!=="path"&&v!=="lesson")fromMap=false;sv(v)}}
function toMap(){showView("home");const h=document.querySelector("header.top");scrollTo(0,$("dmRoute").getBoundingClientRect().top+scrollY-(h?h.getBoundingClientRect().height:0)-16)}
renderAll=function(){if(!S)return;got=78;renderHero();pickSection(panelStage&&panelStage<=7?panelStage:1)};
renderPanel=function(n){
 panelStage=n;const s=ST(n),min=s.lessons.reduce((a,l)=>a+(l.min||0),0),pr=s.lessons.filter(l=>l.kind==="practice").length;
 const rows=s.lessons.map((l,i)=>topicRow(s,i)+`<li data-l="${i+1}" tabindex="0" role="button" class="${(isSeen(l.id)?"dm-seen ":"")+topicCls(s,i)}"><span class="n num">${i+1}</span><div><b>${esc(l.title)}</b><span>${lMeta(l)}</span></div>${stateChips(l,n)}</li>`).join("");
 $("panel").innerHTML=`<div class="ph">${fromMap?'<button type="button" class="dm-tomap" id="toMap">← К карте маршрута</button>':""}<div class="lab"><i></i>${n===7?"Свежие публикации":`Раздел ${n} из 6`}</div><h2>${esc(s.title)}</h2><p>${esc(s.about)}</p>
   <div class="meta"><span><b>${s.lessons.length}</b> ${n===7?plural(s.lessons.length,"материал","материала","материалов"):plural(s.lessons.length,"урок","урока","уроков")}</span>${pr?`<span><b>${pr}</b> ${plural(pr,"практика","практики","практик")}</span>`:""}<span><b>${Math.floor(min/60)} ч ${min%60?` ${min%60} мин`:""}</b> видео</span></div></div>
  <ul class="lessons">${rows}</ul>
  <div class="pf"><p class="hint2">${n===7?"Материалы добавляются регулярно, их можно смотреть в любом порядке.":"Открывай уроки в любом порядке и возвращайся к ним, когда нужно."}</p>${n===7?`<button class="btn" id="goFresh" type="button">Открыть витрину материалов</button>`:""}</div>`;
 const go=(li,f)=>{li.onclick=f;li.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();f()}}};
 $("panel").querySelectorAll("[data-l]").forEach(li=>go(li,()=>openLesson(n,+li.dataset.l)));
 const f=$("goFresh");if(f)f.onclick=()=>showView("fresh");const tm=$("toMap");if(tm)tm.onclick=toMap};



const WATCHED=.9,STARTED=10;
function watch(id,sec,dur,reset){if(!S||!id)return;const d=D();
 if(reset){delete d.pos[id];d.seen=d.seen.filter(x=>x!==id);persist();watched(id);return}
 if(!(dur>0)||!(sec>=0))return;const f=Math.min(1,sec/dur);
 if(f>=WATCHED){d.pos[id]=f;if(!d.seen.includes(id))d.seen.push(id)}else if(sec>=STARTED)d.pos[id]=f;else return;
 d.last=id;persist();watched(id)}
const isSeen=id=>D().seen.includes(id);
const isStarted=id=>{const p=D().pos[id]||0,a=lessonById(id);return p<WATCHED&&p*((a&&a.l.min)||0)*60>=STARTED};
 
function lessonState(id){return isStarted(id)?"started":isSeen(id)?"done":""}
function stateChips(l,n){const c=(isSeen(l.id)?'<span class="chip dm-watched"><i aria-hidden="true">✓</i>Просмотрено</span>':"")+(isStarted(l.id)?'<span class="chip now">▸ продолжить</span>':""),
 date=n===7?`<span class="chip g">${l.days<=7?"новое":ago(atDays(-l.days))}</span>`:"";return c||date?`<div class="chips">${c}${date}</div>`:""}




let L_id=null;
const TICK='<i class="dm-tick" role="img" aria-label="Просмотрено">✓</i>';
function watched(id){const a=lessonById(id),seen=isSeen(id);
 if(a&&a.s===L_stage){const btn=$("lList").querySelector(`[data-i="${a.i}"]`);if(btn){btn.closest("li").classList.toggle("dm-seen",seen);const t=btn.querySelector(".dm-tick");if(seen&&!t)btn.insertAdjacentHTML("beforeend",TICK);else if(!seen&&t)t.remove()}}
 const b=$("lReset");if(b&&id===L_id)b.hidden=!seen}
function nextUp(){const d=D(),a=d.last&&lessonById(d.last);if(!a)return[1,1];if(lessonState(d.last)!=="done")return[a.s,a.i];
 if(a.i<ST(a.s).lessons.length)return[a.s,a.i+1];if(a.s<6)return[a.s+1,1];return[a.s,a.i]}

 
function resumeInfo(l){
 if(!isVideo(l))return{k:0,go:"Открыть материал",t:kindTxt(l)};
 const p=D().pos[l.id]||0,sec=p*l.min*60,st=lessonState(l.id);
 return st==="done"?{k:100,go:"Смотреть ещё раз",t:`Просмотрено · ${minTxt(l.min)}`}:st==="started"?{k:p*100,go:"Продолжить просмотр",t:`Остановка на ${tm(sec+.01)} из ${tm(l.min*60)}`}:{k:0,go:"Начать просмотр",t:minTxt(l.min)}}
function resume(){const at=nextUp();openLesson(at[0],at[1])}
renderStage=function(){if(!S)return;const at=nextUp(),l=ST(at[0]).lessons[at[1]-1];
 $("hEye").textContent="Del’ Sol’ Tarot";$("hHi").textContent=S.name?`${S.name}, что изучаем сегодня?`:"Что изучаем сегодня?";$("hSub").textContent=l.title.length>24?`«${l.title}»`:`Последний урок: «${l.title}»`;
 $("hProgTxt").textContent=`${DB.program.slice(0,6).reduce((a,s)=>a+s.lessons.length,0)} уроков · 78 карт · все разделы открыты`;
 $("stGo").innerHTML=`<i>✦</i>${resumeInfo(l).go}<i>✦</i>`;
 const nn=D().lnotes.length;$("qJour").textContent=`${nn} ${plural(nn,"заметка","заметки","заметок")} к лекциям`;
 $("qItog").textContent="Записывай найденные фрагменты"};
$("stGo").onclick=resume;
document.querySelector('.qc[data-q="secrets"]').onclick=()=>showView("secrets");

 
const schemeHTML=a=>`<div class="dm-scheme" style="--c:${Math.max(...a.map(x=>x[0]))}">${a.map(([c,r,t],i)=>`<div style="grid-column:${c};grid-row:${r}"><i>${i+1}</i><span>${esc(t)}</span></div>`).join("")}</div>`;
const stepsHTML=a=>`<ol class="dm-steps">${a.map(x=>`<li>${esc(x)}</li>`).join("")}</ol>`;
notesHTML=function(l){
 const body=l.notes&&l.notes.trim()?l.notes.trim().split(/\n\s*\n/).map(p=>`<p>${esc(p).replace(/\n/g,"<br>")}</p>`).join("")
  :`<p class="key">${esc(l.lead)}</p>${l.scheme?"<h3>Схема</h3>"+schemeHTML(l.scheme):""}${l.steps?"<h3>Шаги</h3>"+stepsHTML(l.steps):""}${l.kind==="message"?"":"<h3>Главное</h3>"}<ul>${l.p.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`;
 return body};
openLesson=function(sn,li){
 const s=ST(sn),l=s&&s.lessons[li-1];if(!l)return;
 L_stage=sn;L_idx=li;const n=s.lessons.length,gift=sn===8,v=isVideo(l);
 if(!v)watch(l.id,1,1);  
 $("lCrumb").textContent=gift?`${l.who} · лекция в подарок`:sn===7?`Новые материалы · ${kindTxt(l)}`:`${s.title} · урок ${li} из ${n}`;
 $("lTitle").textContent=l.title;$("lTitle").classList.toggle("long",l.title.length>60);$("lBack").textContent=gift?"← Главная":sn===7?"← Новые материалы":"← Библиотека";
 $("lBack").onclick=()=>{if(sn<7)panelStage=sn;showView(gift?"home":sn===7?"fresh":"path")};
 $("player").hidden=!v;let ban=$("lBanner");if(!ban){ban=document.createElement("div");ban.id="lBanner";$("player").after(ban)}ban.className="dm-banner";ban.hidden=v;ban.style.cssText=v?"":artBg(l.art);
 $("lNotes").innerHTML=notesHTML(l);
  
 const task=l.kind!=="message"&&typeof l.do==="string"&&!!l.do.trim();$("lSeg").hidden=!task;
 $("lTask").innerHTML=task?`<h3>Практика</h3><p>${esc(l.do)}</p><p class="hint2">Выполнять практику необязательно, но с ней материал быстрее становится твоим.</p><div class="drow"><button class="btn" id="taskJ" type="button">Выполнить задание</button><button class="btn ghost" id="taskD" type="button">Открыть колоду</button></div>`:"";
 if(task){$("taskD").onclick=()=>showView("deck");pracTab(l)}
 
 setLSeg("n");dockLesson(l.id);
 $("lStage").textContent=gift?"Подарок «Нового Солнца»":s.title;
 $("lList").innerHTML=s.lessons.map((x,i)=>topicRow(s,i)+`<li class="${(i+1===li?"on ":"")+(isSeen(x.id)?"dm-seen ":"")+topicCls(s,i)}"><button type="button" data-i="${i+1}"><span class="n num">${i+1}</span>${esc(x.title)}${isSeen(x.id)?TICK:""}</button></li>`).join("");
 $("lList").querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>openLesson(sn,+b.dataset.i));
 const prev=li>1?[sn,li-1]:sn>1&&sn<8?[sn-1,L(sn-1)]:null,next=li<n?[sn,li+1]:sn<7?[sn+1,1]:null;
 $("lDone").innerHTML=`${gift?`<p class="dm-giftnote">Лекция приглашённого специалиста — подарок участникам «Нового Солнца».</p>`:""}${next?`<button class="btn" id="lNext" type="button">${li<n?(sn===7?"Следующий материал":gift?"Следующая лекция":"Следующий урок"):"Следующий раздел"} →</button>`:""}${prev?`<button class="btn ghost" id="lPrev" type="button">← ${sn===7?"Предыдущий материал":gift?"Предыдущая лекция":"Предыдущий урок"}</button>`:""}${v?'<button class="link dm-reset" id="lReset" type="button" hidden>Сбросить просмотр</button>':""}`;
 L_id=l.id;if(v){$("lReset").onclick=()=>{watch(l.id,0,0,true);if(PLAY&&PLAY.reset)PLAY.reset();toast("Просмотр сброшен")};watched(l.id)}
 if(next)$("lNext").onclick=()=>openLesson(...next);if(prev)$("lPrev").onclick=()=>openLesson(...prev);
 showView("lesson");
 if(v)mountVideo($("player"),{title:l.title.length>60?"":l.title,video:l.video,min:l.min,key:l.id});else stopVideo();
 const on=$("lList").querySelector(".on"),box=$("lList");if(on)box.scrollTop=on.offsetTop-box.offsetTop-60};
setLSeg=function(t){if($("lSeg").hidden)t="n";document.querySelectorAll("#lSeg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===t));$("lNotes").hidden=t!=="n";$("lTask").hidden=t!=="t"};

 
let freshKind="all";
const freshCard=(m,i)=>`<button type="button" class="fresh tp-cart" data-i="${i+1}"><span class="fr-art" style="${artBg(m.art)}"><em>${esc(D_KINDS[m.kind][0])}</em></span><span class="fr-b"><b>${esc(m.t)}</b><small>${esc(m.lead)}</small><span class="fr-m">${m.min?minTxt(m.min)+" · ":""}${ago(atDays(-m.days))}</span></span></button>`;
const bindFresh=box=>box.querySelectorAll(".fresh").forEach(b=>b.onclick=()=>openLesson(7,+b.dataset.i));
function renderFresh(){
 const ks=["all",...Object.keys(D_KINDS)];
 $("freshKinds").innerHTML=ks.map(k=>`<button type="button" class="cat ${k===freshKind?"on":""}" data-k="${k}" aria-pressed="${k===freshKind}">${k==="all"?"Все":D_KINDS[k][1]}</button>`).join("");
 $("freshKinds").querySelectorAll("button").forEach(b=>b.onclick=()=>{freshKind=b.dataset.k;renderFresh()});
 $("freshGrid").innerHTML=D_FRESH.map((m,i)=>freshKind==="all"||m.kind===freshKind?freshCard(m,i):"").join("");bindFresh($("freshGrid"))}
DVIEW.fresh=renderFresh;
