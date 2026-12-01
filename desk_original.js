const deskPapers=(()=>{function paper(w,h,fn,q=2){const a=document.createElement('canvas');a.width=w*q;a.height=h*q;const g=a.getContext('2d');g.scale(q,q);g.fillStyle='#faf8f0';g.fillRect(0,0,w,h);g.fillStyle='#27333a';fn(g);return a}
function words(g,s,x,y,w,lh){let line='';for(const word of s.split(' ')){const n=line?line+' '+word:word;if(line&&g.measureText(n).width>w){g.fillText(line,x,y);y+=lh;line=word}else line=n}if(line)g.fillText(line,x,y);return y+lh}
function admin(title,kicker,sections){return paper(420,594,g=>{g.fillStyle='#263940';g.font='bold 8px Arial';g.fillText(kicker,33,34);g.font='bold 15px Arial';g.fillText(title,33,58);g.fillRect(33,69,354,.65);let y=92;for(const [heading,body] of sections){g.font='bold 9px Arial';g.fillText(heading,33,y);g.font='8.2px Arial';y=words(g,body,33,y+14,350,12)+15}g.fillRect(33,553,354,.55);g.font='7.5px Arial';g.fillText('Spécimen pédagogique · document fictif',33,571);g.fillText('1 / 1',367,571)})}
const contract=admin('Contrat d’apprentissage','CONTRAT DE TRAVAIL EN ALTERNANCE',[
['Entre les soussignés','L’entreprise d’accueil, représentée par Sandrine Kilbertin, agissant en qualité de directrice générale, ci-après désignée « l’employeur ».'],
['Et','Adrien Natout, ci-après désigné « l’apprenti ».'],
['Article 1 — Emploi et affectation','Adrien Natout rejoint le service commercial en qualité de technico-commercial en alternance. Il découvre progressivement les activités du service avec l’appui de son tuteur.'],
['Article 2 — Organisation de l’alternance','Les périodes en entreprise et au CFA suivent le calendrier de la formation. Les dates, la durée du contrat et la rémunération figurent dans les conditions particulières.'],
['Article 3 — Accompagnement','L’entreprise organise l’accompagnement de l’apprenti et les échanges avec le CFA. Des points de suivi permettent de faire le bilan des activités et des acquis.'],
['Signatures','Pour l’entreprise : Sandrine Kilbertin                         L’apprenti : Adrien Natout']]);
const rules=admin('Règlement intérieur','VIE DE L’ENTREPRISE · EXTRAIT',[
['Article 1 — Horaires et présence','Les horaires sont communiqués par le responsable. Pour Adrien, la présence habituelle en entreprise est prévue de 8 h 30 à 16 h 30 du lundi au mercredi, selon le calendrier d’alternance. L’accueil du premier jour suit un programme spécifique.'],
['Article 2 — Retards et absences','En cas de retard ou d’absence, informer dès que possible le tuteur ou le service des ressources humaines. Transmettre les justificatifs par le canal indiqué à l’arrivée.'],
['Article 3 — Tenue et équipements','Porter une tenue propre et adaptée à l’activité. Pour accéder aux zones de l’entrepôt qui l’exigent, suivre les consignes et porter les équipements indiqués, notamment le gilet de visibilité ou les chaussures de sécurité.'],
['Article 4 — Discipline','Les manquements peuvent donner lieu, selon leur nature et leur gravité, à un avertissement ou à une autre sanction prévue par le règlement, dans le respect de la procédure applicable.'],
['Article 5 — Accès aux locaux','Le badge d’accès est personnel. Respecter les accès autorisés et les cheminements piétons signalés.']]);
const strokes={a:'M0 5Q1 0 5 1L4 6Q1 8 0 5M5 1Q3 9 7 6',b:'M0 6Q4-6 4-2L1 7Q7 7 6 3Q5 1 2 4',c:'M6 2Q1-1 0 5Q1 9 6 6',d:'M5 2Q0 0 0 5T5 6L8-3Q4 8 8 6',e:'M0 5Q8 4 5 1Q1 0 0 5Q0 9 7 6',f:'M1 10Q2-1 6-3T6 0M0 4L6 3',g:'M6 2Q1-1 0 5T5 6M6 1Q4 15 1 10Q0 8 6 6',h:'M0 7Q2-3 5-3Q5 0 1 4Q7-2 6 5Q5 9 8 6',i:'M2 2Q0 9 5 6M3-1L3 0',j:'M4 2Q4 10 1 11Q-2 9 4 6M5-1L5 0',k:'M1 7Q2-3 5-3Q5 0 1 5L7 1M3 4Q4 8 8 6',l:'M0 5Q3 2 4-2Q3-6 1 1Q-2 10 5 6',m:'M0 7L2 1L2 6Q6-3 6 6Q10-3 10 5Q10 8 12 6',n:'M0 7L2 1L2 6Q8-3 7 5Q6 8 9 6',o:'M6 2Q2-1 0 4Q0 9 5 7Q8 3 6 2L8 4',p:'M0 11L3 1L2 5Q7-2 7 3Q7 7 2 7',q:'M6 2Q0-1 0 5T5 6M6 2L4 11',r:'M0 7L2 1L2 5Q4 0 7 2',s:'M6 1Q1-1 1 3Q8 5 4 7Q1 8 0 6',t:'M4-2Q0 8 4 7L7 6M0 2L7 1',u:'M1 1Q-1 8 3 7L6 2Q4 8 8 6',v:'M0 1Q0 7 3 7L7 1',w:'M0 1Q0 9 4 5L6 2Q4 9 8 6L11 1',x:'M1 1Q4 3 6 7M7 1L0 7',y:'M1 1Q-1 8 4 6L7 1Q4 15 0 10L6 6',z:'M0 2L7 1L0 7L7 6','0':'M5-1Q0 0 0 5Q1 10 5 7Q9 1 5-1','1':'M0 2L4-1L3 8','2':'M0 1Q6-4 7 0Q7 2 0 8L7 7','3':'M0 0Q8-3 5 2L3 3Q9 4 5 7Q2 9 0 7','4':'M5-1L0 5L8 5M6 1L5 9','5':'M7-1L2 0L1 4Q8 2 6 7Q3 9 0 7','9':'M6 3Q0 6 0 2Q2-3 6 0Q8 4 2 9',':':'M2 2L2 2.5M2 6L2 6.5',',':'M2 7L1 9','.':'M1 7L1.3 7','’':'M2-1L1 1','→':'M0 4L9 4M6 1L9 4L6 7','+':'M0 4L7 4M3 1L3 7','?':'M0 1Q6-3 7 1Q7 3 4 4L4 5M4 8L4 8.3','!':'M3-1L2 5M2 8L2 8.3','6':'M6-1Q0 1 0 5Q0 9 5 7Q8 3 1 4','7':'M0 0L7-1L2 8','8':'M3 3Q-3-2 5-1Q9 1 3 3Q-3 7 4 8Q11 6 3 3'};
function ink(g,line,x,y,row){for(const [i,ch] of [...line].entries()){const base=ch.normalize('NFD').toLowerCase(),shape=strokes[base[0]],width='ilm'.includes(base[0])?(base[0]==='m'?12:5):base[0]==='w'?11:ch===' '?4.6:8; if(shape){g.save();g.translate(x,y+.62*Math.sin(i*1.91+row));g.rotate(.075*Math.sin(i*2.1+row));let size=(ch!==ch.toLowerCase()?1.13:1)*(.96+.09*Math.sin(i+row));g.scale(size*.75,size*.8);g.lineWidth=.79+.18*Math.cos(i*3);g.stroke(new Path2D(shape));if(base.length>1){g.beginPath();g.moveTo(2,-2);g.lineTo(base.includes('̀')?0:4,-4);g.stroke()}g.restore()}x+=width*.8;}}
const deskNoteSketch=[
 [['Notes du 7 septembre',['9 h 40 → 10 h 15 : 35 min','Maya dispo à 9 h 50 / 10 min','Giselle + Jacques : 5 min max','Appeler Adèle / avant 10 h','WC : 1 min de dehors','Séverine dès 9 h 50 / 2 min max','Sandrine : 5 min max']]],
 [['Ajouts du lundi matin',['RH : badge + papiers prévus','Salle : de dehors / 2 min','Gaëtan : appel à 7 h 30','Entrepôt : visite impossible','Brief sécu : au moins 15 min','Riyad : marge / 4 min max','Thierry : café plus tard']]]
];
function notes(sections){return paper(242,323,g=>{
 g.fillStyle='#ebf0f1';for(let y=22;y<321;y+=16)g.fillRect(0,y,242,.6);
 g.fillStyle='#bd7880';g.fillRect(23,0,.6,323);
 g.lineCap=g.lineJoin='round';
 let row=0;
 for(const [title,lines] of sections){
   g.strokeStyle='#9c4c53';ink(g,title,28,24+row*15,row++);
   g.strokeStyle='#364c74';
   for(const line of lines){
     const n=row++;g.save();g.translate(28+(n%3)*4,24+n*15);g.rotate(((n%5)-2)*.014);g.scale(.81,1);ink(g,line,0,0,n);
     if(/35 min|Financier|rester dehors|rassemblement|15 min/.test(line)){g.strokeStyle='#a52532';g.lineWidth=.9;g.beginPath();g.ellipse(85,4,90,8,-.02,0,Math.PI*2);g.stroke()}
     g.restore();
   }
 }
},3)}
const [note,note2]=deskNoteSketch.map(notes);
return {contract,rules,note,note2};})();
