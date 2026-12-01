/* Le tempo d’Adrien — moteur autonome : chronologie, maintien réel, erreurs et bilan. */
(function(root){'use strict';
function shuffle(a,rng){let b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
function seedRandom(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function timingProfile(mode='easy',inputMode='mouse'){
 const easy=mode==='easy',touch=inputMode==='touch',mouse=inputMode!=='keyboard';
 return {leads:touch?(easy?[8,7.2,6.6,6,5.4]:[6.6,6,5.5,5,4.6]):(easy?[6.2,5.6,4.9,4.2,3.6]:[4.8,4.2,3.6,3.1,2.6]),gaps:touch?(easy?[4.6,4.2,3.8,3.4,3]:[3.8,3.5,3.2,2.9,2.6]):mouse?(easy?[3.2,2.8,2.4,2.05,1.75]:[2.35,2.05,1.8,1.5,1.3]):(easy?[2.6,2.2,1.9,1.5,1.25]:[1.8,1.5,1.2,.95,.75]),minGap:touch?(easy?2.6:2.2):mouse?(easy?1.6:1.15):(easy?.9:.6),window:touch?(easy?.85:.65):mouse?(easy?.65:.38):(easy?.46:.25),maxSpeed:touch?(easy?1.08:1.12):(easy?1.12:1.18),step:touch?(easy?.025:.04):(easy?.04:.06)};
}
function buildChart(data,mode='easy',seed=Date.now(),options={}){
 const rng=seedRandom(seed),chart=[],mouse=options.inputMode!=='keyboard',recent=options.recentIds||[];let lastLane=-1;
 const all=Object.entries(data.pools).flatMap(([pool,items])=>items.map(x=>({...x,origin:pool.startsWith('cfa')?'CFA':'Entreprise'})));
 const draw=list=>shuffle(list,rng).sort((a,b)=>{const ai=recent.indexOf(a.id),bi=recent.indexOf(b.id);return (bi<0?1e9:bi)-(ai<0?1e9:ai);});
 const companyLongs=draw(all.filter(x=>x.kind==='hold'&&x.origin==='Entreprise')),schoolLongs=draw(all.filter(x=>x.kind==='hold'&&x.origin==='CFA'&&!['hugo','lea','sami','ines'].includes(x.role))),peerLongs=draw(all.filter(x=>x.kind==='hold'&&['hugo','lea','sami','ines'].includes(x.role))),school=draw(all.filter(x=>x.kind==='tap'&&x.origin==='CFA')),company=draw(all.filter(x=>x.kind==='tap'&&x.origin==='Entreprise')),shortTraps=draw(data.traps.filter(x=>x.interaction!=='hold')),longTraps=draw(data.traps.filter(x=>x.interaction==='hold'));
 const longTrapDays=new Set(shuffle([1,2,3,4],rng).slice(0,2)),blockOffset=Math.floor(rng()*4),used=new Set(),usedPeerRoles=new Set();let shortIndex=0,longIndex=0;
 const {leads,gaps}=timingProfile(mode,options.inputMode||'mouse');
 let cursor=leads[0]+1.5;
 data.days.forEach((day,d)=>{
  const eligible=x=>(x.minDay??0)<=d&&(x.maxDay??4)>=d&&!used.has(x.id);
  const companyCandidates=companyLongs.filter(eligible);
  const spoken=d===1?schoolLongs.find(eligible):[2,4].includes(d)?(peerLongs.find(x=>eligible(x)&&!usedPeerRoles.has(x.role))||peerLongs.find(eligible)):d===3?(companyCandidates.find(x=>x.role==='giselle')||companyCandidates[0]):companyCandidates[0];used.add(spoken.id);if([2,4].includes(d))usedPeerRoles.add(spoken.role);
  const block='BC0'+((d+blockOffset)%4+1),available=company.filter(eligible),age=recent.indexOf(available[0].id),brief=available.find(x=>x.block===block&&recent.indexOf(x.id)===age)||available[0];used.add(brief.id);
  const trap=longTrapDays.has(d)?longTraps[longIndex++]:shortTraps[shortIndex++];
  let selected=shuffle([spoken,school[d%school.length],brief,trap],rng);
  if(mode==='easy'&&d===0)selected=[...shuffle(selected.filter(x=>x.kind==='tap'),rng),...shuffle(selected.filter(x=>x.kind!=='tap'),rng)];
  const lead=leads[d],gap=gaps[d];
  selected.forEach(item=>{let lane=Math.floor(rng()*5);if(lane===lastLane)lane=(lane+1+Math.floor(rng()*4))%5;lastLane=lane;
   const duration=(item.kind==='hold'||item.interaction==='hold')?(item.duration||5):0;
   chart.push({...item,uid:chart.length,day:d,lane,hit:cursor,lead,duration,referenceDuration:duration,status:'pending',held:0});cursor+=duration+gap+.10+rng()*.16;
  });cursor+=.8;
 });return chart;
}
class Engine{
 constructor(chart,mode='easy',onEvent=()=>{},options={}){
  this.notes=chart.map(n=>({...n}));this.mode=mode;this.inputMode=options.inputMode||'mouse';const timing=timingProfile(mode,this.inputMode);this.minGap=timing.minGap;this.window=timing.window;this.time=0;this.speed=1;this.score=0;this.combo=0;this.bestCombo=0;this.done=0;this.hits=0;this.misses=0;this.trapsAvoided=0;this.trapsHit=0;this.early=0;this.strays=0;
  this.pressed=Array.from({length:5},()=>new Set());this.onEvent=onEvent;this.paused=false;this.finished=false;this.endReason=null;this.errors=0;this.errorLog=[];this.errorLimit=options.errorLimit??5;
 }
 emit(type,n,extra={}){this.onEvent({type,n,...extra});}
 finish(reason){if(this.finished)return;this.finished=true;this.endReason=reason;this.pressed.forEach(s=>s.clear());this.emit('finish',null,{reason});}
 recordError(type,n){this.errors++;this.errorLog.push({type,uid:n.uid,time:this.time,title:n.title,why:n.why});this.emit('mistake',n,{errorType:type});if(this.errors>=this.errorLimit)this.finish('overload');}
 accelerate(){const timing=timingProfile(this.mode,this.inputMode),next=Math.min(timing.maxSpeed,1+Math.floor(this.combo/5)*timing.step);if(next<=this.speed)return;const ratio=this.speed/next;this.speed=next;let previous=null;
  for(let n of this.notes){if(n.status!=='pending')continue;if(this.time>=n.hit-n.lead){previous=n;continue;}const anchor=previous?previous.hit+previous.duration:this.time,gap=Math.max(0,n.hit-anchor);n.lead=Math.max(.95,n.lead*ratio);n.hit=Math.max(this.time+n.lead,anchor+Math.max(this.minGap,gap*ratio));previous=n;}this.emit('speed',null);
 }
 beginVoice(n,source='speech'){
  if(n.status!=='holding')return;n.voiceActive=true;n.voiceSource=source;n.voiceState='loading';n.voiceDeadline=this.time+45;n.speechProgress=0;n.boundarySeen=false;n.mediaProgress=0;
  for(let q of this.notes)if(q.status==='pending'&&this.time<q.hit-q.lead)q.voiceQueued=true;
 }
 voiceStarted(n){if(n.status!=='holding'||!n.voiceActive)return;n.voiceState='speaking';n.voiceDeadline=this.time+45;}
 voiceBoundary(n,index,length){if(n.status!=='holding'||!n.voiceActive)return;this.voiceStarted(n);n.boundarySeen=true;n.speechProgress=Math.max(n.speechProgress,Math.min(.96,index/Math.max(1,length)));}
 setMediaProgress(n,current,total){if(n.status!=='holding'||!n.voiceActive)return;this.voiceStarted(n);n.mediaProgress=Math.min(.99,Math.max(0,current/Math.max(.1,total)));}
 holdProgress(n){
  if(n.status==='success')return 1;
  if(n.voiceActive){if(n.voiceSource==='file')return Math.min(.99,n.mediaProgress||0);if(n.boundarySeen)return Math.min(.96,n.speechProgress||0);if(n.voiceState!=='speaking')return 0;return Math.min(.90,.90*(1-Math.exp(-Math.max(0,this.time-n.started)/Math.max(2,n.referenceDuration||n.duration))));}
  return Math.min(1,Math.max(0,(this.time-n.started)/Math.max(.1,n.duration)));
 }
 releaseVoiceQueue(){const queue=this.notes.filter(q=>q.voiceQueued);if(!queue.length)return;const visible=this.notes.filter(q=>q.status==='pending'&&!q.voiceQueued);const last=visible.at(-1);const earliest=Math.max(this.time+Math.max(this.minGap,queue[0].lead),last?last.hit+last.duration+this.minGap:0);const shift=earliest-queue[0].hit;for(let q of queue){q.hit+=shift;delete q.voiceQueued;}}
 finishVoice(n){if(n.status!=='holding'||!n.voiceActive||this.finished||this.paused)return;n.voiceActive=false;n.voiceState='ended';n.end=this.time;n.duration=Math.max(.1,this.time-n.started);this.releaseVoiceQueue();this.complete(n);}
 voiceUnavailable(n){if(n.status!=='holding')return;n.voiceActive=false;n.voiceState='unavailable';this.releaseVoiceQueue();n.started=this.time;n.end=this.time+n.duration;}
 advance(dt){
  if(this.paused||this.finished)return;this.time+=Math.max(0,dt);
  for(const n of this.notes){
   if(this.finished||this.paused)return;
   if(n.status==='pending'&&!n.voiceQueued&&this.time>n.hit+this.window){
    if(n.kind==='trap'){n.status='avoided';this.trapsAvoided++;this.score+=50;this.done++;this.emit('avoid',n);}
    else{n.status='missed';this.misses++;this.combo=0;this.done++;this.emit('miss',n);this.recordError('missed',n);}
   }
   if(n.status==='holding'){
    n.held=Math.max(0,this.time-n.started);
    if(n.voiceActive&&this.time>n.voiceDeadline){this.pause();this.emit('audioTimeout',n);return;}
    if(!n.voiceActive&&this.time>=n.end-.035)this.complete(n);
   }
  }
  if(!this.finished&&this.done===this.notes.length)this.finish('complete');
 }
 down(lane,source='key'){
  if(this.paused||this.finished)return;const inputs=this.pressed[lane];if(inputs.has(source))return;const was=inputs.size>0;inputs.add(source);if(was)return;
  const n=this.notes.filter(n=>n.lane===lane&&n.status==='pending'&&!n.voiceQueued&&Math.abs(n.hit-this.time)<=this.window).sort((a,b)=>Math.abs(a.hit-this.time)-Math.abs(b.hit-this.time))[0];
  if(!n){this.combo=0;this.strays++;this.score=Math.max(0,this.score-10);this.emit('stray',null,{lane});return;}
  if(n.kind==='trap'&&n.interaction!=='hold'){this.acceptTrap(n);return;}
  n.precision=Math.abs(this.time-n.hit)<.10?'Parfait':'Bien';
  if(n.kind==='hold'||n.interaction==='hold'){n.status='holding';n.started=this.time;n.end=this.time+n.duration;n.referenceDuration=n.referenceDuration||n.duration;this.emit('holdStart',n);}else this.complete(n);
 }
 up(lane,source='key'){
  this.pressed[lane].delete(source);if(this.finished||this.paused||this.pressed[lane].size)return;
  for(let n of this.notes.filter(n=>n.lane===lane&&n.status==='holding')){
   if(n.kind==='trap'){n.voiceActive=false;this.releaseVoiceQueue();n.status='avoided';n.held=this.time-n.started;this.done++;this.trapsAvoided++;this.score+=50;this.emit('trapCancel',n);if(this.done===this.notes.length)this.finish('complete');return;}
   if(!n.voiceActive&&this.time>=n.end-.10){this.complete(n);return;}
   n.voiceActive=false;this.releaseVoiceQueue();n.held=this.time-n.started;n.status='broken';this.done++;this.early++;this.combo=0;this.score=Math.max(0,this.score-30);this.emit('break',n);this.recordError('broken',n);
  }
 }
 acceptTrap(n){if(this.finished||!['pending','holding'].includes(n.status))return;n.status='error';n.voiceActive=false;this.pressed[n.lane].clear();this.trapsHit++;this.done++;this.combo=0;this.score=Math.max(0,this.score-100);this.emit('trap',n);this.recordError('trap',n);if(!this.finished&&this.done===this.notes.length)this.finish('complete');}
 complete(n){
  if(n.kind==='trap'){this.acceptTrap(n);return;}
  if(this.finished||!['holding','pending'].includes(n.status))return;n.status='success';n.held=n.duration;this.done++;this.hits++;this.combo++;this.bestCombo=Math.max(this.bestCombo,this.combo);
  const mult=Math.min(4,1+Math.floor((this.combo-1)/4)),points=Math.round((100+(n.kind==='hold'?Math.min(8,n.referenceDuration||n.duration)*20:0))*mult);this.score+=points;if(n.kind==='hold')this.pressed[n.lane].clear();this.emit('success',n,{points,mult});this.accelerate();
  if(this.done===this.notes.length)this.finish('complete');
 }
 pause(){if(this.paused||this.finished)return;this.paused=true;this.pressed.forEach(s=>s.clear());const active=this.notes.find(n=>n.status==='holding');if(active){active.status='pending';active.held=0;active.voiceActive=false;for(let q of this.notes)delete q.voiceQueued;const shift=this.time-active.hit+2.8;for(let n of this.notes)if(n.status==='pending')n.hit+=shift;delete active.started;delete active.end;}this.emit('pause',active);}
 resume(){if(!this.finished)this.paused=false;this.emit('resume',null);}
 get currentDay(){const active=this.notes.find(n=>['pending','holding'].includes(n.status));return active?active.day:this.notes[this.notes.length-1].day;}
 get maxTime(){const n=this.notes[this.notes.length-1];return n.hit+n.duration+1;}
}
root.TempoCore={Engine,buildChart,seedRandom,timingProfile};if(typeof module!=='undefined')module.exports=root.TempoCore;
})(typeof window!=='undefined'?window:globalThis);
