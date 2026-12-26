const BASE=Array.from({length:7},()=>({title:"",price:0,about:"",exam:"",reward:"",topics:[]}));
function defaultProgram(){return BASE.map((b,i)=>({n:i+1,title:b.title,price:b.price,about:b.about,exam:b.exam,reward:b.reward,extra:!!b.extra,
 lessons:b.topics.map((t,j)=>({id:`l${i+1}_${j+1}`,title:t,kind:"lecture",video:"",dur:40,notes:""})),
 quiz:[]}))}
const TILE={"Придворные арканы":"Придворные","Числовые арканы и тузы":"Числовые и тузы","Таро как кинолента":"Таро-кинолента"};const tshort=s=>TILE[short(s)]||short(s);
const FB_PRICE=7777,SES_PRICE=15555;

 
const major=["Шут","Маг","Жрица","Императрица","Император","Иерофант","Влюблённые","Колесница","Сила","Отшельник","Колесо","Справедливость","Повешенный","Смерть","Умеренность","Дьявол","Башня","Звезда","Луна","Солнце","Суд","Мир"];
const roman=["0","I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV","XVI","XVII","XVIII","XIX","XX","XXI"];
const suits=["Жезлов","Кубков","Мечей","Пент."],ranks=["Туз","2","3","4","5","6","7","8","9","10","Паж","Рыцарь","Королева","Король"];
const rOf=n=>{const c=all.find(x=>x.t===n);return c?c.r:"✦"};
const all=major.map((m,i)=>({r:roman[i],t:m}));
suits.forEach(s=>ranks.forEach(r=>all.push({r:r.length<3?r:r[0],t:`${r} ${s}`})));
