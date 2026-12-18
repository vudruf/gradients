/* ===================== ОТБОР: интерактивная эволюция ===================== */
var store=null;
function toast(m){var t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(function(){t.classList.remove('on');},2400);}
function fmt(){for(var i=0;i<FORMATS.length;i++)if(FORMATS[i].id===state.fmt)return FORMATS[i];return FORMATS[0];}
var state={fmt:'pm',auto:{clock:true}};

/* --- genome: continuous genes live in [0,1] and map to ranges; categorical genes pick an option --- */
var CONT={
  hue:[0,360],contrast:[0.3,1],sat:[0.7,1.6],soft:[0.9,4.4],grain:[0,0.6],vig:[0,0.6],npts:[4,10],chaos:[0,1],
  warp:[0.15,1],iter:[1,3.99],oct:[2,8.99],scale:[0.4,2.5],dens:[0,0.8],bands:[0,1],
  depth:[0.1,1],focus:[0,1],relief:[-1,1],irreg:[0,1],sep:[0,1],
  grefr:[0.2,1],gspec:[0.2,1],gscale:[0.6,1.6],gamt:[0,1],gthick:[0.02,0.12],gdisp:[0,1],gabs:[0,1],glight:[190,260],
  genvn:[1,6],genvw:[0.06,0.4],genvc:[0,1],genvr:[0,6.283],gfres:[0,1],gfpow:[1,5],gedge:[0,1],grim:[0,1],
  gcaus:[0,1],gcsoft:[0,1],gprof:[0,1],gtint:[0,1],gtamt:[0,0.8],gtexa:[0,1],gtexs:[0.5,2],grough:[0,1],
  gssize:[0,1],ganiso:[0,1],gshsoft:[0,1],gshtint:[0,1],
  gtaper:[0,1],gwavy:[0.2,1.8],girreg:[0,2.5],gback:[0,1],gmag:[1,-1],
  lspotY:[0.2,0.9],lspotS:[0.5,2.6],
  gsize:[1,3],gchroma:[0,1],mott:[0,1],mscale:[0,1],xdet:[0,1]
};
/* starting point for glass-rendering genes (mu, sigma) */
var GENE_INIT={gtaper:[0.3,0.3],gwavy:[0.5,0.3],girreg:[0.4,0.3],gback:[0.25,0.3],gmag:[0.15,0.3],gsize:[0.25,0.3],gchroma:[0.2,0.3],mott:[0.3,0.3],mscale:[0.45,0.3],xdet:[0.4,0.3],gtexa:[0.3,0.3],grough:[0.2,0.25],gtamt:[0.25,0.3],gcaus:[0.3,0.3],gfres:[0.6,0.3],gedge:[0.4,0.3],
  grim:[0.4,0.3],gprof:[0.3,0.3],gssize:[0.4,0.3],genvn:[0.4,0.3],genvw:[0.4,0.3],lspotY:[0.6,0.25],lspotS:[0.45,0.3]};
var GLASS_KEYS={};['grefr','gspec','gscale','gamt','gthick','gdisp','gabs','glight','genvn','genvw','genvc','genvr','gfres','gfpow','gedge',
  'grim','gcaus','gcsoft','gprof','gtint','gtamt','gtexa','gtexs','grough','gssize','ganiso','gshsoft','gshtint','glass','genv','gtex',
  'gtaper','gwavy','girreg','gback','gmag'
  ].forEach(function(k){GLASS_KEYS[k]=1;});
/* texture stage: everything that is about the surface rather than the colours and the layout */
/* flows and the medium reshape the whole picture, a fragment cannot show them: they stay with the background stage */
var TEX_KEYS={};['grain','gsize','gchroma','mott','mscale'
  ].forEach(function(k){TEX_KEYS[k]=1;});
function geneGroup(k){return GLASS_KEYS[k]?'glass':(TEX_KEYS[k]?'tex':'bg');}
var CONT_LABEL={hue:'Оттенок',contrast:'Контраст палитры',sat:'Насыщенность',soft:'Резкость переходов',grain:'Зерно',vig:'Виньетка',
  npts:'Количество точек',chaos:'Хаос композиции',warp:'Искажение потоков',iter:'Вихри',oct:'Детализация потоков',scale:'Масштаб потоков',
  dens:'Плотность прожилок',bands:'Полосы',depth:'Глубина среды',focus:'Фокус',relief:'Рельеф глубины',irreg:'Неоднородность среды',
  sep:'Расслоение',grefr:'Преломление стекла',gspec:'Блик стекла',gscale:'Масштаб стекла',gamt:'Количество стекла',gthick:'Толщина стекла',gdisp:'Радужность стекла',gabs:'Затемнение стекла',glight:'Направление света',
  genvn:'Число полос света',genvw:'Ширина полос света',genvc:'Контраст отражений',genvr:'Поворот студии',gfres:'Сила отражения',
  gfpow:'Крутизна Френеля',gedge:'Тёмная кайма',grim:'Светлый внутренний контур',gcaus:'Каустика',gcsoft:'Мягкость каустики',
  gprof:'Профиль: круглый → плоский',gtint:'Оттенок стекла',gtamt:'Окраска толщи',gtexa:'Сила фактуры',gtexs:'Масштаб фактуры',
  grough:'Шероховатость',gssize:'Размер блика',ganiso:'Вытянутость блика',gshsoft:'Мягкость тени',gshtint:'Цветная тень',lspotY:'Высота светлого пятна',lspotS:'Размер светлого пятна',gtaper:'Толщина вдоль формы',gwavy:'Волнистость формы',girreg:'Неровность контура',gback:'Контровой свет',gmag:'Линза: уменьшает → увеличивает',gsize:'Размер зерна',gchroma:'Цветность зерна',mott:'Микрорельеф',mscale:'Масштаб микрорельефа',xdet:'Мелкая деталь'};
var CATS={harm:['mono','analog','compl','triad'],comp:['grid','wave','center','diag','top','bottom'],
  flow:['off','on'],medium:['off','on'],glass:['off','ribbons','folds','strands','waves'],
  genv:['stripes','ring','window','sky'],gtex:['smooth','ripple','flutes','hammered']};
var CAT_INIT={glass:[0.3,0.175,0.175,0.175,0.175],gtex:[0.55,0.15,0.15,0.15]};
var CAT_LABEL={harm:'Гармония',comp:'Композиция',flow:'Потоки',medium:'Среда',glass:'Стекло',genv:'Студийный свет',gtex:'Фактура'};
var OPT_LABEL={mono:'монохром',analog:'аналоговая',compl:'комплементарная',triad:'триада',grid:'сетка',wave:'волна',center:'центральный блик',
  diag:'диагональ',top:'верхний свет',bottom:'нижний ореол',off:'нет',on:'есть',ribbons:'ленты',folds:'складки',strands:'нити',waves:'волны',stripes:'полосы',ring:'кольцо',window:'окно',sky:'небо',
  smooth:'гладкая',ripple:'рябь',flutes:'рифление',hammered:'кованая'};
var PAGES=10,PER=9,EXPLORE=2;

function initDist(){
  var D={mu:{},sig:{},p:{}};
  Object.keys(CONT).forEach(function(k){D.mu[k]=0.5;D.sig[k]=0.3;});
  D.mu.hue=245/360;D.sig.hue=0.35;D.mu.relief=0.9;D.mu.focus=0.2;D.mu.depth=0.4;D.mu.grain=0.35;D.mu.vig=0.4;
  Object.keys(GENE_INIT).forEach(function(k){D.mu[k]=GENE_INIT[k][0];D.sig[k]=GENE_INIT[k][1];});
  Object.keys(CATS).forEach(function(k){var n=CATS[k].length;D.p[k]=CAT_INIT[k]?CAT_INIT[k].slice():CATS[k].map(function(){return 1/n;});});
  return D;
}
/* texture stage result (series 31–53): a clean surface. No micro-relief, mono grain of 1 px at 0.04 —
   invisible, it only hides gradient banding. Colour and size of grain made no difference. */
var TEX_FINAL={grain:0.04/0.6,gsize:0,gchroma:0,mott:0,mscale:0.5,xdet:0};
function fixTexture(s){var D=s.D;s.frozen=s.frozen||{};s.probeStatus=s.probeStatus||{};
  Object.keys(TEX_FINAL).forEach(function(k){D.mu[k]=TEX_FINAL[k];D.sig[k]=0.04;s.frozen[k]=1;s.probeStatus[k]='fixed';if(s.invisible)delete s.invisible[k];});
  s.texDone=true;return s;}
function newStore(){return fixTexture({v:9,focus:'bg',unlock:false,frozen:{},probeLog:{},probeStatus:{},lastProbe:'',fmt:'pm',D:initDist(),series:1,page:1,pageItems:null,seriesLiked:[],history:[],favorites:[],learnLog:[]});}
/* bring older saved models up to the current genome without losing what was learned */
function migrate(s){
  if(!s||!s.D)return s;var D=s.D;
  Object.keys(CONT).forEach(function(k){if(D.mu[k]==null){var gi=GENE_INIT[k]||[0.5,0.3];D.mu[k]=gi[0];D.sig[k]=gi[1];}});
  if(D.mu.glight===0.5&&(s.v||1)<2){D.mu.glight=0.5;}
  Object.keys(CATS).forEach(function(k){if(!D.p[k]||D.p[k].length!==CATS[k].length){
    D.p[k]=CAT_INIT[k]?CAT_INIT[k].slice():CATS[k].map(function(){return 1/CATS[k].length;});}});
  if(!s.focus)s.focus='all';
  if((s.v||1)<2){
    D.p.glass=[0.3,0.175,0.175,0.175,0.175];D.mu.glight=0.5;
    var oldGlass=['pills','panels','lenses','mix'];
    if(s.pageItems&&s.pageItems.some(function(it){return oldGlass.indexOf(it.g.k.glass)>=0;}))s.pageItems=null;
    s.v=2;}
  if(s.v<3){s.v=3;}
  if(s.v<4){if(s.focus!=='glass')s.focus='bg';s.pageItems=null;s.v=4;}
  if(s.v<5){s.frozen=s.frozen||{};s.probeLog=s.probeLog||{};s.probeStatus=s.probeStatus||{};s.lastProbe='';s.pageItems=null;s.v=5;}
  if(s.v<6){ /* undo freezes caused by the too strict visibility check on fine textures */
    Object.keys(VIS_FINE).forEach(function(k){if(s.probeStatus&&s.probeStatus[k]==='invisible'){
      delete s.probeStatus[k];if(s.frozen)delete s.frozen[k];if(s.invisible)delete s.invisible[k];}});
    s.v=6;}
  if(s.v<7){
    /* background stage closed. Sharpness and light-spot size were pinned at the top of their range: the range is wider now */
    var OLD={soft:[0.9,3.2],lspotS:[0.5,1.8]};
    var remapG=function(g){if(!g||!g.c)return;Object.keys(OLD).forEach(function(k){if(g.c[k]==null)return;
      var o=OLD[k],n=CONT[k],x=o[0]+(o[1]-o[0])*g.c[k];g.c[k]=r3(clamp((x-n[0])/(n[1]-n[0]),0,1));});};
    Object.keys(OLD).forEach(function(k){var o=OLD[k],n=CONT[k],x=o[0]+(o[1]-o[0])*D.mu[k];
      D.mu[k]=clamp((x-n[0])/(n[1]-n[0]),0,1);D.sig[k]=D.sig[k]*(o[1]-o[0])/(n[1]-n[0]);});
    (s.favorites||[]).forEach(function(fv){remapG(fv.g);});(s.seriesLiked||[]).forEach(remapG);
    /* probe picks are stored as positions on the old scale too */
    Object.keys(OLD).forEach(function(k){var o=OLD[k],n=CONT[k];((s.probeLog||{})[k]||[]).forEach(function(e){if(e.u==null)return;
      e.u=r3(clamp((o[0]+(o[1]-o[0])*e.u-n[0])/(n[1]-n[0]),0,1));});
      (s.pairLog||[]).forEach(function(pl){(pl.picks||[]).forEach(function(pk){if(pl.a===k)pk[0]=r3(clamp((o[0]+(o[1]-o[0])*pk[0]-n[0])/(n[1]-n[0]),0,1));
        if(pl.b===k)pk[1]=r3(clamp((o[0]+(o[1]-o[0])*pk[1]-n[0])/(n[1]-n[0]),0,1));});});});
    /* the unfinished background series is closed with what was picked in it */
    if((s.page||1)>1||(s.seriesLiked||[]).length){
      if((s.seriesLiked||[]).length)updateDist(D,s.seriesLiked);
      (s.learnLog=s.learnLog||[]).push({series:s.series,liked:(s.seriesLiked||[]).length,D:JSON.parse(JSON.stringify(D)),t:Date.now(),note:'bg stage closed'});
      s.series=(s.series||1)+1;s.page=1;s.seriesLiked=[];}
    /* texture starts fresh: what thumbnails said about texture is only a starting point */
    Object.keys(TEX_KEYS).forEach(function(k){
      if(CONT[k])D.sig[k]=Math.max(D.sig[k],0.25);
      if(s.frozen)delete s.frozen[k];if(s.probeStatus)delete s.probeStatus[k];if(s.invisible)delete s.invisible[k];if(s.probeLog)delete s.probeLog[k];});
    D.p.flow=[0.5,0.5];D.p.medium=[0.5,0.5];
    s.focus='tex';s.pageItems=null;s.probe=null;s.lastProbe='';s.pageCrop=null;s.v=7;}
  if(s.v<8){
    /* flows, medium and fine detail go back to what the background stage had learned */
    var FM=['warp','iter','oct','scale','dens','bands','depth','focus','relief','irreg','sep'];
    var snap=null;(s.learnLog||[]).forEach(function(e){if(e.note==='bg stage closed'&&e.D)snap=e.D;});
    var BGD={mu:{warp:0.504,iter:0.145,oct:0.484,scale:0.848,dens:0.854,bands:0.653,depth:0.261,focus:0.539,relief:0.5,irreg:0.392,sep:0.85},
      sig:{warp:0.134,iter:0.083,oct:0.168,scale:0.225,dens:0.213,bands:0.069,depth:0.217,focus:0.047,relief:0.042,irreg:0.042,sep:0.041},
      p:{flow:[0.914,0.086],medium:[0.744,0.256]}};
    var src=snap||BGD;
    FM.forEach(function(k){if(src.mu[k]!=null){D.mu[k]=src.mu[k];D.sig[k]=src.sig[k];}});
    ['flow','medium'].forEach(function(k){if(src.p&&src.p[k])D.p[k]=src.p[k].slice();});
    s.frozen=s.frozen||{};['irreg','sep','relief','focus','bands','depth','oct'].forEach(function(k){s.frozen[k]=1;});
    FM.concat(['xdet']).forEach(function(k){if(s.probeLog)delete s.probeLog[k];if(s.probeStatus)delete s.probeStatus[k];if(s.invisible)delete s.invisible[k];});
    if(s.probeStatus){['irreg','sep','relief','focus','bands','depth','oct'].forEach(function(k){s.probeStatus[k]='frozen';});}
    D.mu.xdet=0;s.pageItems=null;s.probe=null;s.pageCrop=null;s.v=8;}
  if(s.v<9){
    /* texture stage closed: its knobs become constants; next stage is glass */
    if((s.page||1)>1||(s.seriesLiked||[]).length){
      (s.learnLog=s.learnLog||[]).push({series:s.series,liked:(s.seriesLiked||[]).length,D:JSON.parse(JSON.stringify(D)),t:Date.now(),note:'tex stage closed'});
      s.series=(s.series||1)+1;s.page=1;s.seriesLiked=[];s.seriesStats=null;}
    fixTexture(s);
    if(s.focus==='tex'||!s.focus)s.focus='glass';
    s.pageItems=null;s.probe=null;s.lastProbe='';s.pageCrop=null;s.v=9;}
  if(s.focus==='tex')s.focus='glass';
  if(s.focus==='both'&&!bothOpen(s))s.focus='bg';
  return s;
}
/* how far the glass has converged: narrowed glass genes + a clear favourite glass type */
function glassMaturity(D){
  var ks=Object.keys(CONT).filter(function(k){return GLASS_KEYS[k];}),ms=0;
  ks.forEach(function(k){ms+=D.sig[k];});ms/=ks.length;
  var cont=clamp(1-(ms-0.08)/(0.3-0.08),0,1);
  var p=D.p.glass.slice(1),sp=p.reduce(function(a,b){return a+b;},0),conc=clamp((Math.max.apply(null,p)/sp-0.25)/0.5,0,1);
  return clamp(0.75*cont+0.25*conc,0,1);
}
var MATURE=0.6;
function bothOpen(s){return !!(s.unlock||glassMaturity(s.D)>=MATURE);}
/* the phone keeps only what it needs; with a GitHub key every page is already stored there */
function trimStore(hard){
  if(!store)return;var tok=false;try{tok=!!ghToken();}catch(e){}
  var H=hard?5:(tok?20:100);if(store.history&&store.history.length>H)store.history=store.history.slice(-H);
  var L=hard?5:20;if(store.learnLog&&store.learnLog.length>L){var notes=store.learnLog.filter(function(e){return e.note;});
    store.learnLog=notes.slice(-2).concat(store.learnLog.filter(function(e){return !e.note;}).slice(-L));}
  var S=hard?15:30;if(store.survivors&&store.survivors.length>S)store.survivors.length=S;
  var F=hard?25:40,cnt={};store.favorites=(store.favorites||[]).filter(function(fv){var m=favMode(fv);cnt[m]=(cnt[m]||0)+1;return cnt[m]<=F;});
  if(store.pairLog&&store.pairLog.length>200)store.pairLog=store.pairLog.slice(-200);
}
function save(){
  try{trimStore(false);localStorage.setItem('gradpick.v1',JSON.stringify(store));return;}catch(e){}
  try{trimStore(true);localStorage.setItem('gradpick.v1',JSON.stringify(store));}
  catch(e){toast('Память телефона заполнена — обучение сохраняется в GitHub');}
}
function load(){try{var s=JSON.parse(localStorage.getItem('gradpick.v1')||'null');if(s&&s.D)return migrate(s);}catch(e){}return newStore();}

