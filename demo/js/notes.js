const mob=matchMedia("(max-width:700px)");
const normQ=s=>s.toLowerCase().replace(/ё/g,"е");
function lessonById(id){for(const s of DB.program){const i=s.lessons.findIndex(l=>l.id===id);if(i>-1)return{s:s.n,i:i+1,l:s.lessons[i],sec:s}}return null}
const notesOf=id=>D().lnotes.filter(n=>n.lesson===id).sort((a,b)=>a.at.localeCompare(b.at));
const notesN=n=>`${n} ${plural(n,"заметка","заметки","заметок")}`;
function noteAdd(lesson,t){const at=nowISO(),n={id:"n"+Date.now().toString(36)+Math.random().toString(36).slice(2,8),lesson,t:t.trim(),at,upd:at};D().lnotes.push(n);persist();return n}
function noteSet(id,t){const n=D().lnotes.find(x=>x.id===id);if(n&&n.t!==t.trim()){n.t=t.trim();n.upd=nowISO()}delete D().drafts["e:"+id];persist()}
function noteDel(id){D().lnotes=D().lnotes.filter(x=>x.id!==id);delete D().drafts["e:"+id];persist()}
function draftSet(k,t){if(t)D().drafts[k]=t;else delete D().drafts[k];persist()}

 
const nkFull=new Set();let nkAsk=null;
function hl(t,q){if(!q)return esc(t);const low=normQ(t);if(low.length!==t.length)return esc(t);let o="",i=0,k;while((k=low.indexOf(q,i))>-1){o+=esc(t.slice(i,k))+"<mark>"+esc(t.slice(k,k+q.length))+"</mark>";i=k+q.length}return o+esc(t.slice(i))}
function noteHTML(n,q){
 const dr=D().drafts["e:"+n.id];
 if(dr!==undefined&&!mob.matches)return`<li class="nk edit" data-n="${n.id}"><textarea class="nk-ed" aria-label="Текст заметки">${esc(dr)}</textarea><div class="nk-a"><button type="button" class="btn sm" data-s>Сохранить</button><button type="button" class="link" data-c>Отмена</button></div></li>`;
 return`<li class="nk${nkFull.has(n.id)?" full":""}" data-n="${n.id}"><div class="nk-t">${hl(n.t,q)}</div><button type="button" class="link nk-m" data-m hidden></button>${dr!==undefined?'<p class="nk-dr">Есть несохранённая правка</p>':""}<div class="nk-a">${nkAsk===n.id
  ?`<span>Удалить заметку?</span><button type="button" class="link" data-yes>Удалить</button><button type="button" class="link" data-no>Оставить</button>`
  :`<time>${n.upd!==n.at?"изменено ":""}${fmtDT(n.upd)}</time><button type="button" class="link" data-e>${dr!==undefined?"Продолжить правку":"Изменить"}</button><button type="button" class="link" data-d>Удалить</button>`}</div></li>`}
const fitEd=a=>{a.style.height="auto";a.style.height=Math.min(a.scrollHeight+4,innerHeight*.5)+"px"};
 
function notesFit(box){box.querySelectorAll(".nk").forEach(li=>{const t=li.querySelector(".nk-t"),m=li.querySelector("[data-m]"),a=li.querySelector(".nk-ed");if(a)fitEd(a);if(!t)return;
 const full=nkFull.has(li.dataset.n);m.hidden=!full&&t.scrollHeight<=t.clientHeight+4;m.textContent=full?"Свернуть":"Показать полностью"})}
 
function notesSync(focus){
 renderDock();if(!$("v-journal").hidden)renderLec();notesCount();
 if(focus){const b=document.querySelector(($("notesDock").hidden?"#jLec ":"#nkList ")+focus);if(b){b.focus();if(b.matches("textarea"))b.setSelectionRange(b.value.length,b.value.length)}}}
