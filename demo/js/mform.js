const MF_NARROW=matchMedia("(max-width:700px)"),MF_TOUCH=matchMedia("(pointer:coarse)");  
const MF={fTitle:{new:"Новый расклад",edit:"Изменить расклад",prac:"Практика"},qTitle:"Вопрос Лене",
 cam:"Сфотографировать",gal:"Из галереи",repl:"Заменить",del:"Убрать",noDesc:"Напишите свою трактовку или запишите её голосом.",tap:"Нажмите, чтобы добавить фото расклада",
 short:{fSend:"Отправить Лене",fSave:"Сохранить",qSend:"Отправить"}};  
const MF_DLG=["fdlg","qdlg"],MF_GROW=["fQ","fBg","fCards","fDesc","qT"],MF_ONE=["fQ","fCards"];
const mfOpen=()=>MF_DLG.map($).find(d=>d&&!d.hidden)||null;
const mfVV=()=>{const v=window.visualViewport;return v?{h:v.height,top:v.offsetTop||0,w:v.width}:{h:innerHeight,top:0,w:innerWidth}};
const mfBody=d=>d&&d.querySelector(".mf-body");

 
function mfWrap(d){const box=d.querySelector(".dbox"),kids=[...box.children],head=kids[0];head.classList.add("mf-head");
 const body=document.createElement("div");body.className="mf-body";const foot=document.createElement("div");foot.className="mf-foot";
 kids.slice(1).forEach(k=>(k.id==="fLock"||k.id==="qLock"||k.classList.contains("drow")?foot:body).appendChild(k));box.append(body,foot);
 const t=head.querySelector("h3");if(t)t.tabIndex=-1}
MF_DLG.forEach(id=>$(id)&&mfWrap($(id)));
 
$("fPhoto").insertAdjacentHTML("afterend",`<div class="mf-photo"><input type="file" id="fCam" accept="image/*" capture="environment" hidden>
 <div class="mf-add"><button type="button" class="btn ghost" id="fCamBtn">${MF.cam}</button><button type="button" class="btn ghost" id="fGalBtn">${MF.gal}</button></div>
 <div class="mf-has"><button type="button" class="btn ghost" id="fRepl">${MF.repl}</button><button type="button" class="btn ghost" id="fDelPh">${MF.del}</button></div></div>`);
$("fCam").onchange=e=>{const h=$("fPhoto").onchange;if(h)h.call($("fPhoto"),e)};
const mfPick=id=>{const i=$(id);i.value="";i.click()};
$("fCamBtn").onclick=()=>mfPick("fCam");$("fGalBtn").onclick=$("fRepl").onclick=()=>mfPick("fPhoto");
$("fDelPh").onclick=()=>{fImg=null;const p=$("fPrev");p.hidden=true;p.removeAttribute("src");$("dropTxt").hidden=false;$("fPhoto").value="";$("fCam").value="";if(typeof fExtraSave==="function")fExtraSave();$("fGalBtn").focus({preventScroll:true})};
if(MF_TOUCH.matches)$("dropTxt").textContent=MF.tap;  

 
function mfSwap(id,ta){const o=$(id);if(!o||(o.tagName==="TEXTAREA")===ta)return;const n=document.createElement(ta?"textarea":"input");
 for(const a of o.attributes)if(!["rows","data-mf-one","style"].includes(a.name))n.setAttribute(a.name,a.value);
 if(ta){n.rows=1;n.dataset.mfOne="1"}n.value=o.value;const f=document.activeElement===o;o.replaceWith(n);if(f)n.focus({preventScroll:true})}
