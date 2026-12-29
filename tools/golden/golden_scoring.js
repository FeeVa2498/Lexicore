// Golden test generator: runs the REAL prototype's evaluate() and records the expected scoring results.
let PW; try{ PW=require('playwright'); }catch(e){ PW=require('playwright-core'); } const {chromium}=PW; const fs=require('fs');
const OUT=process.argv[2]||'golden_scoring.json';

// ---- case definitions (inputs only; expected values come from the prototype) ----
const T=(s,mods={})=>[...s].map((ch,i)=>Object.assign({ch},mods[i]||{}));      // "CAT" -> tiles
const words=["CAT","DOG","QUIZ","JAZZ","ZEBRA","OCTOPUS","BANANA","STRENGTH","AA","AUDIO","RED","CRIMSON","BAKER","WOLVES","MICE","RUN","HAPPY",
  "LLAMA","EERIE","ANNA","TOOTH","OXEN","PILOTS","XYZQ","FUCK","DUMBASS","FVCK","SH!T","NIGERIA","SO","GO","AXE","EAGLE","WIZARD","QUEEN"];
const weapons=["sword","greatsword","shield","dagger","drum","midas","slam","lance"];
const multRelics=["r1","r3","r4","r5","r6","r7","r8","r9","r10","r11","r12","r13","r14","r15","r16","r17","nametag","actionfig","moodring","swearjar","lens","fieldguide","jobboard","paintchart"];
const cases=[]; let id=0; const add=c=>cases.push({id:"s"+String(++id).padStart(4,"0"),...c});
const base={relics:[],hero:"scholar",hp:70,maxHp:70,gold:0,might:0,robust:0,block:0,lastWord:null,wordUses:{},parity:null,hone:{}};

// 1) every word with every weapon, no relics
for(const w of words) for(const wp of weapons) add({...base,weapon:wp,tiles:T(w)});
// 2) every Mult relic alone on every word (Spellbook)
for(const r of multRelics) for(const w of words) add({...base,weapon:"sword",relics:[r],tiles:T(w)});
// 3) relic combos
const combos=[["r1","r15","fieldguide"],["r4","r5","r9","r11"],["nametag","actionfig","moodring"],["r6","r8","mirror?"].filter(x=>x!=="mirror?"),["swearjar","r14","r1"],["lens","r10","r12"],["r3","r16","r17","r13"]];
for(const cmb of combos) for(const w of words) add({...base,weapon:"sword",relics:cmb,tiles:T(w)});
// 4) comma casts, single tiles, ! tiles, invalid shapes
const shapes=["CAT,DOG","BIG,CAT","CAT,CAT","CAT,A","A,B","U","U!!","A!,B!","CAT!","CAT!!","CAT!!!!","DOG!,CAT!!","C!AT",",CAT","CAT,","!","!!!","Q","Z!!!","RED,BLUE,PINK","WOLF,MICE","SO!,GO!"];
for(const s of shapes) for(const wp of ["sword","greatsword","dagger"]) for(const rel of [[],["r15","fieldguide","r1"],["monocle"],["monocle","r1"]]) add({...base,weapon:wp,relics:rel,tiles:T(s)});
// 5) wildcards
const wild=["C?T","?AT","??T","???","Q?IZ","?","??","A?E","J?ZZ","?,?","C?T,D?G","ZZ?"];
for(const s of wild) for(const rel of [[],["r9","r11","r1"]]) add({...base,weapon:"sword",relics:rel,tiles:T(s)});
// 6) tile states: Level 2, Slimy, debuffed (Cracked Lens), paints do not change scoring
const tileStates=[
  ["CAT",{0:{lvl:2}}],["CAT",{0:{lvl:2},1:{lvl:2},2:{lvl:2}}],["QUIZ",{0:{lvl:2},3:{lvl:2}}],["CAT",{1:{deb:"slimy"}}],["QUIZ",{0:{deb:"slimy"}}],
  ["CAT",{0:{deb:"poison"},2:{deb:"curse"}}],["ZEBRA",{0:{deb:"lock"},1:{deb:"frustrate"},4:{deb:"burn"}}],["DOG",{0:{paint:"red"},1:{paint:"gold"}}],["C?T",{1:{lvl:2}}],["CAT!",{3:{lvl:2}}]];