document.addEventListener("click",e=>{
 const li=e.target.closest(".nk"),b=e.target.closest("button");if(!li||!b)return;const id=li.dataset.n,me=`[data-n="${id}"] `,is=k=>b.hasAttribute(k);
 if(is("data-m")){nkFull.has(id)?nkFull.delete(id):nkFull.add(id);li.classList.toggle("full");notesFit(li.parentNode)}
 else if(is("data-e")&&mob.matches){nkAsk=null;neOpen("e:"+id)}
 else if(is("data-e")){nkAsk=null;D().drafts["e:"+id]=D().lnotes.find(n=>n.id===id).t;persist();notesSync(me+".nk-ed")}
 else if(is("data-c")){delete D().drafts["e:"+id];persist();notesSync(me+"[data-e]")}
 else if(is("data-s")){const a=li.querySelector(".nk-ed");if(!a.value.trim()){a.focus();toast("Заметка пустая. Напиши текст или удали её");return}noteSet(id,a.value);notesSync(me+"[data-e]");toast("Заметка сохранена")}
 else if(is("data-d")){nkAsk=id;notesSync(me+"[data-no]")}
 else if(is("data-no")){nkAsk=null;notesSync(me+"[data-d]")}
 else if(is("data-yes")){nkAsk=null;noteDel(id);notesSync();if(!$("notesDock").hidden)$(mob.matches?"nkPlus":"nkNew").focus({preventScroll:true});toast("Заметка удалена")}});
document.addEventListener("input",e=>{const a=e.target;if(a.matches(".nk-ed")){D().drafts["e:"+a.closest(".nk").dataset.n]=a.value;persist();fitEd(a)}});
document.addEventListener("keydown",e=>{if(e.key!=="Enter"||!(e.ctrlKey||e.metaKey))return;const a=e.target;if(a.matches(".nk-ed")){e.preventDefault();a.closest(".nk").querySelector("[data-s]").click()}else if(a.id==="nkNew"){e.preventDefault();$("nkAdd").click()}});

 
let dockL=null;
{const t=$("lTitle"),w=document.createElement("div");w.className="dm-lhead";t.before(w);w.append(t);
 w.insertAdjacentHTML("beforeend",'<button type="button" class="btn ghost" id="lNotesBtn" aria-expanded="false" aria-controls="notesDock"></button>')}
$("lNotesBtn").onclick=()=>$("notesDock").hidden?dockOpen():dockClose();
function notesCount(){if(dockL){const n=notesOf(dockL).length;$("lNotesBtn").innerHTML=`<i aria-hidden="true">✎</i> Мои заметки${n?` <b class="num">${n}</b>`:""}`}}
function dockOpen(){$("notesDock").hidden=false;$("lNotesBtn").setAttribute("aria-expanded","true");renderDock(true);(mob.matches?$("nkClose"):$("nkNew")).focus({preventScroll:true})}
function dockClose(quiet){if($("notesDock").hidden)return;$("notesDock").hidden=true;$("lNotesBtn").setAttribute("aria-expanded","false");if(!quiet)$("lNotesBtn").focus({preventScroll:true})}
 
function dockLesson(id){const ch=dockL!==id;dockL=id;if(ch){nkAsk=null;$("nkErr").hidden=true}notesCount();if(!$("notesDock").hidden)renderDock(ch)}
function renderDock(fresh){
 if(!dockL||$("notesDock").hidden)return;const box=$("nkList"),top=box.scrollTop,a=lessonById(dockL),l=notesOf(dockL);
 $("nkTitle").textContent=a?a.l.title:"";
 box.innerHTML=l.length?l.map(n=>noteHTML(n)).join(""):'<li class="nk-0"><b>Здесь будут твои заметки</b>Запиши главную мысль, вопрос к себе или пример из жизни. Записи видны только тебе.</li>';
 $("nkPlus").innerHTML=D().drafts["n:"+dockL]?'+ Новая заметка <small>· черновик</small>':"+ Новая заметка";
 if(fresh){$("nkNew").value=D().drafts["n:"+dockL]||"";fitNew()}notesFit(box);box.scrollTop=fresh?box.scrollHeight:top}
const fitNew=()=>{const a=$("nkNew");a.style.height="auto";a.style.height=Math.max(76,Math.min(a.scrollHeight+4,innerHeight*.28))+"px"};
$("nkNew").oninput=()=>{$("nkErr").hidden=true;fitNew();draftSet("n:"+dockL,$("nkNew").value)};
$("nkAdd").onclick=()=>{const a=$("nkNew");if(!a.value.trim()){$("nkErr").hidden=false;a.focus();return}
 noteAdd(dockL,a.value);draftSet("n:"+dockL,"");a.value="";fitNew();notesSync();$("nkList").scrollTop=$("nkList").scrollHeight;a.focus({preventScroll:true});toast("Заметка добавлена")};
