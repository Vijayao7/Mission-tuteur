import http from 'node:http';
import {randomBytes,randomInt} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {cards,themes,prompts,engagements} from './cartes.mjs';

const rooms=new Map();
const ttl=4*60*60*1000;
const token=()=>randomBytes(18).toString('base64url');
function shuffle(list){
 const copy=[...list];
 for(let i=copy.length-1;i>0;i--){const j=randomInt(i+1);[copy[i],copy[j]]=[copy[j],copy[i]]}
 return copy;
}
function state(room,role){
 const {phase,deck,index,side,answers,ready,stats,pact,version,record,mode,prompt}=room;
 const card=deck[index];
 return {role,phase,index,side,version,record,mode,stats,pact,card:card&&{theme:card.theme,...card.faces[side]},
  mine:answers[role],waiting:answers[role]!=null,confirmed:ready.includes(role),
  result:phase==='reveal'?answers:null,prompt:phase==='reveal'?prompt:null,engagements};
}
function advance(r,passed=false){
 if(!passed&&r.side===0){
  r.side=1;
 }else{
  r.index++;r.side=0;
 }
 r.answers={};r.ready=[];r.prompt=null;
 const tokens=r.stats.accord+r.stats.ecart;
 r.phase=r.index>=r.deck.length||r.cardsPlayed>=r.limit||tokens>=8?'pact':'question';
}
async function body(req){
 let size=0;const chunks=[];
 for await(const chunk of req){size+=chunk.length;if(size>12000)throw Error('Requête trop longue.');chunks.push(chunk)}
 return JSON.parse(Buffer.concat(chunks).toString()||'{}');
}
const files={'/':['index.html','text/html'], '/decouverte.html':['decouverte.html','text/html'],'/kit.pdf':['kit.pdf','application/pdf']};
const server=http.createServer(async(req,res)=>{
 const send=(status,value)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(value))};
 try{
  const path=new URL(req.url,'http://local').pathname;
  if(req.method==='GET'&&Object.hasOwn(files,path)){
   const [file,type]=files[path],bytes=await readFile(new URL('./public/'+file,import.meta.url));
   res.writeHead(200,{'Content-Type':type+(type==='text/html'?'; charset=utf-8':''),'Referrer-Policy':'no-referrer'});return res.end(bytes);
  }
  if(req.method==='POST'&&path==='/api/create'){
   const data=await body(req);
   if(rooms.size>=500)return send(503,{error:'Les salons sont momentanément complets.'});
   const mode=data.mode==='eclair'?'eclair':'standard';
   const theme=themes.includes(data.theme)?data.theme:themes[0];
   const deck=mode==='eclair'?shuffle(cards.filter(c=>c.theme===theme)):
    shuffle(themes.flatMap(t=>shuffle(cards.filter(c=>c.theme===t)).slice(0,2)));
   if(mode==='standard')deck.push(...shuffle(cards.filter(c=>!deck.includes(c))));
   const id=token(),host=token(),invite=token();
   rooms.set(id,{host,invite,guest:null,phase:'lobby',mode,deck,index:0,side:0,limit:mode==='eclair'?3:6,cardsPlayed:0,answers:{},ready:[],stats:{accord:0,ecart:0,passes:0},pact:{},record:[],version:0,touched:Date.now(),prompt:null});
   return send(201,{id,key:host,invite});
  }
  if(!['/api/join','/api/state','/api/play'].includes(path)||req.method!=='POST')return send(404,{error:'Page introuvable.'});
  const data=await body(req),r=rooms.get(data.id);
  if(!r)return send(404,{error:'Ce salon a expiré ou est introuvable.'});
  if(path==='/api/join'){
   if(data.invite!==r.invite||r.guest)return send(409,{error:'Ce lien a déjà été utilisé ou est invalide.'});
   r.guest=token();r.phase='question';r.version++;r.touched=Date.now();
   return send(200,{key:r.guest});
  }
  const role=data.key===r.host?'tuteur':r.guest&&data.key===r.guest?'alternant':null;
  if(!role)return send(403,{error:'Accès au salon refusé.'});
  if(path==='/api/state')return send(200,state(r,role));
  if(data.version!==r.version&&data.action!=='answer')return send(409,{error:'La partie a avancé. Réessaie.'});
  if(data.card!==r.index||data.side!==r.side)return send(409,{error:'Cette manche est terminée.'});
  if(data.action==='answer'&&r.phase==='question'&&r.answers[role]==null&&Number.isInteger(data.choice)&&data.choice>=0&&data.choice<4){
   r.answers[role]=data.choice;
   if(Object.keys(r.answers).length===2){
    r.phase='reveal';
    if(r.answers.tuteur!==r.answers.alternant)r.prompt=prompts[randomInt(prompts.length)];
   }
  }else if(data.action==='pass'&&r.phase==='question'){
   r.stats.passes++;advance(r,true);
  }else if(data.action==='ready'&&r.phase==='reveal'&&!r.ready.includes(role)){
   r.ready.push(role);
   if(r.ready.length===2){
    const type=r.prompt?'ecart':'accord';r.stats[type]++;
    r.record.push({theme:r.deck[r.index].theme,side:r.side,type});
    if(r.side===1)r.cardsPlayed++;
    advance(r);
   }
  }else if(data.action==='pact'&&r.phase==='pact'&&role==='tuteur'){
   r.pact=Object.fromEntries(['decouverte','tuteur','alternant','rituel','date'].map(k=>[k,String(data.pact?.[k]||'').trim().slice(0,1000)]));
   r.phase='done';
  }else return send(409,{error:'Cette action n’est plus disponible.'});
  r.version++;r.touched=Date.now();
  return send(200,state(r,role));
 }catch{return send(400,{error:'Impossible de traiter cette demande.'})}
});
setInterval(()=>{for(const [id,r] of rooms)if(Date.now()-r.touched>ttl)rooms.delete(id)},60000).unref();
server.listen(Number(process.env.PORT)||8080,'0.0.0.0',()=>console.log('Même longueur d’onde : port '+server.address().port));
