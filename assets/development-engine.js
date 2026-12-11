// Northstar development expansion: league results and player ratings are simulated.
// Development teams share the NHL career's season and prospect identifiers.
const NS_DEV_LEAGUES=['WHL','OHL','QMJHL','NCAA','U SPORTS'];
const NS_DEV_WEEKS={WHL:34,OHL:34,QMJHL:32,NCAA:18,'U SPORTS':14};
const NS_DEV_TROPHIES={WHL:'Ed Chynoweth Cup',OHL:'J. Ross Robertson Cup',QMJHL:'Gilles-Courteau Trophy',NCAA:'National championship','U SPORTS':'University Cup'};
const NS_DEV_BY_KEY=Object.fromEntries(EXPANDED_DEV_CLUBS.map(c=>[c.key,c]));
const NS_DEV_GROUPS=Object.fromEntries(NS_DEV_LEAGUES.map(l=>[l,EXPANDED_DEV_CLUBS.filter(c=>c.league===l)]));
const NS_DEV_POS=['C','C','C','C','LW','LW','LW','LW','RW','RW','RW','RW','D','D','D','D','D','D','G','G','D','LW','RW'];
let nsDevTab='Club',nsDevConference='All',nsDevReference=false;
function nsDKey(league,name){return league+'/'+name}
function nsDClub(league,name){return NS_DEV_BY_KEY[nsDKey(league,name)]||NS_DEV_GROUPS[league]?.find(c=>c.name.normalize('NFKD').replace(/[^a-z0-9]/gi,'').toLowerCase()===String(name||'').normalize('NFKD').replace(/[^a-z0-9]/gi,'').toLowerCase())}
function nsDRng(seed){let v=(seed>>>0)||1;return ()=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return v/4294967296}}
function nsDHash(str){let v=2166136261;for(let c of String(str))v=Math.imul(v^c.charCodeAt(0),16777619);return v>>>0}
function nsDInt(r,a,b){return a+Math.floor(r()*(b-a+1))}
function nsDStats(){return {gp:0,g:0,a:0,w:0,ga:0,sa:0,sv:0}}
function nsDRecord(){return {gp:0,w:0,l:0,otl:0,pts:0,gf:0,ga:0}}
function nsDName(r){return FIRST[nsDInt(r,0,FIRST.length-1)]+' '+LAST[nsDInt(r,0,LAST.length-1)]}
function nsDPlayer(s,c,pos,r,age){
 let college=c.league==='NCAA'||c.league==='U SPORTS',ovr=nsDInt(r,college?61:55,college?76:73),pot=Math.min(97,ovr+nsDInt(r,3,17));
 return {uid:'d'+(s.development.nextUid++),name:nsDName(r),pos,age:age??nsDInt(r,college?18:16,college?23:20),ovr,pot,real:false,source:'Simulated roster player',stats:nsDStats(),history:[],draftId:null,nhlTeam:null,eligible:!college||c.league==='NCAA'};
}
function nsDLink(p,c){
 return {uid:'p'+p.id,name:p.name,pos:p.pos,age:p.age||18,ovr:p.ovr,pot:p.pot,real:!!p.real,source:p.real?'Named prospect pack':'Simulated draft prospect',stats:nsDStats(),history:[],draftId:p.id,nhlTeam:p.team??null,eligible:true};
}
function nsDNew(s,previous=null){
 let d={version:1,year:s.year,nextUid:previous?.nextUid||1,managed:previous?.managed||null,teams:{},leagues:{},national:{CHL:null,NCAA:null,'U SPORTS':null},history:previous?.history||[],moves:[],linkedYear:s.year,seed:nsDHash('Northstar'+s.year+'-'+s.team)};
 s.development=d;
 let r=nsDRng(d.seed);
 for(const c of EXPANDED_DEV_CLUBS){
  let old=previous?.teams[c.key],kept=[];
  if(old)for(const p of old.roster){
   if(p.nhlTeam!==null||p.draftId!==null)continue;
   let age=p.age+1,college=c.league==='NCAA'||c.league==='U SPORTS';
   if(age>(college?24:20))continue;
   let rating=Math.min(p.pot,p.ovr+nsDInt(r,0,3));kept.push({...p,age,ovr:rating,history:[{year:previous.year,...p.stats},...(p.history||[])].slice(0,4),stats:nsDStats()});
  }
  d.teams[c.key]={rec:nsDRecord(),roster:kept,tactic:old?.tactic||'Balanced',training:old?.training||'Balanced',results:[],po:[]};
 }
 // Some junior graduates advance to college or U SPORTS. These are fictional career moves.
 if(previous){
  let schools=[...NS_DEV_GROUPS.NCAA,...NS_DEV_GROUPS['U SPORTS']].filter(c=>!c.name.includes('(transition)'));
  for(const c of EXPANDED_DEV_CLUBS.filter(c=>['WHL','OHL','QMJHL'].includes(c.league)))for(const p of previous.teams[c.key]?.roster||[]){
   if(p.nhlTeam!==null||p.draftId!==null||p.age!==20||r()>.33)continue;
   let target=schools[nsDInt(r,0,schools.length-1)],team=d.teams[target.key];if(team.roster.length>=20)continue;
   team.roster.push({...p,age:21,stats:nsDStats(),history:[{year:previous.year,...p.stats},...(p.history||[])].slice(0,4),eligible:false});
   d.moves.push({name:p.name,from:c.key,to:target.key,kind:'College commitment'});
  }
 }
 for(const c of EXPANDED_DEV_CLUBS){
  let t=d.teams[c.key],imported=s.devPacks?.[c.key]||[];
  if(imported.length){t.roster=imported.slice(0,25).map(p=>({...nsDPlayer(s,c,p.pos,r,nsDInt(r,c.league==='NCAA'||c.league==='U SPORTS'?18:16,c.league==='NCAA'||c.league==='U SPORTS'?23:20)),name:p.name,source:'User-imported roster',real:true}));}
 }
 // Link the existing draft board to exactly one development club. Named prospects keep their recorded club.
 nsDAssignDraft(s,r);
 for(const c of EXPANDED_DEV_CLUBS)nsDFill(s,c,r);
 for(const l of NS_DEV_LEAGUES)d.leagues[l]={week:0,phase:'regular',champion:null,bracket:[],round:0,qualifiers:[],finishedRounds:[],schedule:nsDSchedule(l,s.year)};
 return d;
}
function nsDFill(s,c,r){
 let t=s.development.teams[c.key];
 for(const pos of NS_DEV_POS){let desired=NS_DEV_POS.filter(x=>x===pos).length,count=t.roster.filter(p=>p.pos===pos).length;if(count<desired&&t.roster.length<23)t.roster.push(nsDPlayer(s,c,pos,r))}
 while(t.roster.length<23)t.roster.push(nsDPlayer(s,c,POS[nsDInt(r,0,POS.length-1)],r));
}
function nsDAssignDraft(s,r=nsDRng(nsDHash('draft'+s.year))){
 let d=s.development;if(!d)return;
 let candidates=[...NS_DEV_GROUPS.WHL,...NS_DEV_GROUPS.OHL,...NS_DEV_GROUPS.QMJHL,...NS_DEV_GROUPS.NCAA].filter(c=>!c.name.includes('(transition)'));
 let realNames=new Set();
 for(const p of s.draft||[]){
  if(p.real){if(realNames.has(p.name))continue;realNames.add(p.name)}
  let c=nsDClub(p.league,p.sourceClub);
  if(!c&&!p.real){c=candidates[nsDInt(r,0,candidates.length-1)];p.league=c.league;p.sourceClub=c.name;}
  if(!c)continue;
  let team=d.teams[c.key],prior=team.roster.find(x=>x.draftId===p.id||x.name===p.name&&x.real===!!p.real);
  if(prior){prior.draftId=p.id;prior.eligible=true;p.devUid=prior.uid;}
  else{let x=nsDLink(p,c);team.roster.push(x);p.devUid=x.uid;}
 }
}
function nsDEnsure(s){
 if(!s.development||s.development.version!==1)return nsDNew(s);
 if(s.development.year!==s.year)return nsDNew(s,s.development);
 return s.development;
}
function nsDSchedule(league,year){
 let clubs=NS_DEV_GROUPS[league],weeks=NS_DEV_WEEKS[league],out=[];
 // Each schedule week has a home/away pair for every club, including odd-sized leagues.
 // First two-thirds of college weeks stay within conferences; remaining weeks are interconference.
 for(let w=0;w<weeks;w++){
  let groups=(league==='NCAA'||league==='U SPORTS')&&w<Math.ceil(weeks*2/3)?[...new Set(clubs.map(c=>c.conference))].map(g=>clubs.filter(c=>c.conference===g)):[clubs];
  let games=[];
  for(let group of groups){
   if(group.length<2)continue;
   let shift=1+(w% (group.length-1));
   for(let i=0;i<group.length;i++)games.push([group[i].key,group[(i+shift)%group.length].key]);
  }
  out.push(games);
 }return out;
}
function nsDStand(d,l){return NS_DEV_GROUPS[l].slice().sort((a,b)=>{let x=d.teams[a.key].rec,y=d.teams[b.key].rec;return y.pts-x.pts||y.w-x.w||(y.gf-y.ga)-(x.gf-x.ga)||a.name.localeCompare(b.name)})}
function nsDRating(t){let players=t.roster.filter(p=>p.nhlTeam===null).slice(0,23);return players.reduce((v,p)=>v+p.ovr,0)/Math.max(1,players.length)}
function nsDPoisson(r,mean){let k=0,p=1,l=Math.exp(-mean);do{k++;p*=r()}while(p>l&&k<15);return k-1}
function nsDGame(s,home,away,r,playoff=false,stage=''){
 let d=s.development,A=d.teams[home],B=d.teams[away];if(!A||!B||home===away)return null;
 let diff=(nsDRating(A)-nsDRating(B))/13,off=t=>t.tactic==='Attack'?.4:t.tactic==='Defensive'?-.33:0,def=t=>t.tactic==='Attack'?.28:t.tactic==='Defensive'?-.27:0;
 let ga=nsDPoisson(r,Math.max(1.1,Math.min(5.2,3.15+diff+off(A)+def(B)))),gb=nsDPoisson(r,Math.max(1.1,Math.min(5.2,2.9-diff+off(B)+def(A)))),ot=ga===gb;
 if(ot){if(r()<.51+Math.max(-.18,Math.min(.18,diff*.1)))ga++;else gb++}
 let winner=ga>gb?home:away,res={home,away,ga,gb,ot,winner,stage,week:d.leagues[NS_DEV_BY_KEY[home].league]?.week||0};
 for(const [key,t,gf,against,won] of [[home,A,ga,gb,ga>gb],[away,B,gb,ga,gb>ga]]){
  if(!playoff){let rec=t.rec;rec.gp++;rec.gf+=gf;rec.ga+=against;if(won){rec.w++;rec.pts+=2}else if(ot){rec.otl++;rec.pts++}else rec.l++;t.results.push(res)}
  else t.po.push(res);
  const available=t.roster.filter(p=>p.nhlTeam===null),skaters=available.filter(p=>p.pos!=='G').slice(0,18),goalies=available.filter(p=>p.pos==='G'),g=goalies[(t.rec.gp+t.po.length)%Math.max(1,goalies.length)];
  for(const p of skaters)if(!playoff)p.stats.gp++;
  if(g&&!playoff){g.stats.gp++;g.stats.w+=won?1:0;g.stats.ga+=against;let shots=nsDInt(r,Math.max(against+5,23),39);g.stats.sa+=shots;g.stats.sv+=shots-against}
  function pickWeighted(list){if(!list.length)return null;let weights=list.map(p=>Math.max(2,p.ovr-43)*(p.pos==='D'?.68:1)),v=r()*weights.reduce((a,b)=>a+b,0);for(let i=0;i<list.length;i++){v-=weights[i];if(v<=0)return list[i]}return list[list.length-1]}
  if(!playoff)for(let n=0;n<gf;n++){let scorer=pickWeighted(skaters);if(!scorer)break;scorer.stats.g++;let pool=skaters.filter(p=>p!==scorer),first=pickWeighted(pool);if(first&&r()<.84){first.stats.a++;let second=pickWeighted(pool.filter(p=>p!==first));if(second&&r()<.69)second.stats.a++}}
 }
 return res;
}
function nsDSeries(s,a,b,best,r,stage){
 let winsA=0,winsB=0,games=[],need=Math.ceil(best/2);for(let g=0;g<best&&winsA<need&&winsB<need;g++){let flip=g%2===1,x=nsDGame(s,flip?b:a,flip?a:b,r,true,stage);games.push(x);if(x.winner===a)winsA++;else winsB++}return {a,b,wa:winsA,wb:winsB,winner:winsA>winsB?a:b,games};
}
function nsDPlayoffs(s,l){
 let d=s.development,L=d.leagues[l],stand=nsDStand(d,l);if(L.phase!=='regular')return;
 L.phase='playoffs';L.round=0;L.qualifiers=stand.slice(0,['WHL','OHL','QMJHL'].includes(l)?16:l==='NCAA'?16:8).map(c=>c.key);
 if(l==='NCAA'||l==='U SPORTS'){
  // Simulated conference titles; national seeds include conference winners, then at-large clubs.
  let winners=[];for(const g of [...new Set(stand.map(c=>c.conference))]){
   if(g==='Independents')continue;let conf=stand.filter(c=>c.conference===g).slice(0,4).map(c=>c.key);if(conf.length<2)continue;
   let r=nsDRng(nsDHash(s.year+l+g)),games=[];
   while(conf.length>1){let next=[];for(let i=0;i<Math.floor(conf.length/2);i++){let x=nsDSeries(s,conf[i],conf[conf.length-1-i],1,r,g+' playoff');next.push(x.winner);games.push(x)}if(conf.length%2)next.push(conf[Math.floor(conf.length/2)]);conf=next;}
   winners.push(conf[0]);L.finishedRounds.push({label:g+' champion',winner:conf[0],series:games});
  }
  const size=l==='NCAA'?16:8;L.qualifiers=[...new Set([...winners,...stand.map(c=>c.key)])].slice(0,size);
 }
}
function nsDPlayoffRound(s,l){
 let d=s.development,L=d.leagues[l];if(L.phase!=='playoffs')return;
 let ids=L.qualifiers,r=nsDRng(nsDHash(s.year+l+'playoff'+L.round)),series=[],next=[];
 if(ids.length===1){L.champion=ids[0];L.phase='complete';return}
 for(let i=0;i<Math.floor(ids.length/2);i++){let x=nsDSeries(s,ids[i],ids[ids.length-1-i],['WHL','OHL','QMJHL'].includes(l)?7:1,r,'Round '+(L.round+1));series.push(x);next.push(x.winner)}
 if(ids.length%2)next.push(ids[Math.floor(ids.length/2)]);
 L.bracket.push({round:++L.round,series});L.qualifiers=next;
 if(next.length===1){L.champion=next[0];L.phase='complete'}
}
function nsDNational(s){
 let d=s.development;
 if(!d.national.CHL&&['WHL','OHL','QMJHL'].every(l=>d.leagues[l].champion)){
  let ids=['WHL','OHL','QMJHL'].map(l=>d.leagues[l].champion),host=nsDClub('OHL','Guelph Storm').key;
  if(ids.includes(host))host=nsDStand(d,'OHL').find(c=>!ids.includes(c.key)).key;ids.push(host);
  let r=nsDRng(nsDHash(s.year+'memorial')),games=[],score=Object.fromEntries(ids.map(k=>[k,0]));
  for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){let g=nsDGame(s,ids[i],ids[j],r,true,'Memorial Cup round robin');games.push(g);score[g.winner]+=2}
  let rank=ids.slice().sort((a,b)=>score[b]-score[a]||a.localeCompare(b)),semi=nsDSeries(s,rank[1],rank[2],1,r,'Memorial Cup semifinal'),final=nsDSeries(s,rank[0],semi.winner,1,r,'Memorial Cup final');
  d.national.CHL={name:'Memorial Cup',champion:final.winner,host,games:[...games,...semi.games,...final.games]};
 }
 for(const l of ['NCAA','U SPORTS'])if(d.leagues[l].champion&&!d.national[l])d.national[l]={name:NS_DEV_TROPHIES[l],champion:d.leagues[l].champion};
}
function nsDAdvance(s,l,weeks=1){
 let d=nsDEnsure(s),L=d.leagues[l];if(!L)return;
 for(let i=0;i<weeks;i++){
  if(L.phase==='regular'){
   let r=nsDRng(nsDHash(s.year+'-'+l+'-'+L.week));for(const [a,b] of L.schedule[L.week]||[])nsDGame(s,a,b,r,false);
   L.week++;nsDUpdateDraft(s);if(L.week>=NS_DEV_WEEKS[l])nsDPlayoffs(s,l);
  }else if(L.phase==='playoffs')nsDPlayoffRound(s,l);else break;
 }nsDNational(s);
}
function nsDUpdateDraft(s){
 const d=s.development;if(!d)return;
 const board=new Map((s.draft||[]).map(p=>[p.id,p]));
 for(const c of EXPANDED_DEV_CLUBS)for(const p of d.teams[c.key].roster){
  if(!p.draftId)continue;const x=board.get(p.draftId);
  if(x){x.devStats={...p.stats};x.devRating=Math.round(p.ovr);x.devSeason=s.year;let ppg=(p.stats.g+p.stats.a)/Math.max(1,p.stats.gp);if(p.stats.gp>=12&&!x.scouted)x.est=Math.max(55,Math.min(99,x.pot+Math.round((ppg-.5)*3)));}
  else{const nhl=(s.players||[]).find(x=>x.id===p.draftId);if(nhl)p.nhlTeam=nhl.team}
 }
}
function nsDSync(s){
 if(!s.development)nsDEnsure(s);
 let d=s.development;if(d.year!==s.year)d=nsDEnsure(s);
 for(const l of NS_DEV_LEAGUES){let L=d.leagues[l],target=Math.floor(Math.min(84,s.day||0)/84*NS_DEV_WEEKS[l]);if(s.phase!=='regular')target=NS_DEV_WEEKS[l];
  if(L.week<target)nsDAdvance(s,l,target-L.week);if(s.phase!=='regular'&&L.phase==='playoffs')nsDAdvance(s,l,8);
 }
}
function nsDNewYearDraft(s,prev){
 // Carry eligible unsigned junior/college players into a future draft instead of manufacturing all new identities.
 if(!prev)return;let eligible=[];
 for(const c of EXPANDED_DEV_CLUBS.filter(c=>c.league!=='U SPORTS'))for(const p of prev.teams[c.key]?.roster||[]){if(p.nhlTeam===null&&p.draftId===null&&p.age>=17&&p.age<20&&!p.real)eligible.push({c,p,score:p.pot+p.ovr*.7+(p.stats.g+p.stats.a)/Math.max(1,p.stats.gp)*2})}
 eligible.sort((a,b)=>b.score-a.score);const list=eligible.slice(0,180),fill=(s.draft||[]).filter(p=>!p.real);for(let i=0;i<Math.min(list.length,fill.length);i++){let {c,p}=list[i],x=fill[i];Object.assign(x,{name:p.name,pos:p.pos,age:p.age+1,ovr:Math.min(p.pot,p.ovr+1),pot:p.pot,est:p.pot,league:c.league,sourceClub:c.name,devStats:{...p.stats},devPreviousUid:p.uid,scoutTier:'Development'});}
 s.draft.sort((a,b)=>(b.est+b.ovr*.7)-(a.est+a.ovr*.7));
}
function nsDSetManaged(key){let d=nsDEnsure(S);d.managed=key;let c=NS_DEV_BY_KEY[key];developmentLeague=c.league;devTeamIndex=NS_DEV_GROUPS[c.league].findIndex(x=>x.key===key);nsDevTab='Club';save();render()}
function nsDStep(n){let d=nsDEnsure(S);if(!d.managed)nsDSetManaged(devClub().key);let c=NS_DEV_BY_KEY[d.managed];nsDAdvance(S,c.league,n);save();render()}
function nsDViewLeague(l){developmentLeague=l;devTeamIndex=0;nsDevConference='All';nsDevTab='Club';render()}
function nsDSelectClub(i){devTeamIndex=Number(i)||0;nsDevTab='Club';render()}
function nsDSetTactic(key,v){let d=nsDEnsure(S);if(d.managed!==key||!['Balanced','Attack','Defensive'].includes(v))return;d.teams[key].tactic=v;save();render()}
function nsDMoveLine(key,uid,delta){let d=nsDEnsure(S),t=d.teams[key];if(d.managed!==key||!t)return;let ix=t.roster.findIndex(p=>p.uid===uid);if(ix<0)return;let j=ix+delta;if(j<0||j>=t.roster.length)return;[t.roster[ix],t.roster[j]]=[t.roster[j],t.roster[ix]];save();render()}
function nsDRecruit(uid,from,to){
 let d=nsDEnsure(S),a=d.teams[from],b=d.teams[to];if(!a||!b||from===to||d.managed!==to||d.leagues[NS_DEV_BY_KEY[to].league].week>0)return;
 let ix=a.roster.findIndex(p=>p.uid===uid),p=a.roster[ix];if(!p||p.real||p.draftId!==null||p.nhlTeam!==null)return;
 let target=NS_DEV_BY_KEY[to],src=NS_DEV_BY_KEY[from],college=target.league==='NCAA'||target.league==='U SPORTS';
 if(college?(p.age<18||p.age>23):(p.age>20||target.league!==src.league))return;
 let cut=b.roster.findLastIndex(q=>!q.real&&q.draftId===null&&q.pos===p.pos);if(cut<0)return;
 let replaced=b.roster[cut];b.roster[cut]=p;a.roster[ix]=replaced;
 d.moves.unshift({name:p.name,from,to,kind:college?'Recruiting / transfer':'Junior roster move'});save();render();
}
// Keep the legacy NHL engine intact; synchronize developmental play and draft selection.
const nsOldUpgrade=upgradeCareer,nsOldSimDay=simDay,nsOldNext=nextSeason,nsOldDraftOne=draftOne;
upgradeCareer=function(s){let v=nsOldUpgrade(s);nsDEnsure(v);return v};
simDay=function(s){nsOldSimDay(s);nsDSync(s)};
nextSeason=function(s){let previous=s.development;if(previous)nsDSync(s);let ok=nsOldNext(s);if(ok){if(previous){previous.history=[{year:previous.year,champions:Object.fromEntries(NS_DEV_LEAGUES.map(l=>[l,previous.leagues[l].champion])),memorial:previous.national.CHL?.champion||null},...(previous.history||[])].slice(0,12);nsDNewYearDraft(s,previous)}nsDNew(s,previous);}return ok};
draftOne=function(s,p){let ok=nsOldDraftOne(s,p);if(ok&&s.development){for(const t of Object.values(s.development.teams)){let q=t.roster.find(x=>x.draftId===p.id);if(q){q.nhlTeam=p.team;break}}}return ok};
const nsOldImportDevRoster=importDevRoster;
importDevRoster=function(input){let file=input.files?.[0],c=devClub();if(!file||!S)return;let state=S,reader=new FileReader();reader.onload=()=>{try{let data=JSON.parse(reader.result);if(data.league!==c.league||data.team!==c.name||!Array.isArray(data.players)||data.players.length>100||data.players.some(p=>typeof p.name!=='string'||p.name.length>100||!POS.includes(p.pos)))throw Error('Invalid roster');let d=nsDEnsure(state);if(d.leagues[c.league].week>0){toast('Import a new roster before the season starts.');return}state.devPacks??={};state.devPacks[c.key]=data.players.map(p=>({name:p.name,pos:p.pos}));let r=nsDRng(nsDHash(c.key+state.year)),team=d.teams[c.key],linked=team.roster.filter(p=>p.draftId!==null);team.roster=data.players.slice(0,25).map(p=>({...nsDPlayer(state,c,p.pos,r),name:p.name,source:'User-imported roster',real:true}));for(const p of linked){let prior=team.roster.find(x=>x.name===p.name);if(prior){prior.draftId=p.draftId;prior.uid=p.uid;prior.eligible=true}else team.roster.push(p)}nsDFill(state,c,r);if(S===state){save();render();toast('Roster imported and linked to draft prospects.')}}catch(e){toast('Invalid roster file. Use the selected club template.')}};reader.readAsText(file)};