$("nkClose").onclick=()=>dockClose();
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("notesDock").hidden&&!document.querySelector(".dlg:not([hidden])")&&$("npanel").hidden&&$("umenu").hidden){dockClose();e.stopPropagation()}});
{const sv=showView;showView=function(v){if(v!=="lesson")dockClose(true);sv(v)}}

 
const cgOpen=new Set(),csShut=new Set();
function openJour(){showView("journal")}
renderJournal=function(){renderLec()};
$("cSearch").oninput=()=>renderLec();
function renderLec(){
 const q=normQ($("cSearch").value.trim()),m=new Map();
 D().lnotes.forEach(n=>{if(!m.has(n.lesson))m.set(n.lesson,[])});
 const secs=new Map();
 [...m.keys()].map(id=>({id,a:lessonById(id)})).sort((x,y)=>(x.a?x.a.s*1e3+x.a.i:1e6)-(y.a?y.a.s*1e3+y.a.i:1e6)).forEach(({id,a})=>{
  const name=a?a.l.title:"Лекция больше не в программе",all=notesOf(id),hit=!q||normQ(name).includes(q)?all:all.filter(n=>normQ(n.t).includes(q));
  if(!hit.length)return;const k=a?a.sec.title:"Другие лекции";if(!secs.has(k))secs.set(k,[]);secs.get(k).push({id,a,name,all,hit})});
 const GO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6.5 18.5 12 13 17.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 $("cGroups").innerHTML=secs.size?[...secs].map(([t,l])=>{const shut=!q&&csShut.has(t);return`<section class="cs${shut?" shut":""}"><button type="button" class="cs-h" data-sec="${esc(t)}" aria-expanded="${!shut}"><h3>${esc(t)}</h3><span>${notesN(l.reduce((x,g)=>x+g.all.length,0))}</span><i aria-hidden="true"></i></button>${shut?"":`<div class="cs-g">${l.map(g=>{
   const open=!!q||cgOpen.has(g.id)||g.all.some(n=>D().drafts["e:"+n.id]!==undefined),upd=g.all.reduce((x,n)=>n.upd>x?n.upd:x,""),last=g.all.find(n=>n.upd===upd);
   return`<article class="cg${open?" open":""}" data-l="${g.id}"><span class="cg-n">${g.a?g.a.i:"—"}</span><div class="cg-b"><button type="button" class="cg-t" data-o aria-expanded="${open}">${hl(g.name,q)}</button>
    ${open?"":`<p class="cg-p">${esc(last.t)}</p>`}<p class="cg-m">${notesN(g.all.length)} · изменено ${fmtDT(upd)}${q&&g.hit.length<g.all.length?` · найдено: ${g.hit.length}`:""}</p>
    ${open?`<ul class="nk-l">${g.hit.map(n=>noteHTML(n,q)).join("")}</ul>`:""}</div>${g.a?`<button type="button" class="cg-go" data-go aria-label="Перейти к лекции" title="Перейти к лекции">${GO}</button>`:""}</article>`}).join("")}</div>`}</section>`}).join("")
  :`<div class="emptyq"><b>${q?"Ничего не нашлось":"Конспектов пока нет"}</b>${q?"Попробуй другое слово.":"Открой любую лекцию и нажми «Мои заметки»."}</div>`;
 notesFit($("cGroups"))}
$("cGroups").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.hasAttribute("data-sec")){if($("cSearch").value.trim())return;const t=b.dataset.sec;csShut.has(t)?csShut.delete(t):csShut.add(t);renderLec();const x=[...$("cGroups").querySelectorAll("[data-sec]")].find(y=>y.dataset.sec===t);if(x)x.focus();return}
 const g=e.target.closest(".cg");if(!g)return;const id=g.dataset.l;
 if(b.hasAttribute("data-go")){const a=lessonById(id);openLesson(a.s,a.i)}
 else if(b.hasAttribute("data-o")){if($("cSearch").value.trim())return;if(g.classList.contains("open")){if(!mob.matches&&D().lnotes.some(n=>n.lesson===id&&(x=>x!==undefined&&x!==n.t)(D().drafts["e:"+n.id]))){toast("Сначала сохрани или отмени правку");return}cgOpen.delete(id);D().lnotes.forEach(n=>{if(n.lesson===id&&D().drafts["e:"+n.id]===n.t)delete D().drafts["e:"+n.id]})}else cgOpen.add(id);
  renderLec();const x=$("cGroups").querySelector(`[data-l="${id}"] [data-o]`);if(x)x.focus()}});