function gauss(){var u=1-rnd(),v=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
function pickIdx(p){var r=rnd(),a=0;for(var i=0;i<p.length;i++){a+=p[i];if(r<=a)return i;}return p.length-1;}
function r3(x){return Math.round(x*1000)/1000;}
/* focus 'glass': everything but the glass stays at what was learned; only glass genes vary */
function sampleGenome(D,explore,focus){
  var fg=focus==='glass',g={c:{},k:{},x:explore?1:0};g.f=focus||'bg';
  Object.keys(CONT).forEach(function(k){
    if((fg&&!GLASS_KEYS[k])||(store&&store.frozen&&store.frozen[k])){g.c[k]=r3(D.mu[k]);return;}
    var s=explore?Math.max(D.sig[k],0.4):D.sig[k],v=D.mu[k]+s*gauss();
    g.c[k]=r3(k==='hue'?((v%1)+1)%1:clamp(v,0,1));});
  Object.keys(CATS).forEach(function(k){
    var p=D.p[k].slice();
    if(fg&&!GLASS_KEYS[k]){g.k[k]=CATS[k][p.indexOf(Math.max.apply(null,p))];return;}
    if(fg&&k==='glass')p[0]=0;
    if(explore){var n=p.length;p=p.map(function(q,i){return (fg&&k==='glass'&&i===0)?0:0.5*q+0.5/n;});}
    var sp=p.reduce(function(a,b){return a+b;},0);p=p.map(function(x){return x/sp;});
    g.k[k]=CATS[k][pickIdx(p)];});
  if(focus==='bg'||focus==='tex')g.k.glass='off';
  return g;
}
function V(g,k){var r=CONT[k];return r[0]+(r[1]-r[0])*g.c[k];}

/* genome → full picture state (same model as the main generator) */
function stateFromGenome(g){
  var n=Math.round(V(g,'npts'));
  state={fmt:store.fmt,pts:[],sel:0,soft:V(g,'soft'),sat:V(g,'sat'),grain:V(g,'grain'),vig:V(g,'vig'),seed:rnd(),
    auto:{comp:g.k.comp,harm:g.k.harm,hue:V(g,'hue'),contrast:V(g,'contrast'),chaos:V(g,'chaos'),n:n,clock:true},
    flow:{warp:g.k.flow==='on'?V(g,'warp'):0,iter:Math.floor(V(g,'iter')),oct:Math.floor(V(g,'oct')),scale:V(g,'scale'),
      dens:g.k.flow==='on'?V(g,'dens'):0,bands:V(g,'bands'),evo:rnd()*10,seed:rnd()},
    medium:{depth:g.k.medium==='on'?V(g,'depth'):0,focus:V(g,'focus'),relief:V(g,'relief'),irreg:V(g,'irreg'),sep:V(g,'sep'),vib:0.6,persp:0.4},
    glass:glassFromGenome(g),tex:texFromGenome(g)};
  for(var i=0;i<n;i++)state.pts.push({x:0.5,y:0.5,r:0.3,c:'#7f7f7f',a:1,lp:false,lc:false});
  applyPalette(genPalette(n,state.auto,[]));placePositions();
  state.cx=V(g,'contrast');state.hx=V(g,'hue');
  if(g.c.lspotY!=null)placeSpot(state,V(g,'lspotY'),V(g,'lspotS'));
  var out=state;state={fmt:store.fmt,auto:{clock:true}};
  return out;
}

/* texture params of a picture; micro-relief scale is in screen pixels, 6…150 px */
function mscalePx(u){return 6*Math.pow(25,u);}
function texU(g,k){return g.c[k]!=null?g.c[k]:(GENE_INIT[k]?GENE_INIT[k][0]:0.5);}
function texFromGenome(g){var X=function(k){var r=CONT[k];return r[0]+(r[1]-r[0])*texU(g,k);};
  return {gsize:X('gsize'),gchroma:X('gchroma'),mott:X('mott'),mscale:mscalePx(texU(g,'mscale')),xdet:X('xdet')};}
var TEX_FIELD={gsize:1,gchroma:1,mott:1,mscale:1,xdet:1};
function fmtOf(id){return FORMATS.filter(function(x){return x.id===id;})[0]||FORMATS[0];}

/* ===== layout & single-gene edits on an existing picture ===== */
function brightest(st){var b=null,bl=-1;st.pts.forEach(function(p){var L=Lof(p);if(L>bl){bl=L;b=p;}});return b;}
function placeSpot(st,y,sz){
  var b=brightest(st);if(!b)return;
  var f=FORMATS.filter(function(x){return x.id===st.fmt;})[0]||FORMATS[0];
  if(f.id!=='ipad')y=Math.max(y,0.3);
  if(b.r0==null)b.r0=b.r;b.y=y;b.r=clamp(b.r0*sz,0.05,0.9);st.spotY=y;st.spotS=sz;
}
function recolor(st,fn){st.pts.forEach(function(p){var L=hexToOklab(p.c);p.c=labToHex(fn(L));});}
function setContrast(st,x){
  var r=CONT.contrast,u=(x-r[0])/(r[1]-r[0]),old=st.cx==null?0.7:st.cx,uo=(old-r[0])/(r[1]-r[0]);
  var ratio=(0.15+1.7*u)/(0.15+1.7*uo),m=0,n=st.pts.length;
  st.pts.forEach(function(p){m+=Lof(p);});m/=n;
  recolor(st,function(L){return [clamp(m+(L[0]-m)*ratio,0.02,0.98),L[1],L[2]];});st.cx=x;
}
function setHue(st,x){
  var old=st.hx==null?x:st.hx,a=(x-old)*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);
  recolor(st,function(L){return [L[0],L[1]*ca-L[2]*sa,L[1]*sa+L[2]*ca];});st.hx=x;
}
var GLASS_FIELD={grefr:'refr',gspec:'spec',gscale:'scale',gamt:'amount',gthick:'thick',gdisp:'disp',gabs:'absorb',glight:'light',
  genvn:'envN',genvw:'envW',genvc:'envC',genvr:'envRot',gfres:'fres',gfpow:'fpow',gedge:'edge',grim:'rim',gcaus:'caus',gcsoft:'csoft',
  gprof:'prof',gtint:'tint',gtamt:'tamt',gtexa:'texa',gtexs:'texs',grough:'rough',gssize:'ssize',ganiso:'aniso',gshsoft:'shsoft',gshtint:'shtint',
  gtaper:'taper',gwavy:'wavy',girreg:'irr',gback:'back',gmag:'mag'};
/* fine optics: judged and checked in a 1:1 fragment, thumbnails hide them */
var GLASS_FINE={gdisp:1,gedge:1,grim:1,gcaus:1,gcsoft:1,gtexa:1,gtexs:1,grough:1,gssize:1,ganiso:1,gback:1,gfpow:1,gtamt:1};
var FLOW_GENES={warp:1,iter:1,oct:1,scale:1,dens:1,bands:1},MED_GENES={depth:1,focus:1,relief:1,irreg:1,sep:1};
var STRUCT_GENES={npts:1,chaos:1};           /* change the layout itself: varied by regeneration, not by edits */
/* apply one gene (u in 0..1) to a finished picture without regenerating it */
function applyGene(st,k,u){
  var r=CONT[k],x=r[0]+(r[1]-r[0])*u;
  if(k==='soft'||k==='sat'||k==='grain'||k==='vig'){st[k]=x;return;}
  if(k==='contrast'){setContrast(st,x);return;}
  if(k==='hue'){setHue(st,x);return;}
  if(k==='lspotY'){placeSpot(st,x,st.spotS==null?1:st.spotS);return;}
  if(k==='lspotS'){placeSpot(st,st.spotY==null?0.6:st.spotY,x);return;}
  if(TEX_FIELD[k]){st.tex=st.tex||{};st.tex[k]=k==='mscale'?mscalePx(u):x;return;}
  if(FLOW_GENES[k]){if(k==='iter'||k==='oct')x=Math.floor(x);
    if(k==='warp'||k==='dens'){if(st.flow.warp>0||k==='warp')st.flow[k]=x;}else st.flow[k]=x;return;}
  if(MED_GENES[k]){if(k==='depth'){st.medium.depth=x;}else st.medium[k]=x;return;}
  if(GLASS_FIELD[k]&&st.glass){st.glass[GLASS_FIELD[k]]=(k==='genvn')?Math.round(x):x;}
}

/* ===== elite pool, descendants and probes ===== */
var PROBE_EVERY=3;
function modeFits(fv){
  var on=fv.st&&fv.st.glass&&fv.st.glass.on;
  var tx=!!(fv.g&&fv.g.f==='tex');
  if(store.focus==='tex')return tx;
  if(store.focus==='bg')return !on&&!tx;
  if(store.focus==='glass')return !!on;
  return true;
}
function elites(){return store.favorites.filter(function(fv){return fv.st&&fv.g&&fv.g.c&&modeFits(fv);});}
function pickParent(pool){var w=pool.map(function(_,i){return Math.exp(-i/15);}),sw=w.reduce(function(a,b){return a+b;},0),r=rnd()*sw;
  for(var i=0;i<pool.length;i++){r-=w[i];if(r<=0)return pool[i];}return pool[0];}
function geneInMode(k){var f=store&&store.focus;if(!f||f==='both'||f==='all')return true;return geneGroup(k)===f;}
/* which pages teach which genes: each stage learns only its own part */
function learnsFrom(k,g){var gr=geneGroup(k),f=g.f||'all';
  if(gr==='glass')return k==='glass'?(f!=='bg'&&f!=='tex'):(f!=='bg'&&f!=='tex'&&g.k.glass!=='off');
  if(gr==='tex')return f==='tex'||f==='both';
  return f!=='glass'&&f!=='tex';}
function childOf(par,bgState){
  var g=JSON.parse(JSON.stringify(par.g));g.f=store.focus;g.d=1;delete g.x;delete g.p;
  var st=JSON.parse(JSON.stringify(par.st));st.fmt=store.fmt;st.seed=rnd();
  Object.keys(CONT).forEach(function(k){
    if(store.frozen[k]||STRUCT_GENES[k]||!geneInMode(k))return;
    if(g.c[k]==null)g.c[k]=r3(store.D.mu[k]);
    if(rnd()<0.5){var v=g.c[k]+0.35*store.D.sig[k]*gauss();g.c[k]=r3(k==='hue'?((v%1)+1)%1:clamp(v,0,1));applyGene(st,k,g.c[k]);}
  });
  if(store.focus!=='glass'){st.pts.forEach(function(p){if(p.r0!=null)return;p.x=clamp(p.x+(rnd()-0.5)*0.08,0,1);p.y=clamp(p.y+(rnd()-0.5)*0.08,0,1);p.r=clamp(p.r*(0.9+0.2*rnd()),0.05,0.9);});}
  if(store.focus==='glass'&&bgState){var gl=st.glass;st=JSON.parse(JSON.stringify(bgState));st.glass=gl;}
  return {g:g,st:st,like:false};
}
function pOn(k){return store.D.p[k][1];}
function probeCandidates(base){
  return Object.keys(CONT).filter(function(k){
    if(store.frozen[k]||STRUCT_GENES[k]||k==='hue'||!geneInMode(k))return false;
    if(FLOW_GENES[k]&&!(base.st.flow.warp>0))return false;
    if(MED_GENES[k]&&!(base.st.medium.depth>0)&&k!=='depth')return false;
    if(k==='depth'&&pOn('medium')<0.1)return false;
    if(GLASS_KEYS[k]&&!(base.st.glass&&base.st.glass.on))return false;
    var tx=base.st.tex||{};
    if((k==='gsize'||k==='gchroma')&&!(base.st.grain>0.08))return false;
    if(k==='mscale'&&!(tx.mott>0.35))return false;
    return true;});
}
/* 3×3 probe: rows = gene A (top→bottom: low→high), columns = gene B (left→right: low→high).
   Big steps (0, ½, 1 of the range) and two answers per tap, plus how the two act together. */
