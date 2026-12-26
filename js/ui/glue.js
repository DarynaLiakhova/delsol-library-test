function rErr(e){const c=e&&e.code||"x";if(rWarned[c])return;rWarned[c]=1;setTimeout(()=>delete rWarned[c],20000);
 console.warn("server",e);
 toast(c==="gone"||/работа удалена/.test(e&&e.message||"")?"Эту работу уже удалили — изменения в ней не сохранены":/^UPDATE: /.test(e&&e.message||"")?"Вышла новая версия платформы — обнови страницу, чтобы сохранять изменения":c==="kept"?"Не удалено: запись успели изменить на другом устройстве или у Лены. Посмотри её и удали ещё раз, если нужно":/^P(0-4|1-2): /.test(e&&e.message||"")?e.message.slice(6).replace(/^./,s=>s.toUpperCase()):c==="clash"?"Работа не сохранилась: её номер уже занят другой работой. Обнови страницу и отправь её снова":c==="42501"||e.status===401||e.status===403?"Не получилось сохранить: нет прав. Выйди и войди снова":e.status===413?"Файл слишком большой":"Связь с сервером пропала, изменения могут не сохраниться. Проверь интернет")}
function rRebind(){
 if(role==="student"&&S){const u=DB.users[S.id];if(!u)return;S=u;cur=curOf(u);notes=u.notes||(u.notes={});spreads=u.spreads;got=gotOf(u);FREE=noPay(u);document.body.classList.toggle("free",FREE)}
 if(chatU){const u=DB.users[chatU.id];chatU=u||null;
  if(pcMode){if(!chatU&&!$("vdlg").hidden){$("vdlg").hidden=true;pcMode=false}}
  else{chatS=u?u.spreads.find(x=>x.id===(chatS&&chatS.id))||null:null;if(!chatS&&!$("vdlg").hidden){$("vdlg").hidden=true}}}
 if(xU)xU=DB.users[xU.id]||null;
 if(!role)return;
 if(pressHeld()){if(!rDrawPend){rDrawPend=++rDrawN;const n=rDrawN;setTimeout(()=>{if(rDrawPend===n){rDrawPend=0;rDraw()}},10000)}return}
 rDrawPend=0;rDraw();
}
function rDraw(){if(!role)return;keepComp(()=>{try{refresh();if(!$("vdlg").hidden&&!(RC&&RC.active()))chatUpdate()}catch(e){console.warn(e)}})}


const rHeld=new Set();let rHeldAt=0,rDrawPend=0,rDrawN=0;
function pressHeld(){return rHeld.size>0&&Date.now()-rHeldAt<10000}
rPollHold=pressHeld;
function rAfterPress(){if(rHeld.size)return;if(rDrawPend){rDrawPend=0;rDraw()}if(rPollPend){rPollPend=false;rPoll()}}
addEventListener("pointerdown",e=>{rHeld.add(e.pointerId);rHeldAt=Date.now()},true);
 
addEventListener("pointerup",e=>{rHeld.delete(e.pointerId);if(rHeld.size||!(rDrawPend||rPollPend))return;
 if(e.pointerType==="mouse"){setTimeout(rAfterPress,0);return}
 let done=false;const go=()=>{if(done)return;done=true;removeEventListener("click",go,true);setTimeout(rAfterPress,0)};addEventListener("click",go,true);setTimeout(go,350)},true);
addEventListener("pointercancel",e=>{rHeld.delete(e.pointerId);if(!rHeld.size&&(rDrawPend||rPollPend))setTimeout(rAfterPress,0)},true);
addEventListener("blur",()=>{rHeld.clear();if(rDrawPend||rPollPend)setTimeout(rAfterPress,0)});
 
addEventListener("online",()=>{if(ME){rPoll();rPush()}});
function startPoll(){clearInterval(pollT);pollT=setInterval(()=>{if(!document.hidden||Date.now()%30000<4000)rPoll()},4000)}
const ov=on=>{$("syncOv").hidden=!on};
async function afterAuth(user,opts){
  
 if(!(await authGate(user,opts||{})))return;
 ME=user.id;ov(true);
 try{
  IS_M=await sb.isMaster().catch(()=>false);
  await rLoadAll();remoteReady=true;rApply();
  if(IS_M){rPush();startPoll();loginMaster();ov(false);return}
  let u=DB.users[ME];
  if(!u){const nm0=(opts&&opts.name)||(user.user_metadata&&user.user_metadata.name),nm=nameOk(nm0)?normName(nm0):user.email.split("@")[0];
   u=mkU(ME,nm,user.email,1,1,[],null,0,0,{});delete u.pass;DB.users[ME]=u;
   notify("master",`Новая регистрация: ${nm}`,{type:"student",u:ME});rPush()}
  startPoll();ov(false);
  if(opts&&opts.fresh){loginStudent(u);$("wTitle").innerHTML=`Добро пожаловать, <em>${esc(u.name)}</em>`;if(FREE){showView("path")}else showView("welcome")}
  else{loginStudent(u);showView(HOMEV());const un=myNotifs().filter(n=>!n.read).length;toast(un?`С возвращением, ${u.name}. Новых уведомлений: ${un}`:`С возвращением, ${u.name}`);if(u.reward)setTimeout(showPendingReward,500)}
 }catch(e){ov(false);rErr(e);if(e&&e.status===401){sbSave(null);ME=null}}
}


addEventListener("beforeunload",e=>{if(unsaved()){e.preventDefault();e.returnValue=""}});
rFixHooks.push(()=>toast("Сервер не принял часть изменений в переписке — показываю то, что сохранено"));
const NOT_SENT="Пока не отправлено: нет связи с сервером. Не закрывай страницу — отправлю сама, как только связь появится";
 
rConflictHooks.push((p,mine)=>toast(`Сообщение уже изменили на другом устройстве — твоя правка не сохранена: «${String(mine.del?"(удаление)":mine.t||"").slice(0,80)}»`));