const mfSwapAll=()=>MF_ONE.forEach(id=>mfSwap(id,MF_NARROW.matches));
document.addEventListener("keydown",e=>{const t=e.target;if(t&&t.dataset&&t.dataset.mfOne&&e.key==="Enter"&&!e.isComposing)e.preventDefault()},true);
function mfGrow(el){if(!el||el.tagName!=="TEXTAREA")return;if(!MF_NARROW.matches){el.style.height="";el.style.overflowY="";return}
 if(el.dataset.mfOne&&/\n/.test(el.value))el.value=el.value.replace(/\s*\n+\s*/g," ");
 const cs=getComputedStyle(el);let max=Math.round(innerHeight*.4);
 const d=el.closest(".dlg"),bd=mfBody(d);if(d&&bd&&d.classList.contains("mf-kb")){const f=el.closest(".fld"),lab=f&&f.querySelector("label,.flab,.fld-h"),bs=getComputedStyle(bd);
  max=Math.min(max,Math.floor(bd.clientHeight-parseFloat(bs.paddingTop)-parseFloat(bs.paddingBottom)-(lab?lab.getBoundingClientRect().height+8:0)-4))}
 max=Math.max(max,48);el.style.height="auto";
 const b=cs.boxSizing==="border-box"?parseFloat(cs.borderTopWidth)+parseFloat(cs.borderBottomWidth):-(parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom)),h=el.scrollHeight+b;
 el.style.height=Math.min(h,max)+"px";el.style.overflowY=h>max+1?"auto":"hidden";
 if(h>max+1&&document.activeElement===el&&el.selectionEnd===el.value.length)el.scrollTop=el.scrollHeight}  
const mfGrowAll=()=>MF_GROW.forEach(id=>mfGrow($(id)));
document.addEventListener("input",e=>{if(e.target&&MF_GROW.includes(e.target.id))mfGrow(e.target)});

 
let mfBase=mfVV().h,mfW=mfVV().w;
function mfFit(){const v=mfVV();if(Math.abs(v.w-mfW)>40){mfW=v.w;mfBase=v.h}const kbNow=mfBase-v.h>120;if(!kbNow)mfBase=Math.max(mfBase,v.h);
 MF_DLG.forEach(id=>{const d=$(id);if(!d)return;const on=d===mfOpen()&&MF_NARROW.matches;
  if(on){d.style.setProperty("--mf-h",v.h+"px");d.style.setProperty("--mf-top",v.top+"px")}else{d.style.removeProperty("--mf-h");d.style.removeProperty("--mf-top")}
  const was=d.classList.contains("mf-kb");d.classList.toggle("mf-kb",on&&kbNow);if(was!==(on&&kbNow)){mfLabels(on&&kbNow);mfGrowAll()}});
 if(kbNow)mfShow(document.activeElement)}
 
function mfLabels(on){for(const [id,t] of Object.entries(MF.short)){const b=$(id);if(!b)continue;
 if(on){if(b.dataset.mfShort!=="1"){b.dataset.mfFull=b.textContent;b.textContent=t;b.dataset.mfShort="1"}}else if(b.dataset.mfShort==="1"){b.textContent=b.dataset.mfFull;b.dataset.mfShort=""}}}
 
MF_DLG.forEach(id=>{const f=$(id)&&$(id).querySelector(".mf-foot");if(f)f.addEventListener("mousedown",e=>{if($(id).classList.contains("mf-kb")&&e.target.closest("button"))e.preventDefault()})});
 
function mfShow(el,extra){const d=mfOpen(),b=mfBody(d);if(!b||!el||!b.contains(el)||!MF_NARROW.matches)return;
 const f=el.closest(".fld")||el,nx=f.nextElementSibling;if(!extra&&nx&&nx.classList.contains("ferr")&&!nx.hidden)extra=nx;  
 const br=b.getBoundingClientRect(),top=f.getBoundingClientRect().top,bot=(extra||el).getBoundingClientRect().bottom,pad=8;
 if(top<br.top+pad)b.scrollTop-=br.top+pad-top;else if(bot>br.bottom-pad)b.scrollTop+=Math.min(bot-br.bottom+pad,top-br.top-pad)}
