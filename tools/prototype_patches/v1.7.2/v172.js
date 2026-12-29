/* ================= v1.7.2: old Champion runs get Blood Ink ================= */
const SAVE_VER=17;
{ const ls=loadSave; loadSave=function(){ const s=ls(); if(!s) return s;
    try{ if(!(s.ver>=SAVE_VER)){ if(s.hero==="champion"&&s.relics&&s.relics.includes("blood")&&!s.relics.includes("bloodink")) s.relics=s.relics.map(r=>r==="blood"?"bloodink":r); s.ver=SAVE_VER; } }catch(e){}
    return s; }; }
{ const nr=newRun; newRun=function(){ const r=nr.apply(this,arguments); if(G) G.ver=SAVE_VER; return r; }; }
HEROES.champion.play="Berserker with no shield. <b>Blood Ink</b> lets you type letters you don't have and pay for them in HP. The <b>Greatsword</b> doubles Blood tiles, and its 3-letter crit Breaks the enemy (Broken 3) and pays the Blood Ink HP back. The <b>Dumbbell</b> builds Might fast (+1 per Blood tile), and a 5-letter crit heals 2 × Might (max 25% Max HP). Passive: <b>Adrenaline</b> (below 50% HP: +0.5 Arcana).";
