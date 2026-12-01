'use strict';
const $=id=>document.getElementById(id),canvas=$('canvas'),ctx=canvas.getContext('2d');
const keys=['a','z','e','r','t'],colors=['#8cda83','#f08080','#efc76a','#84b9ef','#c2a2ed'];
let engine=null,mode='intro',training=false,frameLast=0,countdown=0,countdownFor='start',voiceEnabled=true,effectEnabled=true,activeAudio=null,playingUid=null,voiceFailed=false,displayedUid=null,toastLeft=0,burst=[],qi=0,answers=[],qa=false,seed=0,earlyExit=false;
let touchOnly=false,desktopInputMode='mouse';let settingsChanged=false,reportPlayed=false;let contextAudio=null;let lastHoldUntil=0;let sceneNotice=null,sceneNoticeUid=null;const profile={firstName:'',sex:'homme'};const originalContent=JSON.parse(JSON.stringify(CONTENT));const overrides={},urls=[];
function isSustain(n){return n.kind==='hold'||n.interaction==='hold';}
const holds=[...Object.values(CONTENT.pools).flat(),...CONTENT.traps].filter(isSustain);let runId=null,scoreSaved=null;let scoreStorage=null;try{scoreStorage=window.localStorage;}catch{}const resultHistory=new TempoHistory.ScoreHistory(scoreStorage);
const audioMap={};for(const [id,src]of Object.entries(AUDIO_DATA)){const audio=new Audio(src);audio.preload='auto';audioMap[id]=audio;}

function tutorTerm(){return profile.sex==='femme'?'Tutrice':'Tuteur';}
function adaptText(text){if(profile.sex!=='femme')return text;return String(text).replace(/ton tuteur/gi,'ta tutrice').replace(/le tuteur/gi,'la tutrice').replace(/du tuteur/gi,'de la tutrice').replace(/un tuteur/gi,'une tutrice').replace(/de tuteur/gi,'de tutrice').replace(/tuteur/g,'tutrice').replace(/Tuteur/g,'Tutrice');}
function applyProfile(requireName=false){
 const value=$('firstName').value.trim().replace(/\s+/g,' ').slice(0,30);
 if(requireName&&!value){$('profileStatus').textContent='Indique ton prénom avant de commencer.';$('firstName').focus();return false;}
 profile.firstName=value;profile.sex=$('profileSex').value==='femme'?'femme':'homme';
 const r=CONTENT.roles.tuteur;r.name=(value?value+' · ':'')+tutorTerm();r.initials=value?value[0].toUpperCase():(profile.sex==='femme'?'TE':'TU');
 for(const [key,items]of Object.entries(CONTENT.pools))for(const item of items){const raw=originalContent.pools[key].find(x=>x.id===item.id);for(const field of ['title','speech','why','subject'])if(raw[field])item[field]=adaptText(raw[field]);}
 for(const item of CONTENT.traps){const raw=originalContent.traps.find(x=>x.id===item.id);for(const field of ['title','speech','why'])if(raw[field])item[field]=adaptText(raw[field]);}
 $('profileStatus').textContent=value?value+', tu incarnes '+(profile.sex==='femme'?'la tutrice':'le tuteur')+' d’Adrien.':'Renseigne ton prénom pour personnaliser le parcours.';
 $('quizRole').textContent='23 septembre · Retour dans ton rôle de '+tutorTerm().toLowerCase();
 const label=$('voiceLabel_tuteur');if(label)label.textContent=r.name+' : ';
 chooseTutorVoice();renderVoiceSamples();return true;
}
function show(section){['intro','audioPanel','play','quiz','report','replaySetup','gameSettings'].forEach(id=>$(id).hidden=id!==section);mode=section;document.documentElement?.setAttribute('data-screen',section);if(section!=='play')pauseOffice();window.scrollTo({top:0,behavior:'instant'});}
function stopVoice(){playingUid=null;if(window.speechSynthesis)window.speechSynthesis.cancel();if(activeAudio){activeAudio.pause();activeAudio.currentTime=0;activeAudio=null;}playingUid=null;}
function audioKey(n){return n.role==='tuteur'?n.id+'_'+profile.sex:n.id;}
function playVoice(n){
 stopVoice();if(!voiceEnabled)return;const a=overrides[audioKey(n)]||audioMap[audioKey(n)]||(n.role!=='tuteur'?(overrides[n.id]||audioMap[n.id]):null);
 if(!a){speakTask(n);return;}
 activeAudio=a;playingUid=n.uid;const live=engine&&n.uid>=0&&n.status==='holding';if(live)engine.beginVoice(n,'file');
 const current=()=>playingUid===n.uid&&activeAudio===a;
 a.onplaying=()=>{if(current()&&live)engine.voiceStarted(n);};
 a.ontimeupdate=()=>{if(current()&&live)engine.setMediaProgress(n,a.currentTime,a.duration);};
 a.onended=()=>{if(current()&&live)engine.finishVoice(n);};
 a.onerror=()=>{if(current()&&live)engine.voiceUnavailable(n);voiceFailed=true;$('voiceStatus').textContent='Audio indisponible : maintien visuel sans pénalité technique.';};
 a.currentTime=0;a.volume=.95;const promise=a.play();if(promise)promise.catch(()=>a.onerror());
}
function unlock(){if(!contextAudio){try{contextAudio=new (window.AudioContext||window.webkitAudioContext)();}catch{}}if(contextAudio&&contextAudio.state==='suspended')contextAudio.resume();}
function beep(type){if(!effectEnabled||!contextAudio)return;const t=contextAudio.currentTime,o=contextAudio.createOscillator(),g=contextAudio.createGain();o.type=type==='bad'?'triangle':'sine';o.frequency.setValueAtTime(type==='bad'?140:type==='hold'?650:480,t);o.frequency.exponentialRampToValueAtTime(type==='bad'?80:900,t+.09);g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);o.connect(g).connect(contextAudio.destination);o.start();o.stop(t+.15);}
function setToast(message,bad=false,points=null){$('toast').textContent=message;$('toast').style.color=bad?'#ffbeb2':'#c9fff1';$('toastPoints').textContent=points===null?'':(points>=0?'+':'−')+Math.abs(points);$('toastPoints').style.color=bad?'#ffc4b8':'#b5efff';const float=$('feedbackFloat');float.classList.remove('feedback-pop');void float.offsetWidth;float.classList.add('feedback-pop');toastLeft=1.6;}
const feedbackVariants={miss:['Mission décalée','Mission non traitée'],tap:['Bien joué','Bon réflexe','Bien vu','Dans le tempo'],hold:['Bien tenu','Parfait','Bravo'],streak:['Belle série','Bien enchaîné','Continue !','Tempo trouvé','Impeccable']};
let feedbackCursors={};
function variedFeedback(type){const list=feedbackVariants[type];const index=feedbackCursors[type]??((seed||0)%list.length);feedbackCursors[type]=index+1;return list[index%list.length];}
function missedLabel(n,forReport=false){return n?.learningFeedback?(forReport?n.learningFeedback.reportLabel:n.learningFeedback.onMiss):n?.missLabel||'Mission non traitée';}
function streakLevel(){const combo=engine?.combo||0;return combo>=12?3:combo>=8?2:combo>=4?1:0;}
function successFeedback(n,e){
 const combo=engine.combo,nextBonus=Math.min(4,1+Math.floor(combo/4));
 if([4,8,12].includes(combo))return 'Bonus ×'+nextBonus;
 if([3,6,9,15].includes(combo))return variedFeedback('streak');
 return variedFeedback(isSustain(n)?'hold':'tap');
}
function shakeScene(){const scene=$('play');scene.classList.remove('error-shake');void scene.offsetWidth;scene.classList.add('error-shake');}