if(window.visualViewport){visualViewport.addEventListener("resize",mfFit);visualViewport.addEventListener("scroll",mfFit)}
addEventListener("resize",mfFit);
document.addEventListener("focusin",e=>{if(mfOpen()&&MF_NARROW.matches)setTimeout(()=>{mfFit();if(mfOpen()&&$(mfOpen().id).classList.contains("mf-kb"))mfShow(e.target)},60)});
document.addEventListener("focusout",()=>setTimeout(mfFit,120));
 
document.addEventListener("input",e=>{const d=mfOpen();if(d&&d.classList.contains("mf-kb")&&MF_GROW.includes(e.target.id))requestAnimationFrame(()=>mfShow(e.target))});
MF_NARROW.addEventListener("change",()=>{mfSwapAll();mfTitles();mfGrowAll();mfFit()});

 
function mfTitles(){const n=MF_NARROW.matches,f=$("fTitle"),q=$("qTitle");
 if(!f.dataset.desk)f.dataset.desk=f.textContent;if(!q.dataset.desk)q.dataset.desk=q.textContent;
 const pr=typeof fPrac!=="undefined"&&fPrac;f.textContent=n?MF.fTitle[pr?"prac":editId?"edit":"new"]:f.dataset.desk;q.textContent=n?MF.qTitle:q.dataset.desk}
 
function mfQuiet(ids,fn){if(!MF_TOUCH.matches)return fn();const els=ids.map($).filter(Boolean);els.forEach(e=>{e.focus=()=>{}});try{return fn()}finally{els.forEach(e=>{delete e.focus})}}
function mfOpened(d,title){mfFit();const b=mfBody(d);if(b)b.scrollTop=0;d.querySelector(".dbox").scrollTop=0;mfGrowAll();
 if(MF_TOUCH.matches){const a=document.activeElement;if(a&&d.contains(a)&&/^(INPUT|TEXTAREA)$/.test(a.tagName))a.blur();$(title).focus({preventScroll:true})}
 requestAnimationFrame(()=>{mfGrowAll();if(b)b.scrollTop=0})}
 
const mfErrHome=$("fDraft");
{const old=openForm;openForm=function(){mfSwapAll();mfLabels(false);mfErrHome.after($("fErr"));const r=mfQuiet(MF_GROW,()=>old.apply(this,arguments));
  $("fTitle").dataset.desk=$("fTitle").textContent;mfTitles();mfOpened($("fdlg"),"fTitle");return r}}
{const old=openQ;openQ=function(){mfLabels(false);const r=mfQuiet(["qT"],()=>old.apply(this,arguments));mfTitles();mfOpened($("qdlg"),"qTitle");return r}}
{const old=submitSp;submitSp=function(){const r=old.apply(this,arguments),e=$("fErr");if($("fdlg").hidden||e.hidden)return r;
  const desc=!!$("fDesc").value.trim()||!!(RF&&RF.voice),rec=RF&&RF.active(),pr=typeof fPrac!=="undefined"&&fPrac;
  if(pr&&!desc&&!rec)e.textContent=MF.noDesc;  
  if(MF_NARROW.matches){const at=rec?$("fDesc"):!pr&&!$("fQ").value.trim()?$("fQ"):!desc?$("fDesc"):null;if(at){const f=at.closest(".fld")||at;f.after(e);
   if($("fdlg").classList.contains("mf-kb")&&document.activeElement!==at&&!rec)at.focus({preventScroll:true});  
   mfShow(at,e);setTimeout(()=>mfShow(at,e),150)}else mfShow(e)}
  return r}}
{const b=$("qSend"),old=b.onclick;b.onclick=function(){const r=old&&old.apply(this,arguments),e=$("qErr");if(!$("qdlg").hidden&&!e.hidden&&MF_NARROW.matches)mfShow($("qT"),e);return r}}
 
["fRec","qRec"].forEach(id=>{const r=$(id);if(r)new MutationObserver(()=>{if(!r.hidden&&MF_NARROW.matches)requestAnimationFrame(()=>mfShow(r))}).observe(r,{attributes:true,attributeFilter:["hidden"]})});
mfSwapAll();
