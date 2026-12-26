window.DELSOL_KEEP_OLD=true;
const demoBox=(kind,P="delsol-test:")=>({getItem:k=>window[kind].getItem(P+k),setItem:(k,v)=>window[kind].setItem(P+k,v),removeItem:k=>window[kind].removeItem(P+k),
 clear:()=>Object.keys(window[kind]).filter(k=>k.startsWith(P)).forEach(k=>window[kind].removeItem(k)),keys:()=>Object.keys(window[kind]).filter(k=>k.startsWith(P)).map(k=>k.slice(P.length))});
window.demoStore=demoBox("localStorage");window.demoSession=demoBox("sessionStorage");
 
window.__NO_SB=true;window.__PAL2=true;
const SB_URL="",SB_KEY="";
 
["SpeechRecognition","webkitSpeechRecognition"].forEach(k=>Object.defineProperty(window,k,{value:undefined,configurable:true,writable:true}));
document.documentElement.classList.add("dm");
