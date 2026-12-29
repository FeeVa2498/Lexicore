/* ================= v1.7.4: Blood Ink works with attack weapons only ================= */
function bloodWeaponOk(){ if(typeof C==="undefined"||!C||!G) return false; const w=WEAPONS[G.weapons[C.wi]]; return !!w&&w.kind==="atk"; }
{ const bo=bloodOn; bloodOn=function(){ return bo()&&bloodWeaponOk(); }; }
function stripBlood(quiet){ if(!C) return 0; const n=C.bar.filter(u=>C.t[u]&&C.t[u].blood).length; if(!n) return 0;
  C.bar=C.bar.filter(u=>!(C.t[u]&&C.t[u].blood)); if(!quiet) toast("Blood tiles only work with attack weapons."); return n; }
{ const sw=selWeapon; selWeapon=function(i){ const r=sw.apply(this,arguments); if(C&&!bloodWeaponOk()&&stripBlood()) renderCombat(); return r; }; }
{ const rc=renderCombat; renderCombat=function(){ if(C&&!C.busy&&!bloodWeaponOk()) stripBlood(true); const r=rc.apply(this,arguments);
    try{ if(C&&hasR("bloodink")&&!C.tut&&!bloodWeaponOk()){ const btns=document.querySelector("#sigilbox .sg-btns");
        if(btns&&!btns.querySelector(".bloodbtn")) btns.insertAdjacentHTML("afterbegin",`<button class="cbtn bloodbtn" disabled ${tipAttr("<b>Blood Ink</b><br>Only with attack weapons (Greatsword and other weapons that deal damage).",["blood"])} aria-label="Blood Ink (attack weapons only)">🩸</button>`); } }catch(e){}
    return r; }; }
RELICS.bloodink.d="Starter relic of The Champion. With an <b>attack weapon</b>, type letters you don't have in hand: each one becomes a Blood tile (Level 1, gone after the cast). The cast costs HP by the number of Blood tiles: 1 → 2 HP, 2 → 3, 3 → 5, 4 → 8, 5 → 13, 6 or more → 21. It can't cost your last HP. Weapons that don't deal damage directly (Dumbbell, shields, poison, buffs…) can't use Blood tiles.";
KW.blood=["Blood tile","Made by Blood Ink from a letter you don't have, attack weapons only. Level 1, gone after the cast. The cast costs HP: 1 Blood tile → 2, 2 → 3, 3 → 5, 4 → 8, 5 → 13, 6+ → 21."];
Object.assign(WEAPONS.dumbbell,{desc:"Gain Might equal to output ÷ 5 (min 1)."});
HEROES.champion.play="Berserker with no shield and no passive. <b>Blood Ink</b> lets your attack weapons use letters you don't have, paid in HP. The <b>Greatsword</b> doubles Blood tiles, and its 3-letter crit adds <b>Rage</b>: extra damage equal to the HP you are missing, so the lower you go the harder it hits. The <b>Dumbbell</b> builds Might, and its 5-letter crit is your only heal: half the output, at most 25% of Max HP.";