var PROBE_LEVELS=[0,0.5,1],VIS_MIN=6;
/* fine textures change every pixel a little: a smaller average difference is already plainly visible */
var VIS_FINE={grain:2.5,gtexa:2.5,grough:2.5,gtexs:2};
function buildProbe(){
  var pool=elites();if(!pool.length)return null;
  var base=pool[Math.floor(rnd()*Math.min(pool.length,8))];
  if(store.focus==='tex')base=plainBase({g:JSON.parse(JSON.stringify(base.g)),st:JSON.parse(JSON.stringify(base.st))});
  var tex=store.focus==='tex',gls=(store.focus==='glass'||store.focus==='both')&&!!(base.st.glass&&base.st.glass.on);
  var crop=(tex||gls)?pickCrop(base.st):null,cview=crop?cropView(crop,tileW,tileH):null;
  var last=(store.lastProbe||'').split('|');
  var cand=probeCandidates(base).filter(function(k){return last.indexOf(k)<0;});if(cand.length<2)return null;
  cand.sort(function(a,b){
    function sc(k){var n=(store.probeLog[k]||[]).length;return store.D.sig[k]*(1-Math.min(1,n/3))+rnd()*0.04;}
    return sc(b)-sc(a);});
  var picked=[];
  for(var t=0;t<Math.min(8,cand.length)&&picked.length<2;t++){
    var kk=cand[t],a=JSON.parse(JSON.stringify(base.st)),b=JSON.parse(JSON.stringify(base.st));a.fmt=b.fmt=store.fmt;
    applyGene(a,kk,0);applyGene(b,kk,1);
    /* glass: visible on the thumbnail, or at real size next to the glass edge */
    var vis=tex?visibleDiffCrop(a,b,cview)>=(VIS_TEX_K[kk]||VIS_TEX)
      :(visibleDiff(a,b)>=(VIS_FINE[kk]||VIS_MIN)||(gls&&GLASS_KEYS[kk]&&visibleDiffCrop(a,b,cview)>=(GLASS_FINE[kk]?0.8:1.5)));
    if(vis)picked.push(kk);
    else{store.invisible=store.invisible||{};store.invisSer=store.invisSer||{};
      /* counted at most once per series: a gene is frozen as invisible only after three different series */
      if(store.invisSer[kk]!==store.series){store.invisSer[kk]=store.series;store.invisible[kk]=(store.invisible[kk]||0)+1;}
      if(store.invisible[kk]>=3){store.frozen[kk]=true;store.probeStatus[kk]='invisible';}}
  }
  if(picked.length<2)return null;
  /* scale direction is flipped at random (rows and/or columns), so a habit of tapping one corner
     can be told apart from a real liking for high or low values */
  var ka=picked[0],kb=picked[1],items=[],fa=rnd()<0.5,fb=rnd()<0.5;
  var LA=fa?PROBE_LEVELS.slice().reverse():PROBE_LEVELS,LB=fb?PROBE_LEVELS.slice().reverse():PROBE_LEVELS;
  LA.forEach(function(ua){LB.forEach(function(ub){
    var g=JSON.parse(JSON.stringify(base.g));g.f=store.focus;g.p=ka+'|'+kb;delete g.x;delete g.d;g.c[ka]=ua;g.c[kb]=ub;
    var st=JSON.parse(JSON.stringify(base.st));st.fmt=store.fmt;applyGene(st,ka,ua);applyGene(st,kb,ub);
    items.push({g:g,st:st,like:false});});});
  store.lastProbe=ka+'|'+kb;
  /* a probe on fine optics is shown as 1:1 fragments at the glass edge */
  return {gene:{a:ka,b:kb,fa:fa,fb:fb},items:items,crop:tex?crop:((gls&&(GLASS_FINE[ka]||GLASS_FINE[kb]))?crop:null)};
}
var vc1=document.createElement('canvas');
function smallPixels(st){var w=40,h=Math.round(40*(FORMATS.filter(function(x){return x.id===st.fmt;})[0]||FORMATS[0]).h/(FORMATS.filter(function(x){return x.id===st.fmt;})[0]||FORMATS[0]).w);
  R.draw(st,w,h);vc1.width=w;vc1.height=h;var c=vc1.getContext('2d');c.drawImage(glc,0,0);return c.getImageData(0,0,w,h).data;}
/* texture is judged at its real size: a 96×96 px window of the fragment, 1:1 */
var VIS_TEX=1.5,VIS_TEX_K={mott:0.8,mscale:0.8,xdet:0.8};   /* soft low-contrast textures read clearly at small average differences */
function cropPixels(st,v){var n=96,x=Math.round((v.x+v.w/2)*v.fw-n/2),y=Math.round((v.y+v.h/2)*v.fh-n/2);
  var sv={x:x/v.fw,y:y/v.fh,w:n/v.fw,h:n/v.fh,fw:v.fw,fh:v.fh};
  R.draw(st,n,n,sv);vc1.width=n;vc1.height=n;var c=vc1.getContext('2d');c.drawImage(glc,0,0);return c.getImageData(0,0,n,n).data;}
function visibleDiffCrop(a,b,v){var p=cropPixels(a,v),q=cropPixels(b,v),s=0,n=0;
  for(var i=0;i<p.length;i+=4){s+=Math.abs(p[i]-q[i])+Math.abs(p[i+1]-q[i+1])+Math.abs(p[i+2]-q[i+2]);n+=3;}return s/n;}
function visibleDiff(a,b){var p=smallPixels(a),q=smallPixels(b),s=0,n=0;
  for(var i=0;i<p.length;i+=4){s+=Math.abs(p[i]-q[i])+Math.abs(p[i+1]-q[i+1])+Math.abs(p[i+2]-q[i+2]);n+=3;}return s/n;}
/* probes: consistent picks → the gene matters (set and narrow it); scattered picks → indifferent (freeze it) */
function applyProbes(){
  var out=[];
  Object.keys(store.probeLog).forEach(function(k){
    if(!geneInMode(k))return;   /* each stage settles only its own probes */
    var log=store.probeLog[k],pe=log.filter(function(e){return e.u!=null;}),picks=pe.map(function(e){return e.u;}),none=log.length-picks.length;
    var within=pe.reduce(function(s,e){return s+(e.s||0);},0)/Math.max(1,pe.length);
    if(store.frozen[k]||store.probeStatus[k]==='important'&&log.length<4)return;
    if(picks.length>=2){
      var m=picks.reduce(function(a,b){return a+b;},0)/picks.length,sd=Math.sqrt(picks.reduce(function(a,b){return a+(b-m)*(b-m);},0)/picks.length);
      if(sd<=0.18&&none<=picks.length){store.D.mu[k]=0.3*store.D.mu[k]+0.7*m;store.D.sig[k]=clamp(Math.max(sd,within)*0.8+0.04,0.05,within>0?0.3:0.2);
        store.probeStatus[k]='important';out.push(CONT_LABEL[k]+' — важен (≈'+Math.round(m*100)+'% шкалы)');}
      else if(sd>=0.28||none>picks.length){store.frozen[k]=true;store.probeStatus[k]='frozen';out.push(CONT_LABEL[k]+' — безразличен, заморожен');}
    }else if(picks.length===1&&log.length===1){store.D.mu[k]=0.6*store.D.mu[k]+0.4*picks[0];}
    else if(none>=2&&!picks.length){store.frozen[k]=true;store.probeStatus[k]='frozen';out.push(CONT_LABEL[k]+' — безразличен, заморожен');}
  });
  return out;
}
/* what the picture actually shows (for the analysis): light spot position/size, mean lightness */
function feats(st){var b=brightest(st),mL=0;st.pts.forEach(function(p){mL+=Lof(p);});
  return b?{lx:r3(b.x),ly:r3(b.y),lr:r3(b.r),lL:r3(Lof(b)),mL:r3(mL/st.pts.length)}:null;}

/* glass: keep shapes apart with even margins, inside the frame and below the clock */
function tidyGlass(shapes,fmtId){
  var f=FORMATS.filter(function(x){return x.id===fmtId;})[0]||FORMATS[0],asp=f.w/f.h;
  var top=fmtId==='ipad'?0.08:0.32,bottom=fmtId==='ipad'?0.94:0.9,m=0.035;
  function hx(sh){return sh.hw;}function hy(sh){return (sh.t==='circle'?sh.hw:sh.hh)*asp;}
  shapes.forEach(function(sh){var lim=(bottom-top)/2*0.9;if(hy(sh)>lim){var k=lim/hy(sh);sh.hw*=k;sh.hh*=k;}});
  for(var it=0;it<40;it++){var moved=false;
    for(var i=0;i<shapes.length;i++)for(var j=i+1;j<shapes.length;j++){
      var a=shapes[i],b=shapes[j];
      var ox=hx(a)+hx(b)+m-Math.abs(a.x-b.x),oy=hy(a)+hy(b)+m*asp*0.8-Math.abs(a.y-b.y);
      if(ox>0&&oy>0){moved=true;
        if(ox/1<oy/asp*0.6){var dx=(a.x<b.x?-1:1)*ox/2;a.x+=dx;b.x-=dx;}else{var dy=(a.y<b.y?-1:1)*oy/2;a.y+=dy;b.y-=dy;}}}
    shapes.forEach(function(sh){sh.x=clamp(sh.x,hx(sh)+0.06,1-hx(sh)-0.06);sh.y=clamp(sh.y,top+hy(sh),bottom-hy(sh));});
    if(!moved)break;}
  return shapes;
}

function glassFromGenome(g){
  return {on:g.k.glass!=='off',type:g.k.glass,sx:rnd(),sy:rnd(),scale:V(g,'gscale'),amount:V(g,'gamt'),thick:V(g,'gthick'),
    refr:V(g,'grefr'),spec:V(g,'gspec'),disp:V(g,'gdisp'),absorb:V(g,'gabs'),light:V(g,'glight'),
    env:CATS.genv.indexOf(g.k.genv),envN:Math.round(V(g,'genvn')),envW:V(g,'genvw'),envC:V(g,'genvc'),envRot:V(g,'genvr'),
    fres:V(g,'gfres'),fpow:V(g,'gfpow'),edge:V(g,'gedge'),rim:V(g,'grim'),caus:V(g,'gcaus'),csoft:V(g,'gcsoft'),prof:V(g,'gprof'),
    tint:V(g,'gtint'),tamt:V(g,'gtamt'),tex:CATS.gtex.indexOf(g.k.gtex),texa:V(g,'gtexa'),texs:V(g,'gtexs'),rough:V(g,'grough'),
    ssize:V(g,'gssize'),aniso:V(g,'ganiso'),shsoft:V(g,'gshsoft'),shtint:V(g,'gshtint'),
    taper:VG(g,'gtaper'),wavy:VG(g,'gwavy'),irr:VG(g,'girreg'),back:VG(g,'gback'),mag:VG(g,'gmag')};
}
/* genes added later may be missing in old genomes: fall back to the starting value */
function VG(g,k){var r=CONT[k],u=g.c[k]!=null?g.c[k]:GENE_INIT[k][0];return r[0]+(r[1]-r[0])*u;
}

/* --- learning: after a series the distribution moves toward liked variants (cross-entropy method) --- */
/* survivors of a 'reject' page count as weak evidence: they only say "this is acceptable" */
var W_ACC=0.35;
function wOf(g){return g.w!=null?g.w:1;}
function updateDist(D,liked){
  var n=liked.reduce(function(s,g){return s+wOf(g);},0),before=JSON.parse(JSON.stringify(D));
  if(!n){Object.keys(CONT).forEach(function(k){if(geneInMode(k))D.sig[k]=Math.min(0.45,D.sig[k]*1.25);});return {n:0,before:before};}
  var a=Math.min(0.7,0.25+0.05*n);
  Object.keys(CONT).forEach(function(k){
    var src=liked.filter(function(g){return learnsFrom(k,g)&&g.c[k]!=null;});
    var xs=src.map(function(g){return g.c[k];}),ws=src.map(wOf),m,sd;
    if(!xs.length)return;var n=ws.reduce(function(s,w){return s+w;},0),many=xs.length>1&&n>1;
    if(k==='hue'){
      var cx=0,cy=0;xs.forEach(function(x,i){cx+=ws[i]*Math.cos(2*Math.PI*x);cy+=ws[i]*Math.sin(2*Math.PI*x);});cx/=n;cy/=n;
      var R=Math.min(0.9999,Math.hypot(cx,cy));sd=many?Math.sqrt(-2*Math.log(Math.max(R,1e-4)))/(2*Math.PI):D.sig[k]*0.7;
      var vx=(1-a)*Math.cos(2*Math.PI*D.mu[k])+a*cx,vy=(1-a)*Math.sin(2*Math.PI*D.mu[k])+a*cy;
      D.mu[k]=((Math.atan2(vy,vx)/(2*Math.PI))%1+1)%1;
    }else{
      m=xs.reduce(function(s,x,i){return s+ws[i]*x;},0)/n;
      sd=many?Math.sqrt(xs.reduce(function(s,x,i){return s+ws[i]*(x-m)*(x-m);},0)/n*xs.length/Math.max(1,xs.length-1)):D.sig[k]*0.7;
      D.mu[k]=(1-a)*D.mu[k]+a*m;
    }
    /* survivors of a cull say what is acceptable, not where the best is: they may narrow the range, never widen it */
    var accW=src.reduce(function(t,g){return t+(g.w!=null&&g.w<1?g.w:0);},0);if(accW>n/2)sd=Math.min(sd,D.sig[k]);
    D.sig[k]=clamp((1-a)*D.sig[k]+a*Math.max(sd,0.04),0.04,0.45);
  });
  Object.keys(CATS).forEach(function(k){
    var src=liked.filter(function(g){return learnsFrom(k,g);});
    if(!src.length)return;
    var opts=CATS[k],cnt=opts.map(function(){return 0.5;});
    src.forEach(function(g){var ix=opts.indexOf(g.k[k]);if(ix>=0)cnt[ix]+=wOf(g);});
    if(k==='glass'&&!src.some(function(g){return g.f!=='glass'&&g.f!=='bg';})){
      /* only focus pages: they never show 'no glass', so keep its share and redistribute the rest */
      var pOff=D.p.glass[0],rest=1-pOff,cs=0;for(var i=1;i<cnt.length;i++)cs+=cnt[i];
      var np=[pOff];for(i=1;i<cnt.length;i++)np.push(Math.max(0.03,((1-a)*D.p.glass[i]/rest+a*cnt[i]/cs)*rest));
      var t2=np.reduce(function(x,y){return x+y;},0);D.p.glass=np.map(function(x){return x/t2;});return;}
    var tot=cnt.reduce(function(s,x){return s+x;},0);
    var p=D.p[k].map(function(q,i){return Math.max(0.03,(1-a)*q+a*cnt[i]/tot);});
    var sp=p.reduce(function(s,x){return s+x;},0);D.p[k]=p.map(function(x){return x/sp;});
  });
  return {n:n,before:before};
}
function summaryHTML(res,D){
  if(!res.n)return '<p>В этой серии ничего не отмечено — разброс расширен, следующая серия будет разнообразнее.</p>';
  /* in reject mode the survivors carry the learning */
  var B=res.before,rows=[];
  var sh=Object.keys(CONT).filter(geneInMode).map(function(k){return {k:k,d:B.sig[k]-D.sig[k]};}).sort(function(a,b){return b.d-a.d;});
  var narrowed=sh.filter(function(x){return x.d>0.02;}).slice(0,5).map(function(x){return CONT_LABEL[x.k];});
  var widened=sh.filter(function(x){return x.d<-0.02;}).slice(-3).map(function(x){return CONT_LABEL[x.k];});
  var prefs=Object.keys(CATS).filter(geneInMode).map(function(k){var p=D.p[k],i=p.indexOf(Math.max.apply(null,p));
    return CAT_LABEL[k]+': '+OPT_LABEL[CATS[k][i]]+' ('+Math.round(p[i]*100)+'%)';});
  var ss=store.seriesStats||{shown:PAGES*PER,liked:Math.round(res.n),rej:0};
  rows.push('<p>Отмечено лучших: <b>'+ss.liked+'</b>'+(ss.rej?', отбраковано: <b>'+ss.rej+'</b>':'')+' из '+ss.shown+'.</p>');
  if(narrowed.length)rows.push('<p><b>Стало важным</b> (понравившиеся похожи): '+narrowed.join(', ')+'.</p>');
  if(widened.length)rows.push('<p><b>Похоже, безразлично</b>: '+widened.join(', ')+'.</p>');
  rows.push('<p><b>Предпочтения:</b><br>'+prefs.join('<br>')+'</p>');
  return rows.join('');
}

/* --- rendering --- */
var glc=document.createElement('canvas'),R=null;
try{R=makeRenderer(glc,{preserveDrawingBuffer:true});}catch(e){console.error(e);}
var tileW=100,tileH=200;
function layoutGrid(){
  var f=FORMATS.filter(function(x){return x.id===store.fmt;})[0]||FORMATS[0],ar=f.w/f.h;
  var wrap=$('gridWrap'),cs=getComputedStyle(wrap),gap=6,W=wrap.clientWidth,H=wrap.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
  var w=Math.floor((W-2*gap)/3),h=Math.floor(w/ar);
  if(3*h+2*gap>H){h=Math.floor((H-2*gap)/3);w=Math.floor(h*ar);}
  tileW=Math.max(40,w);tileH=Math.max(60,h);
  $('grid').style.gridTemplateColumns='repeat(3,'+tileW+'px)';
  document.querySelectorAll('.tile').forEach(function(t){t.style.width=tileW+'px';t.style.height=tileH+'px';});
}
var renderQueue=[],renderBusy=false;
function drawTo(cv,st,w,h,dprOver,view){
  var dpr=dprOver||Math.min(window.devicePixelRatio||1,2),pw=view?view.pw:Math.round(w*dpr),ph=view?view.ph:Math.round(h*dpr);
  R.draw(st,pw,ph,view);cv.width=pw;cv.height=ph;cv.getContext('2d').drawImage(glc,0,0);
}
function pump(){
  if(renderBusy)return;renderBusy=true;
  (function step(){var job=renderQueue.shift();if(!job){renderBusy=false;return;}
    try{drawTo(job.cv,job.st,job.w,job.h,job.dpr,job.view);}catch(e){console.error(e);}
    requestAnimationFrame(step);})();
}

