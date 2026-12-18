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