function describe(n,playing=false){if(!n)return;$('touchMission').textContent='Piste '+(n.lane+1)+' · '+n.title;$('touchMission').hidden=!touchOnly;const r=CONTENT.roles[n.role];$('avatar').textContent=r.initials;$('avatar').style.background=r.color;$('speaker').textContent=r.name;$('subject').textContent=n.subject||r.subject||(n.day<2?'Découverte accompagnée':CONTENT.days[n.day]?.place==='CFA'?'Formation au CFA':'Premières missions');$('transcript').textContent=n.speech||n.title;$('voiceProgress').style.width='0%';$('voiceStatus').classList.remove('done');$('voiceStatus').textContent=isSustain(n)?(voiceEnabled?'Maintiens pour accepter la demande ; relâche pour refuser une consigne inadaptée.':'Mission à maintenir · '+n.duration.toFixed(1)+' secondes de maintien'):n.kind==='trap'?'Tâche courte · un appui au passage sur la ligne.':'Tâche courte · un appui au passage sur la ligne.';displayedUid=n.uid;}
function event(e){const n=e.n;
 // Speed changes keep the milestone encouragement visible; the HUD already shows the tempo.
 if(e.type==='holdStart'){describe(n,true);playVoice(n);beep('hold');setToast('Maintiens…');}
 if(e.type==='success'){beep('good');setToast(successFeedback(n,e),false,e.points);burst.push({lane:n.lane,t:0,color:colors[n.lane]});if(isSustain(n)){updateKeys();lastHoldUntil=engine.time+.7;$('voiceProgress').style.width='100%';$('voiceStatus').textContent='Consigne terminée · tu peux relâcher.';$('voiceStatus').classList.add('done');}}
 if(e.type==='break'){stopVoice();beep('bad');shakeScene();setToast('À reprendre',true,-30);$('voiceStatus').textContent='Maintien interrompu avant la fin de la consigne.';}
 if(e.type==='miss'){n.missLabel=n.learningFeedback?n.learningFeedback.onMiss:variedFeedback('miss');beep('bad');shakeScene();setToast(missedLabel(n),true);}
 if(e.type==='trap'){if(n.interaction==='hold')stopVoice();updateKeys();beep('bad');shakeScene();setToast('Erreur',true,-100);describe(n);$('voiceStatus').textContent=n.why;}
 if(e.type==='trapCancel'){stopVoice();updateKeys();$('voiceProgress').style.width='0%';$('voiceStatus').textContent='Demande refusée · '+n.why;setToast('Piège évité',false,50);}
 if(e.type==='avoid')setToast('Piège évité',false,50);
 if(e.type==='stray'){beep('bad');shakeScene();setToast('Hors tempo',true,-10);}
 if(e.type==='audioTimeout'){stopVoice();openOverlay('Lecture vocale interrompue','La tâche n’est pas comptée comme une erreur. Reprends pour réessayer, ou désactive les voix pour continuer avec le maintien visuel.',true);}
 if(e.type==='finish'){stopVoice();updateKeys();if(training)openOverlay('Entraînement terminé','Tu as testé une tâche courte, une consigne longue et les deux types de pièges. Reviens à l’accueil pour commencer.',false,true);else report();}
}
function replaceDurations(){for(const n of holds){const a=overrides[audioKey(n)],raw=[...Object.values(originalContent.pools).flat(),...originalContent.traps].find(x=>x.id===n.id);n.duration=a?a.duration:(CONTENT.audioDurations?.[audioKey(n)]||raw.duration);}}
let recentIds=[];try{recentIds=JSON.parse(window.localStorage.getItem('tempoAdrienRecentMissions')||'[]');if(!Array.isArray(recentIds))recentIds=[];}catch{}
function makeChart(){replaceDurations();seed=crypto.getRandomValues(new Uint32Array(1))[0];const chart=TempoCore.buildChart(CONTENT,$('difficulty').value,seed,{inputMode:$('inputMode').value,recentIds:training?[]:recentIds});if(!training){recentIds=[...chart.map(n=>n.id),...recentIds.filter(id=>!chart.some(n=>n.id===id))].slice(0,80);try{window.localStorage.setItem('tempoAdrienRecentMissions',JSON.stringify(recentIds));}catch{}}return chart;}

