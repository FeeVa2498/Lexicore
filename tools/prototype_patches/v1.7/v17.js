/* ================= v1.7: red/gold paint Fibonacci, Blood Ink, Hone, Act events, single-letter build, scoring sequence ================= */
const V17_FIB=[1,2,3,5,8,13];
// red paint: Arcana by the number of red tiles in the cast (Fibonacci × 0.5, capped at 6.5)
function paintArcana(n){ return n<=0?0:V17_FIB[Math.min(n,6)-1]*.5; }
// gold paint: gold by the number of gold tiles in the cast (Fibonacci × 2, capped at 26)
function paintGold(n){ return n<=0?0:V17_FIB[Math.min(n,6)-1]*2; }
// Blood Ink HP cost by the number of Blood tiles in the cast
const BLOOD_COST=[0,2,3,5,8,13,21];
function bloodCost(n){ return n<=0?0:BLOOD_COST[Math.min(n,6)]; }
// Long Scroll: Arcana by word length (Fibonacci × 0.5 from 3 letters, capped at 9+)
function scrollArcana(len){ return len<3?0:V17_FIB[Math.min(len,8)-3]*.5; }
const LV3_BONUS=6, EVO_STEP=5, HONE_STEP=.5, HONE_MAX=2, HERMIT_ARCANA=8, PARITY_ARCANA=1.7;

/* ---- paints ---- */
PAINTS.red={name:"Red Paint · Arcana",d:"Red tiles add Arcana to the word they are in: 1 red → +0.5, 2 → +1, 3 → +1.5, 4 → +2.5, 5 → +4, 6 or more → +6.5. Not for single tiles."};
delete PAINTS.blue;
PAINTS.gold={name:"Gold Paint · Fortune",d:"Gold tiles give gold when cast: 1 gold tile → +2, 2 → +4, 3 → +6, 4 → +10, 5 → +16, 6 or more → +26."};
const PAINT_ORDER=["red","green","gold"];

