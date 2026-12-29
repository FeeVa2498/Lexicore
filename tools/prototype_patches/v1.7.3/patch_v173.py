import sys
p=sys.argv[1]; s=open(p,encoding="utf-8").read()
JS=open("/home/claude/work/v173/v173.js",encoding="utf-8").read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
assert "v1.7.3: Champion rework" not in s
# no more Adrenaline passive
rep('''  if(typeof G!=="undefined"&&G&&G.hero==="champion"&&G.hp<G.maxHp/2){ R.mult+=0.5; R.notes.push("Adrenaline +0.5"); R.steps.push({label:"Adrenaline",v:.5}); }\n''','')
# Greatsword crit: no Broken, no refund (Rage is in the score)
rep('''      if(wid==="greatsword"){ if(C.es[ti].hp>0) C.es[ti].broken+=3; const back=Math.min(C._bloodPaid||0,G.maxHp-G.hp);
        if(back>0){ G.hp+=back; log(`Critical! Broken 3. Blood Ink paid back: +${back} HP.`); const pc=center("p"); numPop(pc.x,pc.top+20,`+${back}`,8,"#3ddc84"); updateBar("p"); flashRelics(["bloodink"]); } else log("Critical! Broken 3."); }''',
'''      if(wid==="greatsword"){ log(R.rage?`Critical! Rage: +${R.rage} damage (${R.rage} HP missing).`:"Critical! Rage: no HP missing, no bonus."); }''')
# Dumbbell crit heal = half the output, max 25% Max HP
rep('''healDB=Math.min(2*C.p.might,Math.floor(G.maxHp*DUMBBELL_HEAL_CAP)); G.hp=Math.min(G.maxHp,G.hp+healDB); log(`Critical! Heal ${healDB} (2 × Might, max 25% Max HP).`);''',
'''healDB=Math.min(Math.floor(R.total*DUMBBELL_HEAL_OF_OUTPUT),Math.floor(G.maxHp*DUMBBELL_HEAL_CAP)); G.hp=Math.min(G.maxHp,G.hp+healDB); log(`Critical! Heal ${healDB} (½ output, max 25% Max HP).`);''')
# score sequence: flat bonuses (Rage) get their own tag before the total
rep('''  // 3. the total slams in''','''  for(const f of (R.flat||[])){ heat+=2; i++; sbTag(b,`${f.label} <b>+${f.v}</b>`,"x2"); sbFire(b,heat); sbTone(3+i); await sbWait(300); }
  // 3. the total slams in''')
rep('/* ================= BOOT (with hot-reload state keeping) ================= */', JS+'\n/* ================= BOOT (with hot-reload state keeping) ================= */')
pay='''    if(nb){ G.hp=Math.max(1,G.hp-cost); G.stats.bloodPaid=(G.stats.bloodPaid||0)+cost; log(`Blood Ink: ${nb} letter${nb>1?"s":""} for ${cost} HP.`); try{ const pc=center("p"); numPop(pc.x,pc.top+20,`-${cost}`,8,"#c1272d"); updateBar("p"); flashRelics(["bloodink"]); }catch(e){} }\n'''
rep(pay,"")
rep('''    C.busy=true; renderCombat();
    try{ await scoreSequence(R,w,tiles); }''',"    // Blood Ink is paid first, so Rage and other missing-HP bonuses on the board already count it\n"+pay+'''    const RS=nb?evaluate(tiles,w,true):R;
    C.busy=true; renderCombat();
    try{ await scoreSequence(RS,w,tiles); }''')
rep('    const RS=nb?evaluate(tiles,w,true):R;','    C._bloodPaidNow=true;\n    const RS=nb?evaluate(tiles,w,true):R;')
rep('    cc._bloodPaid=0;','    cc._bloodPaid=0; cc._bloodPaidNow=false;')
open(p,"w",encoding="utf-8").write(s); print("ok")
