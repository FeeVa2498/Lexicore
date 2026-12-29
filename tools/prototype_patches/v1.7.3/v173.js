/* ================= v1.7.3: Champion rework (no passive; Greatsword crit = Rage; Dumbbell crit heal by output) ================= */
const DUMBBELL_HEAL_OF_OUTPUT=.5;
// Greatsword Critical: + damage equal to the HP you are missing (added after Arcana, like Berserker's Blood)
function rageBonus(){ if(typeof G==="undefined"||!G) return 0;
  // the preview already counts the Blood Ink HP that this cast will cost
  const pend=(typeof C!=="undefined"&&C&&!C._bloodPaidNow)?bloodCost(bloodTiles()):0;
  return Math.max(0,G.maxHp-Math.max(1,G.hp-pend)); }
{ const mb=midasBonus; midasBonus=function(R,w){ mb(R,w);
    if(w&&w.id==="greatsword"&&R.crit){ const b=rageBonus(); if(b>0){ R.total+=b; R.rage=b; R.flat=(R.flat||[]).concat([{label:"Rage (missing HP)",v:b}]); R.notes.push(`+${b} Rage (crit: ${b} HP missing)`); } } }; }
Object.assign(WEAPONS.greatsword,{desc:"Deal damage. Blood tiles in the word count double Spell Power.",crit:"Rage: deal extra damage equal to the HP you are missing."});
Object.assign(WEAPONS.dumbbell,{desc:"Gain Might equal to output ÷ 5 (min 1), +1 for every Blood tile in the word.",crit:"Heal HP equal to half the output (at most 25% of your Max HP)."});
HEROES.champion.play="Berserker with no shield and no passive. <b>Blood Ink</b> lets you type letters you don't have and pay for them in HP. The <b>Greatsword</b> doubles Blood tiles, and its 3-letter crit adds <b>Rage</b>: extra damage equal to the HP you are missing, so the lower you go the harder it hits. The <b>Dumbbell</b> builds Might (+1 per Blood tile), and its 5-letter crit is your only heal: half the output, at most 25% of Max HP.";