/* ===== texture stage ===== */
/* the background comes from the finished background stage: its learned recipe near the centre, sometimes a liked background */
function sampleBase(){
  var bgFav=store.favorites.filter(function(fv){return fv.g&&fv.g.c&&fv.st&&fv.g.f!=='tex'&&fv.g.f!=='glass'&&!(fv.st.glass&&fv.st.glass.on);});
  if(bgFav.length&&rnd()<0.3){var fv=bgFav[Math.floor(rnd()*Math.min(bgFav.length,30))];
    var st=JSON.parse(JSON.stringify(fv.st));st.fmt=store.fmt;st.seed=rnd();if(st.glass)st.glass.on=false;
    return plainBase({g:JSON.parse(JSON.stringify(fv.g)),st:st});}
  var D=store.D,D2={mu:D.mu,p:D.p,sig:{}};
  Object.keys(CONT).forEach(function(k){D2.sig[k]=geneGroup(k)==='bg'?D.sig[k]*0.6:D.sig[k];});
  var g=sampleGenome(D2,false,'bg');return plainBase({g:g,st:stateFromGenome(g)});
}
function applyTex(st,g){
  st.grain=V(g,'grain');st.tex=texFromGenome(g);st.tex.xdet=0;
  return st;
}
/* a texture page's background: no flows, no medium (they reshape the whole picture and a fragment cannot show them) */
function plainBase(b){b.g.k.flow='off';b.g.k.medium='off';b.st.flow.warp=0;b.st.flow.dens=0;b.st.medium.depth=0;if(b.st.glass)b.st.glass.on=false;return b;}
function texItem(base,tg){
  var g=JSON.parse(JSON.stringify(base.g));g.f='tex';delete g.x;delete g.d;delete g.p;
  Object.keys(TEX_KEYS).forEach(function(k){if(CONT[k])g.c[k]=tg.c[k]!=null?tg.c[k]:r3(store.D.mu[k]);else g.k[k]=tg.k[k]||CATS[k][0];});
  if(tg.x)g.x=1;if(tg.d)g.d=1;g.k.glass='off';
  var st=JSON.parse(JSON.stringify(base.st));st.fmt=store.fmt;applyTex(st,g);
  return {g:g,st:st,like:false};
}
function texChild(par,base){
  var tg=JSON.parse(JSON.stringify(par.g));tg.d=1;delete tg.x;
  Object.keys(TEX_KEYS).forEach(function(k){
    if(!CONT[k]){if(rnd()<0.12)tg.k[k]=CATS[k][pickIdx(store.D.p[k])];return;}
    if(store.frozen[k])return;if(tg.c[k]==null)tg.c[k]=r3(store.D.mu[k]);
    if(rnd()<0.5)tg.c[k]=r3(clamp(tg.c[k]+0.35*store.D.sig[k]*gauss(),0,1));});
  return texItem(base,tg);
}
function buildTexPage(){
  var base=sampleBase();store.pageCrop=pickCrop(base.st);
  var pool=elites();if(markMode()==='rej')pool=(store.survivors||[]).filter(function(fv){return fv.g&&fv.g.f==='tex';}).concat(pool);
  var nDesc=pool.length?4:0,slots=shuffle([0,1,2,3,4,5,6,7,8]);
  var ex=slots.slice(0,EXPLORE),ds=slots.slice(EXPLORE,EXPLORE+nDesc),items=[];
  for(var i=0;i<PER;i++){
    if(ds.indexOf(i)>=0){items.push(texChild(pickParent(pool),base));continue;}
    items.push(texItem(base,sampleGenome(store.D,ex.indexOf(i)>=0,'tex')));}
  return items;
}
/* the fragment goes where the picture changes most (edge of the light spot, colour borders): texture shows there */
var cropCv=document.createElement('canvas');
function pickCrop(st){
  var f=fmtOf(st.fmt),w=36,h=Math.round(36*f.h/f.w),ff=fullFit(st.fmt);
  var s2=JSON.parse(JSON.stringify(st));s2.grain=0;s2.tex={};
  R.draw(s2,w,h);cropCv.width=w;cropCv.height=h;var c=cropCv.getContext('2d');c.drawImage(glc,0,0);
  var d=c.getImageData(0,0,w,h).data,L=new Float32Array(w*h);
  for(var i=0;i<w*h;i++)L[i]=0.2126*d[i*4]+0.7152*d[i*4+1]+0.0722*d[i*4+2];
  var cw=Math.max(4,Math.min(w,Math.round(w*tileW/ff.w))),ch=Math.max(4,Math.min(h,Math.round(h*tileH/ff.h))),cand=[];
  for(var y0=0;y0+ch<=h;y0++)for(var x0=0;x0+cw<=w;x0++){var s=0,q=0,n=cw*ch;
    for(var y=y0;y<y0+ch;y++)for(var x=x0;x<x0+cw;x++){var v=L[y*w+x];s+=v;q+=v*v;}
    cand.push({sd:Math.sqrt(Math.max(0,q/n-(s/n)*(s/n))),cx:(x0+cw/2)/w,cy:(y0+ch/2)/h});}
  cand.sort(function(a,b){return b.sd-a.sd;});
  var top=cand.slice(0,Math.max(1,Math.round(cand.length*0.08))),pk=top[Math.floor(rnd()*top.length)];
  return {cx:r3(pk.cx),cy:r3(pk.cy)};
}
/* the whole wallpaper as the full-screen view shows it, in device pixels; the fragment is a window of it, 1:1 */
function dpr3(){return Math.min((window.devicePixelRatio||1)/((typeof VIEW!=='undefined'&&VIEW.z)||1),3);}   /* real screen pixels per CSS pixel */
function fullFit(fmt){var f=fmtOf(fmt),ar=f.w/f.h,W=VIEW.w,H=VIEW.h,w=W,h=w/ar;if(h>H){h=H;w=h*ar;}return {w:w,h:h};}
function cropView(crop,tw,th){
  var d=dpr3(),ff=fullFit(store.fmt),fw=Math.round(ff.w*d),fh=Math.round(ff.h*d),pw=Math.min(fw,Math.round(tw*d)),ph=Math.min(fh,Math.round(th*d));
  var x0=Math.round(clamp(crop.cx*fw-pw/2,0,fw-pw)),y0=Math.round(clamp(crop.cy*fh-ph/2,0,fh-ph));
  return {x:x0/fw,y:y0/fh,w:pw/fw,h:ph/fh,fw:fw,fh:fh,pw:pw,ph:ph};
}

/* --- page --- */
function buildPage(){
  /* a page generated in another mode (or by an older version) is regenerated for the current mode */
  if(store.pageItems&&store.pageItems.some(function(it){return (it.g.f||'all')!==store.focus;}))store.pageItems=null;
  if(store.pageItems&&typeof store.probe==='string'){store.pageItems=null;store.probe=null;}
  if(store.pageItems&&store.focus==='tex'&&!store.pageCrop)store.pageItems=null;
  if(!store.pageItems){
    store.probe=null;
    var pr=(store.page%PROBE_EVERY===0)?buildProbe():null;
    store.pageCrop=null;
    if(pr){store.pageItems=pr.items;store.probe=pr.gene;store.pageCrop=pr.crop||null;}
    else if(store.focus==='tex'){store.pageItems=buildTexPage();}
    else{
      var pool=elites(),nDesc=pool.length?4:0,slots=shuffle([0,1,2,3,4,5,6,7,8]);
      var ex=slots.slice(0,EXPLORE),ds=slots.slice(EXPLORE,EXPLORE+nDesc);
      store.pageItems=[];var bgState=null;
      for(var i=0;i<PER;i++){
        if(store.focus==='glass'&&!bgState){bgState=stateFromGenome(sampleGenome(store.D,false,'glass'));}
        if(ds.indexOf(i)>=0){store.pageItems.push(childOf(pickParent(pool),bgState));continue;}
        var g=sampleGenome(store.D,ex.indexOf(i)>=0,store.focus),st;
        if(store.focus==='glass'){st=JSON.parse(JSON.stringify(bgState));st.glass=glassFromGenome(g);}
        else st=stateFromGenome(g);
        store.pageItems.push({g:g,st:st,like:false});}
    }
    save();
  }
  var grid=$('grid');grid.innerHTML='';renderQueue=[];
  store.pageItems.forEach(function(it,i){
    var d=document.createElement('div');d.className='tile'+(it.like?' sel':'')+(it.rej?' rej':'');
    var cv=document.createElement('canvas');d.appendChild(cv);
    var ck=document.createElement('span');ck.className='ck';ck.textContent='✓';d.appendChild(ck);
    var xk=document.createElement('span');xk.className='xk';xk.textContent='✕';d.appendChild(xk);
    attachTile(d,i);grid.appendChild(d);
    renderQueue.push({cv:cv,st:it.st,w:tileW,h:tileH});
  });
  updateHeader();layoutGrid();
  var tv=store.pageCrop?cropView(store.pageCrop,tileW,tileH):null;
  renderQueue.forEach(function(j){j.w=tileW;j.h=tileH;if(tv){j.view=tv;j.dpr=dpr3();}});
  pump();
}
function updateHeader(){
  var n=store.pageItems?store.pageItems.filter(function(x){return x.like;}).length:0;
  $('hdr').textContent='Серия '+store.series+' · '+store.page+'/'+PAGES+({bg:' · фон',glass:' · стекло',both:' · вместе'}[store.focus]||'');
  var pb=$('probeBar');if(store.probe&&store.probe.a){pb.textContent=(store.focus==='tex'?'Текстура · ':(store.pageCrop?'1:1 · ':''))+'Проба: '+CONT_LABEL[store.probe.a]+' '+(store.probe.fa?'↑':'↓')+'  ·  '+CONT_LABEL[store.probe.b]+' '+(store.probe.fb?'←':'→');pb.style.display='';}
  else if(store.focus==='tex'){pb.textContent='Текстура · фрагмент 1:1 · удержите — обои целиком';pb.style.display='';}
  else pb.style.display='none';
  var nr=store.pageItems?store.pageItems.filter(function(x){return x.rej;}).length:0;
  $('send').textContent=markMode()==='rej'?(nr?('Отправить · ✕'+nr):'Всё подходит →'):(n?('Отправить · '+n):'Отправить');updateSeg();
}
function favMode(fv){return (fv.g&&fv.g.f==='tex')?'tex':((fv.st&&fv.st.glass&&fv.st.glass.on)?'glass':'bg');}
function trimFavorites(){var cnt={};store.favorites=store.favorites.filter(function(fv){var m=favMode(fv);cnt[m]=(cnt[m]||0)+1;return cnt[m]<=40;});}
/* marking: 'like' picks the best, 'rej' strikes out what does not fit (default in the texture stage) */
function markMode(){store.markModes=store.markModes||{};return store.markModes[store.focus]||(store.focus==='tex'?'rej':'like');}
function updateSeg(){var m=markMode();document.querySelectorAll('#markSeg button').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-mk')===m);});}
function setMarkMode(m){if(m===markMode())return;store.markModes=store.markModes||{};store.markModes[store.focus]=m;
  (store.pageItems||[]).forEach(function(it){it.like=false;it.rej=false;});
  document.querySelectorAll('.tile').forEach(function(t){t.classList.remove('sel');t.classList.remove('rej');});
  save();updateSeg();updateHeader();toast(m==='rej'?'Отмечайте то, что точно не подходит':'Отмечайте лучшее');}
document.querySelectorAll('#markSeg button').forEach(function(b){b.onclick=function(){setMarkMode(b.getAttribute('data-mk'));};});
function toggleMark(i){var it=store.pageItems[i],el=document.querySelectorAll('.tile')[i];
  if(markMode()==='rej'){it.rej=!it.rej;it.like=false;}else{it.like=!it.like;it.rej=false;}
  if(el){el.classList.toggle('sel',!!it.like);el.classList.toggle('rej',!!it.rej);}save();updateHeader();}
function attachTile(el,i){
  var t=null,long=false;
  el.addEventListener('pointerdown',function(){long=false;t=setTimeout(function(){long=true;openPreview(store.pageItems[i].st,i);},480);});
  el.addEventListener('pointerup',function(){clearTimeout(t);if(long)return;
    toggleMark(i);});
  el.addEventListener('pointerleave',function(){clearTimeout(t);});
  el.addEventListener('pointercancel',function(){clearTimeout(t);});
  el.addEventListener('contextmenu',function(e){e.preventDefault();});
}
$('send').onclick=function(){
  var items=store.pageItems||[];
  var rec={s:store.series,p:store.page,t:Date.now(),fmt:store.fmt,mode:store.focus,crop:store.focus==='tex'?store.pageCrop:null,probe:(store.probe&&store.probe.a)?store.probe:null,
    mark:markMode(),items:items.map(function(it){return {g:it.g,like:it.like?1:0,rej:it.rej?1:0,z:feats(it.st)};})};
  store.history.push(rec);pushPage(rec);(store.ghQueue=store.ghQueue||[]).push(rec);
  var rejMode=markMode()==='rej';
  store.seriesStats=store.seriesStats||{shown:0,liked:0,rej:0};store.seriesStats.shown+=items.length;
  items.forEach(function(it){if(it.like)store.seriesStats.liked++;if(it.rej)store.seriesStats.rej++;});
  if(store.probe&&store.probe.a&&rejMode){
    /* a level counts as struck out when 2 of its 3 cells are; then the gene's acceptable zone is what is left */
    var acc=items.filter(function(it){return !it.rej;});
    [store.probe.a,store.probe.b].forEach(function(k){
      var lv={};items.forEach(function(it){var u=r3(it.g.c[k]);lv[u]=lv[u]||{n:0,r:0};lv[u].n++;if(it.rej)lv[u].r++;});
      var strong=Object.keys(lv).some(function(u){return lv[u].r>=2;}),us=acc.map(function(it){return it.g.c[k];});
      var e={n:us.length,rej:items.length-us.length,mk:'rej',t:Date.now(),u:null};
      if(strong&&us.length){var m=us.reduce(function(a,b){return a+b;},0)/us.length;e.u=r3(m);
        e.s=r3(Math.sqrt(us.reduce(function(a,b){return a+(b-m)*(b-m);},0)/us.length));}
      (store.probeLog[k]=store.probeLog[k]||[]).push(e);});
    (store.pairLog=store.pairLog||[]).push({a:store.probe.a,b:store.probe.b,fa:!!store.probe.fa,fb:!!store.probe.fb,mk:'rej',
      rejPos:items.map(function(it,i){return it.rej?i:-1;}).filter(function(i){return i>=0;}),
      rejCells:items.filter(function(it){return it.rej;}).map(function(it){return [it.g.c[store.probe.a],it.g.c[store.probe.b]];}),t:Date.now()});
  }
  else if(store.probe&&store.probe.a){
    var lk=items.filter(function(it){return it.like;});
    [store.probe.a,store.probe.b].forEach(function(k){
      var us=lk.map(function(it){return it.g.c[k];});
      (store.probeLog[k]=store.probeLog[k]||[]).push({u:us.length?r3(us.reduce(function(a,b){return a+b;},0)/us.length):null,n:us.length,t:Date.now()});});
    (store.pairLog=store.pairLog||[]).push({a:store.probe.a,b:store.probe.b,fa:!!store.probe.fa,fb:!!store.probe.fb,pos:lk.map(function(it){return items.indexOf(it);}),picks:lk.map(function(it){return [it.g.c[store.probe.a],it.g.c[store.probe.b]];}),t:Date.now()});
  }
  items.forEach(function(it){if(it.like){if(!store.probe)store.seriesLiked.push(it.g);
    store.favorites.unshift({st:it.st,g:it.g,t:Date.now()});}});
  if(rejMode&&!store.probe){
    /* what survived the cull is acceptable: weak evidence for learning, and parents for the next pages */
    store.survivors=store.survivors||[];
    items.forEach(function(it){if(it.rej)return;var g=JSON.parse(JSON.stringify(it.g));g.w=W_ACC;store.seriesLiked.push(g);
      store.survivors.unshift({st:it.st,g:it.g,t:Date.now()});});
    if(store.survivors.length>30)store.survivors.length=30;}
  store.probe=null;
  trimFavorites();
  store.pageItems=null;
  if(store.page>=PAGES){
    var res=updateDist(store.D,store.seriesLiked),probeNotes=applyProbes();
    var srec={series:store.series,liked:res.n,before:res.before,D:JSON.parse(JSON.stringify(store.D)),t:Date.now()};
    store.learnLog.push({series:store.series,liked:res.n,D:srec.D,t:srec.t});pushSeries(srec);
    var html=summaryHTML(res,store.D)+(probeNotes.length?'<p><b>Пробы:</b><br>'+probeNotes.join('<br>')+'</p>':'');
    store.series++;store.page=1;store.seriesLiked=[];store.seriesStats=null;store.brainT=Date.now();save();pushBrain();ghFlush(true);
    openSheet('Серия '+(store.series-1)+' завершена',html+'<p class="muted">Следующая серия строится уже на обновлённых настройках.</p>');
  }else{store.page++;store.brainT=Date.now();save();pushBrain();ghFlush(false);}
  window.scrollTo(0,0);buildPage();
};

/* --- preview & saving --- */
var pvState=null,pvIdx=-1,pvFile=null;
function openPreview(st,idx){
  pvState=st;pvIdx=idx;pvFile=null;
  var f=FORMATS.filter(function(x){return x.id===st.fmt;})[0]||FORMATS[0],ar=f.w/f.h;
  var W=VIEW.w,H=VIEW.h,w=W,h=w/ar;if(h>H){h=H;w=h*ar;}
  var cv=$('pvCanvas');cv.style.width=w+'px';cv.style.height=h+'px';$('pvImg').style.display='none';cv.style.display='';
  drawTo(cv,st,w,h,dpr3());
  $('pvLike').style.display=idx>=0?'':'none';
  if(idx>=0)pvLikeLabel();
  $('pvShare').style.display='none';$('pvSave').style.display='';$('pvHint').textContent='';
  $('pv').classList.add('on');$('pv').classList.add('ctl');allowPinch(true);
}
$('pvClose').onclick=function(){$('pv').classList.remove('on');if(!$('rFull').classList.contains('on'))allowPinch(false);};
['pvCanvas','pvImg'].forEach(function(id){$(id).addEventListener('click',function(){$('pv').classList.toggle('ctl');});});
function pvLikeLabel(){var it=store.pageItems[pvIdx];$('pvLike').textContent=markMode()==='rej'?(it.rej?'✕ Лишнее':'Лишнее'):(it.like?'✓ Нравится':'Нравится');}
$('pvLike').onclick=function(){if(pvIdx<0)return;toggleMark(pvIdx);pvLikeLabel();};
$('pvSave').onclick=function(){
  var st=pvState,f=FORMATS.filter(function(x){return x.id===st.fmt;})[0]||FORMATS[0];
  $('busy').classList.add('on');
  setTimeout(function(){
    var c=document.createElement('canvas'),r;
    try{r=makeRenderer(c,{preserveDrawingBuffer:true});r.draw(st,f.w,f.h);}catch(e){$('busy').classList.remove('on');toast('Не удалось отрендерить');return;}
    c.toBlob(function(blob){
      try{var ext=r.gl.getExtension('WEBGL_lose_context');if(ext)ext.loseContext();}catch(e){}
      $('busy').classList.remove('on');if(!blob){toast('Не удалось создать PNG');return;}
      var name='gradient-'+f.id+'-'+f.w+'x'+f.h+'.png',u=URL.createObjectURL(blob),img=$('pvImg');
      if(dl){dl.save({filename:name,data:blob}).then(function(){toast('Сохранено');}).catch(function(){});}
      img.src=u;img.style.width=$('pvCanvas').style.width;img.style.display='';$('pvCanvas').style.display='none';
      try{var file=new File([blob],name,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[file]}))pvFile=file;}catch(e){}
      $('pvSave').style.display='none';$('pvShare').style.display=pvFile?'':'none';
      $('pvHint').textContent=pvFile?'Нажмите «Сохранить в Фото» → «Сохранить изображение». Или удерживайте палец на картинке.':'Удерживайте палец на картинке → «Сохранить в Фото».';
    },'image/png');
  },30);
};
$('pvShare').onclick=function(){if(pvFile)navigator.share({files:[pvFile]}).catch(function(){});};

