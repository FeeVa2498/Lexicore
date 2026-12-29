import sys
p=sys.argv[1]; s=open(p,encoding="utf-8").read()
JS=open("/home/claude/work/v171/v171.js",encoding="utf-8").read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
assert "v1.7.1: Champion weapons" not in s
rep('    if(parts.length===1&&typeof G!=="undefined"&&G) singleBonus(R,parts[0][0],runs[0]);',
    '    bloodEdge(R,tiles,w);\n    if(parts.length===1&&typeof G!=="undefined"&&G) singleBonus(R,parts[0][0],runs[0]);')
rep('  R.mult = w.mult; wordBonus(R,tiles,w);','  R.mult = w.mult; bloodEdge(R,tiles,w); wordBonus(R,tiles,w);')
rep('''      if(wid==="greatsword"&&C.es[ti].hp>0){ C.es[ti].broken+=3; const self=Math.max(2,Math.floor(R.total*.2)); G.hp=Math.max(0,G.hp-self); log(`Critical! Broken 3, but the Greatsword bites back: −${self} HP.`); const pc=center("p"); numPop(pc.x,pc.top+20,`-${self}`,8,"#ff5a4e"); updateBar("p"); if(G.hp<=0&&!undying()){ renderCombat(); return gameOver("their own Greatsword"); } }''',
'''      if(wid==="greatsword"){ if(C.es[ti].hp>0) C.es[ti].broken+=3; const back=Math.min(C._bloodPaid||0,G.maxHp-G.hp);
        if(back>0){ G.hp+=back; log(`Critical! Broken 3. Blood Ink paid back: +${back} HP.`); const pc=center("p"); numPop(pc.x,pc.top+20,`+${back}`,8,"#3ddc84"); updateBar("p"); flashRelics(["bloodink"]); } else log("Critical! Broken 3."); }''')
rep('''    const gain = wid==="dumbbell" ? Math.max(1,Math.floor(R.total/5)) : Math.max(1,Math.floor(R.total/5));''',
'''    const gain = wid==="dumbbell" ? Math.max(1,Math.floor(R.total/5))+tiles.filter(t=>t.blood).length : Math.max(1,Math.floor(R.total/5));''')
rep('''healDB=2*C.p.might; G.hp=Math.min(G.maxHp,G.hp+healDB); log(`Critical! Heal ${healDB} (2 × Might).`);''',
'''healDB=Math.min(2*C.p.might,Math.floor(G.maxHp*DUMBBELL_HEAL_CAP)); G.hp=Math.min(G.maxHp,G.hp+healDB); log(`Critical! Heal ${healDB} (2 × Might, max 25% Max HP).`);''')
rep('''    const r=await ca.apply(this,arguments);
    if(evo.length){''','''    C._bloodPaid=nb?cost:0;
    const r=await ca.apply(this,arguments);
    cc._bloodPaid=0;
    if(evo.length){''')
rep('/* ================= BOOT (with hot-reload state keeping) ================= */', JS+'\n/* ================= BOOT (with hot-reload state keeping) ================= */')
open(p,"w",encoding="utf-8").write(s); print("ok")
