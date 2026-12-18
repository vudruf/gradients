"""Parents of the Рецепт / Обои: the 40 late background favourites + every other non-glass favourite
kept in the synced brain history (exact pictures), near-duplicates removed."""
import asyncio,json,base64,io,numpy as np
from PIL import Image
from playwright.async_api import async_playwright
F=json.loads(open('/home/claude/pickbuild/recipe_data.js').read().split('var RECIPE_FAVS=')[1].split(';\n')[0])
L=json.load(open('/tmp/favs_noglass.json'))
gk=lambda g:tuple(round(g['c'].get(k,-1),3) for k in ('hue','contrast','sat','vig','npts','chaos'))
cur={gk(f['g']) for f in F}
new=[x for x in L if gk(x['g']) not in cur]
def clean(st):
    st={k:v for k,v in st.items() if k not in ('auto','sel','tex')}
    st['pts']=[{k:v for k,v in p.items() if not (k in('lp','lc') and v is False)} for p in st['pts']]
    return st
cand=[{'g':f['g'],'st':f['st']} for f in F]+[{'g':x['g'],'st':clean(x['st'])} for x in new]
REN="""(st)=>{const T=window.__T,R=T.R(),glc=T.glc();st=JSON.parse(JSON.stringify(st));st.grain=0;st.fmt='pm';if(st.glass)st.glass.on=false;
 R.draw(st,40,87);const c=document.createElement('canvas');c.width=40;c.height=87;c.getContext('2d').drawImage(glc,0,0);return c.toDataURL('image/png');}"""
async def thumbs():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':440,'height':894});await pg.goto('file:///tmp/new_pick.html');await pg.wait_for_timeout(2500)
        out=[np.asarray(Image.open(io.BytesIO(base64.b64decode((await pg.evaluate(REN,c['st'])).split(',')[1]))).convert('RGB'),dtype=np.float32) for c in cand]
        await b.close();return out
T=asyncio.run(thumbs())
keep=[];dups=[]
for i,c in enumerate(cand):
    d=min([np.abs(T[i]-T[j]).mean() for j in keep] or [999])
    if i<len(F) or d>=7:keep.append(i)
    else:dups.append((i,round(float(d),1)))
print('existing',len(F),'new candidates',len(new),'near-duplicates dropped',len(dups),'→ parents',len(keep))
def rnd(o):
    if isinstance(o,float):return round(o,4)
    if isinstance(o,dict):return {k:rnd(v) for k,v in o.items()}
    if isinstance(o,list):return [rnd(v) for v in o]
    return o
out=[rnd(cand[i]) for i in keep]
s='/* parents of the Рецепт and Обои: the 40 backgrounds kept at the end of the background stage (series 28-30), then every other\n   non-glass favourite in the synced history (series up to 42), near-duplicates removed */\nvar RECIPE_FAVS='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n'
open('/home/claude/pickbuild/recipe_data.js','w').write(s);print('recipe_data.js',len(s)//1024,'KB')
