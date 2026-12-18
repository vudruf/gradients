import json,glob,subprocess,numpy as np
R=json.load(open('/tmp/datawt/pick/import/artifact-db-pages.json'))
for f in sorted(glob.glob('/tmp/datawt/pick/pages/*.json')):R+=json.load(open(f))
OLD={'hue':[0,360],'contrast':[0.3,1],'sat':[0.7,1.6],'soft':[0.9,3.2],'vig':[0,0.6],'npts':[4,10],'chaos':[0,1],'lspotY':[0.2,0.9],'lspotS':[0.5,1.8]}
K=['contrast','sat','soft','vig','npts','chaos','lspotS']
rows=[]
for r in R:
    if r.get('probe') or r['s']<20 or r['s']>30 or r.get('mode') not in (None,'bg','all'):continue
    for it in r['items']:
        g=it['g']
        if g['k'].get('glass','off')!='off' or g['k'].get('flow')=='on' or any(g['c'].get(k) is None for k in K+['hue']):continue
        rows.append(([OLD[k][0]+(OLD[k][1]-OLD[k][0])*g['c'][k] for k in K],it['like'],360*g['c']['hue']%360,g['k'].get('harm'),g['k'].get('comp')))
X=np.array([r[0] for r in rows]);Y=np.array([r[1] for r in rows],bool);H=np.array([r[2] for r in rows])
mu=X[Y].mean(0);sd=X.std(0);Z=(X[Y]-mu)/sd
w,v=np.linalg.eigh(np.cov(Z.T));o=np.argsort(w)[::-1]
v1=v[:,o[0]]; v1=v1 if v1[K.index('soft')]>0 else -v1          # + = "Чисто"
t=np.zeros(len(K));t[K.index('sat')]=-1;t[K.index('npts')]=-1;t[K.index('lspotS')]=1
P=v[:,[o[1],o[2]]];v2=P@(P.T@t);v2/=np.linalg.norm(v2)             # + = "Свет", inside the 2nd/3rd directions
s1=np.sqrt(v1@np.cov(Z.T)@v1);s2=np.sqrt(v2@np.cov(Z.T)@v2);SPAN=1.75
d1={k:round(float(v1[i]*sd[i]*SPAN*s1),3) for i,k in enumerate(K)}
d2={k:round(float(v2[i]*sd[i]*SPAN*s2),3) for i,k in enumerate(K)}
# where the model stood at the end of the background stage (series 30): default slider positions
old=json.loads(subprocess.check_output(['git','-C','/tmp/datawt','show','41ceacf:pick/brain.json']))
m30=np.array([OLD[k][0]+(OLD[k][1]-OLD[k][0])*old['D']['mu'][k] for k in K])
z30=(m30-mu)/sd;a1=float(np.clip(z30@v1/(SPAN*s1),-1,1));a2=float(np.clip(z30@v2/(SPAN*s2),-1,1))
cool=(H>=190)&(H<=280)
warm={k:round(float(X[Y&~cool][:,i].mean()-X[Y&cool][:,i].mean()),3) for i,k in enumerate(K) if k in ('sat','soft','vig','chaos')}
def rate(idx):
    import collections;c=collections.defaultdict(lambda:[0,0])
    for r in rows:c[r[idx]][0]+=r[1];c[r[idx]][1]+=1
    return {k:round(a/n,3) for k,(a,n) in c.items()}
rec={'name':'рецепт-1','from':'series 20-30 background (530 pictures, 161 liked) + texture series 31-53',
 'center':{k:round(float(mu[i]),3) for i,k in enumerate(K)},'lspotY':round(OLD['lspotY'][0]+(OLD['lspotY'][1]-OLD['lspotY'][0])*old['D']['mu']['lspotY'],3),
 'hue':round(float(360*old['D']['mu']['hue']%360),1),
 'k1':{'name':'Драма ↔ Чисто','delta':d1,'default':round(a1,2)},'k2':{'name':'Цвет ↔ Свет','delta':d2,'default':round(a2,2)},
 'warmShift':warm,'harm':rate(3),'comp':rate(4),
 'texture':{'grain':0.04,'gsize':1,'gchroma':0,'mott':0},'fixed':{'flow':'off','medium':'off','glass':'off'}}
print(json.dumps(rec,ensure_ascii=False,indent=1))
for a in (-1,0,1):
    print('k1',a,{k:round(rec['center'][k]+a*d1[k],2) for k in K})
for a in (-1,0,1):
    print('k2',a,{k:round(rec['center'][k]+a*d2[k],2) for k in K})
json.dump(rec,open('/home/claude/analysis/recipe-1.json','w'),ensure_ascii=False,indent=1)