/* --- menu sheet --- */
function openSheet(title,html){$('shTitle').textContent=title;$('shBody').innerHTML=html;$('sheet').classList.add('on');}
$('shClose').onclick=function(){$('sheet').classList.remove('on');};
$('menu').onclick=function(){
  var fm=FORMATS.map(function(f){return '<button class="btn'+(f.id===store.fmt?' on':'')+'" data-fm="'+f.id+'">'+f.name+'</button>';}).join('');
  var mat=Math.round(glassMaturity(store.D)*100),open=bothOpen(store);
  var fc='<p><button class="btn" id="mRecipe" style="background:#0a84ff">Рецепт — готовые обои по выученному</button></p>'+
    '<div class="row wrapr"><span class="muted">Режим:</span>'+
    '<button class="btn'+(store.focus==='bg'?' on':'')+'" data-fc="bg">Фон</button>'+
    '<button class="btn'+(store.focus==='glass'?' on':'')+'" data-fc="glass">Стекло</button>'+
    '<button class="btn'+(store.focus==='both'?' on':'')+'" data-fc="both"'+(open?'':' disabled')+'>Вместе'+(open?'':' 🔒')+'</button></div>'+
    '<p class="muted">Зрелость стекла: <b>'+mat+'%</b>'+(open?' — режим «Вместе» открыт.':' — «Вместе» откроется с '+Math.round(MATURE*100)+'%.')+'</p>';
  openSheet('Меню','<div class="row wrapr">'+fm+'</div>'+fc+
    '<div class="row wrapr"><button class="btn" id="mFav">Избранное ('+store.favorites.length+')</button><button class="btn" id="mLearn">Что выучено</button>'+
    '<button class="btn" id="mExport">Экспорт для анализа</button></div>'+
    (inArtifact()?'':'<div class="ghbox"><div class="muted">Синхронизация с Claude через GitHub</div>'+
      '<div class="row"><input id="ghTok" type="password" placeholder="github_pat_…" autocomplete="off" value="'+(ghToken()?'••••••••':'')+'">'+
      '<button class="btn" id="ghSave">Сохранить</button></div><div class="muted" id="ghSt">'+(ghToken()?(store.ghStatus||'ключ задан'):'ключ не задан')+'</div></div>')+
    '<div class="row wrapr"><button class="btn danger" id="mReset">Сбросить обучение</button></div>'+
    '<p class="muted">Версия <b>'+verLabel(APP_VERSION)+'</b> · '+(VIEW.sa?'с иконки':'в браузере')+' · окно '+VIEW.w+'×'+VIEW.ih+(VIEW.h!==VIEW.ih?' → '+VIEW.h:'')+'</p><p class="muted" style="font-size:11px">'+viewDiag()+'</p><p class="muted">Тап по картинке — отметить. Долгое нажатие — открыть крупно и сохранить. После '+PAGES+' страниц настройки обновляются по отмеченным вариантам. Серий пройдено: '+(store.series-1)+'.</p>');
  document.querySelectorAll('[data-fm]').forEach(function(b){b.onclick=function(){store.fmt=b.dataset.fm;
    if(store.pageItems)store.pageItems.forEach(function(it){it.st.fmt=store.fmt;});
    save();$('sheet').classList.remove('on');buildPage();};});
  var mr=document.getElementById('mRecipe');if(mr)mr.onclick=function(){$('sheet').classList.remove('on');showScreen('recipe');};
  document.querySelectorAll('[data-fc]').forEach(function(b){b.onclick=function(){if(store.focus===b.dataset.fc||b.disabled)return;
    store.focus=b.dataset.fc;store.pageItems=null;save();$('sheet').classList.remove('on');buildPage();
    toast({tex:'Режим «Текстура»: фрагменты 1:1, меняется только фактура',bg:'Режим «Фон»: стекла нет, учится фон',glass:'Режим «Стекло»: фон общий, меняется только стекло',both:'Режим «Вместе»: стекло и фон вместе'}[store.focus]);};});
  if($('ghSave'))$('ghSave').onclick=function(){var v=$('ghTok').value.trim();
    if(!v||v.indexOf('•')>=0){toast('Вставьте ключ');return;}
    try{localStorage.setItem('gradpick.ghtoken',v);}catch(e){}ghBranchOk=false;ghStatus('проверяю…');$('ghTok').value='••••••••';
    ensureBranch().then(function(){ghPull();}).catch(function(e){ghStatus('ошибка: '+e.message);setSync('GitHub ⚠︎');});};
  $('mFav').onclick=showFavorites;$('mLearn').onclick=showLearned;$('mExport').onclick=doExport;
  $('mReset').onclick=function(){if(this.dataset.c){var keepFav=store.favorites,fmt0=store.fmt;store=newStore();store.favorites=keepFav;store.fmt=fmt0;store.brainT=Date.now();save();pushBrain();
    $('sheet').classList.remove('on');buildPage();toast('Обучение сброшено, избранное сохранено');}else{this.dataset.c=1;this.textContent='Точно сбросить?';}};
};
function showFavorites(){
  if(!store.favorites.length){openSheet('Избранное','<p class="muted">Пока пусто. Отмеченные варианты попадают сюда после «Отправить».</p>');return;}
  openSheet('Избранное','<div id="favGrid" class="favgrid"></div><p class="muted">Тап — открыть крупно и сохранить.</p>');
  var fg=$('favGrid'),w=Math.floor((Math.min(window.innerWidth,520)-60)/4);
  store.favorites.forEach(function(fv){
    var f=FORMATS.filter(function(x){return x.id===fv.st.fmt;})[0]||FORMATS[0],h=Math.round(w*f.h/f.w);
    var cv=document.createElement('canvas');cv.style.width=w+'px';cv.style.height=h+'px';cv.className='fav';
    cv.onclick=function(){$('sheet').classList.remove('on');openPreview(fv.st,-1);};
    fg.appendChild(cv);renderQueue.push({cv:cv,st:fv.st,w:w,h:h});});
  pump();
}
function showLearned(){
  var D=store.D;
  function row(k){
    var m=D.mu[k],sg=D.sig[k],l=Math.max(0,m-sg),r=Math.min(1,m+sg);
    var bg=k==='hue'?'background:linear-gradient(to right,'+[0,60,120,180,240,300,360].map(function(h){return oklchToHex(0.68,0.15,h);}).join(',')+')':'';
    var tag=store.probeStatus[k]==='invisible'?' ◌':(store.frozen[k]?' ❄︎':(store.probeStatus[k]==='important'?' ★':''));
    return '<div class="lr"><span>'+CONT_LABEL[k]+tag+'</span><div class="bar" style="'+bg+'"><i style="left:'+(l*100)+'%;width:'+((r-l)*100)+'%"></i><b style="left:'+(m*100)+'%"></b></div></div>';}
  function cat(k){return '<div class="lr"><span>'+CAT_LABEL[k]+'</span><div class="cats">'+
    CATS[k].map(function(o,i){return '<em style="opacity:'+(0.35+0.65*Math.min(1,D.p[k][i]*2))+'">'+OPT_LABEL[o]+' '+Math.round(D.p[k][i]*100)+'%</em>';}).join('')+'</div></div>';}
  var groups=[['tex','Текстура (этап завершён: чистая поверхность)'],['bg','Фон (этап завершён)'],['glass','Стекло · зрелость '+Math.round(glassMaturity(D)*100)+'%']];
  var cur=store.focus;groups.sort(function(a,b){return (b[0]===cur)-(a[0]===cur);});
  var html=groups.map(function(gr){
    return '<h4 style="margin:14px 0 6px">'+gr[1]+'</h4>'+Object.keys(CATS).filter(function(k){return geneGroup(k)===gr[0];}).map(cat).join('')+
      Object.keys(CONT).filter(function(k){return geneGroup(k)===gr[0];}).map(row).join('');}).join('');
  openSheet('Что выучено',html+'<p class="muted">★ — важен по пробам, ❄︎ — безразличен и заморожен, ◌ — незаметен в вашем стиле. Светлая полоса — диапазон, в котором генерируются варианты; узкая полоса значит, что параметр для вас важен.</p>');
}
function doExport(){
  var data={app:'gradients-pick',version:1,exportedAt:new Date().toISOString(),format:store.fmt,series:store.series-1,
    ranges:CONT,categories:CATS,distribution:store.D,learnLog:store.learnLog,history:store.history};
  var json=JSON.stringify(data),name='gradients-pick-'+new Date().toISOString().slice(0,10)+'.json';
  var blob=new Blob([json],{type:'application/json'});
  try{var file=new File([blob],name,{type:'application/json'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file]}).catch(function(){});return;}}catch(e){}
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();
}

/* --- sync with the artifact database (Claude reads it for the evolution analysis) --- */
var db=null,dl=null;
function brainDoc(){return {v:store.v||2,focus:store.focus,unlock:!!store.unlock,frozen:store.frozen,probeLog:store.probeLog,probeStatus:store.probeStatus,invisible:store.invisible||{},pairLog:(store.pairLog||[]).slice(-60),D:store.D,series:store.series,page:store.page,seriesLiked:store.seriesLiked,fmt:store.fmt,t:store.brainT||0};}
function pushBrain(){if(!db)return;db.doc('state/brain').set(brainDoc()).catch(function(){});}
function pushPage(rec){if(!db)return;db.doc('pages/s'+rec.s+'-p'+rec.p+'-'+rec.t).set(rec).catch(function(){});}
function pushSeries(rec){if(!db)return;db.doc('series/s'+rec.series).set(rec).catch(function(){});}
function setSync(t){$('sync').textContent=t;}
function connectDb(){
  if(!(window.claude&&typeof window.claude.use==='function')){setSync(ghToken()?'GitHub…':(VIEW.sa?'без ключа':'Safari'));ghPull();return;}
  window.claude.use('downloads').then(function(d){dl=d;}).catch(function(){});
  window.claude.use('db').then(function(d){
    if(!d){setSync('локально');return;}
    db=d;setSync('синхр.');
    db.doc('state/brain').get().then(function(snap){
      var r=snap.exists?snap.data():null;
      if(r&&r.D&&(r.t||0)>(store.brainT||0)){
        store.D=JSON.parse(JSON.stringify(r.D));store.series=r.series;store.page=r.page;
        store.seriesLiked=(r.seriesLiked||[]).slice();store.brainT=r.t;store.pageItems=null;store.v=r.v||1;store.unlock=!!r.unlock;store.frozen=r.frozen||store.frozen||{};store.probeLog=r.probeLog||store.probeLog||{};store.probeStatus=r.probeStatus||store.probeStatus||{};migrate(store);save();buildPage();
        toast('Обучение подтянуто из облака');
      }else if(!r)pushBrain();
    }).catch(function(){});
  }).catch(function(){setSync('локально');});
}

