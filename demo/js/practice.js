all.forEach((c,i)=>{c.t=D_CARDS[i][0]});
pool.length=0;D_CARDS.slice(0,22).forEach(c=>pool.push([c[0],c[1]]));
const SUITS=[["all","Все 78"],["major","Старшие арканы"],["w","Жезлы"],["c","Кубки"],["s","Мечи"],["p","Пентакли"]];
const suitOf=i=>i<22?"major":"wcsp"[Math.floor((i-22)/14)];
const EL={w:"M12 4 21 20H3z",c:"M12 20 3 4h18z",s:"M12 4 21 20H3zM6.5 14h11",p:"M12 20 3 4h18zM6.5 10h11"};
const emblem=i=>i<22?`<span class="dm-em" aria-hidden="true">${D_CARDS[i][2]}︎</span>`:`<span class="dm-em" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${EL[suitOf(i)]}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></span>`;
 
const pad2=i=>String(i).padStart(2,"0"),hasArt=i=>!D_NOART.includes(i),artS=i=>`demo/assets/deck/${pad2(i)}s.webp`,artL=i=>`demo/assets/deck/${pad2(i)}.webp`;
let deckSuit="all";
renderDeck=function(){
 got=78;
 $("deckSuits").innerHTML=SUITS.map(([k,t])=>`<button type="button" class="cat ${k===deckSuit?"on":""}" data-k="${k}" aria-pressed="${k===deckSuit}">${t}</button>`).join("");
 $("deckSuits").querySelectorAll("button").forEach(b=>b.onclick=()=>{deckSuit=b.dataset.k;renderDeck()});
 $("deck").innerHTML=all.map((c,i)=>{if(deckSuit!=="all"&&suitOf(i)!==deckSuit)return"";
  return `<button type="button" class="card got${hasArt(i)?" art":""}" data-i="${i}">${hasArt(i)?`<img src="${artS(i)}" alt="" width="360" height="540" loading="lazy" decoding="async">`:""}<span class="r">${c.r}</span><span class="nmc">${c.t}</span></button>`}).join("");
 $("deck").querySelectorAll(".card").forEach(b=>b.onclick=()=>openCard(+b.dataset.i))};
{const old=openCard;openCard=function(i){old(i);const b=$("dCard");b.querySelectorAll(".dm-em,.dm-art").forEach(x=>x.remove());b.classList.toggle("art",hasArt(i));
 if(!hasArt(i)){$("dR").insertAdjacentHTML("afterend",emblem(i));return}
 const im=new Image(800,1200);im.className="dm-art";im.alt=all[i].t;im.style.backgroundImage=`url(${artS(i)})`;im.src=artL(i);b.prepend(im);  
}}