addEventListener("resize",()=>{if(S){if(!$("notesDock").hidden)notesFit($("nkList"));else if(!$("jLec").hidden)notesFit($("cGroups"))}});



let ne=null;
$("nkPlus").onclick=()=>neOpen("n:"+dockL);
function neOpen(k){const id=k.slice(2),n=k[0]==="e"&&D().lnotes.find(x=>x.id===id);if(k[0]==="e"&&!n)return;
 ne={k,base:n?n.t:"",lesson:n?n.lesson:id,id:n&&id};$("neH").textContent=n?"Заметка":"Новая заметка";$("neText").value=D().drafts[k]??ne.base;$("neErr").hidden=true;
 $("nkEd").hidden=false;document.documentElement.classList.add("ne-on");$("neText").scrollTop=0;vvFit();
 if(window.visualViewport){visualViewport.addEventListener("resize",vvFit);visualViewport.addEventListener("scroll",vvFit)}addEventListener("resize",vvFit);
 history.pushState({...(history.state||{}),ne:1},"")}
 
function neShut(){if(!ne)return;const {k,id}=ne;ne=null;$("neText").blur();$("nkEd").hidden=true;document.documentElement.classList.remove("ne-on");
 if(window.visualViewport){visualViewport.removeEventListener("resize",vvFit);visualViewport.removeEventListener("scroll",vvFit)}removeEventListener("resize",vvFit);
 notesSync();const b=id?document.querySelector(($("notesDock").hidden?"#cGroups ":"#nkList ")+`[data-n="${id}"] [data-e]`):$("notesDock").hidden?null:$("nkPlus");if(b)b.focus({preventScroll:true});return k}
 
function nePop(){if(!ne)return false;const k=neShut();if(D().drafts[k]!==undefined)toast("Черновик сохранён");return true}
const neBack=()=>{if(history.state&&history.state.ne)history.back();else nePop()};
$("neBack").onclick=neBack;
$("neText").oninput=()=>{if(!ne)return;const v=$("neText").value;$("neErr").hidden=true;if(v===ne.base||!v.trim()&&!ne.id)delete D().drafts[ne.k];else D().drafts[ne.k]=v;persist()};
$("neSave").onclick=()=>{if(!ne)return;const v=$("neText").value;if(!v.trim()){$("neErr").hidden=false;return}
 const nw=!ne.id;if(nw){noteAdd(ne.lesson,v);delete D().drafts[ne.k];persist()}else noteSet(ne.id,v);
 neBack();if(nw&&!$("notesDock").hidden)$("nkList").scrollTop=$("nkList").scrollHeight;toast(nw?"Заметка добавлена":"Заметка сохранена")};
document.addEventListener("keydown",e=>{if(!ne)return;if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();neBack()}else if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();$("neSave").click()}},true);
 
function vvFit(){if(!ne)return;const v=window.visualViewport,el=$("nkEd"),h=v?v.height:innerHeight;
 el.style.top=(v?v.offsetTop:0)+"px";el.style.height=h+"px";el.classList.toggle("kb",h<innerHeight-120);
 const a=$("neText");if(document.activeElement===a)caretShow(a)}
 
function caretShow(a){const c=getComputedStyle(a),m=document.createElement("div");
 for(const p of["fontFamily","fontSize","lineHeight","letterSpacing","paddingTop","paddingLeft","paddingRight","borderLeftWidth","borderRightWidth","boxSizing"])m.style[p]=c[p];
 Object.assign(m.style,{position:"absolute",visibility:"hidden",whiteSpace:"pre-wrap",overflowWrap:"break-word",width:a.clientWidth+"px",top:0,left:0});
 m.textContent=a.value.slice(0,a.selectionEnd);const s=document.createElement("span");s.textContent="\u200b";m.append(s);document.body.append(m);
 const y=s.offsetTop,lh=parseFloat(c.lineHeight)||22;m.remove();
 if(y+lh*1.5>a.scrollTop+a.clientHeight)a.scrollTop=y+lh*1.5-a.clientHeight;else if(y<a.scrollTop)a.scrollTop=Math.max(0,y-lh*.5)}