/* --- GitHub sync: the home-screen version sends its data to the repo's 'data' branch, where Claude reads it.
   The key is entered once in the menu and stays only on this device. --- */
var GH={owner:'vudruf',repo:'gradients',branch:'data'},ghBranchOk=false,ghBusy=false;
function inArtifact(){return !!(window.claude&&typeof window.claude.use==='function');}
function ghToken(){try{return localStorage.getItem('gradpick.ghtoken')||'';}catch(e){return '';}}
function ghReq(method,path,body){var t=ghToken();if(!t)return Promise.reject(new Error('ключ не задан'));
  return fetch('https://api.github.com/repos/'+GH.owner+'/'+GH.repo+path,{method:method,cache:'no-store',
    headers:{'Authorization':'Bearer '+t,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},
    body:body?JSON.stringify(body):undefined}).then(function(r){
      if(r.status===404&&method==='GET')return null;
      if(!r.ok)return r.text().then(function(x){throw new Error(r.status===401?'ключ не принят':r.status===403?'у ключа нет прав на запись':(r.status+' '+x.slice(0,80)));});
      return r.json();});}
function b64(s){return btoa(unescape(encodeURIComponent(s)));}
function unb64(s){return decodeURIComponent(escape(atob(s.replace(/\n/g,''))));}
function ensureBranch(){if(ghBranchOk)return Promise.resolve();
  return ghReq('GET','/git/ref/heads/'+GH.branch).then(function(r){if(r){ghBranchOk=true;return;}
    return ghReq('GET','/git/ref/heads/main').then(function(m){return ghReq('POST','/git/refs',{ref:'refs/heads/'+GH.branch,sha:m.object.sha});})
      .then(function(){ghBranchOk=true;});});}
function ghGet(path){return ensureBranch().then(function(){return ghReq('GET','/contents/'+path+'?ref='+GH.branch);})
  .then(function(cur){return cur&&cur.content?JSON.parse(unb64(cur.content)):null;});}
function ghPut(path,obj,msg){return ensureBranch().then(function(){return ghReq('GET','/contents/'+path+'?ref='+GH.branch);})
  .then(function(cur){var body={message:msg,content:b64(JSON.stringify(obj)),branch:GH.branch};if(cur&&cur.sha)body.sha=cur.sha;
    return ghReq('PUT','/contents/'+path,body);});}
function ghStatus(t){store.ghStatus=t;try{save();}catch(e){}var el=document.getElementById('ghSt');if(el)el.textContent=t;}
function ghBrain(){var b=brainDoc(),by={};b.favorites=store.favorites.filter(function(fv){var m=favMode(fv);by[m]=(by[m]||0)+1;return by[m]<=20;});return b;}
/* pages go up in batches of 3 (and at the end of a series), then the model state */
function ghFlush(force){
  if(inArtifact()||!ghToken()||ghBusy)return;
  store.ghQueue=store.ghQueue||[];if(!store.ghQueue.length&&!force)return;
  if(!force&&store.ghQueue.length<3)return;
  ghBusy=true;var batch=store.ghQueue.slice();
  var p=batch.length?ghPut('pick/pages/'+batch[0].t+'-'+batch.length+'.json',batch,'pages s'+batch[0].s):Promise.resolve();
  p.then(function(){store.ghQueue=store.ghQueue.slice(batch.length);save();return ghPut('pick/brain.json',ghBrain(),'brain s'+store.series+' p'+store.page);})
   .then(function(){ghBusy=false;setSync('GitHub ✓');ghStatus('синхронизировано '+new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}));})
   .catch(function(e){ghBusy=false;setSync('GitHub ⚠︎');ghStatus('ошибка: '+e.message);});
}
/* on start: adopt a newer model from GitHub (e.g. the one moved over from the Claude version, or from another device) */
function ghPull(){
  if(inArtifact()||!ghToken())return;
  ghGet('pick/brain.json').then(function(r){
    /* never let a fresh or behind window overwrite a further-trained model */
    var ahead=r&&((r.series||0)*100+(r.page||0))>((store.series||0)*100+(store.page||0));
    if(r&&r.D&&(ahead||(r.t||0)>(store.brainT||0))){
      store.D=JSON.parse(JSON.stringify(r.D));store.series=r.series;store.page=r.page;store.seriesLiked=(r.seriesLiked||[]).slice();
      store.brainT=r.t;store.pageItems=null;store.v=r.v||1;store.unlock=!!r.unlock;
      store.frozen=r.frozen||{};store.probeLog=r.probeLog||{};store.probeStatus=r.probeStatus||{};store.invisible=r.invisible||{};
      if(r.pairLog)store.pairLog=r.pairLog;if(r.favorites&&r.favorites.length)store.favorites=r.favorites;
      if(r.focus)store.focus=r.focus;
      migrate(store);save();buildPage();toast('Обучение подтянуто с GitHub');}
    setSync('GitHub ✓');ghStatus('подключено');
    ghFlush(true);
  }).catch(function(e){setSync('GitHub ⚠︎');ghStatus('ошибка: '+e.message);});
}

/* --- version & self-update (home-screen version): compare with version.json on the site, reload when newer --- */
var APP_VERSION='__VERSION__';
function verLabel(v){var m=/^(\d{4})\.(\d{2})\.(\d{2})-(\d{2})(\d{2})$/.exec(v||'');return m?(m[3]+'.'+m[2]+' '+m[4]+':'+m[5]):v;}
function checkUpdate(){
  if(inArtifact())return;
  fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(j){
    if(!j||!j.v||!(j.v>APP_VERSION))return;
    var tried='';try{tried=sessionStorage.getItem('gradpick.tried')||'';}catch(e){}
    if(tried===j.v){toast('Есть версия '+verLabel(j.v)+' — перезапустите приложение');return;}
    try{sessionStorage.setItem('gradpick.tried',j.v);}catch(e){}
    toast('Обновляю до версии '+verLabel(j.v)+'…');
    setTimeout(function(){location.replace(location.pathname+'?v='+encodeURIComponent(j.v));},600);
  }).catch(function(){});
}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')checkUpdate();});


/* ===== Рецепт: the fixed result of the background and texture stages, driven by a few accord knobs =====
   Derived from series 20–30 (530 backgrounds, 161 liked) and texture series 31–53. Each knob moves several
   parameters together along a direction your liked pictures actually vary in, so the balance rules hold:
   sharp fields go with low contrast and no vignette; a big light spot goes with muted colour and fewer colours. */
var RECIPE={"name": "рецепт-1", "from": "series 20-30 background (530 pictures, 161 liked) + texture series 31-53", "center": {"contrast": 0.705, "sat": 1.331, "soft": 2.765, "vig": 0.17, "npts": 7.303, "chaos": 0.642, "lspotS": 1.354}, "lspotY": 0.49, "hue": 255.8, "k1": {"name": "Драма ↔ Чисто", "delta": {"contrast": -0.202, "sat": 0.079, "soft": 0.587, "vig": -0.191, "npts": 0.861, "chaos": 0.348, "lspotS": 0.245}, "default": 0.5}, "k2": {"name": "Цвет ↔ Свет", "delta": {"contrast": 0.044, "sat": -0.209, "soft": 0.167, "vig": -0.059, "npts": -1.964, "chaos": -0.036, "lspotS": 0.188}, "default": -0.04}, "warmShift": {"sat": 0.121, "soft": 0.243, "vig": -0.08, "chaos": 0.118}, "harm": {"compl": 0.311, "analog": 0.349, "triad": 0.29, "mono": 0.172}, "comp": {"center": 0.246, "wave": 0.312, "grid": 0.327, "bottom": 0.333, "top": 0.25, "diag": 0.293}, "texture": {"grain": 0.04, "gsize": 1, "gchroma": 0, "mott": 0}, "fixed": {"flow": "off", "medium": "off", "glass": "off"}};
/* Recipe v2: every tile is a descendant of one of your 40 kept backgrounds. The knobs move each child from the
   parent's own position along the learned directions; at the default knob positions you get the parents themselves,
   slightly mutated. Flows stay in the gentle range you liked, grain is 0.12 (still accepted at full size). */
var R_DEF={a1:RECIPE.k1.default,a2:RECIPE.k2.default},R_GRAIN=0.12,R_TEX={gsize:1,gsizeRel:1/440,gchroma:0,mott:0,mscale:30,xdet:0};   /* grain of one screen point, soft: the look you liked */
var R_MUT={contrast:0.06,sat:0.08,soft:0.2,vig:0.04,lspotS:0.1};
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
function withSeed(seed,fn){var o=Math.random;Math.random=mulberry(seed);try{return fn();}finally{Math.random=o;}}
function newSeed(){return Math.floor(Math.random()*1e9);}
function recipeSettings(){var r=store.recipe;
  if(!r||r.v!==2)r=store.recipe={v:2,hueOff:0,pal:'own',a1:R_DEF.a1,a2:R_DEF.a2,seeds:[],page:newSeed()};
  if(!r.seeds||r.seeds.length!==PER){r.seeds=[];for(var i=0;i<PER;i++)r.seeds.push(newSeed());}
  if(r.page==null)r.page=newSeed();return r;}
function uOf(k,x){var q=CONT[k];return clamp((x-q[0])/(q[1]-q[0]),0,1);}
/* change the number of colours of a finished picture: drop some, or grow new ones out of neighbours */
function setNpts(st,n){
  n=Math.round(clamp(n,4,10));var b=brightest(st),pts=st.pts;
  while(pts.length>n){var cand=pts.filter(function(p){return p!==b;});if(!cand.length)break;pts.splice(pts.indexOf(cand[Math.floor(Math.random()*cand.length)]),1);}
  while(pts.length<n){var src=pts.filter(function(p){return p!==b;});if(!src.length)src=pts;
    var q=JSON.parse(JSON.stringify(src[Math.floor(Math.random()*src.length)]));delete q.r0;
    q.x=clamp(q.x+(Math.random()-0.5)*0.3,0,1);q.y=clamp(q.y+(Math.random()-0.5)*0.3,0,1);q.r=(q.r||0.4)*0.85;
    var L=hexToOklab(q.c),a=(Math.random()-0.5)*0.5,ca=Math.cos(a),sa=Math.sin(a);
    q.c=labToHex([clamp(L[0]+(Math.random()-0.5)*0.12,0.03,0.97),L[1]*ca-L[2]*sa,L[1]*sa+L[2]*ca]);pts.push(q);}
}
/* The same as setNpts, but smooth for the knobs: the number of colours may be fractional — the next colour
   to leave fades out, the next to arrive fades in — and the same random numbers are drawn whatever the
   count, so every other detail of the picture stays put while a knob moves. Returns the brightest colour. */
function fadeNpts(st,n){
  n=clamp(n,4,10);var b=brightest(st),n0=st.pts.length,others=st.pts.filter(function(p){return p!==b;}),i,j,t;
  var order=others.slice();for(i=order.length-1;i>0;i--){j=Math.floor(Math.random()*(i+1));t=order[i];order[i]=order[j];order[j]=t;}
  var adds=[];for(i=0;i<Math.max(0,10-n0);i++){var src=others.concat(adds);if(!src.length)src=st.pts;
    var q=JSON.parse(JSON.stringify(src[Math.floor(Math.random()*src.length)]));delete q.r0;
    q.x=clamp(q.x+(Math.random()-0.5)*0.3,0,1);q.y=clamp(q.y+(Math.random()-0.5)*0.3,0,1);q.r=(q.r||0.4)*0.85;
    var L=hexToOklab(q.c),an=(Math.random()-0.5)*0.5,ca=Math.cos(an),sa=Math.sin(an);
    q.c=labToHex([clamp(L[0]+(Math.random()-0.5)*0.12,0.03,0.97),L[1]*ca-L[2]*sa,L[1]*sa+L[2]*ca]);adds.push(q);}
  var gone=n0-n,more=n-n0,fw=function(f){return f;};
  order.forEach(function(p,k){var f=clamp(1-(gone-k),0,1);p.a=(p.a==null?1:p.a)*fw(f);});
  adds.forEach(function(p,k){var f=clamp(more-k,0,1);p.a=(p.a==null?1:p.a)*fw(f);st.pts.push(p);});
  return b;}
function recipeState(r,seed,pi){
  return withSeed(seed,function(){
    var P=RECIPE_FAVS[pi],st=JSON.parse(JSON.stringify(P.st));
    if(r.pal!=='own'){
      /* another harmony: a new palette and layout from the parent's genes, with the parent's flows, medium and light */
      var g2=JSON.parse(JSON.stringify(P.g));Object.keys(CONT).forEach(function(k){if(g2.c[k]==null)g2.c[k]=store.D.mu[k];});
      Object.keys(CATS).forEach(function(k){if(!g2.k[k])g2.k[k]=CATS[k][0];});g2.k.harm=r.pal;g2.k.glass='off';
      var s2=stateFromGenome(g2);s2.flow=JSON.parse(JSON.stringify(st.flow));s2.medium=JSON.parse(JSON.stringify(st.medium));
      ['soft','sat','vig'].forEach(function(k){s2[k]=st[k];});placeSpot(s2,st.spotY==null?0.5:st.spotY,st.spotS==null?1:st.spotS);st=s2;}
    st.fmt=store.fmt;
    var d1=RECIPE.k1.delta,d2=RECIPE.k2.delta,A=r.a1-R_DEF.a1,B=r.a2-R_DEF.a2;
    var cur={contrast:st.cx==null?0.7:st.cx,sat:st.sat,soft:st.soft,vig:st.vig,lspotS:st.spotS==null?1:st.spotS};
    Object.keys(cur).forEach(function(k){applyGene(st,k,uOf(k,cur[k]+A*d1[k]+B*d2[k]+(Math.random()-0.5)*2*R_MUT[k]));});
    var bb=fadeNpts(st,st.pts.length+A*d1.npts+B*d2.npts);st.pts.forEach(function(p){if(p===bb)return;p.x=clamp(p.x+(Math.random()-0.5)*0.08,0,1);p.y=clamp(p.y+(Math.random()-0.5)*0.08,0,1);});
    var h0=st.hx==null?240:st.hx;applyGene(st,'hue',uOf('hue',((h0+r.hueOff+(Math.random()-0.5)*16)%360+360)%360));
    if(st.flow.warp>0){st.flow.warp=Math.min(st.flow.warp,0.56);st.flow.dens=Math.min(st.flow.dens||0,0.44);st.flow.evo=(st.flow.evo||0)+(Math.random()-0.5)*1.5;}
    st.grain=R_GRAIN;st.tex=JSON.parse(JSON.stringify(R_TEX));if(st.glass)st.glass.on=false;st.seed=Math.random();
    st.pts=st.pts.filter(function(p){return p.a>0.002;});  /* fully faded colours leave */
    return {st:st};
  });
}
function parentOrder(seed){return withSeed(seed,function(){return shuffle(RECIPE_FAVS.map(function(_,i){return i;}));});}
var rTiles=[],rStates=[],rTW=60,rTH=130,rPending=false;
function layoutRecipe(){
  var f=fmtOf(store.fmt),ar=f.w/f.h,wrap=$('rGridWrap'),cs=getComputedStyle(wrap),gap=6;
  var W=wrap.clientWidth,H=wrap.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
  var w=Math.floor((W-2*gap)/3),h=Math.floor(w/ar);if(3*h+2*gap>H){h=Math.floor((H-2*gap)/3);w=Math.floor(h*ar);}
  rTW=Math.max(30,w);rTH=Math.max(60,h);$('rGrid').style.gridTemplateColumns='repeat(3,'+rTW+'px)';
  rTiles.forEach(function(cv){cv.style.width=rTW+'px';cv.style.height=rTH+'px';});
}
function buildRecipe(){
  var g=$('rGrid');g.innerHTML='';rTiles=[];
  for(var i=0;i<PER;i++){(function(i){var cv=document.createElement('canvas');cv.onclick=function(){openRecipeFull(i);};g.appendChild(cv);rTiles.push(cv);})(i);}
  layoutRecipe();syncRecipeUI();renderRecipe();
}
function renderRecipe(){if(rPending)return;rPending=true;requestAnimationFrame(function(){rPending=false;
  var r=recipeSettings(),ord=parentOrder(r.page);rStates=r.seeds.map(function(sd,i){return recipeState(r,sd,ord[i%ord.length]);});
  rStates.forEach(function(x,i){try{drawTo(rTiles[i],x.st,rTW,rTH);}catch(e){}});});}
