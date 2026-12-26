function vLen(a){
 const saved=+a.dataset.dur||0,file=isFinite(a.duration)&&a.duration>0?a.duration:0,t=a.currentTime||0;
 let L=Math.max(a._len||0,saved||file);
 if(L&&!a.ended)L=Math.max(L,t/.95);
 a._len=L;return L}
function vRealDur(b){return new Promise(ok=>{
 const C=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!C||!b||!b.arrayBuffer)return ok(0);
 let done=false;const fin=d=>{if(done)return;done=true;clearTimeout(t);ok(d&&isFinite(d.duration)&&d.duration>0?Math.max(1,Math.round(d.duration)):0)};
 const t=setTimeout(()=>fin(null),8000);
 b.arrayBuffer().then(buf=>{const ctx=new C(1,1,44100),p=ctx.decodeAudioData(buf,fin,()=>fin(null));if(p&&p.catch)p.catch(()=>fin(null))}).catch(()=>fin(null))})}
function vClip(a,v){
 if(!a||!(a.hasAttribute("controls")||a.dataset.vclip))return;
 a.dataset.vclip="1";a.removeAttribute("controls");a.hidden=true;
 let box=a.nextElementSibling&&a.nextElementSibling.classList.contains("dm-vclip")?a.nextElementSibling:null;
 if(!v||!v.src){if(box)box.remove();return}
 if(!box){box=document.createElement("div");box.className="dm-vclip";a.after(box)}
 box.innerHTML=voiceMsg({voice:v})}
