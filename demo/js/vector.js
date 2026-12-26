const VEC_T="Твой вектор знаний",VEC_D="Какую тему ты хотела бы изучить глубже? Поделись своими вопросами и идеями. Возможно, именно твоё предложение станет основой нового материала библиотеки.";
const IDEA_ST={sent:"Предложено",review:"На рассмотрении",plan:"В планах",prep:"В подготовке",pub:"Опубликовано"};
const ideas=()=>{const d=D();if(!d.ideas)d.ideas=[];return d.ideas};
const vecBlock=()=>`<section id="dmVector" class="dm-vec"><span class="dm-vec-mark" aria-hidden="true">✦</span><h2>${VEC_T}</h2><p>${VEC_D}</p><button type="button" class="btn" data-vec>Предложить тему</button></section>`;

function openVec(){
 $("vecBody").innerHTML=`<textarea id="vecText" class="dm-vecta" rows="7" maxlength="2000" aria-labelledby="vecT" placeholder="Мне хотелось бы подробнее разобраться в…"></textarea>
  <p class="ferr" id="vecErr" role="alert" hidden>Напиши, какую тему тебе хотелось бы изучить.</p><div class="drow"><button class="btn" id="vecSend" type="button">Отправить предложение</button></div>`;
 openD("vecDlg");$("vecText").focus();$("vecText").addEventListener("input",()=>{$("vecErr").hidden=true});
 $("vecSend").onclick=()=>{const t=$("vecText").value.trim();if(!t){$("vecErr").hidden=false;$("vecText").focus();return}
  ideas().unshift({id:"i"+Date.now(),text:t,status:"sent",at:new Date().toISOString()});persist();
  $("vecBody").innerHTML=`<div class="dm-vecok" role="status"><span class="dm-vec-mark" aria-hidden="true">✦</span><p>Спасибо! Твоё предложение помогает развивать библиотеку.</p>
   <div class="drow"><button class="btn ghost" id="vecMine" type="button">Мои предложения</button><button class="btn" type="button" data-x="vecDlg">Закрыть</button></div></div>`;
  $("vecMine").onclick=()=>{closeD("vecDlg");openCab("ideas")};$("vecMine").focus();
  if(cabTab==="ideas"&&!$("v-profile").hidden)renderProfile()}}
document.addEventListener("click",e=>{if(e.target.closest("[data-vec]"))openVec()});

 
const VEC_NARROW=matchMedia("(max-width:1100px)");
function vecPlace(){const b=$("dmVecSide"),side=document.querySelector("#v-path .side");if(!b||!side)return;if(VEC_NARROW.matches)$("panel").after(b);else side.appendChild(b)}
VEC_NARROW.addEventListener("change",vecPlace);
{const rp=renderPanel;renderPanel=function(n){rp(n);const side=document.querySelector("#v-path .side");if(!side)return;let b=$("dmVecSide");
 if(!b){b=document.createElement("section");b.id="dmVecSide";b.className="dm-vecside";b.innerHTML=`<h3>${VEC_T}</h3><p>${VEC_D}</p><button type="button" class="btn sm" data-vec>Предложить тему</button>`;side.appendChild(b)}
 vecPlace();b.hidden=n!==7}}

 
CABS.push(["ideas","Мои предложения"]);
CAB.ideas=()=>{const l=ideas();return `<div class="dm-cab2 dm-one">${card("",`<div class="lab"><i></i>${VEC_T}</div><h3>Мои предложения</h3><p>Темы, которые ты предложила для новых материалов, и что с ними сейчас.</p>
  <div class="drow"><button class="btn" id="ideaNew" type="button">Предложить тему</button></div>
  ${l.length?`<ul class="dm-ideas" id="ideaList">${l.map(x=>{const m=x.mat&&D_FRESH.findIndex(f=>f.id===x.mat);return `<li><time datetime="${x.at}">${fmt(x.at)}</time><p>${esc(x.text)}</p><span class="idea-st st-${x.status}">${IDEA_ST[x.status]}</span>${m>=0&&x.status==="pub"?`<button type="button" class="link" data-mat="${m+1}">Открыть материал «${esc(D_FRESH[m].t)}»</button>`:""}</li>`}).join("")}</ul>`
   :`<div class="emptyq" id="ideaList"><b>Предложений пока нет</b>Расскажи, что тебе хотелось бы изучить глубже.</div>`}`)}</div>`};
CABB.ideas=()=>{$("ideaNew").onclick=openVec;$("cabBody").querySelectorAll("[data-mat]").forEach(b=>b.onclick=()=>openLesson(7,+b.dataset.mat))};
