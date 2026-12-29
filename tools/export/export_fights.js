// Export every fight of the prototype to data/fights.json.
// Usage: node tools/export/export_fights.js [index.html] [out.json]   (needs playwright or playwright-core; PW_CHROMIUM=path to chrome if needed)
let PW; try{ PW=require('playwright'); }catch(e){ PW=require('playwright-core'); } const {chromium}=PW;
const fs=require('fs'), path=require('path');
const root=path.resolve(__dirname,'../..');
const html=path.resolve(process.argv[2]||root+'/index.html'), OUT=process.argv[3]||root+'/data/fights.json';
(async()=>{
  const b=await chromium.launch(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{});
  const p=await b.newPage({viewport:{width:1600,height:900}}); await p.emulateMedia({reducedMotion:'reduce'});
  await p.goto('file://'+html); await p.evaluate(()=>localStorage.setItem('lexspire-tutorial-done','1')); await p.reload(); await p.waitForTimeout(1200);
  const raw=JSON.parse(await p.evaluate(`(async()=>{${fs.readFileSync(__dirname+'/fights_page.js','utf8')}})()`));
  await b.close();
  const en=Object.fromEntries(JSON.parse(fs.readFileSync(root+'/data/enemies.json','utf8')).enemies.map(e=>[e.id,e]));
  const enc=JSON.parse(fs.readFileSync(root+'/data/encounters.json','utf8'));
  const actNames={1:"The Outskirts",2:"The Ruined City",3:"The Tower",4:"The Lexicore Chamber"};
  const xp={normal:"9 + 2 × (act − 1)",elite:"22 + 5 × (act − 1)",boss:"45 + 10 × (act − 1)"};
  const gold={normal:"per enemy killed: max(6, round((19 + rand(0..11) + 7 × (act − 1)) / enemiesInFight)); minions 0",elite:"per enemy killed: 40 + rand(0..17) + 12 × (act − 1)",boss:"round(130 / number of boss enemies) per boss killed"};
  const after={normal:"Victory popup: gold + 3 generated tiles (pick 1 or skip); 50% a random consumable",elite:"Victory popup + 1 random relic + 1 consumable",boss:"Boss relic choice (1 of 3), then next Act"};
  const cnt={}; const fights=raw.map(f=>{ const key=`a${f.act}_${f.kind}`; cnt[key]=(cnt[key]||0)+1;
    return {id:`${key}_${String(cnt[key]).padStart(2,"0")}_${f.group.join("-")}`,act:f.act,actName:actNames[f.act],kind:f.kind,pool:f.pool,size:f.group.length,background:`act${f.act}`,music:"gameplay",
      enemies:f.enemies.map((e,i)=>({slot:i,id:e.id,name:en[e.id].name,art:en[e.id].art||e.id,maxHp:e.maxHp,baseHp:en[e.id].hp,damageScale:e.damageScale,startBlock:e.block,layers:e.layers,forceField:e.field,form:e.form,thorns:e.thorns,position:e.pos,...(en[e.id].bossPassive?{bossPassive:en[e.id].bossPassive}:{})})),
      ...(f.extraAtStart.length?{summonedAtStart:f.extraAtStart}:{}),rewards:{xp:xp[f.kind],gold:gold[f.kind],after:after[f.kind]}}; });
  const prev=fs.existsSync(OUT)?JSON.parse(fs.readFileSync(OUT,'utf8')):null;
  const out={_about:prev?prev._about:[],count:fights.length,byAct:Object.fromEntries([1,2,3,4].map(a=>[a,Object.fromEntries(["normal","elite","boss"].map(k=>[k,fights.filter(f=>f.act===a&&f.kind===k).length]))])),selection:enc.encounterRules,fights};
  fs.writeFileSync(OUT,JSON.stringify(out,null,2)); console.log(fights.length,'fights ->',OUT);
})();
