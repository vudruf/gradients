import re
src=open('/home/claude/gradients/index.html').read()
js=src[src.index('<script>')+8:src.rindex('</script>')]
def between(a,b):
    i=js.index(a); j=js.index(b,i); return js[i:j]
engine="\n".join([
 "var $=function(id){return document.getElementById(id);};\nvar MAXP=12;\n",
 between("var FORMATS=[","var PRESETS=["),
 between("var FLOW_DEF=","var AUTO_DEF="),
 between("/* ---------- math & color ---------- */","var canvas=$('gl')"),
 between("/* ---------- auto: palette ---------- */","$('genAll')"),
 between("function glassClockSafe(","[['grefr'"),
])
app=open('glass_sculpt.js').read()+'\n'+open('app.js').read()
shell=open('shell.html').read()
html=shell.replace('/*__ENGINE__*/',engine).replace('/*__APP__*/',app)
open('index.html','w').write(html)
open('/tmp/p.js','w').write(re.search(r'<script>(.*)</script>',html,re.S).group(1))
print('built',len(html))