for(const [s,m] of tileStates) for(const rel of [[],["lens"],["r9","r10"]]) add({...base,weapon:"sword",relics:rel,tiles:T(s,m)});
// 7) stats: Might / Robust / Shield (Shield Slam) / gold (Midas) / Champion low HP (Adrenaline + Berserker's Blood)
for(const w of ["CAT","ZEBRA","OCTOPUS","CAT,DOG","U!!"]){
  add({...base,weapon:"sword",might:5,robust:3,tiles:T(w)});
  add({...base,weapon:"shield",might:5,robust:3,tiles:T(w)});
  add({...base,weapon:"drum",might:5,robust:3,tiles:T(w)});
  add({...base,weapon:"slam",block:37,tiles:T(w)});
  add({...base,weapon:"slam",block:37,might:2,tiles:T("ABANDONED")});
  add({...base,weapon:"midas",gold:157,tiles:T(w)});
  add({...base,weapon:"midas",gold:157,tiles:T("CATS")});
  for(const hp of [88,45,43,20,1]) add({...base,hero:"champion",relics:["blood"],hp,maxHp:88,weapon:"greatsword",tiles:T(w)});
  add({...base,hero:"champion",relics:["blood"],hp:30,maxHp:88,weapon:"dumbbell",tiles:T(w)});
}
// 8) Journal (2nd cast of the same word this combat doubles), Parrot (same as previous cast)
for(const w of ["CAT","CAT,DOG","ZEBRA"]) for(const uses of [0,1,2]){ const key=w; add({...base,weapon:"sword",relics:["journal"],wordUses:uses?{[key]:uses}:{},tiles:T(w)}); }
for(const w of ["CAT","CAT,DOG"]) for(const lw of [null,"CAT","CAT,DOG","DOG"]) add({...base,weapon:"sword",relics:["parrot"],lastWord:lw,tiles:T(w)});
add({...base,weapon:"sword",relics:["journal","blood"],hero:"champion",hp:40,maxHp:88,wordUses:{"ZEBRA":1},tiles:T("ZEBRA")});
// 9) crit lengths with ! (sigil counts letters and !)
for(const [wp,s] of [["sword","GO"],["sword","G!"],["greatsword","SAW"],["greatsword","SAW!"],["greatsword","HI!"],["greatsword","U!!"],["shield","BEAR"],["shield","BEA!"],["drum","BEAR"],["dumbbell","ZEBRA"],["dumbbell","ZEBR!"],["slam","ABANDONED"],["lance","BANANA"],["dagger","CAT"],["dagger","CA,T"]]) add({...base,weapon:wp,tiles:T(s)});

// 10) v1.7: Twin Moons parity, red paint Arcana, Level 3, Evolving, Hone, Hermit's Candle, Long Scroll by length
for(const par of ["odd","even"]) for(const s of ["CAT","WORD","ZEBRA","BANANA","U","U!!","A,B","CAT,DOG","OCTOPUS"]) add({...base,weapon:"sword",relics:["r1"],parity:par,tiles:T(s)});
for(const s of ["CAT","DOG","ZEBRA","BANANA","OCTOPUS","STRENGTH","CHAMPIONS","AA","CAT,DOG"]) add({...base,weapon:"sword",relics:["r11"],tiles:T(s)});
{ const red=n=>Object.fromEntries(Array.from({length:n},(_,i)=>[i,{paint:"red"}]));
  for(const [s,n] of [["CAT",1],["CAT",2],["CAT",3],["ZEBRA",4],["ZEBRA",5],["BANANA",6],["OCTOPUS",7],["STRENGTH",3],["Q",1],["U!!",1],["CAT,DOG",4]])
    for(const rel of [[],["r1"]]) add({...base,weapon:"sword",relics:rel,parity:"odd",tiles:T(s,red(n))});
  add({...base,weapon:"sword",tiles:T("CAT",{0:{paint:"gold"},1:{paint:"green"},2:{paint:"red"}})}); }
for(const [s,m] of [["Q",{0:{lvl:3}}],["CAT",{0:{lvl:3},1:{lvl:2}}],["Q",{0:{evo:true,evoSP:15}}],["CAT",{2:{evo:true,evoSP:5,lvl:3}}],["Q!",{0:{evo:true,evoSP:20}}],["CAT",{1:{deb:"slimy",lvl:3}}]])
  for(const rel of [[],["monocle","hermit"]]) add({...base,weapon:"sword",relics:rel,tiles:T(s,m)});
