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
# --- engine patches for this app (the main generator stays untouched) ---
ENGINE_PATCHES=[
 ("'uniform float uSoft,uSat;',","'uniform float uSoft,uSat;uniform vec4 uView;uniform float uAsp,uXOct;',"),
 ("' for(int i=0;i<8;i++){float fi=float(i);if(fi>=oc)break;","' for(int i=0;i<11;i++){float fi=float(i);if(fi>=oc)break;"),
 ("' vec2 uv=gl_FragCoord.xy/uRes;uv.y=1.0-uv.y;vec2 uvO=uv;',","' vec2 uv=gl_FragCoord.xy/uRes;uv.y=1.0-uv.y;uv=uView.xy+uv*uView.zw;vec2 uvO=uv;',"),
 ("' float asp=uRes.x/uRes.y;',","' float asp=uAsp;',"),
 ("' float oc=float(uOct),soft=uSoft,veil=0.0;',","' float oc=float(uOct)+uXOct,soft=uSoft,veil=0.0;',"),
 ("'uMed','uFocus','uRelief','uIrreg','uMeanL','uStdL','uSep','uVib','uPersp','uShowZ']),",
  "'uMed','uFocus','uRelief','uIrreg','uMeanL','uStdL','uSep','uVib','uPersp','uShowZ','uView','uAsp','uXOct']),"),
 ("'uGDisp','uGK','uGLight'])","'uGDisp','uGK','uGLight','uView','uFull','uGSize','uGChroma','uMott','uMScale','uGX','uGM'])"),
 ("gl.uniform4fv(u.uGS,GU.S);gl.uniform1fv(u.uGC,GU.C);",
  "gl.uniform4fv(u.uGS,GU.S);gl.uniform1fv(u.uGC,GU.C);var gx=GU.x||[0,1,1,0];gl.uniform4f(u.uGX,gx[0],gx[1],gx[2],gx[3]);gl.uniform1f(u.uGM,GU.mag==null?1:GU.mag);"),
 ("return {gl:gl,draw:function(st,w,h){",
  "return {gl:gl,draw:function(st,w,h,view){var VW=view||{x:0,y:0,w:1,h:1,fw:w,fh:h},FA=VW.fw/VW.fh,TX=st.tex||{};"
  # grain size can be tied to the picture (gsizeRel = share of its width): one screen point at any render size;
  # strength is matched to how a point-sized grain looks when the screen softens it
  "var GS=TX.gsizeRel?Math.max(0.6,TX.gsizeRel*VW.fw):(TX.gsize||1),GK=TX.gsizeRel?(GS<1?1:0.82/(1+0.7*Math.min(1,GS-1))):1;"),
 ("gl.uniform1f(u.uGrain,st._showZ?0:st.grain);","gl.uniform1f(u.uGrain,st._showZ?0:st.grain*GK);"),
 ("gl.uniform2f(u.uRes,w,h);gl.uniform1i(u.uN,n);",
  "gl.uniform2f(u.uRes,w,h);gl.uniform1i(u.uN,n);gl.uniform4f(u.uView,VW.x,VW.y,VW.w,VW.h);gl.uniform1f(u.uAsp,FA);"
  "gl.uniform1f(u.uXOct,(TX.xdet||0)*3*Math.max(0,Math.min(1,Math.log2(VW.fh/700)/1.9)));"),
 ("var ml=mediumLab(st,w/h);","var ml=mediumLab(st,FA);"),
 ("gl.uniform1i(u.uBase,0);gl.uniform2f(u.uRes,w,h);",
  "gl.uniform1i(u.uBase,0);gl.uniform2f(u.uRes,w,h);gl.uniform4f(u.uView,VW.x,VW.y,VW.w,VW.h);gl.uniform2f(u.uFull,VW.fw,VW.fh);"
  "gl.uniform1f(u.uGSize,GS);gl.uniform1f(u.uGChroma,TX.gchroma||0);gl.uniform1f(u.uMott,TX.mott||0);gl.uniform1f(u.uMScale,TX.mscale||30);"),
 ("var GU=glassUniforms(st,w/h);","var GU=glassUniforms(st,FA);"),
]
for a,b in ENGINE_PATCHES:
    assert engine.count(a)==1,('engine patch',a[:60],engine.count(a))
    engine=engine.replace(a,b)
app=open('glass_sculpt.js').read()+'\n'+open('recipe_data.js').read()+'\n'+open('app.js').read()
shell=open('shell.html').read()
import datetime,json as _j
ver=(datetime.datetime.utcnow()+datetime.timedelta(hours=4)).strftime('%Y.%m.%d-%H%M')
app=app.replace("'__VERSION__'","'"+ver+"'")
html=shell.replace('/*__ENGINE__*/',engine).replace('/*__APP__*/',app)
_j.dump({'v':ver},open('version.json','w'))
print('version',ver)
open('index.html','w').write(html)
# «Обои»: the same build opened in its own mode, its own name and icon
_w=html.replace('<title>Градиенты · Отбор</title>','<title>Обои</title>',1)
_w=_w.replace('<meta name="apple-mobile-web-app-title" content="Отбор">','<meta name="apple-mobile-web-app-title" content="Обои">',1)
_w=_w.replace('<head>','<head><script>window.WALL_MODE=true</script>',1)
assert 'WALL_MODE=true' in _w
open('oboi.html','w').write(_w)
open('/tmp/p.js','w').write(re.search(r'<script>(.*)</script>',html,re.S).group(1))
print('built',len(html))
