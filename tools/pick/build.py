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
import datetime,json as _j
ver=(datetime.datetime.utcnow()+datetime.timedelta(hours=4)).strftime('%Y.%m.%d-%H%M')
app=app.replace("'__VERSION__'","'"+ver+"'")
html=shell.replace('/*__ENGINE__*/',engine).replace('/*__APP__*/',app)
_j.dump({'v':ver},open('version.json','w'))
print('version',ver)
open('index.html','w').write(html)
open('/tmp/p.js','w').write(re.search(r'<script>(.*)</script>',html,re.S).group(1))
print('built',len(html))
