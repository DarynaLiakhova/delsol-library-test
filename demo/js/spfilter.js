{const f=$("spFilter"),p=document.createElement("i");
 p.className="seg-pill";p.setAttribute("aria-hidden","true");p.style.background=getComputedStyle(f.querySelector("button[aria-pressed=true]")||f.querySelector("button")).backgroundColor;
 f.prepend(p);f.classList.add("dm-pill");
  
 const place=anim=>{const b=f.querySelector("button[aria-pressed=true]");if(!b||!b.offsetWidth)return;
  if(!anim)p.classList.add("now");
  Object.assign(p.style,{transform:`translateX(${b.offsetLeft}px)`,width:b.offsetWidth+"px",top:b.offsetTop+"px",height:b.offsetHeight+"px",opacity:1});
  if(!anim){void p.offsetWidth;p.classList.remove("now")}};
 new MutationObserver(()=>place(true)).observe(f,{subtree:true,attributes:true,attributeFilter:["aria-pressed"]});
 const ro=new ResizeObserver(()=>place(false));ro.observe(f);f.querySelectorAll("button").forEach(b=>ro.observe(b));
 place(false)}