function start(isTraining=false){syncDeviceUI();if(!applyProfile(true))return;stopVoice();unlock();training=isTraining;settingsChanged=false;reportPlayed=false;answers=[];qa=false;earlyExit=false;scoreSaved=null;runId=null;voiceEnabled=$('voices').checked;effectEnabled=$('effects').checked;displayedUid=null;voiceFailed=false;let chart=makeChart();if(training){let h=holds.find(n=>n.id==='marge'),longTrap=CONTENT.traps.find(n=>n.interaction==='hold');chart=[{...CONTENT.pools.catalogue[1],uid:0,day:0,lane:0,hit:5,lead:4,duration:0,status:'pending'}, {...h,uid:1,day:0,lane:2,hit:9,lead:4,status:'pending'}, {...CONTENT.traps.find(n=>n.interaction!=='hold'),uid:2,day:0,lane:4,hit:9+h.duration+3,lead:4,duration:0,status:'pending'},{...longTrap,uid:3,day:0,lane:1,hit:9+h.duration+8,lead:4,status:'pending'}];}if(training&&touchOnly){let cursor=9;for(const n of chart){n.hit=cursor;n.lead=8;cursor+=n.duration+4.6;}}runId=Date.now()+'-'+seed;engine=new TempoCore.Engine(chart,$('difficulty').value,event,{errorLimit:training?Infinity:5,inputMode:$('inputMode').value});burst=[];$('toast').textContent='';$('toastPoints').textContent='';toastLeft=0;feedbackCursors={};$('play').dataset.streak='0';$('play').classList.remove('error-shake');lastHoldUntil=0;sceneNotice=null;sceneNoticeUid=null;$('mute').textContent='Voix : '+(voiceEnabled?'oui':'non');show('play');resizePlayfield();startOffice();updateControlMode();createDays();countdown=3.1;countdownFor='start';openOverlay('3',training?'Entraînement : 4 situations pour essayer les commandes.':'Première journée : prépare tes commandes.',false);renderHUD();if(touchOnly&&(window.innerWidth||1440)<(window.innerHeight||900))window.scrollTo({top:0,behavior:'instant'});}
function openOverlay(title,message,resume=false,exit=false){$('overlay').hidden=false;$('overlayTitle').textContent=title;$('overlayText').textContent=message;$('resume').hidden=!resume;$('exitTraining').hidden=!exit;$('toReview').hidden=!resume||training;}
function pause(){if(mode!=='play'||!engine||engine.finished)return;if(countdown>0){countdown=0;}engine.pause();stopVoice();pauseOffice();openOverlay('Pause','Le temps est arrêté. Une consigne tenue sera rejouée depuis le début après la reprise.',true);updateKeys();}
function resume(){if(!engine||engine.finished)return;startOffice();countdown=3.1;countdownFor='resume';openOverlay('3','Prépare tes commandes. La prochaine tâche repart avec un temps d’approche.',false);}
function allowedSource(source){return !!engine&&(source.startsWith('key')?engine.inputMode==='keyboard':source.startsWith('pointer')?engine.inputMode!=='keyboard':true);}
function down(lane,source){if(!allowedSource(source))return;unlock();if(mode!=='play'||!engine||countdown>0||engine.paused||engine.finished)return;engine.down(lane,source);updateKeys();}
function up(lane,source){if(!allowedSource(source))return;if(engine)engine.up(lane,source);updateKeys();}
function syncChoiceCards(){document.querySelectorAll('input[data-setting]').forEach(input=>{input.checked=input.value===$(input.dataset.setting).value;});}
document.querySelectorAll('input[data-setting]').forEach(input=>input.addEventListener('change',()=>{if(input.checked){$(input.dataset.setting).value=input.value;syncChoiceCards();}}));
syncChoiceCards();
function updateControlMode(){
 const keyboard=engine.inputMode==='keyboard',touch=engine.inputMode==='touch';
 document.querySelectorAll('.key').forEach((b,i)=>{b.classList.toggle('keyboard-only',keyboard);b.setAttribute('aria-disabled',String(keyboard));b.setAttribute('aria-label','Piste '+(i+1)+(keyboard?', touche '+keys[i].toUpperCase()+', clavier uniquement.':', bouton souris ou tactile, appuyer ou maintenir.'));b.innerHTML='<strong>'+(touch?i+1:keys[i].toUpperCase())+'</strong><span>'+(keyboard?'CLAVIER UNIQUEMENT':touch?'TOUCHER / MAINTENIR':'CLIC / MAINTIEN')+'</span>';});
 $('controlHint').textContent=touch?'Mode tactile · boutons 1 à 5 · le clavier est désactivé.':keyboard?'Mode clavier : A · Z · E · R · T. Les clics sur les pistes sont désactivés.':'Mode souris ou tactile : utilise les cinq boutons sous les pistes. Les touches A · Z · E · R · T sont désactivées.';
 $('canvas').setAttribute('aria-label','Cinq pistes de tâches et de missions. '+$('controlHint').textContent+' Échap met en pause.');
}
function openReplaySetup(){
 if(!$('firstName').value.trim()){show('intro');$('profileStatus').textContent='Indique ton prénom puis choisis tes réglages pour commencer le défi.';$('firstName').focus();return;}stopVoice();$('replayDifficulty').value=$('difficulty').value;$('replayInputMode').value=engine?.inputMode||$('inputMode').value;show('replaySetup');syncDeviceUI();syncChoiceCards();const first=document.querySelector('input[data-setting="replayDifficulty"]:checked');if(first)first.focus();
}
function openGameSettings(){
 if(!engine||engine.finished)return;pause();$('liveInputMode').value=engine.inputMode;$('liveDifficulty').value=engine.mode;$('liveVoices').checked=voiceEnabled;$('liveEffects').checked=effectEnabled;show('gameSettings');syncChoiceCards();
}
function applyGameSettings(){
 syncDeviceUI();const difficulty=$('liveDifficulty').value,input=touchOnly?'touch':$('liveInputMode').value;
 const changed=engine.mode!==difficulty||engine.inputMode!==input;settingsChanged=settingsChanged||changed;
 $('difficulty').value=difficulty;$('inputMode').value=input;engine.mode=difficulty;engine.inputMode=input;
 const timing=TempoCore.timingProfile(difficulty,input);engine.minGap=timing.minGap;engine.window=timing.window;
 if(changed){let cursor=engine.time;engine.speed=1;for(const n of engine.notes){if(n.status!=='pending')continue;n.lead=timing.leads[n.day];n.hit=Math.max(engine.time+n.lead,cursor);cursor=n.hit+n.duration+Math.max(engine.minGap,timing.gaps[n.day]);}}
 voiceEnabled=$('liveVoices').checked;effectEnabled=$('liveEffects').checked;$('voices').checked=voiceEnabled;$('effects').checked=effectEnabled;$('mute').textContent='Voix : '+(voiceEnabled?'oui':'non');syncChoiceCards();show('play');updateControlMode();renderHUD();resume();
}
function accessReport(){
 if(engine&&mode==='play'){pause();earlyExit=!engine.finished;if(engine.done===0)previewReport();else report();return;}
 stopVoice();if(engine&&!training&&engine.done>0){report();return;}previewReport();
}
function openVts(){
 stopVoice();const url=String(INTEGRATION.vtsUrl||'').trim();if(/^https?:\/\//i.test(url)){window.location.assign(url);return;}
 $('vtsStatus').textContent='La suite du défi se déroule dans le dialogue VTS avec Adrien. Son lien sera ajouté lors de l’intégration au module.';
}
function animateReportGauges(played){
 const section=$('report');section.classList.remove('report-reveal');
 const total=engine?.notes.length||0,missions=engine?.notes.filter(n=>n.kind!=='trap').length||0,traps=engine?.notes.filter(n=>n.kind==='trap').length||0;
 const ratio=(a,b)=>played&&b?Math.max(0,Math.min(1,a/b)):0;
 const values={rankGauge:ratio((engine?.hits||0)+(engine?.trapsAvoided||0),total),scoreGauge:ratio(engine?.done||0,total),missionGauge:ratio(engine?.hits||0,missions),trapGauge:ratio(engine?.trapsAvoided||0,traps),errorGauge:ratio(engine?.errors||0,5)};
 for(const [id,fraction]of Object.entries(values))$(id).style.setProperty('--gauge-end',String(100-fraction*100));
 $('scoreGaugeCaption').textContent=played?'Parcours : '+engine.done+' / '+total+' situations':'Parcours non évalué';
 // Force a new CSS animation on each opening, without changing scores or delaying the report.
 void section.offsetWidth;if(played)section.classList.add('report-reveal');
}
function previewReport(){
 reportPlayed=false;show('report');$('award').className='award preview';$('trophy').hidden=true;$('awardLabel').textContent='Le point de suivi avec Adrien';$('awardTitle').textContent='Le bilan t’attend';$('awardDetail').textContent='Aucune partie réalisée : aucun résultat à interpréter.';$('finalScore').textContent='Score non établi';$('scoreProgress').textContent='Les résultats apparaîtront après une partie.';
 for(const id of ['rscore','rhits','rtraps','rerrors'])$(id).textContent='—';$('endMessage').textContent='Tu n’as pas encore joué. Nous ne pouvons donc pas établir de score ni relever d’erreurs. Tu peux revenir au jeu ou poursuivre vers le dialogue de suivi avec Adrien.';$('reportContext').textContent='Aucune situation jouée · aucun résultat enregistré';$('rerrorDetail').textContent='Aucune situation évaluée';$('errorCount').textContent='Non évalué';$('errorReview').innerHTML='';$('review').innerHTML='';$('quizReview').innerHTML='';$('vtsStatus').textContent='';$('pdfStatus').textContent='';$('pdfDownload').hidden=true;const line=document.createElement('p');line.textContent='Aucune erreur ne peut être évaluée sans partie jouée.';$('errorReview').appendChild(line);$('replay').textContent='Commencer le défi';$('rankText').textContent='À DÉCOUVRIR';$('accuracyText').textContent='Aucune partie jouée';$('rankRing').style.setProperty('--accuracy','0%');$('rbestCombo').textContent='—';$('rdone').textContent='—';$('streakFlame').hidden=true;const emptySuccess=document.createElement('p');emptySuccess.className='reviewempty';emptySuccess.textContent='Tes situations réussies apparaîtront après une partie.';$('review').appendChild(emptySuccess);animateReportGauges(false);
}
function reportData(){
 const played=reportPlayed&&!!engine;const statuses={success:'Réussi',avoided:'Piège évité',error:'Piège activé',missed:'Tâche manquée',broken:'Maintien interrompu'};
 return {played,name:profile.firstName,score:played?engine.score:null,errors:played?engine.errors:null,hits:played?$('rhits').textContent:'',traps:played?$('rtraps').textContent:'',context:$('reportContext').textContent,settings:(played?engine.mode==='easy'?'Facile':'Difficile':'')+' / '+(played&&engine.inputMode==='touch'?'Tactile':played&&engine.inputMode==='keyboard'?'Clavier':'Souris ou tactile')+(settingsChanged?' / Réglages modifiés pendant la partie':''),message:$('endMessage').textContent,errorsList:played?engine.errorLog.map(err=>{const n=engine.notes.find(x=>x.uid===err.uid);return {title:n.title,reason:errorExplanation(err.type,n)};}):[],situations:played?successfulSituations().map(n=>({title:n.title,status:n.status==='missed'?missedLabel(n,true):statuses[n.status],reason:n.why})):[]};
}
async function downloadReportPdf(){
 const button=$('print');button.disabled=true;$('pdfStatus').textContent='Préparation du PDF…';
 try{const bytes=await window.TempoPdf.create(reportData()),blob=new Blob([bytes],{type:'application/pdf'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Bilan_tempo_Adrien.pdf';document.body.appendChild(a);a.click();a.remove();$('pdfDownload').href=url;$('pdfDownload').download='Bilan_tempo_Adrien.pdf';$('pdfDownload').hidden=false;window.setTimeout(()=>{URL.revokeObjectURL(url);$('pdfDownload').hidden=true;},60000);$('pdfStatus').textContent='Ton bilan PDF est prêt : retrouve-le dans les téléchargements.';}
 catch(e){$('pdfStatus').textContent='Le téléchargement a été bloqué. Ouvre le fichier du jeu dans ton navigateur, puis réessaie.';}
 finally{button.disabled=false;}
}
function updateKeys(){document.querySelectorAll('.key').forEach((b,i)=>b.classList.toggle('active',!!engine?.pressed[i].size));}
keys.forEach((k,i)=>{let b=document.createElement('button');b.className='key';b.style.setProperty('--color',colors[i]);b.dataset.lane=i;b.setAttribute('aria-label','Piste '+(i+1)+', touche '+k.toUpperCase()+'. Maintenir pour une mission à maintenir.');b.innerHTML='<strong>'+k.toUpperCase()+'</strong><span>APPUYER / MAINTENIR</span>';b.addEventListener('pointerdown',e=>{e.preventDefault();if(engine?.inputMode==='keyboard'||mode!=='play'||touchOnly&&e.pointerType!=='touch'&&e.pointerType!=='pen')return;try{b.setPointerCapture(e.pointerId);}catch{}down(i,'pointer'+e.pointerId);});for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,e=>{e.preventDefault();if(name==='pointercancel'&&touchOnly){pause();return;}up(i,'pointer'+e.pointerId);});$('keys').appendChild(b);});
document.addEventListener('keydown',e=>{if(mode!=='play')return;let l=keys.indexOf(e.key.toLowerCase());if(l>=0&&engine?.inputMode==='keyboard'){e.preventDefault();if(!e.repeat)down(l,'key'+e.key.toLowerCase());}if(e.key==='Escape'&&!e.repeat){e.preventDefault();if(engine?.paused)resume();else pause();}});document.addEventListener('keyup',e=>{let l=keys.indexOf(e.key.toLowerCase());if(l>=0&&engine?.inputMode==='keyboard')up(l,'key'+e.key.toLowerCase());});
window.addEventListener('blur',()=>{if(mode==='play')pause();});document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play')pause();else stopVoice();}});
$('start').onclick=()=>start(false);$('training').onclick=()=>start(true);$('pause').onclick=pause;$('resume').onclick=resume;$('exitTraining').onclick=()=>{stopVoice();show('intro');};$('toReview').onclick=()=>{earlyExit=true;engine.paused=true;stopVoice();report();};$('mute').onclick=()=>{voiceEnabled=!voiceEnabled;$('voices').checked=voiceEnabled;$('mute').textContent='Voix : '+(voiceEnabled?'oui':'non');if(!voiceEnabled){const n=engine?.notes.find(x=>x.status==='holding'&&x.voiceActive);stopVoice();if(n)engine.voiceUnavailable(n);}};$('replay').onclick=openReplaySetup;$('cancelReplay').onclick=()=>show('report');$('confirmReplay').onclick=()=>{syncDeviceUI();$('difficulty').value=$('replayDifficulty').value;$('inputMode').value=$('replayInputMode').value;start(false);};$('back').onclick=()=>{stopVoice();show('intro');};$('print').onclick=downloadReportPdf;$('introReport').onclick=accessReport;$('playReport').onclick=accessReport;$('editSettings').onclick=openGameSettings;$('applySettings').onclick=applyGameSettings;$('cancelSettings').onclick=()=>{show('play');resume();};
$('closeAudio').onclick=()=>{stopVoice();show('intro');};
function renderVoiceSamples(){
 $('voiceSamples').innerHTML='';$('scriptList').innerHTML='';
 for(const [id,r]of Object.entries(CONTENT.roles)){const sample=holds.find(n=>n.role===id),card=document.createElement('div');card.className='voicecard';const h=document.createElement('strong');h.textContent=r.name;card.appendChild(h);if(sample){const button=document.createElement('button');button.textContent='Tester cette voix';button.onclick=()=>{voiceEnabled=true;playVoice({...sample,uid:-1});};card.appendChild(button);}$('voiceSamples').appendChild(card);}
 for(const n of holds){const line=document.createElement('p');line.className='small';line.textContent=n.id+'.mp3 · '+CONTENT.roles[n.role].name+' : « '+n.speech+' »';$('scriptList').appendChild(line);}
}
$('audioFiles').onchange=async e=>{let imported=[],failed=[];for(let f of e.target.files){const id=f.name.replace(/\.[^.]+$/,'');if(!holds.some(n=>n.id===id)){failed.push(f.name+' : identifiant inconnu');continue;}let u=URL.createObjectURL(f),a=new Audio(u);try{await new Promise((res,rej)=>{a.onloadedmetadata=res;a.onerror=rej;});if(!Number.isFinite(a.duration)||a.duration<.4||a.duration>30)throw Error();const task=holds.find(n=>n.id===id);overrides[audioKey(task)]=a;urls.push(u);imported.push(id+' ('+a.duration.toFixed(1)+' s)');}catch{URL.revokeObjectURL(u);failed.push(f.name+' : audio non valide (0,4 à 30 s)');}}if(imported.length)$('voices').checked=true;$('importStatus').textContent=(imported.length?'Importés : '+imported.join(', ')+'. ':'')+(failed.length?'Non importés : '+failed.join(' ; '):'');};

const browserSynth=window.speechSynthesis;let frenchVoices=[];const roleVoice={};

function voiceGender(voice){const name=voice?.name||'';if(/denise|hortense|julie|audrey|am[eé]lie|vivienne|[eé]lo[iï]se|sylvie|caroline|c[eé]line|l[eé]a|ariane|marie|josephine|josephine/i.test(name))return 'femme';if(/henri|paul|claude|alain|mathieu|daniel|guy|jean|fabrice|thomas|nicolas|antoine/i.test(name))return 'homme';return 'unknown';}
function chooseTutorVoice(){
 const select=roleVoice.tuteur;if(!select)return;if(holds.some(n=>n.role==='tuteur'&&AUDIO_DATA[n.id+'_'+profile.sex])){$('genderVoiceStatus').textContent=tutorTerm()+' · voix '+(profile.sex==='femme'?'féminine':'masculine')+' intégrée, prête à être écoutée.';return;}const desired=profile.sex;const current=frenchVoices.find(v=>(v.voiceURI||v.name)===select.value);
 let matching=voiceGender(current)===desired?current:frenchVoices.find(v=>voiceGender(v)===desired);
 if(matching){select.value=matching.voiceURI||matching.name;$('genderVoiceStatus').textContent=tutorTerm()+' · voix '+(desired==='femme'?'féminine':'masculine')+' sélectionnée : '+matching.name+'.';}
 else {const fallback=frenchVoices.find(v=>voiceGender(v)==='unknown');if(fallback)select.value=fallback.voiceURI||fallback.name;else{const missing=document.createElement('option');missing.value='';missing.textContent='Voix correspondante indisponible';select.appendChild(missing);select.value='';}$('genderVoiceStatus').textContent='Aucune voix '+(desired==='femme'?'féminine':'masculine')+' française identifiée sur ce poste. Teste les voix disponibles dans le panneau audio pour en choisir une, ou importe un enregistrement adapté.';}
}
function refreshVoices(){
 frenchVoices=browserSynth?browserSynth.getVoices().filter(v=>/^fr(?:-|$)/i.test(v.lang)).sort((a,b)=>Number(/natural|neural|google|online/i.test(b.name))-Number(/natural|neural|google|online/i.test(a.name))):[];
 $('browserVoiceStatus').textContent=Object.keys(AUDIO_DATA).length?'Les voix des personnages sont intégrées : aucun réglage du navigateur n’est nécessaire. Les noms et les situations sont fictifs.':frenchVoices.length?frenchVoices.length+' voix française(s) détectée(s). Teste les personnages avant de commencer.':'Les voix françaises ne sont pas encore disponibles. Tu peux les tester après leur chargement ou importer des fichiers audio.';
 for(const id of Object.keys(CONTENT.roles)){const select=$('voice_'+id);if(!select)continue;const keep=select.value;select.innerHTML='';frenchVoices.forEach((v,i)=>{const o=document.createElement('option');o.value=v.voiceURI||v.name;o.textContent=v.name;select.appendChild(o);});if(frenchVoices.some(v=>(v.voiceURI||v.name)===keep))select.value=keep;else if(frenchVoices.length){const gender=['giselle','prof'].includes(id)?'femme':'homme',v=frenchVoices.find(x=>voiceGender(x)===gender)||frenchVoices[0];select.value=v.voiceURI||v.name;}roleVoice[id]=select;}chooseTutorVoice();
}
function speakTask(n){
 if(!browserSynth||typeof SpeechSynthesisUtterance==='undefined'){voiceFailed=true;$('voiceStatus').textContent='La lecture vocale n’est pas disponible dans ce navigateur. Importe un enregistrement ou suis les consignes écrites.';return;}
 if(!frenchVoices.length)refreshVoices();
 if(!frenchVoices.length){voiceFailed=true;$('voiceStatus').textContent='Aucune voix française détectée : vérifie les voix de ton navigateur dans le panneau audio.';return;}
 if(n.role==='tuteur'&&!roleVoice.tuteur?.value){voiceFailed=true;$('voiceStatus').textContent='Voix '+(profile.sex==='femme'?'féminine':'masculine')+' indisponible : suis le maintien visuel ou importe un enregistrement.';return;}const u=new SpeechSynthesisUtterance(n.speech||n.title);u.lang='fr-FR';u.rate=1.03;u.pitch=1;u.volume=.95;
 u.voice=frenchVoices.find(v=>(v.voiceURI||v.name)===roleVoice[n.role]?.value)||frenchVoices[0];
 playingUid=n.uid;if(engine&&n.uid>=0&&n.status==='holding')engine.beginVoice(n,'speech');u.onstart=()=>{if(playingUid===n.uid&&engine)engine.voiceStarted(n);};u.onboundary=e=>{if(playingUid===n.uid&&engine)engine.voiceBoundary(n,e.charIndex||0,u.text.length);};u.onend=()=>{if(playingUid===n.uid&&engine&&n.status==='holding')engine.finishVoice(n);};u.onerror=e=>{if(playingUid===n.uid&&engine&&n.status==='holding'){engine.voiceUnavailable(n);}if(!['canceled','interrupted'].includes(e.error)){voiceFailed=true;$('voiceStatus').textContent='Lecture vocale interrompue : vérifie la voix choisie dans le panneau audio.';}};
 browserSynth.speak(u);
}
for(const id of Object.keys(CONTENT.roles)){
 const box=document.createElement('label');box.className='voicechoice';const label=document.createElement('span');label.id='voiceLabel_'+id;label.textContent=CONTENT.roles[id].name+' : ';box.appendChild(label);
 const select=document.createElement('select');select.id='voice_'+id;box.appendChild(select);$('voiceChoices').appendChild(box);
}
refreshVoices();if(browserSynth)browserSynth.addEventListener('voiceschanged',refreshVoices);
$('refreshVoices').onclick=refreshVoices;$('firstName').oninput=()=>applyProfile();$('profileSex').onchange=()=>applyProfile();applyProfile();$('prepareMeeting').onclick=openVts;
function createDays(){$('days').innerHTML='';CONTENT.days.forEach((d,i)=>{let el=document.createElement('div');el.className='day';el.id='day'+i;el.innerHTML='<b>'+d.label+'</b><small>'+d.place+'</small><div class="fill"></div>';$('days').appendChild(el);});}
function renderHUD(){if(!engine)return;const d=engine.currentDay;$('play').dataset.streak=String(engine.finished?0:streakLevel());$('touchHud').textContent='Score '+engine.score+' · Série '+engine.combo+' · Erreurs '+engine.errors+' / 5';$('stageState').textContent=engine.paused?'En pause':training?'Mode entraînement':'Journée '+(d+1)+' / 5';$('comboSignal').textContent=engine.combo>=8?'Série en cours !':engine.combo>=3?'Garde le rythme':'Prends tes repères';$('errorPips').innerHTML=Array.from({length:5},(_,i)=>'<i class="'+(i<engine.errors?'spent':'')+'"></i>').join('');
 $('score').textContent=engine.score;
 $('runProgress').textContent=engine.done+' / '+engine.notes.length;$('runFill').style.width=(engine.done/engine.notes.length*100)+'%';
 const bonus=Math.min(4,1+Math.floor(engine.combo/4)),remaining=4-engine.combo%4;$('bonusProgress').style.width=(bonus===4?100:engine.combo%4*25)+'%';$('bonusHint').textContent=bonus===4?'Bonus maximal':remaining+' réussite'+(remaining>1?'s':'')+' avant ×'+(bonus+1);$('combo').textContent=engine.combo;$('mult').textContent='×'+Math.min(4,1+Math.floor(engine.combo/4));$('errors').textContent=engine.errors+' / '+(training?'∞':engine.errorLimit);$('errors').style.color=engine.errors>=3?'#ffaaa0':'';
 const dn=engine.notes.filter(n=>n.day===d);$('daily').textContent=dn.filter(n=>!['pending','holding'].includes(n.status)).length+' / '+dn.length;
 $('dayHint').textContent=training?'Entraînement · aucune incidence sur le bilan':CONTENT.days[d].hint;$('tempoLabel').textContent=($('difficulty').value==='easy'?'Facile':'Difficile')+' · Journée '+(d+1)+' / '+CONTENT.days.length+' · '+['Départ calme','Le rythme s’installe','Rythme intermédiaire','Journée soutenue','Dernière ligne droite'][d];
 CONTENT.days.forEach((day,i)=>{const el=$('day'+i);if(!el)return;el.classList.toggle('active',i===d);const list=engine.notes.filter(n=>n.day===i);el.querySelector('.fill').style.width=(list.length?list.filter(n=>!['pending','holding'].includes(n.status)).length/list.length*100:0)+'%';});
 const current=engine.notes.find(n=>n.status==='holding'),near=engine.notes.find(n=>n.status==='pending'&&!n.voiceQueued&&n.hit-engine.time<7);
 if(current){if(displayedUid!==current.uid)describe(current,true);if(activeAudio&&playingUid===current.uid&&current.voiceSource==='file')engine.setMediaProgress(current,activeAudio.currentTime,activeAudio.duration);
  $('voiceProgress').style.width=(engine.holdProgress(current)*100).toFixed(1)+'%';
  if(!voiceFailed)$('voiceStatus').textContent=current.voiceActive?(current.voiceState==='loading'?'Préparation de la voix… garde le bouton enfoncé.':'Voix en cours · maintiens pour accepter, relâche pour refuser.'):'Maintiens · '+Math.min(current.duration,current.held).toFixed(1)+' / '+current.duration.toFixed(1)+' s';
 }else if(near&&near.uid!==displayedUid&&engine.time>=lastHoldUntil)describe(near);
 document.querySelectorAll('.key').forEach((el,i)=>{el.classList.toggle('holdingvoice',!!current?.voiceActive&&current.lane===i);el.classList.toggle('target',$('difficulty').value==='easy'&&!!near&&near.lane===i&&near.hit-engine.time<1.8);});
 const upcoming=engine.notes.filter(n=>n.status==='pending'&&!n.voiceQueued&&n.hit-engine.time<13).slice(0,3);$('upcoming').innerHTML='';
 for(const n of upcoming){const el=document.createElement('div');el.className='incomingitem';el.style.borderLeft='3px solid '+colors[n.lane];el.style.paddingLeft='9px';el.textContent=n.title;const sub=document.createElement('small');sub.textContent=CONTENT.roles[n.role].name+' · '+(isSustain(n)?(voiceEnabled?'maintenir pendant la voix':'maintenir '+n.duration.toFixed(1)+' s'):'appui bref');el.appendChild(sub);$('upcoming').appendChild(el);}
 if(near&&near.uid!==sceneNoticeUid){sceneNoticeUid=near.uid;sceneNotice={speaker:CONTENT.roles[near.role].name,until:engine.time+2.5};}
}
function rect(x,y,w,h,c,r=0){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function txt(s,x,y,size=16,c='#fff',align='left'){ctx.font='600 '+size+'px system-ui';ctx.fillStyle=c;ctx.textAlign=align;ctx.fillText(s,x,y);}
function path(points,fill,stroke){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.4;ctx.stroke();}}
let TOP=62,HIT=450,END=578,viewHeight=560;
function position(progress,lane){let p=progress;const depth=Math.max(.05,.18+.82*Math.max(0,p));let y=TOP+(HIT-TOP)*Math.max(0,p);const width=200+470*Math.max(0,p);return {x:450+((lane+.5)/5-.5)*width,y,w:width/5,depth};}
function detectTouchDevice(){
 const nav=typeof navigator==='undefined'?{}:navigator,w=window.innerWidth||1440,h=window.innerHeight||900,coarse=!!window.matchMedia?.('(pointer: coarse)').matches,hasTouch=(nav.maxTouchPoints||0)>0||coarse,mobile=/Android|iPhone|iPad|iPod|Tablet|Silk/i.test(nav.userAgent||'')||(nav.platform==='MacIntel'&&(nav.maxTouchPoints||0)>1);return mobile||hasTouch&&coarse&&Math.min(w,h)<=1024;
}
function syncDeviceUI(){
 const next=detectTouchDevice();if(next&&!touchOnly&&$('inputMode').value!=='touch')desktopInputMode=$('inputMode').value||'mouse';touchOnly=next;document.documentElement?.setAttribute('data-touch-only',String(touchOnly));
 for(const id of ['inputMode','replayInputMode','liveInputMode']){if(touchOnly)$(id).value='touch';else if($(id).value==='touch')$(id).value=desktopInputMode;}
 document.querySelectorAll('[data-command-group]').forEach(el=>el.hidden=touchOnly);document.querySelectorAll('[data-touch-hint]').forEach(el=>el.hidden=!touchOnly);document.querySelectorAll('[data-touch-instructions]').forEach(el=>el.hidden=!touchOnly);document.querySelectorAll('[data-desktop-instructions]').forEach(el=>el.hidden=touchOnly);document.querySelectorAll('input[data-setting]').forEach(el=>{if(['inputMode','replayInputMode','liveInputMode'].includes(el.dataset.setting))el.disabled=touchOnly;});syncChoiceCards();
}
function resizePlayfield(){
 const w=window.innerWidth||1440,h=window.innerHeight||900,landscape=touchOnly&&w>h&&h<620;const bounds=canvas.parentElement?.getBoundingClientRect?.();viewHeight=bounds?.width>0&&bounds?.height>0?Math.max(280,Math.round(900*bounds.height/bounds.width)):(landscape?300:w<=600?850:w<=900?650:560);canvas.height=viewHeight;canvas.style.aspectRatio='900 / '+viewHeight;$('touchHud').hidden=!touchOnly||landscape||w>900;TOP=landscape?38:62;HIT=viewHeight-(landscape?65:90);END=viewHeight+18;
}
function startOffice(){const world=$('officeWorld');if(world)world.dataset.animated=String(!reducedMotion&&!document.hidden);}
function pauseOffice(){const world=$('officeWorld');if(world)world.dataset.animated='false';}
let viewportTimer;window.addEventListener('resize',()=>{window.clearTimeout?.(viewportTimer);viewportTimer=window.setTimeout(()=>{syncDeviceUI();const previousHeight=viewHeight;resizePlayfield();if(touchOnly&&mode==='play'&&previousHeight!==viewHeight)pause();if(mode==='play'&&engine&&touchOnly&&engine.inputMode!=='touch'){openGameSettings();$('liveInputMode').value='touch';$('liveDifficulty').value=engine.mode;}},150);});
function pAt(n,time){return 1+(time-n.hit)/n.lead;}
function wrapLabel(str,x,y,width,size){let words=str.split(' '),line='',lines=[];ctx.font='650 '+size+'px system-ui';for(let w of words){if(ctx.measureText(line+w).width>width&&line){lines.push(line.trim());line='';}line+=w+' ';}if(line)lines.push(line.trim());if(lines.length>3){lines=lines.slice(0,3);let last=lines[2];while(last.length&&ctx.measureText(last+'…').width>width)last=last.slice(0,-1);lines[2]=last+'…';}lines.forEach((l,i)=>txt(l,x,y+i*(size+3),size,'#f0f6f8','center'));}
const officeImage=new Image();officeImage.src=BACKGROUND_DATA;const cupImage=new Image();cupImage.src=CUP_DATA;const potImage=new Image();potImage.src=POT_DATA;const reducedMotion=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)').matches:false;

const steamWisps=[{start:0,span:0},{start:.9,span:0}];
function drawOriginalSteam(seconds){
 const r=(a,b)=>a+Math.random()*(b-a);ctx.save();ctx.translate(102.5,213.8);ctx.scale(.635,.637);ctx.filter='blur(2px)';ctx.lineCap='round';
 for(const v of steamWisps){
  if(!v.span||seconds>v.start+v.span)Object.assign(v,{start:!v.span?v.start:seconds+r(.1,.75),span:r(2.3,5.3),x:r(28,53),wind:r(-30,30),height:r(43,81),length:r(17,37),bend:r(4,21),frequency:r(1.3,8.4),phase:r(0,6.28),twist:r(-10,10),alpha:r(.12,.25),width:r(2,5)});
  const f=Math.max(0,Math.min(1,(seconds-v.start)/v.span));const point=u=>{const spread=.28+f*.72;return [v.x+v.wind*(f+u*.23)+spread*(v.bend*Math.sin(v.phase+f*4+u*v.frequency)+v.twist*Math.sin(11*u-f*5)),96-v.height*f-v.length*u*(.55+f*.45)];};
  let [x,y]=point(0);ctx.beginPath();ctx.moveTo(x,y);
  for(let i=1;i<=8;i++){const [cx,cy]=point((i-.5)/8),[nx,ny]=point(i/8);ctx.quadraticCurveTo(2*cx-(x+nx)/2,2*cy-(y+ny)/2,nx,ny);x=nx;y=ny;}
  ctx.strokeStyle='rgba(255,247,233,'+(v.alpha*Math.sin(Math.PI*f)**1.3)+')';ctx.lineWidth=v.width*(.7+f*.9);ctx.stroke();
 }ctx.restore();
}
function render(dt){ctx.clearRect(0,0,900,viewHeight);let day=engine?.currentDay||0;const flow=engine&&!engine.finished?streakLevel():0;const cyan='#72e6ff',pulse=flow?(reducedMotion?1:1+Math.sin((engine?.time||0)*2.6)*.045):1;
// The shared office is one full-window scene in the DOM. Only the track is drawn here.
const endP=(END-TOP)/(HIT-TOP),endWidth=200+470*endP,boardLeft=450-endWidth/2,boardRight=450+endWidth/2;
const board=ctx.createLinearGradient(0,TOP,0,END);board.addColorStop(0,'#0b192900');board.addColorStop(.14,'#091725a6');board.addColorStop(.45,'#06111eee');board.addColorStop(1,'#030a13fa');
ctx.save();ctx.beginPath();ctx.moveTo(350,TOP);ctx.lineTo(550,TOP);ctx.lineTo(boardRight,END);ctx.lineTo(boardLeft,END);ctx.closePath();ctx.fillStyle=board;ctx.fill();ctx.clip();
for(let i=0;i<5;i++){const a=position(0,i),b=position(endP,i);if(engine?.pressed[i].size)path([[a.x-a.w/2,TOP],[a.x+a.w/2,TOP],[b.x+b.w/2,END],[b.x-b.w/2,END]],colors[i]+'20');}
const guide=ctx.createLinearGradient(0,TOP,0,END);guide.addColorStop(0,'#a3dde000');guide.addColorStop(.3,'#a3dde014');guide.addColorStop(1,'#a3dde033');for(let i=1;i<5;i++){ctx.strokeStyle=guide;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(350+i*40,TOP);ctx.lineTo(boardLeft+i*endWidth/5,END);ctx.stroke();}ctx.restore();
const rail=ctx.createLinearGradient(0,TOP,0,END);rail.addColorStop(0,'#42e6e400');rail.addColorStop(.22,'#42e6e44d');rail.addColorStop(1,'#42e6e4bb');ctx.save();ctx.strokeStyle=rail;ctx.shadowColor=flow?cyan:'#42e6e4';ctx.shadowBlur=flow?13+flow*2:10;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(350,TOP);ctx.lineTo(boardLeft,END);ctx.moveTo(550,TOP);ctx.lineTo(boardRight,END);ctx.stroke();ctx.restore();
let t=engine?.time||0;
if(engine){let visible=engine.notes.filter(n=>n.status==='holding'||(n.status==='pending'&&!n.voiceQueued&&pAt(n,t)>=0&&pAt(n,t)<1.28)).sort((a,b)=>b.hit-a.hit);for(let n of visible){let p=n.status==='holding'?1:pAt(n,t),head=position(p,n.lane),col=colors[n.lane];if(isSustain(n)){let end=n.status==='holding'?n.end:n.hit+n.duration;let tp=n.status==='holding'&&n.voiceActive?engine.holdProgress(n):1+(t-end)/n.lead;const tail=position(Math.max(0,tp),n.lane);path([[tail.x-tail.w*.10,tail.y],[tail.x+tail.w*.10,tail.y],[head.x+head.w*.13,head.y],[head.x-head.w*.13,head.y]],col+(n.status==='holding'?'dd':'65'));ctx.strokeStyle=col;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(tail.x,tail.y);ctx.lineTo(head.x,head.y);ctx.stroke();}ctx.shadowColor=col;ctx.shadowBlur=n.status==='holding'?24:8;ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(head.x,head.y,head.w*.29,Math.max(4,head.w*.105),0,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#ffffffbb';ctx.lineWidth=2;ctx.stroke();if(p>.16&&n.status!=='holding'&&touchOnly&&(window.innerWidth||1440)<=600){txt(CONTENT.roles[n.role].initials,head.x,head.y-27,30,col,'center');}else if(p>.16&&n.status!=='holding'){let size=Math.max(10,Math.min(14,10+p*4));let labelWidth=Math.max(135,head.w*1.18);let words=n.title.split(' ');let approxLines=Math.ceil(ctx.measureText(n.title).width/labelWidth);const boxH=3*(size+3)+12;rect(head.x-labelWidth/2,head.y-boxH-19,labelWidth,boxH,'#172732ee',5);wrapLabel(n.title,head.x,head.y-boxH-4,labelWidth-8,size);}}}
// Boutons de piste à double contour, lumière de validation et lecture inchangée.
for(let i=0;i<5;i++){const a=position(1,i),active=!!engine?.pressed[i].size;ctx.save();ctx.shadowColor=flow?cyan:colors[i];ctx.shadowBlur=active?30:flow?12+flow*3:8;ctx.beginPath();ctx.ellipse(a.x,HIT,a.w*.36,16,0,0,Math.PI*2);ctx.fillStyle='#030e17';ctx.fill();ctx.strokeStyle=colors[i];ctx.lineWidth=3;ctx.stroke();ctx.shadowBlur=0;ctx.beginPath();ctx.ellipse(a.x,HIT-2,a.w*.29,10,0,0,Math.PI*2);const cap=ctx.createLinearGradient(0,HIT-14,0,HIT+8);cap.addColorStop(0,active?'#ffffff':flow?'#c5f8ff':colors[i]+'65');cap.addColorStop(1,flow?'#1388ad':active?colors[i]:'#081d2b');ctx.fillStyle=cap;ctx.fill();ctx.strokeStyle=flow?cyan:colors[i]+'99';ctx.lineWidth=1;ctx.stroke();if(flow){ctx.beginPath();ctx.ellipse(a.x,HIT,a.w*.41*pulse,19*pulse,0,0,Math.PI*2);ctx.strokeStyle='rgba(111,228,255,'+(.25+flow*.09)+')';ctx.lineWidth=1.6;ctx.shadowColor=cyan;ctx.shadowBlur=14;ctx.stroke();ctx.shadowBlur=0;}if(active){const beam=ctx.createLinearGradient(0,HIT-75,0,HIT);beam.addColorStop(0,colors[i]+'00');beam.addColorStop(1,colors[i]+'65');ctx.fillStyle=beam;ctx.fillRect(a.x-a.w*.23,HIT-75,a.w*.46,68);}txt(engine?.inputMode==='touch'?String(i+1):keys[i].toUpperCase(),a.x,HIT+47,touchOnly?28:18,colors[i],'center');ctx.restore();}
burst=burst.filter(b=>b.t<.65);for(let b of burst){b.t+=dt;let a=position(1,b.lane);ctx.globalAlpha=1-b.t/.65;for(let j=0;j<7;j++){let angle=j*Math.PI*2/7;rect(a.x+Math.cos(angle)*b.t*95,a.y+Math.sin(angle)*b.t*70,4,4,b.color,2);}ctx.globalAlpha=1;}
txt(training?'ESSAI DES COMMANDES':CONTENT.days[day].label+' · '+CONTENT.days[day].place,450,29,13,'#c1d6df','center');
}
let hudAcc=0;function loop(now){if(!frameLast)frameLast=now;let dt=Math.min((now-frameLast)/1000,.20);frameLast=now;if(mode==='play'&&engine){if(countdown>0){countdown-=dt;$('overlayTitle').textContent=countdown>0?String(Math.ceil(countdown)):'C’est parti !';if(countdown<=0){$('overlay').hidden=true;if(countdownFor==='resume')engine.resume();}}else if(!engine.paused&&!engine.finished){engine.advance(dt);}if(toastLeft>0){toastLeft-=dt;if(toastLeft<=0){$('toast').textContent='';$('toastPoints').textContent='';}}render(dt);hudAcc+=dt;if(hudAcc>.08){renderHUD();hudAcc=0;}}requestAnimationFrame(loop);}requestAnimationFrame(loop);
const QUESTIONS=[{title:'Vérifier ce qui est appris',story:'Adrien a saisi des commandes avec Giselle. Comment faire le point sur son autonomie ?',choices:['Considérer la mission acquise puisque les commandes sont saisies.','Lui demander de montrer un exemple, expliquer sa démarche et repérer les étapes à accompagner.','Augmenter immédiatement le nombre de commandes.'],answer:1,feedback:'Un résultat terminé ne suffit pas à établir l’autonomie. Observer la démarche et recueillir le ressenti permettent de convenir du prochain essai.'},{title:'Faire le lien entre entreprise et CFA',story:'Adrien prépare un projet de contrat en groupe au CFA et découvre les conditions commerciales en entreprise.',choices:['Repérer les échéances et les liens entre les apprentissages, puis ajuster l’accompagnement avec lui.','Lui demander de ne parler des devoirs qu’au CFA.','Supprimer les temps de retour pour libérer du temps de production.'],answer:0,feedback:'Les deux lieux participent au parcours. Les travaux sont des exemples fictifs ; le tuteur peut rechercher les liens utiles, sans confondre les horaires des cours et ceux des missions.'},{title:'Convenir d’une suite concrète',story:'Au point du 23 septembre, Adrien dit qu’il hésite encore lors des relances.',choices:['Lui dire de prendre confiance et refaire un point un jour.','Lui demander d’éviter les relances jusqu’à nouvel ordre.','Prévoir une relance préparée avec Jacques, une vérification avant envoi et une date de retour sur cet essai.'],answer:2,feedback:'Une action utile précise la mission, l’accompagnement, la personne ressource et une prochaine vérification.'}];
function beginQuiz(){stopVoice();qi=0;qa=false;show('quiz');renderQuestion();}
function renderQuestion(){qa=false;let q=QUESTIONS[qi];$('qnum').textContent='Décision tutorale '+(qi+1)+' / 3';$('qtitle').textContent=q.title;$('qstory').textContent=q.story;$('qoptions').innerHTML='';$('qfeedback').hidden=true;$('qnext').hidden=true;q.choices.forEach((c,i)=>{let b=document.createElement('button');b.textContent=c;b.onclick=()=>{if(qa)return;qa=true;answers[qi]=i;b.classList.add('chosen');document.querySelectorAll('#qoptions button').forEach(el=>el.disabled=true);$('qfeedback').textContent=(i===q.answer?'Choix adapté. ':'À ajuster. ')+adaptText(q.feedback);$('qfeedback').hidden=false;$('qnext').hidden=false;$('qnext').textContent=qi===2?'Voir mon bilan →':'Situation suivante →';};$('qoptions').appendChild(b);});}
$('qnext').onclick=()=>{if(qi<2){qi++;renderQuestion();}else report();};
function missedSummary(){const school=engine.notes.filter(n=>n.status==='missed'&&n.learningFeedback).length,company=engine.misses-school;const parts=[];if(company)parts.push(company+' mission'+(company>1?'s':'')+' laissée'+(company>1?'s':'')+' de côté');if(school)parts.push(school+' activité'+(school>1?'s':'')+' CFA laissée'+(school>1?'s':'')+' de côté');return parts.join(' / ')||'Aucune activité laissée de côté';}
function successfulSituations(){return engine?engine.notes.filter(n=>['success','avoided'].includes(n.status)):[];}
function errorExplanation(type,n){
 const story=n.reportNarrative;
 if(!story)return n.why||'';
 if(type==='trap')return story.action+' '+story.consequence;
 if(type==='broken')return 'L’échange s’interrompt avant qu’Adrien ait recueilli tous les éléments. '+story.consequence;
 return story.missed+' '+story.consequence;
}
function renderScoreComparison(accuracy){
 const box=$('scoreProgress');box.innerHTML='';
 if(settingsChanged){box.textContent='Réglages modifiés pendant la partie : résultat hors comparaison.';return;}
 if(!['complete','overload'].includes(engine.endReason)){box.textContent='Partie interrompue : résultat hors comparaison.';return;}
 if(!scoreSaved)scoreSaved=resultHistory.record(profile.firstName,{id:runId,score:engine.score,errors:engine.errors,accuracy:Math.round(accuracy*100),difficulty:$('difficulty').value,inputMode:$('inputMode').value,completed:engine.endReason==='complete'});
 const previous=scoreSaved.previous,current=scoreSaved.current;
 const p=document.createElement('p');p.className='scorecompare';
 if(previous){const delta=current.score-previous.score;p.classList.add(delta>0?'improved':delta<0?'lower':'stable');p.textContent=(delta>0?'↑ +':delta<0?'↓ ':'= ')+delta.toLocaleString('fr-FR')+' points par rapport à la partie précédente ('+previous.score.toLocaleString('fr-FR')+' points).';
 const detail=document.createElement('p');detail.className='small';detail.textContent='Réussite : '+previous.accuracy+' % → '+current.accuracy+' % · Erreurs : '+previous.errors+' → '+current.errors+'.'+(previous.difficulty!==current.difficulty||previous.inputMode!==current.inputMode?' Les modes de jeu sont différents.':'');box.appendChild(p);box.appendChild(detail);
 }else{p.textContent='Première partie enregistrée. Rejoue pour voir ta progression.';box.appendChild(p);}
 const game=document.createElement('p');game.className='small';game.textContent='Partie actuelle : n°'+current.number;box.appendChild(game);const best=document.createElement('p');best.className='small personalbest';best.textContent='Record personnel : '+scoreSaved.best.toLocaleString('fr-FR')+' points'+(scoreSaved.bestRun?.number?' — obtenu à la partie n°'+scoreSaved.bestRun.number:'');box.appendChild(best);
}
function report(){
 if(!engine){previewReport();return;}reportPlayed=engine.done>0;show('report');$('replay').textContent='Rejouer une partie';$('vtsStatus').textContent='';$('pdfStatus').textContent='';$('pdfDownload').hidden=true;updateKeys();const failed=engine.endReason==='overload',completed=engine.endReason==='complete',total=engine.notes.length,accuracy=(engine.hits+engine.trapsAvoided)/total;
 const level=!completed?'practice':accuracy>=.95?'gold':accuracy>=.85?'silver':'bronze';
 $('award').className='award '+level;$('rankText').textContent=completed?{gold:'OR',silver:'ARGENT',bronze:'BRONZE'}[level]:failed?'POINT D’ÉTAPE':'EN COURS';$('accuracyText').textContent=completed?Math.round(accuracy*100)+' % de situations réussies':engine.done+' / '+total+' situations terminées';$('rankRing').style.setProperty('--accuracy',Math.round(accuracy*100)+'%');$('rbestCombo').textContent=engine.bestCombo;$('streakFlame').hidden=engine.bestCombo<3;$('streakFlame').dataset.level=engine.bestCombo>=12?'3':engine.bestCombo>=8?'2':'1';$('rdone').textContent=engine.done+' / '+total;$('trophy').hidden=!completed;
 $('awardLabel').textContent=profile.firstName+' · '+tutorTerm();
 $('awardTitle').textContent=failed?'Le rythme est devenu trop intense':completed?({gold:'Trophée Or · Tempo maîtrisé',silver:'Trophée Argent · Un rythme solide',bronze:'Trophée Bronze · Le parcours est terminé'}[level]):'Un point d’étape pour progresser';
 $('awardDetail').textContent=completed?'Cinq journées en entreprise parcourues · '+engine.errors+' erreur(s).':failed?'Partie arrêtée à la 5ᵉ erreur · les situations non rencontrées restent hors du bilan des erreurs.':'Parcours interrompu à ta demande.';
 $('finalScore').textContent=engine.score.toLocaleString('fr-FR')+' points';renderScoreComparison(accuracy);$('rscore').textContent=engine.score;$('rhits').textContent=engine.hits+' / '+engine.notes.filter(n=>n.kind!=='trap').length;$('rtraps').textContent=engine.trapsAvoided+' / '+engine.notes.filter(n=>n.kind==='trap').length;
 $('rerrors').textContent=engine.errors+' / 5';$('rerrorDetail').textContent=engine.trapsHit+' piège'+(engine.trapsHit>1?'s':'')+' activé'+(engine.trapsHit>1?'s':'')+'\n'+missedSummary()+'\n'+engine.early+' maintien'+(engine.early>1?'s':'')+' interrompu'+(engine.early>1?'s':'');$('errorCount').textContent=engine.errors;$('reportContext').textContent=(engine.done===0?'Aucune situation jouée':engine.done+' / '+total+' situations terminées')+(settingsChanged?' · réglages modifiés':'')+(earlyExit?' · parcours interrompu':'');
 $('rquiz').textContent=answers.length?answers.filter((v,i)=>v===QUESTIONS[i].answer).length+' / 3':'À découvrir';
 $('endMessage').textContent=failed?'Dans cette situation, Adrien a été débordé ces derniers jours. Lors du point, rassure-le : il n’a pas à tout maîtriser immédiatement. Écoute ce qui le met en difficulté, clarifie les priorités et ajuste les missions avec lui. Reprends ci-dessous les erreurs du jeu et les repères utiles pour l’accompagner.':completed?'Tu as parcouru les cinq journées. Appuie-toi sur les situations rencontrées pour écouter Adrien, repérer ce qu’il apprend et ajuster le rythme avec lui.':'Tu peux consulter les situations déjà rencontrées, puis rejouer ou préparer ton échange avec Adrien.';
 $('quizReview').innerHTML='';if(answers.length)QUESTIONS.forEach((q,i)=>{const line=document.createElement('p');line.className='small';line.textContent=(answers[i]===q.answer?'✓ ':'À reprendre · ')+q.title+' — '+adaptText(q.feedback);$('quizReview').appendChild(line);});
 $('errorReview').innerHTML='';if(!engine.errorLog.length){const line=document.createElement('p');line.textContent='Aucune erreur enregistrée sur les situations rencontrées.';$('errorReview').appendChild(line);}
 for(const err of engine.errorLog){const n=engine.notes.find(x=>x.uid===err.uid),card=document.createElement('article'),h=document.createElement('h3'),line=document.createElement('p'),label=document.createElement('span');card.className='errorcard';label.className='errortype';label.textContent=(err.type==='missed'?missedLabel(n,true):{trap:'Décision à revoir',broken:'Échange à reprendre'}[err.type])||'À reprendre';card.appendChild(label);h.textContent=n.title;line.className='correction';line.textContent=errorExplanation(err.type,n);card.append(h,line);$('errorReview').appendChild(card);}
 const status={success:'Réussi',avoided:'Piège évité',error:'Erreur',missed:'Tâche manquée',broken:'Maintien interrompu',pending:'Non rencontré',holding:'En cours'};$('review').innerHTML='';
 for(const n of successfulSituations()){const card=document.createElement('article'),h=document.createElement('h3'),line=document.createElement('p'),sub=document.createElement('span');h.textContent=n.title;line.textContent=n.why;sub.className='status';sub.textContent=CONTENT.days[n.day].label+' · '+CONTENT.roles[n.role].name+' · '+(n.status==='missed'?missedLabel(n,true):status[n.status]);card.append(h,line,sub);$('review').appendChild(card);}
 if(!successfulSituations().length){const empty=document.createElement('p');empty.className='reviewempty';empty.textContent='Aucune situation réussie à afficher pour cette partie.';$('review').appendChild(empty);}
 animateReportGauges(reportPlayed);
}
// Small diagnostic surface for reproducible local engine and input checks.
syncDeviceUI();resizePlayfield();
window.TempoApp={detectTouchDevice,syncDeviceUI,resizePlayfield,get touchOnly(){return touchOnly;},start,down,up,pause,resume,openGameSettings,applyGameSettings,accessReport,previewReport,reportData,downloadReportPdf,get engine(){return engine;},get mode(){return mode;},get content(){return CONTENT;},get count(){return countdown;},position,pAt,applyProfile,get profile(){return {...profile};},get recentIds(){return [...recentIds];},get scoreComparison(){return scoreSaved;},setTimeForTest(seconds){countdown=0;$('overlay').hidden=true;engine.advance(seconds);renderHUD();render(0);},render:()=>{renderHUD();render(0);},streakLevel,report,beginQuiz};
