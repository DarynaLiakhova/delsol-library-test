const CLIP="demo/assets/video/lesson.mp4",POSTER="demo/assets/video/lesson.webp";
const tm=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s/60)%60,x=String(s%60).padStart(2,"0");return h?`${h}:${String(m).padStart(2,"0")}:${x}`:`${m}:${x}`};
let PLAY=null;
function stopVideo(){if(!PLAY)return;const p=PLAY;PLAY=null;p.stop()}
function mountVideo(box,o){
 stopVideo();box.classList.add("dmp");
 const kino=kinoEmbed(o.video);
 if(kino){box.innerHTML=`<iframe class="kplayer" src="${esc(kino)}" title="${esc(o.title)}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>`;PLAY={stop(){box.innerHTML=""}};return}
 let own=!!o.video;  
 box.innerHTML=`<video playsinline preload="metadata" poster="${esc(o.poster||POSTER)}"></video><div class="dmp-title">${esc(o.title)}</div><button type="button" class="dmp-big" aria-label="Смотреть"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z" fill="currentColor"/></svg></button>
  <div class="dmp-ctl"><button type="button" class="dmp-play" aria-label="Смотреть"></button><div class="dmp-bar" role="slider" tabindex="0" aria-label="Перемотка" aria-valuemin="0" aria-valuemax="100"><i></i></div><span class="dmp-time num"></span><button type="button" class="dmp-rate" aria-label="Скорость">1×</button><button type="button" class="dmp-vol" aria-label="Звук"></button><button type="button" class="dmp-full" aria-label="На весь экран"></button></div>`;
 const q=c=>box.querySelector(c),v=q("video"),I=p=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
 q(".dmp-full").innerHTML=I("M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5");
 let len=(o.min||1)*60,pos=o.key&&S?(D().pos[o.key]||0)*len:0,last=0,timer=null,saved=0,early=pos<10;  
 const dur=()=>own&&isFinite(v.duration)&&v.duration?v.duration:len;
 const save=()=>{if(!o.key||!S||demoResetting)return;watch(o.key,pos,dur());saved=Date.now()};  
 const draw=()=>{const k=Math.min(100,pos/dur()*100);q(".dmp-bar i").style.width=k+"%";q(".dmp-bar").setAttribute("aria-valuenow",Math.round(k));q(".dmp-time").textContent=`${tm(pos)} / ${tm(dur())}`;
  box.classList.toggle("on",!v.paused);const l=v.paused?"Смотреть":"Пауза";if(q(".dmp-play").getAttribute("aria-label")!==l||!q(".dmp-play").innerHTML){q(".dmp-play").setAttribute("aria-label",l);q(".dmp-play").innerHTML=v.paused?'<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>':'<svg viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>'}
  q(".dmp-vol").innerHTML=I(v.muted?"M4 10v4h3l5 4V6L7 10zM16 10l4 4M20 10l-4 4":"M4 10v4h3l5 4V6L7 10zM15.5 9.5a4 4 0 0 1 0 5M18 7a8 8 0 0 1 0 10")};
 const tick=()=>{const n=performance.now();if(!v.paused){if(own)pos=v.currentTime;else pos=Math.min(len,pos+(n-last)/1000*v.playbackRate);if(pos>=dur()){v.pause();pos=dur()}if(Date.now()-saved>5000||(early&&pos>=10)){early=pos<10;save()}}last=n;draw()};
 const seek=t=>{pos=Math.max(0,Math.min(dur(),t));if(v.duration)v.currentTime=own?pos:pos%v.duration;draw();save()};
 const toggle=()=>{if(!v.paused)return v.pause();if(pos>=dur()-.5)seek(0);const p=v.play();if(p)p.catch(()=>{})};
 const src=()=>{v.loop=!own;v.src=own?o.video:CLIP};
 v.onerror=()=>{if(own){console.warn("Видео не открылось, показан демонстрационный ролик: "+o.video);own=false;src()}};
 v.onloadedmetadata=()=>{if(own)pos=o.key&&S?(D().pos[o.key]||0)*v.duration:pos;if(pos)v.currentTime=own?pos:pos%v.duration;draw()};
 v.onplay=()=>{last=performance.now();clearInterval(timer);timer=setInterval(tick,200);draw()};v.onpause=()=>{clearInterval(timer);tick();save()};
 v.onclick=q(".dmp-big").onclick=q(".dmp-play").onclick=toggle;
 const bar=q(".dmp-bar"),at=e=>{const r=bar.getBoundingClientRect();seek((e.clientX-r.left)/r.width*dur())};
 bar.onpointerdown=e=>{at(e);try{bar.setPointerCapture(e.pointerId)}catch(_){}bar.onpointermove=at};bar.onpointerup=bar.onpointercancel=()=>{bar.onpointermove=null};
 bar.onkeydown=e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();seek(pos+(e.key==="ArrowRight"?10:-10))}};
 q(".dmp-rate").onclick=()=>{const R=[1,1.25,1.5,2],r=R[(R.indexOf(v.playbackRate)+1)%4];v.playbackRate=r;q(".dmp-rate").textContent=String(r).replace(".",",")+"×"};
 q(".dmp-vol").onclick=()=>{v.muted=!v.muted;draw()};
 q(".dmp-full").onclick=()=>document.fullscreenElement?document.exitFullscreen():box.requestFullscreen&&box.requestFullscreen();
  
 box.tabIndex=-1;box.onclick=e=>{if(e.detail&&e.target.closest("button,video"))box.focus({preventScroll:true})};
 box.onkeydown=e=>{if(e.key===" "&&!e.target.closest("button")){e.preventDefault();toggle()}};
 src();draw();
  
 const reset=()=>{pos=0;early=true;v.pause();if(v.duration)v.currentTime=0;draw()};
 PLAY={toggle,reset,stop(){clearInterval(timer);if(!v.paused||pos)save();v.onpause=v.onerror=null;v.pause();v.removeAttribute("src");v.load();box.innerHTML=""}}}
addEventListener("pagehide",()=>{if(PLAY&&!demoResetting)PLAY.stop()});
 
$("player").innerHTML="";
stopPlayer=stopVideo;
