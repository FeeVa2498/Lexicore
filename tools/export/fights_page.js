const S=ms=>new Promise(r=>setTimeout(r,ms));
try{ closeSplash(); }catch(e){}
newRun("scholar"); await S(200);
const out=[]; const kinds=[["singles","normal"],["pairs","normal"],["trios","normal"],["quads","normal"],["elites","elite"],["bosses","boss"]];
for(const act of [1,2,3,4]){ const A=ACTS[act];
  for(const [pk,kind] of kinds){ for(const g0 of (A[pk]||[])){ const g=[].concat(g0);
    G.act=act; G.hp=G.maxHp; C=null;
    startCombat(g.slice(),kind); const snap0=C.es.map(e=>({...e}));
    await S(60);
    const lay=C.lay?C.es.map((e,i)=>C.lay["e"+i]?{x:Math.round(C.lay["e"+i].x),y:Math.round(C.lay["e"+i].y)}:null):null;
    out.push({act,kind,pool:pk,group:g,enemies:snap0.map((e,i)=>({id:e.id,maxHp:e.max,hp:e.hp,block:e.block,layers:e.layers,field:e.field,damageScale:e.ds,form:e.form||null,thorns:e.thorns||0,pos:lay&&lay[i]})), extraAtStart:C.es.length>snap0.length?C.es.slice(snap0.length).map(e=>e.id):[]});
    try{ closeStage(); }catch(e){} C=null; } } }
return JSON.stringify(out);
