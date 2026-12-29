import sys
p=sys.argv[1]; s=open(p,encoding="utf-8").read()
assert "v1.7.2: old Champion" not in s
JS=open("/home/claude/work/v172/v172.js",encoding="utf-8").read()
a='/* ================= BOOT (with hot-reload state keeping) ================= */'; assert s.count(a)==1
s=s.replace(a,JS+'\n'+a); open(p,"w",encoding="utf-8").write(s); print("ok")
