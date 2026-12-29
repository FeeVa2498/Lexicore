import sys, re
src_path = sys.argv[1]
s = open(src_path, encoding="utf-8").read()
JS = open("/home/claude/work/v17/v17.js", encoding="utf-8").read()
CSS = open("/home/claude/work/v17/v17.css", encoding="utf-8").read()

def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, f"expected {count} got {n}: {old[:80]!r}"
    s = s.replace(old, new)

assert "v1.7: red/gold paint" not in s, "already patched"

# ---- evaluate(): step tracking + v1.7 hooks ----
rep('const R = {valid:false, reason:"", chips:0, mult:0, total:0, crit:false, L:"", notes:[], fired:[], fallback:false, bang:0, resolved:{}};',
    'const R = {valid:false, reason:"", chips:0, mult:0, total:0, crit:false, L:"", notes:[], fired:[], fallback:false, bang:0, resolved:{}, steps:[], spSteps:[]};')
rep('''    if(k){ R.chips+=bangBonus; R.bang=k; R.notes.push(`${"!".repeat(k)} +${bangBonus} Spell Power`); }
    R.total=R.chips; if(parts.length===1&&G.relics.includes("monocle")){ R.mult+=4; R.fired.push("monocle"); R.notes=R.notes.map(n=>n.replace(": Mult 1, no relics","")); R.notes.push("Monocle +4"); R.total=Math.floor(R.chips*R.mult); }''',
'''    if(k){ R.chips+=bangBonus; R.bang=k; R.notes.push(`${"!".repeat(k)} +${bangBonus} Spell Power`); R.spSteps.push({label:"!".repeat(k),v:bangBonus}); }
    if(parts.length===1&&typeof G!=="undefined"&&G) singleBonus(R,parts[0][0],runs[0]);
    R.mult=+R.mult.toFixed(2); R.total=R.mult>1?Math.floor(R.chips*R.mult):R.chips;''')
rep('''  if(statBonus){ R.chips+=statBonus; R.notes.push(`+${statBonus} ${w.kind==="atk"?"Might":"Robust"}`); }
  R.mult = w.mult;''',
'''  if(statBonus){ R.chips+=statBonus; R.notes.push(`+${statBonus} ${w.kind==="atk"?"Might":"Robust"}`); R.spSteps.push({label:w.kind==="atk"?"Might":"Robust",v:statBonus}); }
  R.mult = w.mult; wordBonus(R,tiles,w);''')
rep('''if(v){ R.mult+=v; R.fired.push(rid); R.relicVals[rid]=+v.toFixed(2);''',
    '''if(v){ R.mult+=v; R.fired.push(rid); R.relicVals[rid]=+v.toFixed(2); R.steps.push({r:rid,v:+v.toFixed(2)});''')
rep('''{ R.mult+=3; R.fired.push("parrot"); R.notes.push("Parrot +3"); }''',
    '''{ R.mult+=3; R.fired.push("parrot"); R.notes.push("Parrot +3"); R.steps.push({r:"parrot",v:3}); }''')
rep('''  if(k){ R.chips+=bangBonus; R.bang=k; R.notes.push(`${"!".repeat(k)} +${bangBonus} Spell Power`); }
  if(typeof G!=="undefined"&&G&&G.hero==="champion"&&G.hp<G.maxHp/2){ R.mult+=0.5; R.notes.push("Adrenaline +0.5"); }''',
'''  if(k){ R.chips+=bangBonus; R.bang=k; R.notes.push(`${"!".repeat(k)} +${bangBonus} Spell Power`); R.spSteps.push({label:"!".repeat(k),v:bangBonus}); }
  if(typeof G!=="undefined"&&G&&G.hero==="champion"&&G.hp<G.maxHp/2){ R.mult+=0.5; R.notes.push("Adrenaline +0.5"); R.steps.push({label:"Adrenaline",v:.5}); }''')

# ---- cast(): red paint no longer gives Might, blue is gone, gold is Fibonacci ----
rep('''  let extraDraw=0;
  for(const t of tiles){
    if(t.paint==="red") C.p.might++;
    if(t.paint==="blue") C.p.robust++;
    if(t.paint==="green") extraDraw++;
    if(t.paint==="gold"){ G.gold++; snd("coin"); }''',
'''  let extraDraw=0, goldN=0;
  for(const t of tiles){
    if(t.paint==="green") extraDraw++;
    if(t.paint==="gold") goldN++;''')
rep('''  C.hand=C.hand.filter(u=>!C.bar.includes(u));
  for(const u of C.bar){''', '''  if(goldN){ const gg=paintGold(goldN); G.gold+=gg; snd("coin"); log(`Gold paint ×${goldN}: +${gg} gold.`); }
  C.hand=C.hand.filter(u=>!C.bar.includes(u));
  for(const u of C.bar){''')

# ---- Painter: 3 tiles ----
rep('else if(PNT.sel.length<5) PNT.sel.push(uid); else { toast("Five tiles at most."); snd("buzz"); return; }',
    'else if(PNT.sel.length<PAINTER_MAX) PNT.sel.push(uid); else { toast("Three tiles at most."); snd("buzz"); return; }')
rep('Pick up to <b>5</b> tiles', 'Pick up to <b>${PAINTER_MAX}</b> tiles')
rep('Paint ${n}/5 tile', 'Paint ${n}/${PAINTER_MAX} tile')
rep('"Pick five tiles, I\'ll give them a swish."', '"Pick three tiles, I\'ll give them a swish."')
rep('"PAINT TAIL LOADED. SELECT FIVE TILES."', '"PAINT TAIL LOADED. SELECT THREE TILES."')
rep('One bucket today. Pick your five favourites!', 'One bucket today. Pick your three favourites!')
rep('PAINT LOADED. SELECT FIVE TILES.', 'PAINT LOADED. SELECT THREE TILES.')

# ---- insert the v1.7 block before BOOT, and CSS at the end of the main <style> ----
rep('/* ================= BOOT (with hot-reload state keeping) ================= */',
    'const PAINTER_MAX=3;\n' + JS + '\n/* ================= BOOT (with hot-reload state keeping) ================= */')
i = s.index('</style>')
s = s[:i] + CSS + s[i:]
open(src_path, "w", encoding="utf-8").write(s)
print("ok", len(s))
