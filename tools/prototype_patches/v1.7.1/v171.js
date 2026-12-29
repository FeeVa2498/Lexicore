/* ================= v1.7.1: Champion weapons fit Blood Ink ================= */
const BLOOD_EDGE_MULT=2, DUMBBELL_HEAL_CAP=.25;
// Greatsword: Blood tiles count double Spell Power (word and single-tile casts)
function bloodEdge(R,tiles,w){ if(!w||w.id!=="greatsword") return; let extra=0;
  for(const t of tiles) if(t.blood) extra+=tileChip(t)*(BLOOD_EDGE_MULT-1);
  if(extra){ R.chips+=extra; R.spSteps.push({label:"Blood edge ×2",v:extra}); R.notes.push(`Blood edge: Blood tiles ×2 (+${extra})`); } }
Object.assign(WEAPONS.greatsword,{desc:"Deal damage. Blood tiles in the word count double Spell Power.",crit:"Inflict 3 Broken on the target, and get back the HP you paid for Blood Ink on this cast."});
Object.assign(WEAPONS.dumbbell,{desc:"Gain Might equal to output ÷ 5 (min 1), +1 for every Blood tile in the word.",crit:"Heal HP equal to 2 × your Might (at most 25% of your Max HP)."});
