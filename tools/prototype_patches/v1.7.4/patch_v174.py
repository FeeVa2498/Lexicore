import sys
p=sys.argv[1]; s=open(p,encoding="utf-8").read()
JS=open("/home/claude/work/v174/v174.js",encoding="utf-8").read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
assert "v1.7.4: Blood Ink works" not in s
# Dumbbell no longer counts Blood tiles (it can't use them)
rep('Math.max(1,Math.floor(R.total/5))+tiles.filter(t=>t.blood).length :','Math.max(1,Math.floor(R.total/5)) :')
# cast guard
rep('''    if(nb&&G.hp-cost<=0){''','''    if(nb&&w.kind!=="atk"){ toast("Blood tiles only work with attack weapons."); snd("buzz"); sigilShake(); return; }
    if(nb&&G.hp-cost<=0){''')
rep('/* ================= BOOT (with hot-reload state keeping) ================= */', JS+'\n/* ================= BOOT (with hot-reload state keeping) ================= */')
open(p,"w",encoding="utf-8").write(s); print("ok")