function syncRecipeUI(){var r=recipeSettings();$('rHue').value=Math.round(r.hueOff);$('rK1').value=r.a1;$('rK2').value=r.a2;
  document.querySelectorAll('#rHarm button').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-h')===r.pal);});
  /* hue shift relative to each original: the bar is drawn for a blue picture, centre = as it was */
  var stops=[];for(var h=60;h<=420;h+=30)stops.push(oklchToHex(0.62,0.13,h%360));$('rHue').style.background='linear-gradient(to right,'+stops.join(',')+')';}
function showScreen(sc){store.screen=sc;save();$('recipe').classList.toggle('on',sc==='recipe');if(sc==='recipe'){if(!rTiles.length)buildRecipe();else{layoutRecipe();renderRecipe();}}}
['rHue','rK1','rK2'].forEach(function(id){$(id).addEventListener('input',function(){var r=recipeSettings(),v=parseFloat(this.value);
  if(id==='rHue')r.hueOff=v;else if(id==='rK1')r.a1=v;else r.a2=v;renderRecipe();});
  $(id).addEventListener('change',function(){save();});});
document.querySelectorAll('#rHarm button').forEach(function(b){b.onclick=function(){recipeSettings().pal=b.getAttribute('data-h');syncRecipeUI();renderRecipe();save();};});
$('rMore').onclick=function(){var r=recipeSettings();r.page=newSeed();r.seeds=r.seeds.map(newSeed);save();renderRecipe();};
/* double tap on a knob label returns it to the start position */
[['rK1','a1'],['rK2','a2'],['rHue','hueOff']].forEach(function(x){var row=$(x[0]).parentNode;row.addEventListener('dblclick',function(){var r=recipeSettings();r[x[1]]=x[1]==='hueOff'?0:R_DEF[x[1]];syncRecipeUI();renderRecipe();save();});});
$('rToPick').onclick=function(){showScreen('pick');};

/* ===== full-screen recipe: the picture fills the screen, swipe to the next variant, the knobs stay on top =====
   While a knob moves the picture is drawn at screen points (fast), then sharpened to device pixels. */
var rf={i:0,st:null,pages:[]},rfTimer=0;
function rfFit(){var f=fmtOf(store.fmt),ar=f.w/f.h,el=$('rFull'),W=el.clientWidth||VIEW.w,H=el.clientHeight||VIEW.h,w=W,h=w/ar;if(h>H){h=H;w=h*ar;}return {w:w,h:h};}
function rfState(){var r=recipeSettings(),ord=parentOrder(r.page);return recipeState(r,r.seeds[rf.i],ord[rf.i%ord.length]).st;}
function rfRender(quick){var cv=$('rfCv'),ff=rfFit();cv.style.width=ff.w+'px';cv.style.height=ff.h+'px';
  rf.st=rfState();try{drawTo(cv,rf.st,ff.w,ff.h,quick?1:Math.min(dpr3()*vvScale(),3.5));}catch(e){}
  $('rfIdx').textContent=(rf.i+1)+' / '+PER;clearTimeout(rfTimer);if(quick)rfTimer=setTimeout(function(){rfRender(false);},300);}
function syncRF(){var r=recipeSettings();$('rfHue').value=r.hueOff;$('rfK1').value=r.a1;$('rfK2').value=r.a2;$('rfHue').style.background=$('rHue').style.background;
  document.querySelectorAll('#rfPal button').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-h')===r.pal);});}
function openRecipeFull(i){rf.i=i;rf.pages=[];syncRecipeUI();syncRF();$('rFull').classList.add('on');$('rFull').classList.add('ctl');allowPinch(true);rfRender(true);}
/* past the last variant comes a fresh set; swiping back past the first returns to the previous set */
function rfStep(d){var r=recipeSettings(),i=rf.i+d;
  if(i>=PER){rf.pages.push({page:r.page,seeds:r.seeds.slice()});r.page=newSeed();r.seeds=r.seeds.map(newSeed);i=0;}
  else if(i<0){if(rf.pages.length){var pg=rf.pages.pop();r.page=pg.page;r.seeds=pg.seeds;i=PER-1;}else i=0;}
  rf.i=i;save();rfRender(true);}
$('rfClose').onclick=function(){$('rFull').classList.remove('on');allowPinch(false);syncRecipeUI();renderRecipe();};
$('rfSave').onclick=function(){if(!rf.st)return;openPreview(rf.st,-1);$('pvSave').onclick();};
[['rfHue','hueOff'],['rfK1','a1'],['rfK2','a2']].forEach(function(x){var el=$(x[0]);
  el.addEventListener('input',function(){recipeSettings()[x[1]]=parseFloat(el.value);rfRender(true);});
  el.addEventListener('change',function(){save();});
  el.parentNode.addEventListener('dblclick',function(){var r=recipeSettings();r[x[1]]=x[1]==='hueOff'?0:R_DEF[x[1]];syncRF();save();rfRender(true);});});
document.querySelectorAll('#rfPal button').forEach(function(b){b.onclick=function(){recipeSettings().pal=b.getAttribute('data-h');syncRF();save();rfRender(true);};});
(function(){var el=$('rFull'),x0=0,y0=0,t0=0,on=false;
  el.addEventListener('touchstart',function(e){if(e.target.closest('#rfBottom')||e.target.closest('#rfTop'))return;if(e.touches.length>1||zoomed()){on=false;return;}on=true;x0=e.touches[0].clientX;y0=e.touches[0].clientY;t0=Date.now();},{passive:true});
  el.addEventListener('touchmove',function(e){if(e.touches.length>1)on=false;},{passive:true});
  el.addEventListener('touchend',function(e){if(!on||zoomed())return;on=false;var t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3){rfStep(dx<0?1:-1);return;}
    if(Math.abs(dx)<12&&Math.abs(dy)<12&&Date.now()-t0<450)el.classList.toggle('ctl');});
  $('rfCv').addEventListener('click',function(){if(!('ontouchstart' in window))el.classList.toggle('ctl');});
  document.addEventListener('keydown',function(e){if(!el.classList.contains('on'))return;if(e.key==='ArrowRight')rfStep(1);if(e.key==='ArrowLeft')rfStep(-1);if(e.key==='Escape')$('rfClose').onclick();});
})();

/* ===== «Обои»: the app opens straight into a full-screen picture, nothing written anywhere.
   Drag sideways = Цвет ↔ Свет, drag up/down = Чисто ↔ Драма, tap = next version,
   colour strip = hue, icon = save. Pinch is off; the fill zoom that removes the iOS black band stays. ===== */
var WL={hist:[],lastTouch:0,ord:null,ordSeed:null,quickT:0,raf:0,file:null,fileKey:'',prepT:0,padT:0,st:null};
function wallFormat(){var sw=Math.min(screen.width,screen.height),sh=Math.max(screen.width,screen.height),best=FORMATS[0],bd=1e9;
  FORMATS.forEach(function(f){var d=Math.abs(f.w/f.h-sw/sh)*10+Math.abs(f.w/3-sw)/100;if(d<bd){bd=d;best=f;}});return best.id;}
function wallK(){var el=$('wall');return 2/(0.55*Math.min(el.clientWidth||VIEW.w,el.clientHeight||VIEW.h));}  /* the full −1…+1 range = 55% of the screen width, same on both axes */
function wallSettings(){var r=recipeSettings();if(r.i==null||r.i>=PER)r.i=0;return r;}
function wallState(){var r=wallSettings();if(!WL.ord||WL.ordSeed!==r.page){WL.ord=parentOrder(r.page);WL.ordSeed=r.page;}
  return recipeState(r,r.seeds[r.i],WL.ord[r.i%WL.ord.length]).st;}
function wallFit(){var f=fmtOf(store.fmt),ar=f.w/f.h,el=$('wall'),Wd=el.clientWidth||VIEW.w,H=el.clientHeight||VIEW.h,w=Wd,h=w/ar;if(h>H){h=H;w=h*ar;}
  var q=(Wd/H)/ar;if(q>0.92&&q<1.09){var k=Math.max(Wd/w,H/h);w*=k;h*=k;}  /* nearly the screen's shape: cover it instead of leaving thin bars */
  return {w:w,h:h,x:(Wd-w)/2,y:(H-h)/2};}
function wallRender(quick){var cv=$('wCv'),ff=wallFit();cv.style.width=ff.w+'px';cv.style.height=ff.h+'px';cv.style.left=ff.x+'px';cv.style.top=ff.y+'px';
  WL.st=wallState();try{drawTo(cv,WL.st,ff.w,ff.h,quick?1:Math.min(dpr3()*vvScale(),3.5));}catch(e){}
  wallBarPlace(ff);wallHueBar();
  clearTimeout(WL.quickT);if(quick)WL.quickT=setTimeout(function(){wallRender(false);},280);else wallPrepare();}
function wallQuick(){if(WL.raf)return;WL.raf=requestAnimationFrame(function(){WL.raf=0;wallRender(true);});}
function wallKey(){var r=wallSettings();return [r.page,r.i,r.a1,r.a2,r.hueOff,r.pal,store.fmt].join('|');}
/* the full-size PNG is prepared while you look, so the save icon hands it to the share sheet at once */
function wallPrepare(){var key=wallKey();if(WL.fileKey===key&&WL.file)return;WL.file=null;$('wSave').classList.remove('ready');
  clearTimeout(WL.prepT);WL.prepT=setTimeout(function(){if(wallKey()!==key)return;
    var st=wallState(),f=fmtOf(store.fmt),c=document.createElement('canvas'),r;
    try{r=makeRenderer(c,{preserveDrawingBuffer:true});r.draw(st,f.w,f.h);}catch(e){return;}
    c.toBlob(function(blob){try{var ext=r.gl.getExtension('WEBGL_lose_context');if(ext)ext.loseContext();}catch(e){}
      if(!blob||wallKey()!==key)return;
      WL.file=new File([blob],'oboi-'+f.w+'x'+f.h+'.png',{type:'image/png'});WL.fileKey=key;$('wSave').classList.remove('busy');},'image/png');},900);}
function wallSave(){
  if(WL.file&&WL.fileKey===wallKey()){
    if(navigator.canShare&&navigator.canShare({files:[WL.file]})){navigator.share({files:[WL.file]}).catch(function(){});return;}
    var a=document.createElement('a');a.href=URL.createObjectURL(WL.file);a.download=WL.file.name;document.body.appendChild(a);a.click();a.remove();return;}
  /* not ready yet: prepare now, the icon lights up when the next tap can save */
  $('wSave').classList.add('busy');clearTimeout(WL.prepT);var key=wallKey();
  setTimeout(function(){wallPrepare();var t=setInterval(function(){if(WL.file&&WL.fileKey===key){clearInterval(t);$('wSave').classList.remove('busy');$('wSave').classList.add('ready');}if(wallKey()!==key)clearInterval(t);},150);},0);}
function wallNext(){var r=wallSettings();r.i++;if(r.i>=PER){WL.hist.push({page:r.page,seeds:r.seeds.slice()});if(WL.hist.length>30)WL.hist.shift();r.page=newSeed();r.seeds=r.seeds.map(newSeed);r.i=0;}save();wallRender(true);}
function wallPrev(){var r=wallSettings();if(r.i>0)r.i--;else{var h=WL.hist.pop();if(!h)return;r.page=h.page;r.seeds=h.seeds;r.i=PER-1;}save();wallRender(true);}  /* earlier series are kept while the app is open */
function wallTap(x){if(x<$('wall').clientWidth/2)wallPrev();else wallNext();}
function wallPad(on){var r=wallSettings(),p=$('wPad');$('wDot').style.left=((r.a2+1)/2*100)+'%';$('wDot').style.top=((1-r.a1)/2*100)+'%';
  clearTimeout(WL.padT);if(on)p.classList.add('on');else WL.padT=setTimeout(function(){p.classList.remove('on');},500);}
/* The strip shows this picture's own main colour turned by every offset, so the colour under the knob
   is the colour on screen (it used to be a fixed rainbow, unrelated to the picture). */
function mainLab(st){var A=[0,0,0],W=0;st.pts.forEach(function(p){var L=hexToOklab(p.c),w=(p.r||0.4)*(p.r||0.4)*(p.a==null?1:p.a);A[0]+=w*L[0];A[1]+=w*L[1];A[2]+=w*L[2];W+=w;});
  A=A.map(function(v){return v/(W||1);});
  if(Math.hypot(A[1],A[2])<0.02){var best=null,bw=-1;st.pts.forEach(function(p){var L=hexToOklab(p.c),w=(p.r||0.4)*(p.r||0.4)*Math.hypot(L[1],L[2]);if(w>bw){bw=w;best=L;}});if(best)A=[A[0],best[1],best[2]];}
  return A;}
function stripHex(L,deg){var a=deg*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),x=L[1]*ca-L[2]*sa,y=L[1]*sa+L[2]*ca,C=Math.hypot(x,y),k=C<0.09?0.09/(C||1):1;
  return labToHex([clamp(L[0],0.42,0.78),x*k,y*k]);}
function wallHueBar(){if(!WL.st)return;var r=wallSettings(),L=mainLab(WL.st),stops=[];
  for(var o=-180;o<=180;o+=20)stops.push(stripHex(L,o-r.hueOff));
  $('wTrack').style.background='linear-gradient(to right,'+stops.join(',')+')';
  $('wKnob').style.left=((r.hueOff+180)/360*100)+'%';$('wKnob').style.background=stripHex(L,0);}
/* the strip and the knob move together with the picture, the bar stays on the picture itself */
function wallBarPlace(ff){var el=$('wall'),H=el.clientHeight,Wd=el.clientWidth,b=$('wBar'),side=Math.max(ff.x,0)+14,gap=H-(ff.y+ff.h);
  b.style.left=side+'px';b.style.right=(Math.max(Wd-ff.x-ff.w,0)+14)+'px';b.style.bottom=gap>2?(gap+12)+'px':'';}
var WPALS=['own','analog','compl','triad'];
function palGlyph(p){var a={own:[0],analog:[-34,0,34],compl:[0,180],triad:[0,120,240]}[p]||[0],dots='';
  a.forEach(function(d){var t=(d-90)*Math.PI/180;dots+='<circle cx="'+(12+7.5*Math.cos(t)).toFixed(2)+'" cy="'+(12+7.5*Math.sin(t)).toFixed(2)+'" r="2.6" fill="#fff"/>';});
  return '<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="7.5" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1.3"/>'+dots+'</svg>';}
function wallPalUI(){$('wPal').innerHTML=palGlyph(wallSettings().pal);}
/* How much the window falls short of the screen, measured in unzoomed pixels (visible height × current zoom),
   so it reads the same before and after the zoom and never feeds on itself. It is measured again on every
   attempt: right after launch iOS may still report the full height and only later shrink the window. */
function wallFill(){if(!VIEW||!VIEW.sa)return 1;var v=window.visualViewport,h0=v?v.height*v.scale:innerHeight,port=innerWidth<=innerHeight,
  sh=port?Math.max(screen.width,screen.height):Math.min(screen.width,screen.height),s=sh*(VIEW.z||1)/h0;return (s>1.005&&s<1.25)?s:1;}