/* ---- tiles: Level 3, Evolving, Blood ---- */
{ const tcOld=tileChip; tileChip=function(t,letter){ const v=tcOld(t,letter); if(!t||t.ch==="?"||t.ch==="!"||t.ch===",") return v;
    const L=letter||t.ch; if(typeof C!=="undefined"&&C&&C.banLetter&&L===C.banLetter) return 0; if(v===0&&t.deb&&t.deb.t==="slimy") return 0;
    return v+(t.lvl===3?LV3_BONUS:0)+(t.evo?(t.evoSP||0):0); }; }
{ const thOld=tileHTML; tileHTML=function(t,o={}){ let h=thOld(t,o); if(!t) return h;
    const add=[t.lvl===3?"L2 L3":"",t.evo?"evo":"",t.blood?"blood":""].filter(Boolean).join(" ");
    if(add) h=h.replace(/class="tile /,`class="tile ${add} `);
    if(t.evo) h=h.replace(/(<\/(button|div|span)>)\s*$/,`<i class="evobadge" aria-hidden="true">+${t.evoSP||0}</i>$1`);
    if(t.lvl===3) h=h.replace(/Level 2 /g,"Level 3 ");
    return h; }; }
function tileLabel(t){ return `${t.lvl===3?"Level 3 ":t.lvl===2?"Level 2 ":""}${t.paint?t.paint+" ":""}${t.evo?"Evolving ":""}${t.ch}`; }
KW.evolve=["Evolving","Every enemy killed by a cast that uses this tile gives it +5 Spell Power forever."];
KW.blood=["Blood tile","Made by Blood Ink from a letter you don't have. Level 1, gone after the cast. The cast costs HP: 1 Blood tile → 2, 2 → 3, 3 → 5, 4 → 8, 5 → 13, 6+ → 21."];

/* ---- weapons: Hone (rest site) raises a weapon's own Arcana, saved per run ---- */
function honeOf(id){ return (typeof G!=="undefined"&&G&&G.hone&&G.hone[id])||0; }
for(const id of Object.keys(WEAPONS)){ const W=WEAPONS[id]; if(W.id==null) W.id=id; const base=W.mult;
  Object.defineProperty(W,"mult",{configurable:true,enumerable:true,get(){ return +(base+HONE_STEP*honeOf(id)).toFixed(2); },set(v){ /* base edits keep the hone on top */ }}); W.baseMult=base; }

/* ---- relics ---- */
// Twin Moons now asks Odd or Even on pickup (Odd Fang is folded into it)
RELICS.r1.name="Twin Moons"; RELICS.r1.sym="2n|2n+1";
Object.defineProperty(RELICS.r1,"d",{configurable:true,get(){ const p=typeof G!=="undefined"&&G&&G.parity;
  return p?`+${PARITY_ARCANA} Arcana if the word length is ${p==="odd"?"<b>odd</b>. A single tile counts as 1 letter (odd), so it works on single tiles too":"<b>even</b>"}.`
          :`When you pick it up, choose <b>Odd</b> or <b>Even</b>. +${PARITY_ARCANA} Arcana when the word length matches. A single tile counts as 1 (odd).`; }});
RELICS.r1.f=c=>{ const odd=c.L.length%2===1; return ((G&&G.parity)==="odd"?odd:!odd)?PARITY_ARCANA:0; };
delete RELICS.r2;
// Long Scroll now scales with length
RELICS.r11.d="Arcana by word length: 3 letters +0.5, 4 → +1, 5 → +1.5, 6 → +2.5, 7 → +4, 8 or more → +6.5.";
RELICS.r11.f=c=>scrollArcana(c.L.length);
// single-letter build
RELICS.hermit={name:"Hermit's Candle",sym:"1",d:`Casting a single tile (U, A!, Z!!) gets +${HERMIT_ARCANA} Arcana. Stacks with the Monocle.`};
RELIC_DRAW.hermit=(sh,ink)=>{ sh("rect",`x="14" y="16" width="12" height="20" rx="2"`,"#f6e7c4"); sh("path",`d="M20 3 Q27 11 20 16 Q13 11 20 3 Z"`,"#fb8b24"); sh("path",`d="M20 8 Q23 12 20 15 Q17 12 20 8 Z"`,"#ffe66d"); sh("rect",`x="9" y="34" width="22" height="4" rx="2"`,"#8a4b24"); ink(`<path class="thin" d="M20 16 L20 18"/>`); };
// Champion starter: Blood Ink. Berserker's Blood joins the common pool.
RELICS.bloodink={name:"Blood Ink",sym:"🩸",starter:"champion",d:"Starter relic of The Champion. Type letters you don't have in hand: each one becomes a Blood tile (Level 1, gone after the cast). The cast costs HP by the number of Blood tiles: 1 → 2 HP, 2 → 3, 3 → 5, 4 → 8, 5 → 13, 6 or more → 21. It can't cost your last HP."};
RELIC_DRAW.bloodink=(sh,ink)=>{ sh("path",`d="M30 4 Q36 6 34 12 L16 30 L10 30 L10 24 Z"`,"#f6e7c4"); ink(`<path class="thin" d="M14 26 L28 12"/>`); sh("path",`d="M10 26 Q4 34 8 38 Q12 40 14 36 Q15 32 10 26 Z"`,"#c1272d"); };
delete RELICS.blood.starter; RELICS.blood.d="Your attacks deal +1 damage for every 4 HP you are missing.";
HEROES.champion.relic="bloodink";
HEROES.champion.play="Berserker with no shield. <b>Blood Ink</b> lets you type letters you don't have and pay for them in HP. A 3-letter Greatsword crit Breaks the enemy (Broken 3) but costs you HP. The Dumbbell builds Might fast, and a 5-letter crit heals 2 × Might. Passive: <b>Adrenaline</b> (below 50% HP: +0.5 Arcana).";

// relic pools must skip retired relics (randomRelic is the shared pool)
randomRelic=function(exclude=[]){ const pool=Object.keys(RELICS).filter(r=>!RELICS[r].starter&&!RELICS[r].boss&&relicUnlocked(r)&&!G.relics.includes(r)&&!exclude.includes(r)); return pool.length?pick(pool):null; };
{ const gr=gainRelic; gainRelic=function(id){ gr(id); if(id==="r1"&&!G.parity) askParity(); }; }
function askParity(){ window._modalLocked=true;
  window._parity=p=>{ G.parity=p; window._modalLocked=false; closeModal(); toast(`Twin Moons: ${p==="odd"?"odd":"even"} lengths.`); snd("coin"); try{ if(C) renderCombat(); else renderHUD(); }catch(e){} save(); };
  setTimeout(()=>openModal(`<h2>Twin Moons</h2><p class="muted" style="max-width:460px;margin:0 auto 14px">Choose once for this run: +${PARITY_ARCANA} Arcana for words of that length.</p>
    <div class="row" style="justify-content:center;gap:16px"><button class="btn primary" onclick="_parity('odd')"><b>Odd</b><br><span class="muted">1, 3, 5, 7… letters · single tiles too</span></button>
    <button class="btn primary" onclick="_parity('even')"><b>Even</b><br><span class="muted">2, 4, 6, 8… letters</span></button></div>`),60); }

/* ---- scoring hooks used by evaluate() ---- */
function singleBonus(R,t,bang){
  if(hasR("monocle")){ R.mult+=4; R.fired.push("monocle"); R.steps.push({r:"monocle",v:4}); R.notes.push("Monocle +4"); }
  if(hasR("hermit")){ R.mult+=HERMIT_ARCANA; R.fired.push("hermit"); R.steps.push({r:"hermit",v:HERMIT_ARCANA}); R.notes.push(`Hermit's Candle +${HERMIT_ARCANA}`); }
  if(hasR("r1")&&G.parity==="odd"){ R.mult+=PARITY_ARCANA; R.fired.push("r1"); R.steps.push({r:"r1",v:PARITY_ARCANA}); R.notes.push(`Twin Moons +${PARITY_ARCANA}`); }
  if(R.mult>1) R.notes=R.notes.map(n=>n.replace(": Mult 1, no relics",""));
}
function wordBonus(R,tiles,w){
  R.base=w.baseMult!=null?w.baseMult:w.mult; const h=w.mult-R.base;
  if(h>0) R.steps.push({label:"Hone",v:+h.toFixed(2),icon:"hone"});
  const red=tiles.filter(t=>t.paint==="red").length;
  if(red){ const a=paintArcana(red); R.mult+=a; R.red=red; R.steps.push({label:`Red paint ×${red}`,v:a,icon:"red"}); R.notes.push(`Red paint ×${red} +${a}`); }
}

/* ---- Rest site: Hone ---- */
{ const sr=showRest; showRest=function(){ sr(); const box=document.querySelector(".restopts"); if(!box) return;
    const can=G.weapons.filter(id=>honeOf(id)<HONE_MAX);
    box.insertAdjacentHTML("beforeend",`<button class="restbtn hone" onclick="restHone()" ${can.length?"":"disabled"} ${tipAttr(`<b>Hone</b><br>Sharpen one weapon: its Arcana goes up by +${HONE_STEP} for the rest of the run. Each weapon can be honed ${HONE_MAX} times. Press 3.`)}><b>3 · Hone</b><span>${can.length?`Weapon Arcana +${HONE_STEP}`:"All weapons fully honed"}</span></button>`); }; }
function restHone(){ const list=G.weapons.filter(id=>honeOf(id)<HONE_MAX); if(!list.length) return;
  window._hone=id=>{ G.hone=G.hone||{}; G.hone[id]=honeOf(id)+1; closeModal(); snd("coin"); toast(`${WEAPONS[id].name} honed: Arcana ×${WEAPONS[id].mult}.`); showMap(); };
  openModal(`<h2>Hone a weapon</h2><p class="muted">Arcana +${HONE_STEP}, up to ${HONE_MAX} times per weapon.</p><div class="row" style="justify-content:center;gap:14px;flex-wrap:wrap">${list.map(id=>{ const W=WEAPONS[id];
    return `<button class="btn honepick" onclick="_hone('${id}')"><span class="hwi">${WICON[id]?WICON[id]():""}</span><b>${W.name}</b><span>×${W.mult} → ×${+(W.mult+HONE_STEP).toFixed(2)}</span><span class="muted">Honed ${honeOf(id)}/${HONE_MAX}</span></button>`; }).join("")}</div>
    <div><button class="btn" onclick="closeModal()">Cancel</button></div>`); }
addEventListener("keydown",e=>{ if(G&&G.screen==="rest"&&e.key==="3"&&$("#modal").hidden&&!e.metaKey&&!e.ctrlKey&&!e.altKey){ e.preventDefault(); restHone(); } });

/* ---- Blood Ink: type letters that aren't in your hand ---- */
function bloodOn(){ return typeof C!=="undefined"&&C&&!C.tut&&hasR("bloodink"); }
function bloodTiles(){ return C?C.bar.filter(u=>C.t[u]&&C.t[u].blood).length:0; }
function addBlood(ch){ if(!bloodOn()||C.busy||C.over) return; ch=(ch||"").toUpperCase(); if(!/^[A-Z]$/.test(ch)) return;
  const t={uid:G.uidN++,ch,lvl:1,paint:null,deb:null,fragile:true,blood:true}; C.t[t.uid]=t; C.bar.push(t.uid); snd("tap"); renderCombat(); }
addEventListener("keydown",e=>{ if(!bloodOn()||C.busy||C.over||G.screen!=="combat"||!$("#modal").hidden||e.metaKey||e.ctrlKey||e.altKey) return;
  const ch=e.key.length===1?e.key.toUpperCase():""; if(!/^[A-Z]$/.test(ch)) return;
  const has=C.hand.some(u=>!C.bar.includes(u)&&C.t[u].ch===ch&&!(C.t[u].deb&&C.t[u].deb.t==="lock"));
  if(!has){ e.preventDefault(); addBlood(ch); } },true);
function bloodPicker(){ if(!bloodOn()||C.busy) return;
  openModal(`<h2>Blood Ink</h2><p class="muted">Pick letters you don't have. Each one costs HP when you cast: ${BLOOD_COST.slice(1).join(" · ")}.</p>
    <div class="bloodkb">${[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map(ch=>`<button class="tile blood" onclick="addBlood('${ch}');bloodPickRefresh()"><b>${ch}</b><span class="v">${VAL[ch]}</span></button>`).join("")}</div>
    <p id="bloodcost" class="muted"></p><div><button class="btn primary" onclick="closeModal()">Done</button></div>`); bloodPickRefresh(); }
function bloodPickRefresh(){ const el=$("#bloodcost"); if(el){ const n=bloodTiles(); el.innerHTML=n?`${n} Blood tile${n>1?"s":""} on the bar: <b style="color:#c1272d">−${bloodCost(n)} HP</b> when you cast`:""; } }
{ const rc=renderCombat; renderCombat=function(){ const r=rc.apply(this,arguments);
    try{ if(C){ const btns=document.querySelector("#sigilbox .sg-btns");
      if(btns&&bloodOn()){ const n=bloodTiles(), cost=bloodCost(n), lethal=n&&G.hp-cost<=0;
        btns.insertAdjacentHTML("afterbegin",`<button class="cbtn bloodbtn" onclick="bloodPicker()" ${C.busy?"disabled":""} ${tipAttr("<b>Blood Ink</b><br>Add a letter you don't have (or just type it). Paid in HP when you cast.",["blood"])} aria-label="Blood Ink">🩸${n?`<span>−${cost}</span>`:""}</button>`);
        if(lethal){ const go=btns.querySelector(".cbtn.go"); if(go){ go.disabled=true; go.title=`Blood Ink would cost ${cost} HP`; } } }
      // blood tiles never live in the hand or the piles
      C.ban=C.ban.filter(u=>!(C.t[u]&&C.t[u].blood)); C.disc=C.disc.filter(u=>!(C.t[u]&&C.t[u].blood)); C.hand=C.hand.filter(u=>!(C.t[u]&&C.t[u].blood)); } }catch(e){}
    return r; }; }

/* ---- scoring sequence: Spell Power and Arcana climb one source at a time ---- */
let SBQ=null;
function sbTone(i,fin){ if(typeof muted!=="undefined"&&muted) return; try{ const AC=actx(); if(!AC) return; const t0=AC.currentTime, vol=VOL.sfx/10;
  if(!fin){ const f=392*Math.pow(2,Math.min(i,16)*2/12);
    for(const [mul,type,gv] of [[1,"triangle",.11],[2,"sine",.05],[1.5,"sine",.03*Math.min(1,i/4)]]){ const o=AC.createOscillator(), g=AC.createGain(); o.type=type;
      o.frequency.setValueAtTime(f*mul,t0); o.frequency.exponentialRampToValueAtTime(f*mul*1.04,t0+.12);
      g.gain.setValueAtTime(.0001,t0); g.gain.exponentialRampToValueAtTime(Math.max(.0002,gv*vol*(1+i*.06)),t0+.012); g.gain.exponentialRampToValueAtTime(.0005,t0+.26);
      o.connect(g).connect(AUD.master); o.start(t0); o.stop(t0+.3); }
    return; }
  // the final slam: low drop + noise burst + a chord that gets richer with heat
  const heat=Math.min(i,10);
  { const o=AC.createOscillator(), g=AC.createGain(); o.type="sine"; o.frequency.setValueAtTime(180,t0); o.frequency.exponentialRampToValueAtTime(48,t0+.45);
    g.gain.setValueAtTime(Math.max(.0002,(.18+heat*.02)*vol),t0); g.gain.exponentialRampToValueAtTime(.0005,t0+.55); o.connect(g).connect(AUD.master); o.start(t0); o.stop(t0+.6); }
  { const len=Math.floor(AC.sampleRate*.35), buf=AC.createBuffer(1,len,AC.sampleRate), d=buf.getChannelData(0); for(let k=0;k<len;k++) d[k]=(Math.random()*2-1)*Math.pow(1-k/len,2.2);
    const s=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain(); s.buffer=buf; f.type="lowpass"; f.frequency.value=1200+heat*500; g.gain.value=(.05+heat*.012)*vol; s.connect(f).connect(g).connect(AUD.master); s.start(t0); }
  const root=262*Math.pow(2,Math.min(heat,8)/12), notes=[1,1.25,1.5,2,2.5,3].slice(0,2+Math.min(4,Math.ceil(heat/2)));
  notes.forEach((m,j)=>{ const o=AC.createOscillator(), g=AC.createGain(); o.type=j%2?"sine":"triangle"; o.frequency.setValueAtTime(root*m,t0+.02+j*.025);
    g.gain.setValueAtTime(.0001,t0); g.gain.exponentialRampToValueAtTime(Math.max(.0002,.06*vol),t0+.04+j*.025); g.gain.exponentialRampToValueAtTime(.0005,t0+.9+heat*.05);
    o.connect(g).connect(AUD.master); o.start(t0); o.stop(t0+1.1+heat*.05); });
  }catch(e){} }
function sbWait(ms){ return new Promise(r=>setTimeout(r,SBQ&&SBQ.fast?Math.round(T_(ms)*.15):T_(ms))); }
function sbFire(b,heat){ let f=b.querySelector(".sb-fire"); if(!f){ f=document.createElement("div"); f.className="sb-fire"; f.setAttribute("aria-hidden","true");
    f.innerHTML=Array.from({length:7},(_,i)=>`<i style="--i:${i};--o:${((i*37)%7-3)*13}px;--dl:${(i*.13)%0.6}s"></i>`).join(""); b.prepend(f); }
  f.style.setProperty("--heat",Math.min(heat,12)); b.dataset.heat=heat>=9?3:heat>=5?2:heat>=2?1:0; }
function sbSet(b,sel,val,tier){ const n=b.querySelector(sel); if(!n) return; const bb=n.querySelector("b"); bb.textContent=val;
  n.className=n.className.replace(/\bt\d\b/g,"").trim()+" t"+tier; n.dataset.t=tier; n.classList.remove("tick"); void n.offsetWidth; n.classList.add("tick"); }
function sbTag(b,html,cls=""){ let row=b.querySelector(".sb-steps"); if(!row){ row=document.createElement("div"); row.className="sb-steps"; b.appendChild(row); }
  row.insertAdjacentHTML("beforeend",`<span class="sbtag ${cls}">${html}</span>`); }
function stepIcon(s){ if(s.r) return `<span class="sbi">${relicIcon(s.r)}</span>`; if(s.icon==="red") return `<span class="sbi tile p-red mini"><b>A</b></span>`; if(s.icon==="hone") return `<span class="sbi">⚒</span>`; return ""; }
async function scoreSequence(R,w,tiles){
  const st=$("#stage"), b=$("#scoreboard"); if(!st||!b) return;
  SBQ={fast:false}; const skip=()=>{ if(SBQ) SBQ.fast=true; }; addEventListener("pointerdown",skip,true);
  C._sbHold=performance.now()+1e7; b.classList.remove("fire","crit"); b.classList.add("on","seq"); b.querySelector(".sb-steps")?.remove();
  let heat=0; sbFire(b,0);
  const echo=!!C.echo, total=R.total*(echo?2:1);
  // 1. Spell Power: tile by tile
  let sp=0; sbSet(b,".sb-n.chip",0,1); sbSet(b,".sb-n.mult",R.fallback?1:(R.base!=null?R.base:w.mult),1); b.querySelector(".sb-tot b").textContent="?";
  const els=[...document.querySelectorAll("#sgtiles [data-u]")];
  const per=Math.max(45,Math.min(110,900/Math.max(1,tiles.length)));
  let ti=0;
  for(const t of tiles){ if(t.ch===","||t.ch==="!") continue; const v=t.ch==="?"?(R.resolved[t.uid]?tileChip(t,R.resolved[t.uid]):0):tileChip(t,R.fallback?R.resolved[t.uid]:undefined);
    sp+=v; const el=els.find(e=>+e.dataset.u===t.uid); if(el){ el.classList.remove("sbpop"); void el.offsetWidth; el.classList.add("sbpop"); }
    sbSet(b,".sb-n.chip",sp,SB_TIER.sp(sp)); sbTone(ti*.5); ti++; await sbWait(per); }
  for(const s of (R.spSteps||[])){ sp+=s.v; sbSet(b,".sb-n.chip",sp,SB_TIER.sp(sp)); sbTag(b,`${s.label} <b>+${s.v}</b>`,"sp"); sbTone(ti*.5); ti++; await sbWait(160); }
  if(sp!==R.chips){ sp=R.chips; sbSet(b,".sb-n.chip",sp,SB_TIER.sp(sp)); }
  await sbWait(120);
  // 2. Arcana: one source at a time, the fire grows with every step
  let m=R.fallback?1:(R.base!=null?R.base:w.mult), i=0;
  const steps=(R.steps||[]).slice();
  for(const s of steps){ m=+(m+s.v).toFixed(2); i++; heat++;
    if(s.r) flashRelics([s.r]);
    sbSet(b,".sb-n.mult",m,SB_TIER.mult(m)); sbFire(b,heat);
    sbTag(b,`${stepIcon(s)}${s.r?RELICS[s.r].name:s.label} <b>+${s.v}</b>`);
    sbTone(3+i); await sbWait(Math.max(150,300-i*14)); }
  if(Math.abs(m-R.mult)>.001){ m=R.mult; sbSet(b,".sb-n.mult",m,SB_TIER.mult(m)); }
  const xs=[]; if(R.journal) xs.push({r:"journal",label:"Journal"}); if(echo) xs.push({label:"Echo Draught"});
  for(const x of xs){ heat+=2; i++; if(x.r) flashRelics([x.r]); sbTag(b,`${x.r?stepIcon({r:x.r}):""}${x.label} <b>×2</b>`,"x2"); sbFire(b,heat); sbTone(3+i); await sbWait(260); }
  // 3. the total slams in
  heat+=R.crit&&!R.fallback?2:0; heat+=total>=200?2:total>=80?1:0; sbFire(b,heat);
  const tb=b.querySelector(".sb-tot b"); const dur=SBQ.fast?60:T_(Math.min(520,220+heat*35)), t0=performance.now();
  await new Promise(res=>{ const tick=()=>{ const k=Math.min(1,(performance.now()-t0)/dur); tb.textContent=Math.round(total*k*k); if(k<1) requestAnimationFrame(tick); else res(); }; tick(); });
  tb.textContent=total; b.classList.toggle("crit",!!(R.crit&&!R.fallback)); b.classList.remove("slam"); void b.offsetWidth; b.classList.add("slam");
  sbTone(heat,true); if(heat>=5&&typeof shake==="function") shake(Math.min(14,4+heat));
  await sbWait(260+Math.min(heat,10)*25);
  removeEventListener("pointerdown",skip,true); SBQ=null;
  b.classList.remove("seq"); if(C){ C._sbHold=0; }
}
function v17Prev(){ if(!C||!C.bar.length) return null; const w=WEAPONS[G.weapons[C.wi]]; return evaluate(C.bar.map(u=>C.t[u]),w,true); }
{ const ca=cast; cast=async function(){
    if(!C||C.busy||C.over||!C.bar.length) return ca.apply(this,arguments);
    const wid=G.weapons[C.wi], w=WEAPONS[wid];
    if(C.energy<wCost(wid)) return ca.apply(this,arguments);
    const tiles=C.bar.map(u=>C.t[u]); const R=evaluate(tiles,w,true);
    if(!R.valid) return ca.apply(this,arguments);
    const guided=C.tut&&!C.tut.free&&C.tut.phase!=="play";
    if(guided&&!tg("cast")) return ca.apply(this,arguments);
    const nb=tiles.filter(t=>t.blood).length, cost=bloodCost(nb);
    if(nb&&G.hp-cost<=0){ toast(`Blood Ink would cost ${cost} HP. You can't pay with your last HP.`); snd("buzz"); sigilShake(); return; }
    const evo=tiles.filter(t=>t.evo).map(t=>t.uid);
    const cc=C, before=cc.es.map(e=>e.hp>0&&!e.dead);
    C.busy=true; renderCombat();
    try{ await scoreSequence(R,w,tiles); }catch(e){ SBQ=null; if(C) C._sbHold=0; }
    if(!C||C!==cc||C.over){ return; }
    C.busy=false;
    if(nb){ G.hp=Math.max(1,G.hp-cost); G.stats.bloodPaid=(G.stats.bloodPaid||0)+cost; log(`Blood Ink: ${nb} letter${nb>1?"s":""} for ${cost} HP.`); try{ const pc=center("p"); numPop(pc.x,pc.top+20,`-${cost}`,8,"#c1272d"); updateBar("p"); flashRelics(["bloodink"]); }catch(e){} }
    const r=await ca.apply(this,arguments);
    if(evo.length){ const kills=cc.es.filter((e,j)=>before[j]&&(e.hp<=0||e.dead)).length;
      if(kills){ for(const u of evo){ const gain=EVO_STEP*kills; const dt=G.deck.find(x=>x.uid===u); if(dt){ dt.evoSP=(dt.evoSP||0)+gain; }
          if(cc.t[u]) cc.t[u].evoSP=(cc.t[u].evoSP||0)+gain; toast(`${cc.t[u]?cc.t[u].ch:"Tile"} evolves: +${gain} Spell Power forever.`); }
        try{ if(C===cc&&!cc.over) renderCombat(); }catch(e){} save(); } }
    return r; }; }

/* ---- the gold and red paint text in the shelf tooltips ---- */

/* ================= ACT EVENTS ("?" nodes) ================= */
const EV_CHANCE=.55;
function evLetters(f=()=>true){ return t=>/[A-Z]/.test(t.ch)&&f(t); }
function evPickTile(title,filter,cb){ if(!G.deck.some(filter)){ toast("No eligible tiles."); return false; } pickTile(title,filter,cb,true); return true; }
function evNonStarterRelics(){ return G.relics.filter(r=>RELICS[r]&&!RELICS[r].starter); }
function evRelicChoice(n,title,cb){ const opts=[]; for(let k=0;k<n;k++){ const r=randomRelic(opts); if(r) opts.push(r); }
  if(!opts.length){ G.gold+=60; cb("No relic left to find: +60 gold instead."); return; }
  window._evRel=id=>{ window._modalLocked=false; closeModal(); gainRelic(id); cb(`You take the <b>${RELICS[id].name}</b>.`); };
  window._modalLocked=true;
  openModal(`<h2>${title}</h2><div class="cards">${opts.map(r=>`<div class="card btnlike" role="button" tabindex="0" onclick="_evRel('${r}')" onkeydown="if(event.key==='Enter')_evRel('${r}')"><div class="relic" style="margin:auto">${relicIcon(r)}</div><h3>${RELICS[r].name}</h3><div class="muted">${RELICS[r].d}</div></div>`).join("")}</div>`); }
function evMyRelic(title,cb){ const list=evNonStarterRelics(); if(!list.length) return false;
  window._evMine=id=>{ closeModal(); cb(id); };
  openModal(`<h2>${title}</h2><div class="cards">${list.map(r=>`<div class="card btnlike" role="button" tabindex="0" onclick="_evMine('${r}')"><div class="relic" style="margin:auto">${relicIcon(r)}</div><h3>${RELICS[r].name}</h3><div class="muted">${RELICS[r].d}</div></div>`).join("")}</div><div><button class="btn" onclick="closeModal()">Cancel</button></div>`); return true; }
function evLoseRelic(id){ G.relics=G.relics.filter(x=>x!==id); if(id==="berry"){ G.maxHp=Math.max(1,G.maxHp-7); G.hp=Math.min(G.hp,G.maxHp); } renderHUD(); }
function evPotion(){ const id=pick(potionPool()); return addPotion(id)?POTIONS[id].name:null; }
function evMaxHp(d){ G.maxHp=Math.max(10,G.maxHp+d); if(d>0) G.hp+=d; G.hp=Math.min(G.hp,G.maxHp); }
function evHurt(n){ G.hp=Math.max(1,G.hp-n); }
function evUpRandom(n,lvl){ const pool=shuffle(G.deck.filter(t=>/[A-Z]/.test(t.ch)&&t.lvl<lvl)); const got=pool.slice(0,n); got.forEach(t=>t.lvl=lvl); return got; }
function evPaint(t,col){ t.paint=col; }

const EVENTS={
  /* ---------- Act 1: The Outskirts ---------- */
  carvetree:{acts:[1],name:"The Carving Tree",art:"thornbloom",host:"The Carving Tree",line:"Every letter carved in me grows a little stronger.",
    text:"An old oak stands alone in the field. Its bark is covered in letters carved before the war, and the grooves still glow faintly.",
    opts:[{b:"Carve deep",s:"A letter tile of your choice becomes <b>Level 3</b> (+6 Spell Power). Lose 6 HP.",ok:()=>G.hp>6&&G.deck.some(evLetters(t=>t.lvl<3)),
        go:done=>evPickTile("Carve a tile to Level 3",evLetters(t=>t.lvl<3),t=>{ t.lvl=3; evHurt(6); done(`${t.ch} is carved deep: <b>Level 3</b>. −6 HP.`); })},
      {b:"Rest in the shade",s:"Heal 12 HP.",go:done=>{ const h=Math.min(12,G.maxHp-G.hp); G.hp+=h; done(`You nap under the branches. +${h} HP.`); }}]},
  slimenest:{acts:[1],name:"Slime Nest",art:"slime",host:"A sleepy slime",line:"Blub… blub…",
    text:"A nest of slimes sleeps in a puddle of goo. Something shiny is stuck at the bottom, and loose coins glitter around the edges.",
    opts:[{b:"Reach inside",s:"Gain a random relic. Lose 10 HP.",ok:()=>G.hp>10,go:done=>{ const r=randomRelic(); evHurt(10); if(r){ gainRelic(r); done(`You pull out the <b>${RELICS[r].name}</b>, dripping. −10 HP.`); } else { G.gold+=60; done("Only coins in there: +60 gold. −10 HP."); } }},
      {b:"Scrape the edges",s:"+35 gold.",go:done=>{ G.gold+=35; done("You fill your pockets quietly. +35 gold."); }}]},
  scribe:{acts:[1],name:"The Lost Scribe",art:"owlhost",host:"A lost scribe",line:"Hoo… which way is the Tower?",
    text:"An old owl with ink-stained feathers is lost on the road. He offers to fix your letters in exchange for a little help.",
    opts:[{b:"Pay 50 gold",s:"He re-inks <b>2 tiles</b> of your choice to Level 2.",ok:()=>G.gold>=50&&G.deck.some(evLetters(t=>t.lvl===1)),
        go:done=>{ G.gold-=50; const up=[]; const one=()=>{ if(up.length>=2||!G.deck.some(evLetters(t=>t.lvl===1))) return done(`${up.join(" and ")} upgraded to <b>Level 2</b>. −50 gold.`);
          pickTile(`Re-ink a tile (${up.length+1}/2)`,evLetters(t=>t.lvl===1),t=>{ t.lvl=2; up.push(t.ch); one(); },false); }; one(); }},
      {b:"Trade a consumable",s:"Give him one consumable. He erases <b>1 tile</b> from your deck.",ok:()=>G.potions.length>0&&G.deck.length>5,
        go:done=>{ const p=G.potions.shift(); pickTile("Erase a tile from your deck",()=>true,t=>{ G.deck=G.deck.filter(x=>x!==t); done(`You hand over ${POTIONS[p].name}. ${t.ch} is erased from your deck.`); },false); }}]},
  meadow:{acts:[1],name:"Wildflower Meadow",art:"squirrel",artOpt:{paint:"gold"},host:"Bushy the Squirrel",line:"These petals stain everything. Lovely, isn't it?",
    text:"The meadow is full of crushed petals that stain everything they touch. Pick a colour and press two tiles into the flowers.",
    opts:["red","gold","green"].map(col=>({b:`${col[0].toUpperCase()+col.slice(1)} petals`,s:`Paint <b>2 tiles</b> of your choice: ${PAINTS[col].name.split(" · ")[1]}.`,ok:()=>G.deck.some(evLetters()),
      go:done=>{ const got=[]; const one=()=>{ if(got.length>=2) return done(`${got.join(" and ")} painted ${col}.`);
        pickTile(`Paint a tile ${col} (${got.length+1}/2)`,evLetters(t=>t.paint!==col),t=>{ evPaint(t,col); got.push(t.ch); one(); },false); }; one(); }}))},
  camp:{acts:[1],name:"Abandoned Camp",art:"campfire",host:"Abandoned Camp",line:"The embers are still warm.",
    text:"Someone left in a hurry. A backpack hangs on a branch, and a dry bedroll lies next to the cold fire.",
    opts:[{b:"Take the backpack",s:"A random consumable and a random [ ? ], [ ! ] or [ , ] tile.",go:done=>{ const p=evPotion(); const ch=pick(["?","!",","]); deckAdd(newTile(ch)); done(`${p?p+" and ":""}a [ ${ch} ] tile.${p?"":" (Your consumable slots were full.)"}`); }},
      {b:"Take the bedroll",s:"+5 Max HP.",go:done=>{ evMaxHp(5); done("You sleep better than you have in weeks. +5 Max HP."); }}]},
  fossil:{acts:[1,2],name:"The Living Fossil",art:"turtle",host:"The Living Fossil",line:"I have waited ten thousand years to teach someone how to grow.",
    text:"A fossil hums inside the rock, still alive after ten thousand years. It offers to share its secret with one of your letters: <b>evolution</b>.",
    opts:[{b:"Touch the fossil",s:"A letter tile of your choice becomes <b>Evolving</b>: every enemy killed by a cast that uses it gives it <b>+5 Spell Power forever</b>.",ok:()=>G.deck.some(evLetters(t=>!t.evo)),
        go:done=>evPickTile("Choose a tile to evolve",evLetters(t=>!t.evo),t=>{ t.evo=true; t.evoSP=t.evoSP||0; done(`${t.ch} is now <b>Evolving</b>. Finish enemies with it.`); })}]},
  /* ---------- Act 2: The Ruined City ---------- */
  scraprat:{acts:[2],name:"Scrap Dealer",art:"rat2",host:"Nibbs the Scrap Rat",line:"Everything's for sale, friend. Everything!",
    text:"A rat with a cart full of junk blocks the alley. He sniffs at your relics with great interest.",
    opts:[{b:"Swap a relic",s:"Give 1 relic (not your starter). Choose 1 of 3 random relics.",ok:()=>evNonStarterRelics().length>0,
        go:done=>evMyRelic("Give which relic?",id=>{ evLoseRelic(id); evRelicChoice(3,"Pick one from the cart",msg=>done(`He takes the ${RELICS[id].name}. ${msg}`)); })},
      {b:"Sell a relic",s:"+100 gold for 1 relic (not your starter).",ok:()=>evNonStarterRelics().length>0,
        go:done=>evMyRelic("Sell which relic?",id=>{ evLoseRelic(id); G.gold+=100; done(`Sold the ${RELICS[id].name}. +100 gold.`); })}]},
  printer:{acts:[2],name:"The Old Printer",art:"repairbot",host:"The Old Printer",line:"PAPER JAM… JUST KIDDING. INSERT COIN.",
    text:"A printing press still runs in the ruins of a newspaper office. The ink is fresh. Nobody knows who keeps filling it.",
    opts:[{b:"Copy a tile · 60 gold",s:"Add an exact copy of a tile (level and paint) to your deck.",ok:()=>G.gold>=60,
        go:done=>evPickTile("Copy which tile?",()=>true,t=>{ G.gold-=60; const c=deckAdd(newTile(t.ch,{lvl:t.lvl,paint:t.paint,fort:t.fort})); done(`Printed another ${tileLabel(c)} tile. −60 gold.`); })},
      {b:"Print in bold · 90 gold",s:"A letter tile of your choice becomes <b>Level 3</b>.",ok:()=>G.gold>=90&&G.deck.some(evLetters(t=>t.lvl<3)),
        go:done=>evPickTile("Print which tile in bold?",evLetters(t=>t.lvl<3),t=>{ G.gold-=90; t.lvl=3; done(`${t.ch} is printed in bold: <b>Level 3</b>. −90 gold.`); })}]},
  vending:{acts:[2],name:"Broken Vending Machine",art:"robocoon",host:"Vending machine",line:"*bzzt* THANK YOU FOR YOUR PURCHASE *bzzt*",
    text:"A vending machine still blinks in a dead mall. The buttons work. Mostly.",
    opts:[{b:()=>`Insert ${25+15*(EVS.buys||0)} gold`,s:"A random consumable. You can buy up to 3, and each costs 15 more.",keep:true,ok:()=>(EVS.buys||0)<3&&G.gold>=25+15*(EVS.buys||0)&&G.potions.length<maxPotions(),
        go:done=>{ const c=25+15*(EVS.buys||0); const p=evPotion(); if(p){ G.gold-=c; EVS.buys=(EVS.buys||0)+1; } done(p?`Clunk! ${p}. −${c} gold.`:"Your consumable slots are full.",true); }},
      {b:"Kick it",s:"A random consumable. Lose 7 HP.",ok:()=>!EVS.kicked&&G.hp>7&&G.potions.length<maxPotions(),keep:true,
        go:done=>{ EVS.kicked=true; evHurt(7); const p=evPotion(); done(`Ow. ${p||"Nothing"} drops out. −7 HP.`,true); }}]},
  graffiti:{acts:[2],name:"Graffiti Wall",art:"raccoon",host:"Rascal",line:"Leave your mark! Everybody does.",
    text:"A raccoon covered in spray paint guards a wall full of tags. Old spells hide between the doodles.",
    opts:[{b:"Tag your name",s:"A letter tile of your choice becomes <b>Level 3</b>. Lose 6 Max HP.",ok:()=>G.maxHp>16&&G.deck.some(evLetters(t=>t.lvl<3)),
        go:done=>evPickTile("Tag which tile?",evLetters(t=>t.lvl<3),t=>{ t.lvl=3; evMaxHp(-6); done(`${t.ch} is now <b>Level 3</b>. −6 Max HP.`); })},
      {b:"Spray wildly",s:"3 random tiles get random paint.",go:done=>{ const got=shuffle(G.deck.filter(evLetters())).slice(0,3); got.forEach(t=>evPaint(t,pick(PAINT_ORDER))); done(`Splat! ${got.map(t=>`${t.ch} (${t.paint})`).join(", ")}.`); }}]},
  casino:{acts:[2],name:"Back-Alley Casino",art:"foxhost",host:"Lucky the Fox",line:"Double or nothing, darling!",
    text:"Lucky runs a table in the back of a ruined bar. The cards look marked, but the gold looks real.",
    opts:[{b:"Bet 50 gold",s:"50%: win 110 gold. 50%: lose the bet.",ok:()=>G.gold>=50,go:done=>{ G.gold-=50; if(Math.random()<.5){ G.gold+=110; done("Lucky curses. You win <b>110 gold</b>!"); } else done("The house wins. −50 gold."); }},
      {b:"Bet a relic",s:"50%: gain 2 random relics. 50%: lose the relic.",ok:()=>evNonStarterRelics().length>0,
        go:done=>evMyRelic("Bet which relic?",id=>{ if(Math.random()<.5){ const a=randomRelic(), b2=a&&randomRelic([a]); [a,b2].filter(Boolean).forEach(gainRelic); done(`You win! ${[a,b2].filter(Boolean).map(r=>`<b>${RELICS[r].name}</b>`).join(" and ")||"(nothing left to win)"}.`); }
          else { evLoseRelic(id); done(`Lucky pockets the ${RELICS[id].name}.`); } })}]},
  /* ---------- Act 3: The Tower ---------- */
  interrogation:{acts:[3],name:"Interrogation Room",art:"warden",host:"An empty chair",line:"The recorder is still running.",
    text:"Files about the Prisoners are scattered on the table. Reading them would teach you a lot, and cost you some peace of mind.",
    opts:[{b:"Read the files",s:"Choose 1 of 3 relics. Lose 10 Max HP.",ok:()=>G.maxHp>20,go:done=>{ evMaxHp(-10); evRelicChoice(3,"What you learned",msg=>done(`${msg} −10 Max HP.`)); }},
      {b:"Burn the files",s:"Remove <b>2 tiles</b> from your deck.",ok:()=>G.deck.length>6,
        go:done=>{ const gone=[]; const one=()=>{ if(gone.length>=2) return done(`${gone.join(" and ")} burned away.`); pickTile(`Burn a tile (${gone.length+1}/2)`,()=>true,t=>{ G.deck=G.deck.filter(x=>x!==t); gone.push(t.ch); one(); },false); }; one(); }}]},
  lab:{acts:[3],name:"Alien Lab",art:"brainjar",host:"Specimen 7",line:"Volunteer? Excellent. Hold still.",
    text:"Jars bubble on every shelf. A brain in a jar offers you two experiments. It promises they are mostly safe.",
    opts:[{b:"Inject the serum",s:"A letter tile of your choice turns into a random rare letter (Q, Z, X or J) at Level 2.",ok:()=>G.deck.some(evLetters()),
        go:done=>evPickTile("Inject which tile?",evLetters(),t=>{ const old=t.ch; t.ch=pick(["Q","Z","X","J"]); t.lvl=Math.max(2,t.lvl); done(`${old} mutates into <b>${t.ch}</b> (Level ${t.lvl}).`); })},
      {b:"Drink the sample",s:"50%: +10 Max HP. 50%: −8 Max HP.",go:done=>{ if(Math.random()<.5){ evMaxHp(10); done("You feel amazing. +10 Max HP."); } else { evMaxHp(-8); done("You feel terrible. −8 Max HP."); } }}]},
  escapee:{acts:[3],name:"The Escapee",art:"prisoner",host:"A prisoner",line:"Please… the guards are coming.",
    text:"A captured alien has slipped out of its cell. It begs you to hold the door while it runs.",
    opts:[{b:"Help it · −15 HP",s:"Gain a random relic.",ok:()=>G.hp>15,go:done=>{ evHurt(15); const r=randomRelic(); if(r) gainRelic(r); done(`You hold the door. It leaves you a gift: <b>${r?RELICS[r].name:"60 gold"}</b>. −15 HP.`); if(!r) G.gold+=60; }},
      {b:"Turn it in",s:"+80 gold.",go:done=>{ G.gold+=80; done("The Tower pays its informers. +80 gold."); }}]},
  echo:{acts:[3],name:"Echo Chamber",art:"moth",host:"The Echo",line:"…echo… echo… echo…",
    text:"A round room where every sound comes back twice. Speak a letter, or just listen.",
    opts:[{b:"Speak a letter",s:"Choose a letter tile: add <b>2 copies</b> of that letter (Level 1) to your deck.",ok:()=>G.deck.some(evLetters()),
        go:done=>evPickTile("Speak which letter?",evLetters(),t=>{ deckAdd(newTile(t.ch)); deckAdd(newTile(t.ch)); done(`${t.ch}… ${t.ch}… Two new ${t.ch} tiles.`); })},
      {b:"Listen",s:"2 random Level 1 letter tiles become Level 2.",go:done=>{ const got=evUpRandom(2,2); done(got.length?`${got.map(t=>t.ch).join(" and ")} upgraded to Level 2.`:"Nothing left to upgrade."); }}]},
  armory:{acts:[3],name:"Old Armory",art:"knight",host:"A rusty knight",line:"Take what you need. I won't be using it.",
    text:"Racks of old-world weapons line the walls, guarded by an empty suit of armour.",
    opts:[{b:"Swap a weapon",s:"Trade one of your weapons for a random Altar weapon you don't have.",ok:()=>ALTAR_POOL.some(w=>!G.weapons.includes(w)),
        go:done=>{ window._evW=i=>{ closeModal(); const pool=ALTAR_POOL.filter(w=>!G.weapons.includes(w)); const nw=pick(pool), old=G.weapons[i]; G.weapons[i]=nw; done(`You leave the ${WEAPONS[old].name} and take the <b>${WEAPONS[nw].name}</b>.`); };
          openModal(`<h2>Leave which weapon?</h2><div class="row" style="justify-content:center;gap:14px;flex-wrap:wrap">${G.weapons.map((id,i)=>`<button class="btn honepick" onclick="_evW(${i})"><span class="hwi">${WICON[id]?WICON[id]():""}</span><b>${WEAPONS[id].name}</b></button>`).join("")}</div><div><button class="btn" onclick="closeModal()">Cancel</button></div>`); }},
      {b:"Raid the crates · 100 gold",s:"Gain a random relic.",ok:()=>G.gold>=100,go:done=>{ G.gold-=100; const r=randomRelic(); if(r) gainRelic(r); else G.gold+=100; done(r?`Inside: the <b>${RELICS[r].name}</b>. −100 gold.`:"Empty. Your gold is refunded."); }}]},
  /* ---------- Act 4: The Lexicore Chamber ---------- */
  memcore:{acts:[4],name:"Memory Core",art:"robohost",artOpt:{face:"owl"},host:"MEMORY CORE",line:"UPLOAD COMPLETE IN 3… 2…",
    text:"A humming core stores the memories of every climber who came before you. It offers to share them, for a price.",
    opts:[{b:"Absorb the memories",s:"3 random Level 1 letter tiles become Level 2. Lose 10% of your Max HP.",go:done=>{ const got=evUpRandom(3,2); evMaxHp(-Math.max(1,Math.round(G.maxHp*.1))); done(`${got.map(t=>t.ch).join(", ")||"Nothing"} upgraded to Level 2. Max HP reduced.`); }}]},
  backup:{acts:[4],name:"Backup Station",art:"robohost",artOpt:{face:"frog"},host:"BACKUP STATION",line:"SELECT ONE SERVICE.",
    text:"An old maintenance station still has power. It can repair you, or give you one of its spare parts.",
    opts:[{b:"Full repair",s:"Heal to full HP.",go:done=>{ const h=G.maxHp-G.hp; G.hp=G.maxHp; done(`Fully repaired. +${h} HP.`); }},
      {b:"Salvage a part",s:"Gain a random relic.",go:done=>{ const r=randomRelic(); if(r) gainRelic(r); else G.gold+=60; done(r?`You take the <b>${RELICS[r].name}</b>.`:"Nothing left: +60 gold."); }}]},
};
let EVS=null; // the event on screen
function actEventPool(act){ const seen=(G.evSeen||[]); return Object.keys(EVENTS).filter(id=>EVENTS[id].acts.includes(act)&&!seen.includes(id)); }
{ const se=showEvent; showEvent=function(){
    if(hasR("magnet")) return startClaw();
    const pool=actEventPool(G.act||1);
    const force=window.__forceEvent; window.__forceEvent=null;
    if(force&&EVENTS[force]) return startActEvent(force);
    if(pool.length&&Math.random()<EV_CHANCE) return startActEvent(pick(pool));
    return se.apply(this,arguments); }; }
function startActEvent(id){ G.evSeen=G.evSeen||[]; if(!G.evSeen.includes(id)) G.evSeen.push(id); EVS={id,res:null}; G.screen="actevent"; G.evCur=id; renderHUD(); renderActEvent(); save(); }
function evText(x){ return typeof x==="function"?x():x; }
function renderActEvent(){ if(!EVS) return; const E=EVENTS[EVS.id]; const robo=(G.act||1)>=4;
  const opts=EVS.res&&!EVS.keep?"":E.opts.map((o,i)=>{ const ok=!o.ok||o.ok(); return `<button class="evopt" onclick="chooseEvent(${i})" ${ok?"":"disabled"}><b>${i+1} · ${evText(o.b)}</b><span>${o.s}</span></button>`; }).join("")
    +`<button class="evopt leave" onclick="leaveEvent()"><b>${E.opts.length+1} · ${EVS.res?"Continue":"Leave"}</b>${EVS.res?"":"<span>Walk away.</span>"}</button>`;
  $("#app").innerHTML=sceneWrap(`<div class="shop-title">${E.name}</div><div class="evbox">
      <div class="evart">${artSVG(E.art,E.artOpt||{})}<div class="evhost"><b>${E.host}</b><br>${E.line}</div></div>
      <div class="evcard">
        <div class="paper evtext">${E.text}${EVS.res?`<div class="evres">${EVS.res}</div>`:""}</div>
        <div class="evopts">${EVS.res&&!EVS.keep?`<button class="evopt leave" onclick="leaveEvent()"><b>Continue</b></button>`:opts}</div></div></div>`,"evscene");
  fitScene(); }
function chooseEvent(i){ if(!EVS) return; const E=EVENTS[EVS.id], o=E.opts[i]; if(!o||(o.ok&&!o.ok())||(EVS.res&&!EVS.keep)) return;
  snd("tap"); o.go((msg,keep)=>{ if(!EVS) return; EVS.res=msg; EVS.keep=!!keep||!!o.keep; renderHUD(); renderActEvent(); save(); }); }
function leaveEvent(){ EVS=null; G.evCur=null; snd("tap"); showMap(); }
addEventListener("keydown",e=>{ if(!G||G.screen!=="actevent"||!EVS||!$("#modal").hidden||e.metaKey||e.ctrlKey||e.altKey) return;
  const n=/^[1-9]$/.test(e.key)?+e.key:0; const E=EVENTS[EVS.id]; if(!n) { if(e.key==="Enter"&&EVS.res&&!EVS.keep){ e.preventDefault(); leaveEvent(); } return; }
  e.preventDefault(); if(EVS.res&&!EVS.keep) return leaveEvent(); if(n===E.opts.length+1) return leaveEvent(); chooseEvent(n-1); },true);

/* ---- boot / save migration (v1.6 saves) ---- */
function v17Migrate(s){ if(!s) return s;
  try{ for(const t of (s.deck||[])) if(t.paint==="blue") t.paint="red";
    if(s.relics&&s.relics.includes("r2")){ s.relics=s.relics.filter(r=>r!=="r2"); if(!s.relics.includes("r1")) s.relics.push("r1"); s.parity=s.parity||"odd"; }
    if(s.relics&&s.relics.includes("r1")&&!s.parity) s.parity="even";
    if(s.screen==="actevent"){ s.screen="map"; } }catch(e){}
  return s; }
{ const ls=loadSave; loadSave=function(){ return v17Migrate(ls()); }; }
{ const sm=showMap; showMap=function(){ if(G&&G.screen==="actevent") EVS=null; return sm.apply(this,arguments); }; }
