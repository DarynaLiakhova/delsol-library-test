const ST=n=>DB.program[n-1];
const L=n=>ST(n).lessons.length;
const short=s=>s.title.split(" · ")[0];
function priceOfRaw(it){return it.kind==="course"?BASE.slice(0,6).reduce((a,b)=>a+b.price,0):it.kind==="stage"?BASE[it.n-1].price:it.kind==="fb"?FB_PRICE:SES_PRICE}
const noPay=u=>!!u&&!!u.free;  
const isFb=u=>!!u&&(noPay(u)||!!(u.fbUntil&&u.fbUntil>=TODAY));


const tested=(u,n)=>!!u&&(u.tested||[]).includes(n);
const courseDone=u=>!!u&&u.done===true;
const passedAll=courseDone;  
 
const paid=(u,n)=>!!u&&n>=1&&n<=6&&(noPay(u)||(u.owned||[]).includes(n));
 
const canOpen=(u,n)=>!!u&&(!!u.openAll||(n===7?courseDone(u):paid(u,n)&&(n===1||tested(u,n-1))));
const owns=(u,n)=>n===7?canOpen(u,7):paid(u,n);


const buyOk=(u,n)=>!!u&&!noPay(u)&&!u.course&&n>=1&&n<=6&&!(u.owned||[]).includes(n)&&Array.from({length:n-1},(_,i)=>i+1).every(k=>(u.owned||[]).includes(k));
const courseOk=u=>!!u&&!noPay(u)&&!u.course&&![1,2,3,4,5,6].some(k=>(u.owned||[]).includes(k));
 
const reqWait=(u,it)=>!!u&&(DB.payReqs||[]).some(r=>r.u===u.id&&r.st==="wait"&&r.item&&(it.kind==="course"?["course","stage"].includes(r.item.kind):it.kind==="stage"&&(r.item.kind==="course"||(r.item.kind==="stage"&&r.item.n===it.n))));
const nextBuy=u=>[1,2,3,4,5,6].find(n=>buyOk(u,n))||0;
const gotOf=u=>{let g=0;for(let k=1;k<u.cur.stage;k++)g+=L(k)+1;return Math.min(78,g+Math.min(u.cur.lesson-1,L(u.cur.stage)))};
const coursePrice=()=>DB.program.filter(s=>s.n<7).reduce((a,s)=>a+(+s.price||0),0);
const itemName=it=>{};
const priceOf=it=>it.kind==="course"?coursePrice():it.kind==="stage"?ST(it.n).price:it.kind==="fb"?FB_PRICE:SES_PRICE;
 
const numTxt=v=>{const n=Number(v);return Number.isFinite(n)?String(n):"?"};
const kindName=x=>x.kind==="question"?(x.lesson?"вопрос к уроку":"вопрос"):x.kind==="quest"?"практика":"расклад";
 
const normName=s=>String(s==null?"":s).normalize("NFC").replace(/\s+/g," ").trim();
const nameOk=s=>{const n=normName(s);return n.length>=1&&n.length<=60&&!/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁦-⁩]/.test(n)};
const PW_MIN=8;  