function wallLockZoom(){if(!VPM)return;WL.fill=wallFill();FILL=WL.fill;var S=(FILL>1?FILL:1).toFixed(4);
  var c='width=device-width,initial-scale='+S+',minimum-scale='+S+',maximum-scale='+S+',viewport-fit=cover';if(VPM.getAttribute('content')!==c)VPM.setAttribute('content',c);}
function wallZoomDrift(){var v=window.visualViewport;if(v&&Math.abs(v.scale-(FILL>1?FILL:1))>0.02){VPM.setAttribute('content','width=device-width,initial-scale=1,viewport-fit=cover');setTimeout(wallLockZoom,30);}}
/* hidden: holding the save icon shows the window geometry, for chasing the iOS black band */
function wallDiag(){var v=window.visualViewport,d=document.createElement('div');
  d.style.cssText='position:fixed;left:10px;right:10px;top:60px;z-index:99;background:rgba(0,0,0,.82);color:#fff;font:12px/1.5 -apple-system,sans-serif;padding:12px;border-radius:12px;white-space:pre-wrap';
  var w=$('wall').getBoundingClientRect(),c=$('wCv').getBoundingClientRect();
  d.textContent=viewDiag()+'\nvv '+(v?Math.round(v.width)+'×'+Math.round(v.height)+' @'+Math.round(v.offsetLeft)+','+Math.round(v.offsetTop)+' scale '+v.scale.toFixed(3):'-')+
    '\nfill '+(WL.fill||1).toFixed(3)+' · standalone '+(VIEW&&VIEW.sa)+' · z '+(VIEW&&VIEW.z)+'\nwall '+Math.round(w.width)+'×'+Math.round(w.height)+' @'+Math.round(w.top)+
    ' · picture '+Math.round(c.width)+'×'+Math.round(c.height)+' @'+Math.round(c.top)+'\nzfill '+$('wall').classList.contains('zfill')+'\n'+VPM.getAttribute('content');
  d.addEventListener('click',function(){d.remove();});document.body.appendChild(d);}
function wallBoot(){
  toast=function(){};                                  /* no text anywhere */
  document.body.classList.add('wall');$('wall').classList.add('on');
  store.fmt=wallFormat();var r=wallSettings();if(WPALS.indexOf(r.pal)<0)r.pal='own';save();wallPalUI();
  /* lock the zoom: none for the fingers, and the fill zoom when iOS gives a short window */
  /* The fill zoom must be set WITHOUT user-scalable=no: with it iOS ignores the scale limits, the zoom never
     happens and the black band stays (that is how the full-screen viewer in Отбор does it). Pinch is stopped
     by the gestures instead, and the zoom is put back if anything moves it. */
  wallLockZoom();[350,1000,2500].forEach(function(t){setTimeout(wallLockZoom,t);});window.addEventListener('load',function(){setTimeout(wallLockZoom,50);});
  window.addEventListener('pageshow',function(){setTimeout(wallLockZoom,50);});
  ['gesturestart','gesturechange'].forEach(function(t){document.addEventListener(t,function(e){e.preventDefault();},{passive:false});});
  wallRender(true);
  var el=$('wall'),s=null;
  el.addEventListener('touchstart',function(e){if(e.target.closest('#wBar'))return;if(e.touches.length>1){s=null;return;}
    var t=e.touches[0],q=wallSettings();s={x:t.clientX,y:t.clientY,t:Date.now(),ax:null,a1:q.a1,a2:q.a2};},{passive:true});
  el.addEventListener('touchmove',function(e){if(e.touches.length>1){e.preventDefault();s=null;return;}if(!s)return;e.preventDefault();
    var t=e.touches[0],dx=t.clientX-s.x,dy=t.clientY-s.y;if(!s.ax){if(Math.hypot(dx,dy)<10)return;s.ax=Math.abs(dx)>Math.abs(dy)?'x':'y';}
    var q=wallSettings(),K=wallK();q.a2=clamp(s.a2+dx*K,-1,1);q.a1=clamp(s.a1-dy*K,-1,1);
    wallPad(true);wallQuick();},{passive:false});
  el.addEventListener('touchend',function(e){WL.lastTouch=Date.now();if(!e.touches.length)setTimeout(wallZoomDrift,60);if(!s)return;var t=e.changedTouches[0],dx=t.clientX-s.x,dy=t.clientY-s.y,ax=s.ax,tap=!ax&&Math.hypot(dx,dy)<10&&Date.now()-s.t<450;s=null;
    if(tap){e.preventDefault();wallTap(t.clientX);return;}if(ax){save();wallPad(false);clearTimeout(WL.quickT);WL.quickT=setTimeout(function(){wallRender(false);},120);}},{passive:false});
  /* mouse, for a computer */
  var m=null;el.addEventListener('mousedown',function(e){if(e.target.closest('#wBar')||Date.now()-WL.lastTouch<1200)return;  /* phones also fire mouse events after a tap */var q=wallSettings();m={x:e.clientX,y:e.clientY,t:Date.now(),ax:null,a1:q.a1,a2:q.a2};});
  window.addEventListener('mousemove',function(e){if(!m)return;var dx=e.clientX-m.x,dy=e.clientY-m.y;if(!m.ax){if(Math.hypot(dx,dy)<6)return;m.ax=Math.abs(dx)>Math.abs(dy)?'x':'y';}
    var q=wallSettings(),K=wallK();q.a2=clamp(m.a2+dx*K,-1,1);q.a1=clamp(m.a1-dy*K,-1,1);wallPad(true);wallQuick();});
  window.addEventListener('mouseup',function(e){if(!m)return;var ax=m.ax,tap=!ax&&Date.now()-m.t<450;m=null;if(tap)wallTap(e.clientX);else if(ax){save();wallPad(false);wallRender(false);}});
  var hb=$('wHue'),hd=false;function hueAt(x){var t=$('wTrack').getBoundingClientRect();wallSettings().hueOff=Math.round(clamp((x-t.left)/t.width,0,1)*360-180);wallQuick();}
  hb.addEventListener('pointerdown',function(e){hd=true;try{hb.setPointerCapture(e.pointerId);}catch(_){}hueAt(e.clientX);e.preventDefault();});
  hb.addEventListener('pointermove',function(e){if(hd)hueAt(e.clientX);});
  function hueUp(){if(!hd)return;hd=false;save();clearTimeout(WL.quickT);WL.quickT=setTimeout(function(){wallRender(false);},80);}
  hb.addEventListener('pointerup',hueUp);hb.addEventListener('pointercancel',hueUp);
  $('wSave').addEventListener('click',function(){if(WL.diagShown){WL.diagShown=false;return;}wallSave();});
  (function(){var t=0;$('wSave').addEventListener('touchstart',function(){t=setTimeout(function(){WL.diagShown=true;wallDiag();},1500);},{passive:true});
    ['touchend','touchmove','touchcancel'].forEach(function(n){$('wSave').addEventListener(n,function(){clearTimeout(t);},{passive:true});});})();
  $('wPal').addEventListener('click',function(){var q=wallSettings();q.pal=WPALS[(WPALS.indexOf(q.pal)+1)%WPALS.length];wallPalUI();save();wallRender(true);});
  window.addEventListener('resize',function(){fitViewport();setTimeout(wallLockZoom,0);setTimeout(function(){wallRender(false);},120);});
  document.addEventListener('visibilitychange',function(){if(!document.hidden){checkUpdate();setTimeout(wallLockZoom,100);}});
  checkUpdate();
}

/* --- boot --- */
var VIEW={w:window.innerWidth,h:window.innerHeight,ih:window.innerHeight,sa:false};
/* what iOS reports about the window: one screenshot of the menu tells which number is off */
function viewDiag(){
  var p=document.createElement('div');p.style.cssText='position:fixed;left:0;top:0;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom) 0';
  document.body.appendChild(p);var cs=getComputedStyle(p),st=parseFloat(cs.paddingTop)||0,sb=parseFloat(cs.paddingBottom)||0;p.remove();
  var app=$('app').getBoundingClientRect(),dm=['standalone','fullscreen','minimal-ui','browser'].filter(function(m){return window.matchMedia&&matchMedia('(display-mode: '+m+')').matches;})[0]||'?';
  return 'экран '+screen.width+'×'+screen.height+' · inner '+innerWidth+'×'+innerHeight+' · vv '+(window.visualViewport?Math.round(visualViewport.height)+'@'+Math.round(visualViewport.offsetTop):'-')+
    ' · doc '+document.documentElement.clientHeight+' · app '+Math.round(app.top)+'…'+Math.round(app.bottom)+' · safe '+Math.round(st)+'/'+Math.round(sb)+
    ' · zoom '+Math.round(100/(VIEW.z||1))+'% · ns '+(navigator.standalone===undefined?'-':(navigator.standalone?1:0))+' · dm '+dm+' · dpr '+(window.devicePixelRatio||1);
}
/* iOS home-screen app bug: once the keyboard has been shown, the window stays shorter by the status-bar height
   (a dead black band at the bottom) until the app is force-quit. Hiding and re-showing the full-height root
   makes WebKit measure the window again. Tried at start, on return to the app and after typing. */
var unstuckAt=-1;
function unstickViewport(why){
  if(!VIEW||!VIEW.sa)return;
  var port=innerWidth<=innerHeight,sh=port?Math.max(screen.width,screen.height):Math.min(screen.width,screen.height),gap=sh*(VIEW.z||1)-innerHeight;
  if(gap<=4||gap>160*(VIEW.z||1))return;
  if(unstuckAt===innerHeight&&why!=='input')return;      /* already tried at this height: wait for the next return to the app */
  unstuckAt=innerHeight;
  var b=document.body;b.style.display='none';void b.offsetHeight;b.style.display='';
  setTimeout(function(){fitViewport();if(typeof checkLayout==='function')checkLayout();},150);
}
/* trial: pinch-zoom in the full-screen views. Changing the viewport settings on the fly may also make iOS
   measure the window again (the black band). Closing restores the normal fixed scale. */
var VPM=document.querySelector('meta[name=viewport]'),VP0=VPM?VPM.getAttribute('content'):'',FILL=1;
/* zoom that makes the short window fill the real screen: screen height / window height (≈1.07 on your phone) */
function fillScale(){if(!VIEW||!VIEW.sa)return 1;var port=innerWidth<=innerHeight,sh=port?Math.max(screen.width,screen.height):Math.min(screen.width,screen.height),s=sh*(VIEW.z||1)/innerHeight;return (s>1.005&&s<1.25)?s:1;}
function allowPinch(on){if(!VPM)return;
  if(on){FILL=fillScale();var S=FILL.toFixed(4);
    if(FILL>1){VPM.setAttribute('content','width=device-width,initial-scale='+S+',minimum-scale='+S+',maximum-scale='+S+',viewport-fit=cover');
      setTimeout(function(){VPM.setAttribute('content','width=device-width,initial-scale='+S+',minimum-scale=1,maximum-scale=6,viewport-fit=cover');},400);}
    else VPM.setAttribute('content','width=device-width,initial-scale=1,maximum-scale=6,viewport-fit=cover');}
  else{VPM.setAttribute('content','width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover');setTimeout(function(){VPM.setAttribute('content',VP0);},60);}
  ['rfCv','pvCanvas','pvImg'].forEach(function(id){var e=$(id);if(e)e.style.touchAction=on?'pinch-zoom':'';});
  setTimeout(function(){fitViewport();},250);}
function zoomed(){return !!(window.visualViewport&&visualViewport.scale>FILL*1.04);}
/* while zoomed, the open full-screen layer sits exactly on the visible area, so it fills the screen and cannot slide away */
var trackRaf=0;
function trackVV(){cancelAnimationFrame(trackRaf);trackRaf=requestAnimationFrame(function(){
  var v=window.visualViewport,z=!!(v&&v.scale>1.005);
  ['rFull','pv','wall'].forEach(function(id){var el=$(id);if(!el)return;
    el.classList.toggle('zfill',z&&el.classList.contains('on'));
    if(z&&el.classList.contains('on')){el.style.left=v.offsetLeft+'px';el.style.top=v.offsetTop+'px';el.style.width=v.width+'px';el.style.height=v.height+'px';el.style.right='auto';}
    else{el.style.left='';el.style.top='';el.style.width='';el.style.height='';el.style.right='';}});
  if(window.WALL_MODE&&$('wall').classList.contains('on'))wallRender(false);
  else if($('rFull').classList.contains('on'))rfRender(false);
  else if($('pv').classList.contains('on')&&$('pvCanvas').style.display!=='none')renderPv();});}
if(window.visualViewport){visualViewport.addEventListener('resize',trackVV);visualViewport.addEventListener('scroll',trackVV);}
function vvScale(){var v=window.visualViewport;return v&&v.scale>1.005?v.scale:1;}
function renderPv(){var st=pvState;if(!st)return;var f=fmtOf(st.fmt),ar=f.w/f.h,el=$('pv'),W=el.clientWidth||VIEW.w,H=el.clientHeight||VIEW.h,w=W,h=w/ar;if(h>H){h=H;w=h*ar;}
  var cv=$('pvCanvas');cv.style.width=w+'px';cv.style.height=h+'px';try{drawTo(cv,st,w,h,Math.min(dpr3()*vvScale(),3.5));}catch(e){}}
function fitViewport(){
  if(window.visualViewport&&visualViewport.scale>1.005)return;   /* zoomed full-screen view: keep the normal geometry */
  var iw=window.innerWidth,ih=window.innerHeight,sa=!!(navigator.standalone||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches));
  var port=iw<=ih,sw=port?Math.min(screen.width,screen.height):Math.max(screen.width,screen.height),sh=port?Math.max(screen.width,screen.height):Math.min(screen.width,screen.height);
  /* Safari page zoom (aA) also reaches the home-screen app: the window is wider than the screen in CSS pixels. Z converts */
  var Z=iw>sw+2?iw/sw:1,shC=sh*Z;
  /* iOS home-screen apps can get a window shorter than the screen by about the status-bar height: fill the real screen */
  var h=(sa&&shC>ih+1&&shC-ih<=160*Z)?Math.round(shC):ih;
  VIEW={w:iw,h:h,ih:ih,sa:sa,z:Z};document.documentElement.style.setProperty('--gapB',Math.max(0,h-ih)+'px');document.documentElement.style.setProperty('--appH',h+'px');
}
fitViewport();
store=load();save();
if(!R){document.body.innerHTML='<p style="padding:40px;text-align:center">WebGL недоступен в этом браузере.</p>';}
else if(window.WALL_MODE){wallBoot();}
else{
  /* page zoom (aA) and iOS window changes do not always send 'resize': check the geometry ourselves and relayout when it moved */
  var lastWH='',rt=0;
  function checkLayout(){var gw=$('gridWrap');if(!gw)return;fitViewport();
    var wh=[innerWidth,innerHeight,window.devicePixelRatio||1,gw.clientWidth,Math.round(gw.clientHeight/8)].join('x');
    if(wh===lastWH)return;var first=!lastWH;lastWH=wh;if(!first){buildPage();if(store.screen==='recipe'){layoutRecipe();renderRecipe();}if($('rFull').classList.contains('on'))rfRender(false);}}
  var soon=function(){clearTimeout(rt);rt=setTimeout(checkLayout,200);};
  window.addEventListener('resize',function(){fitViewport();soon();});
  if(window.visualViewport)visualViewport.addEventListener('resize',soon);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)soon();});
  window.addEventListener('pageshow',soon);
  setTimeout(function(){unstickViewport('start');},400);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(function(){unstickViewport('return');},300);});
  document.addEventListener('focusout',function(e){if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=='range')setTimeout(function(){unstickViewport('input');},160);});
  setInterval(function(){if(!document.hidden&&!$('pv').classList.contains('on')&&!$('rFull').classList.contains('on'))checkLayout();},1000);
  buildPage();checkLayout();
  if(store.screen===undefined)store.screen='recipe';showScreen(store.screen);
  connectDb();
  $('ver').textContent='v '+verLabel(APP_VERSION);toast('Версия '+verLabel(APP_VERSION));
  checkUpdate();
}
