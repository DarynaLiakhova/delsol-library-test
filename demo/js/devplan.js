{const u=new URL(location.href),p=u.searchParams.get("plan");
 if(p!==null){
  if(p==="combo"||p==="sub"||p==="both"){setPlan(p==="both"?"combo":p);
   try{const K="tp-demo-both";if(p==="both"){if(demoStore.getItem(K)!=="1")demoStore.removeItem(K+"-off");demoStore.setItem(K,"1")}else demoStore.removeItem(K)}catch(e){}
   persist()}
  u.searchParams.delete("plan");history.replaceState(history.state,"",u.pathname+u.search+u.hash)}}