for(const h of [1,2]) for(const wp of ["sword","shield","drum","greatsword"]) for(const s of ["CAT","ZEBRA","U"]) add({...base,weapon:wp,hone:{[wp]:h},relics:["r4"],tiles:T(s)});
for(const rel of [["hermit"],["monocle","hermit"],["monocle","hermit","r1"],["hermit","r4","r11"]]) for(const s of ["Q","Z!!","A,B","CAT","U"]) add({...base,weapon:"greatsword",relics:rel,parity:"odd",tiles:T(s)});
// 11) v1.7.1: Greatsword doubles Blood tiles (Blood Ink); other weapons don't
{ const bl=idx=>Object.fromEntries(idx.map(i=>[i,{blood:true}]));
  for(const [s,ix] of [["AXE",[1]],["AXE",[0,1,2]],["QUIZ",[0,3]],["Z",[0]],["Z!!",[0]],["CAT,DOG",[2,4]],["ZEBRA",[0]]]) for(const wp of ["greatsword","dumbbell","sword"]) add({...base,hero:"champion",hp:60,maxHp:88,relics:["bloodink"],weapon:wp,tiles:T(s,bl(ix))}); }

(async()=>{
  const b=await chromium.launch(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{}); const p=await b.newPage({viewport:{width:1600,height:900}}); await p.emulateMedia({reducedMotion:'reduce'});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+require('path').resolve(process.argv[3]||__dirname+'/../../index.html')); await p.evaluate(()=>localStorage.setItem('lexspire-tutorial-done','1')); await p.reload(); await p.waitForTimeout(1200);
  const res=await p.evaluate(async(cases)=>{
    closeSplash(); newRun("scholar"); startCombat(["slime"],"elite"); await new Promise(r=>setTimeout(r,800));
    const out=[]; let uid=900000;
    for(const c of cases){
      G.hero=c.hero; G.hp=c.hp; G.maxHp=c.maxHp; G.gold=c.gold; G.relics=c.relics.slice(); G.lastWord=c.lastWord; G.parity=c.parity||null; G.hone={...(c.hone||{})};
      C.p.might=c.might; C.p.robust=c.robust; C.p.block=c.block; C.wordUses={...c.wordUses}; C.banLetter=null;
      const tiles=c.tiles.map(t=>({uid:uid++,ch:t.ch,lvl:t.lvl||1,paint:t.paint||null,...(t.evo?{evo:true,evoSP:t.evoSP||0}:{}),...(t.blood?{blood:true,fragile:true}:{}),deb:t.deb?{t:t.deb,n:t.deb==="lock"?2:t.deb==="condemn"?1:0}:null,fragile:!!t.blood}));
      const R=evaluate(tiles,WEAPONS[c.weapon],true);
      out.push({id:c.id, expected: R.valid?{valid:true,spellPower:R.chips,mult:R.mult,output:R.total,crit:!!R.crit,singleTile:!!R.fallback,words:R.words||null,
        resolvedWildcards:Object.keys(R.resolved).length?tiles.filter(t=>R.resolved[t.uid]).map(t=>R.resolved[t.uid]).join(""):null,
        exclamations:R.bang||0,relicsFired:[...new Set(R.fired)].sort(),relicMult:R.relicVals||{},journal:!!R.journal}
        :{valid:false,reason:R.reason,easterEgg:R.easter||null}});
    }
    return out;
  },cases);
  const byId=Object.fromEntries(res.map(r=>[r.id,r.expected]));
  const full=cases.map(c=>({...c,expected:byId[c.id]}));
  fs.writeFileSync(OUT,JSON.stringify({
    _about:["Golden scoring cases generated by running evaluate() in the Lexicore prototype (build of "+new Date().toISOString().slice(0,10)+").",
      "Each case: the cast state (hero, HP, gold, relics, Might/Robust/Shield, Journal word uses, Parrot last word) + the tiles on the sigil bar + the weapon. 'expected' is what the prototype returned.",
      "Tiles: ch = letter, '?' wildcard, '!' exclamation, ',' comma. lvl 2 = +3 Spell Power, lvl 3 = +6. evo/evoSP = Evolving tile, its evoSP is added to its Spell Power. deb = tile debuff (slimy scores 0; any deb counts for Cracked Lens). paint red = Arcana by red tiles in the word (0.5,1,1.5,2.5,4,6.5) except single-tile casts; other paints do not change scoring.",
      "parity = Twin Moons choice (odd/even; a single tile counts as odd). hone = {weapon: times honed}: +0.5 weapon Arcana each.",
      "spellPower = chips after Might/Robust and ! bonus; output = floor(spellPower x mult) + Midas/Shield Slam/Berserker's Blood, then x2 for Journal. Echo Draught and Too Tall are applied later in cast(), not here.",
      "A C# port passes when every case returns the same valid/spellPower/mult/output/crit/words/relicsFired. 'reason' strings are informative only."],
    count:full.length, cases:full},null,1));
  console.log(full.length,'cases', errs.slice(0,3));
  await b.close();
})();
