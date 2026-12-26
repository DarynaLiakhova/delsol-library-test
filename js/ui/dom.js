const $=id=>document.getElementById(id);
 
const esc=t=>String(t??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let tt;function toast(m){const t=$("toast");t.textContent=m;t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),2800)}
const safeUrl=u=>/^https?:\/\//i.test(u||"")?u:"";
 
function kinoEmbed(v){if(!v)return null;const m=String(v).trim().match(/https?:\/\/kinescope\.io\/(?:embed\/)?([A-Za-z0-9]{8,})/);return m?"https://kinescope.io/embed/"+m[1]:null;}
