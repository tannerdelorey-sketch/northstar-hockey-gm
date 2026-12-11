(function installNorthstarLeagues(){
 const leagueNames=['WHL','OHL','QMJHL','NCAA','U SPORTS'];
 const cfg={WHL:{games:68,cup:'Ed Chynoweth Cup',series:4},OHL:{games:68,cup:'J. Ross Robertson Cup',series:4},QMJHL:{games:64,cup:'Gilles-Courteau Trophy',series:4},NCAA:{games:34,cup:'National championship',series:1},'U SPORTS':{games:28,cup:'University Cup',series:1}};
 const schools=[
 ['Alberta Golden Bears','#174f32','#f5c842','Canada West'],['Calgary Dinos','#c91436','#f9c83b','Canada West'],['MacEwan Griffins','#a81930','#d7b454','Canada West'],['Mount Royal Cougars','#005ca9','#87c9ec','Canada West'],['Manitoba Bisons','#542d1b','#c9a454','Canada West'],['Regina Cougars','#006747','#ffcf00','Canada West'],['Saskatchewan Huskies','#006747','#ffffff','Canada West'],['UBC Thunderbirds','#002145','#e6c75b','Canada West'],['Trinity Western Spartans','#003b71','#bc9a5f','Canada West'],
 ['UQTR Patriotes','#176b46','#e3bb43','OUA East'],['Concordia Stingers','#922336','#e7b846','OUA East'],['Nipissing Lakers','#154d34','#005daa','OUA East'],["Queen's Gaels",'#123063','#edbe38','OUA East'],['Ontario Tech Ridgebacks','#003b71','#f78f28','OUA East'],['Carleton Ravens','#bd172e','#111111','OUA East'],['McGill Redbirds','#d21b3c','#ffffff','OUA East'],['Ottawa Gee-Gees','#8a2635','#b6b6b6','OUA East'],['RMC Paladins','#bc2026','#cfb23c','OUA East'],
 ['Brock Badgers','#bf1736','#ffffff','OUA West'],['Windsor Lancers','#003d79','#e5ba42','OUA West'],['Waterloo Warriors','#171717','#f8cc34','OUA West'],['Toronto Varsity Blues','#00204e','#ffffff','OUA West'],['Lakehead Thunderwolves','#172b52','#e6c650','OUA West'],['Guelph Gryphons','#bf2030','#f1c645','OUA West'],['TMU Bold','#004c9d','#fac536','OUA West'],['Laurier Golden Hawks','#3a2162','#eac24b','OUA West'],['Western Mustangs','#4f2683','#ffffff','OUA West'],['York Lions','#cc2134','#ffffff','OUA West'],
 ['UNB Reds','#bc2026','#111111','AUS'],['UPEI Panthers','#174e3b','#ae1e2d','AUS'],['StFX X-Men','#163a71','#ffffff','AUS'],['Acadia Axemen','#a81933','#1b3355','AUS'],["Saint Mary's Huskies",'#7b2033','#c9c9c9','AUS'],['Moncton Aigles Bleus','#0056a6','#f3c33c','AUS'],['Dalhousie Tigers','#171717','#eebc36','AUS']
 ];
 for(let [name,base,stripe,conference] of schools)if(!DEV_CLUBS.some(c=>c.name===name&&c.league==='U SPORTS'))DEV_CLUBS.push({league:'U SPORTS',name,base,stripe,conference});
 const ncaaGroups={
 'Atlantic Hockey':['Air Force','Army West Point','Bentley','Canisius','Holy Cross','Niagara','Robert Morris','RIT','Sacred Heart'],
 'Big Ten':['Michigan','Michigan State','Minnesota','Notre Dame','Ohio State','Penn State','Wisconsin'],
 'CCHA':['Augustana','Bemidji State','Bowling Green','Ferris State','Lake Superior State','Michigan Tech','Minnesota State','Northern Michigan'],
 'ECAC':['Brown','Clarkson','Colgate','Cornell','Dartmouth','Harvard','Princeton','Quinnipiac','RPI','St. Lawrence','Union','Yale'],
 'Hockey East':['Boston College','Boston University','UConn','Maine','Massachusetts','UMass Lowell','Merrimack','New Hampshire','Northeastern','Providence','Vermont'],
 'NCHC':['Arizona State','Colorado College','Denver','Miami','Minnesota Duluth','North Dakota','Omaha','St. Cloud State','St. Thomas','Western Michigan'],
 'Independent':['Alaska','Alaska Anchorage','Lindenwood','Long Island','Stonehill','Maryville (transition)']
 };
 for(let c of DEV_CLUBS)if(c.league==='NCAA')c.conference=Object.keys(ncaaGroups).find(x=>ncaaGroups[x].includes(c.name))||'Independent';
 const west=new Set(['Everett Silvertips','Kamloops Blazers','Kelowna Rockets','Penticton Vees','Portland Winterhawks','Prince George Cougars','Seattle Thunderbirds','Spokane Chiefs','Tri-City Americans','Vancouver Giants','Victoria Royals','Wenatchee Wild']);
 const eastO=new Set(['Barrie Colts','Brampton Steelheads','Brantford Bulldogs','Kingston Frontenacs','Niagara IceDogs','North Bay Battalion','Oshawa Generals','Ottawa 67’s','Peterborough Petes','Sudbury Wolves']);
 for(let c of DEV_CLUBS){if(c.league==='WHL')c.conference=west.has(c.name)?'Western':'Eastern';if(c.league==='OHL')c.conference=eastO.has(c.name)?'Eastern':'Western';if(c.league==='QMJHL')c.conference='QMJHL';}
 const directory=league=>DEV_CLUBS.filter(c=>c.league===league);
 const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 const clampD=(v,min,max)=>Math.max(min,Math.min(max,v));
 const safeColor=(v,f='#ffffff')=>/^#[0-9a-f]{6}$/i.test(v||'')?v:f;
 const zero=()=>({w:0,l:0,otl:0,gf:0,ga:0});
 const gpD=t=>t.record.w+t.record.l+t.record.otl;
 const ptsD=t=>2*t.record.w+t.record.otl;
 const rankD=l=>l.teams.slice().sort((a,b)=>ptsD(b)-ptsD(a)||b.record.w-a.record.w||(b.record.gf-b.record.ga)-(a.record.gf-a.record.ga)||a.id-b.id);
 const hash=v=>{let x=2166136261;for(let ch of String(v)){x=Math.imul(x^ch.charCodeAt(0),16777619)}return x>>>0};
 const fallbackPositions=['C','LW','RW','C','LW','RW','C','LW','RW','C','LW','RW','D','D','D','D','D','D','G','G','D','LW','RW','G','C','D','RW','LW','G','D'];
 const sourceLinks={WHL:'https://chl.ca/whl/',OHL:'https://chl.ca/ohl/',QMJHL:'https://chl.ca/lhjmq/',NCAA:'https://www.collegehockeyinc.com/','U SPORTS':'https://usports.ca/en/sports/hockey/m'};
 const dateTag=()=>new Date().toISOString().slice(0,10);
 const keyFor=(league,name)=>league+'/'+name;
 const STORAGE='northstar-development-v1';
 let standalone=false,local=null,devTab='Overview',devLeague='WHL',devTeam=0,devSlot='Home',statsScope='NHL',historyScope='All',busy=false,message='';
 const validLogo=u=>typeof u==='string'&&/^https:\/\/[a-z0-9.-]+(?:[:/][^\s"'<>]*)?$/i.test(u)&&u.length<1200?u:'';
 function newWorld(year=START){return {version:1,year,seasons:{},packs:{},kits:{},history:[],national:[],control:{},logos:{},serial:0}}
 function world(state=S){if(!standalone&&state){state.development??=newWorld(state.year);return state.development}if(!local){try{let data=JSON.parse(localStorage.getItem(STORAGE)||'null');if(data?.version===1&&data.seasons&&data.packs&&data.history)local=data;}catch(e){}local??=newWorld(START)}return local}
 function persist(){if(standalone){try{localStorage.setItem(STORAGE,JSON.stringify(world()))}catch(e){message='Local save storage is full; export a backup.'}}else if(S)save()}
 function fixtureSchedule(n,games){
  let pool=Array.from({length:n},(_,i)=>i);if(n%2)pool.push(-1);let rounds=[],m=pool.length;
  for(let day=0;day<m-1;day++){let pairs=[];for(let i=0;i<m/2;i++){let a=pool[i],b=pool[m-1-i];if(a>=0&&b>=0)pairs.push((day+i)%2?[a,b]:[b,a])}rounds.push(pairs);pool.splice(1,0,pool.pop())}
  let out=[],cycles=Math.floor(games/(n-1)),remain=games%(n-1);
  for(let c=0;c<cycles;c++)out.push(...rounds.map(r=>r.map(([a,b])=>c%2?[b,a]:[a,b])));
  if(n%2===0)out.push(...rounds.slice(0,remain).map(r=>r.map(([a,b])=>cycles%2?[b,a]:[a,b])));
  else{
   if(remain%2)throw Error('Odd league requires even schedule size');
   for(let d=1;d<=remain/2;d++){
    const edges=Array.from({length:n},(_,i)=>[i,(i+d)%n]);
    let extra=[];for(let pair of edges){let slot=extra.find(r=>!r.some(([a,b])=>pair.includes(a)||pair.includes(b)));if(!slot){slot=[];extra.push(slot)}slot.push(pair)}out.push(...extra);
   }
  }
  return out;
 }
 function posOf(p){let v=String(p||'').toUpperCase().replace(/[^A-Z]/g,'');if(['G','GK','GOALIE','GOALTENDER'].includes(v))return 'G';if(['D','LD','RD','DEF','DEFENSE','DEFENCEMAN','DEFENSEMAN'].includes(v))return 'D';if(['C','CENTER','CENTRE'].includes(v))return 'C';if(['LW','LEFTWING'].includes(v))return 'LW';if(['RW','RIGHTWING'].includes(v))return 'RW';if(['F','FW','FORWARD','W','WING'].includes(v))return 'F';return ''}
 function knownProspects(state,club){let rows=state?.draft||[];return rows.filter(p=>p.league===club.league&&norm(p.sourceClub)===norm(club.name))}
 function makeDevPlayer(row,idx,club,year,linked){
  let known=posOf(row.pos),fallback=fallbackPositions[idx%fallbackPositions.length],p=linked||null;
  let role=known==='F'?['C','LW','RW'][idx%3]:known||fallback;
  let age=Number(row.age)||null,ovr=p?.ovr??(52+hash(row.name+club.name)%24);
  return {id:row.id||'p'+hash(club.league+'/'+club.name+'/'+row.name+'/'+idx),name:String(row.name).slice(0,100),pos:known||'—',role,number:Number.isInteger(row.number)&&row.number>=0&&row.number<=99?row.number:null,age,birthDate:row.birthDate||'',source:row.source||'Simulation',real:!!row.real,ovr,pot:p?.pot??clampD(ovr+8+hash(row.name)%10,60,96),draftId:p?.id??null,rank:idx,gp:0,g:0,a:0,sv:0,sa:0,w:0,year};
 }
 function seedPack(w,club,state){
  let key=keyFor(club.league,club.name);if(w.packs[key]?.players?.length)return w.packs[key];
  if(state?.devPacks?.[key]?.length)return {asOf:'Imported (undated)',source:'User-imported roster',players:state.devPacks[key].map(p=>({...p,real:true,source:'User import'}))};
  if(club.league==='WHL'&&w.year===START&&NS_WHL_OPENING.teams[club.name]){
   return {asOf:NS_WHL_OPENING.asOf,source:NS_WHL_OPENING.source,players:NS_WHL_OPENING.teams[club.name].map(name=>{let p=REAL_PROSPECTS.find(q=>norm(q.name)===norm(name)&&norm(q.club)===norm(club.name));return {name,pos:p?.pos||'',birthDate:p?.birthDate||'',real:true,source:'WHL opening-night list'}})};
  }
  let named=w.year===START?REAL_PROSPECTS.filter(p=>p.league===club.league&&norm(p.club)===norm(club.name)).map(p=>({name:p.name,pos:p.pos,birthDate:p.birthDate,real:true,source:'Named scouting prospect'})):[];
  return {asOf:w.year===START?'2027 draft scouting list':'Simulation',source:'Partial prospect directory',players:named}
 }
 function buildRoster(w,club,state,oldTeam){
  let pack=seedPack(w,club,state),linked=knownProspects(state,club),byName=new Map(linked.map(p=>[norm(p.name),p])),rows=pack.players.slice().filter(p=>p?.name).map(p=>({...p})),seen=new Set(rows.map(p=>norm(p.name)));
  for(let p of linked)if(!seen.has(norm(p.name))&&(!p.real||!pack.source.startsWith('https:'))){rows.push({name:p.name,pos:p.pos,age:p.age,real:!!p.real,source:p.real?'Named scouting prospect':'Fictional draft prospect'});seen.add(norm(p.name))}
  // Fill missing roster slots with explicitly fictional players, never present them as actual athletes.
  for(let i=rows.length;i<24;i++)rows.push({name:'Sim prospect '+String(i+1).padStart(2,'0'),pos:fallbackPositions[i%fallbackPositions.length],real:false,source:'Fictional roster slot'});
  let roster=rows.slice(0,80).map((p,i)=>makeDevPlayer(p,i,club,w.year,byName.get(norm(p.name))));
  if(!roster.some(p=>p.role==='G'))roster.push(makeDevPlayer({name:'Sim reserve goalie',pos:'G',real:false,source:'Fictional roster slot'},roster.length,club,w.year));
  if(oldTeam){let old=new Map(oldTeam.players.map(p=>[norm(p.name),p]));for(let p of roster){let before=old.get(norm(p.name));if(before){Object.assign(p,{gp:before.gp,g:before.g,a:before.a,sv:before.sv,sa:before.sa,w:before.w,rank:before.rank,ovr:before.ovr,pot:before.pot})}}}
  return {players:roster,source:pack.source,asOf:pack.asOf};
 }
 function makeLeague(w,league,state){
  const d=directory(league),teams=d.map((c,id)=>({id,name:c.name,base:c.base,stripe:c.stripe,conference:c.conference||league,record:zero(),tactic:'Balanced',...buildRoster(w,c,state)}));
  return {league,year:w.year,day:0,phase:'regular',round:0,teams,schedule:fixtureSchedule(teams.length,cfg[league].games),results:[],bracket:[],champion:null,runner:null};
 }
 function ensureLeague(w,league,state=S){if(!w.seasons[league])w.seasons[league]=makeLeague(w,league,state);return w.seasons[league]}
 function active(t){
  const ordered=t.players.slice().sort((a,b)=>a.rank-b.rank||b.ovr-a.ovr);
  let fs=ordered.filter(p=>p.role!=='G'&&p.role!=='D').slice(0,12),ds=ordered.filter(p=>p.role==='D').slice(0,6),gs=ordered.filter(p=>p.role==='G').slice(0,2);
  return [...fs,...ds,...gs]
 }
 function poisson(mean){let lim=Math.exp(-mean),p=1,k=0;do{p*=Math.random();k++}while(p>lim&&k<20);return k-1}
 function strengthD(t){let a=active(t),f=a.filter(p=>p.role!=='G'),g=a.find(p=>p.role==='G');return {off:f.length?f.reduce((z,p)=>z+p.ovr,0)/f.length:57,g:g?.ovr||55}}
 function weighted(arr){if(!arr.length)return null;let weights=arr.map(p=>Math.max(1,p.ovr-45)*(p.role==='D'?.55:1)),target=Math.random()*weights.reduce((a,b)=>a+b,0);for(let i=0;i<arr.length;i++){target-=weights[i];if(target<=0)return arr[i]}return arr.at(-1)}
 function credit(t,goals,against,won){
  const a=active(t),sk=a.filter(p=>p.role!=='G'),g=a.find(p=>p.role==='G');for(let p of sk)p.gp++;
  if(g){g.gp++;let shots=Math.max(against+1,Math.round(26+Math.random()*13));g.sa+=shots;g.sv+=shots-against;if(won)g.w++}
  for(let i=0;i<goals;i++){let scorer=weighted(sk);if(!scorer)break;scorer.g++;let others=sk.filter(p=>p!==scorer),as=weighted(others);if(as&&Math.random()<.88){as.a++;let second=weighted(others.filter(p=>p!==as));if(second&&Math.random()<.62)second.a++;}}
 }
 function devGame(l,a,b,playoff=false){
  let ta=l.teams[a],tb=l.teams[b],sa=strengthD(ta),sb=strengthD(tb);
  let ma=clampD(3.25+(sa.off-sb.g)*.065+.18+(ta.tactic==='Attack'?.35:ta.tactic==='Defensive'?-.25:0)+(tb.tactic==='Attack'?.18:tb.tactic==='Defensive'?-.32:0),1.1,5.8);
  let mb=clampD(3.05+(sb.off-sa.g)*.065+(tb.tactic==='Attack'?.35:tb.tactic==='Defensive'?-.25:0)+(ta.tactic==='Attack'?.18:ta.tactic==='Defensive'?-.32:0),1.1,5.8);
  let ga=poisson(ma),gb=poisson(mb),ot=ga===gb;if(ot){if(Math.random()<clampD(.5+(ma-mb)*.07,.2,.8))ga++;else gb++}
  let win=ga>gb?a:b;
  if(!playoff){for(let [t,g,o] of [[ta,ga,gb],[tb,gb,ga]]){t.record.gf+=g;t.record.ga+=o;if(g>o)t.record.w++;else if(ot)t.record.otl++;else t.record.l++;}credit(ta,ga,gb,win===a);credit(tb,gb,ga,win===b)}
  l.results.push([l.day,a,b,ga,gb,ot?1:0,playoff?1:0]);return win;
 }
 function seedPlayoffs(l){
  let sorted=rankD(l),n=l.league==='U SPORTS'?8:16,chosen=[];
  if(l.league==='NCAA'||l.league==='U SPORTS'){for(let conf of new Set(sorted.map(t=>t.conference))){let t=sorted.find(x=>x.conference===conf);if(t&&!chosen.includes(t))chosen.push(t)}}
  for(let t of sorted)if(chosen.length<n&&!chosen.includes(t))chosen.push(t);chosen.sort((a,b)=>sorted.indexOf(a)-sorted.indexOf(b));while(chosen.length>1&&(chosen.length&(chosen.length-1)))chosen.pop();
  l.phase='playoffs';l.round=1;l.bracket=[];for(let i=0;i<chosen.length/2;i++)l.bracket.push({a:chosen[i].id,b:chosen[chosen.length-1-i].id,wa:0,wb:0,winner:null});
 }
 function leaders(l,goalies=false){let list=l.teams.flatMap(t=>t.players.filter(p=>goalies?p.role==='G':p.role!=='G').map(p=>({p,team:t.name,teamId:t.id})));return list.sort((a,b)=>goalies?b.p.w-a.p.w||b.p.sv/Math.max(1,b.p.sa)-a.p.sv/Math.max(1,a.p.sa):b.p.g+b.p.a-a.p.g-a.p.a||b.p.g-a.p.g)}
 function completeLeague(w,l){
  if(w.history.some(h=>h.league===l.league&&h.year===l.year))return;let top=leaders(l)[0],g=leaders(l,true)[0];
  w.history.unshift({year:l.year,league:l.league,champion:l.teams[l.champion]?.name||'—',runner:l.teams[l.runner]?.name||'—',leader:top?.p.name||'—',points:(top?.p.g||0)+(top?.p.a||0),goalie:g?.p.name||'—',wins:g?.p.w||0,standings:rankD(l).map(t=>({name:t.name,w:t.record.w,l:t.record.l,otl:t.record.otl,pts:ptsD(t)}))});w.history=w.history.slice(0,150);
  if(['WHL','OHL','QMJHL'].includes(l.league))nationalCup(w,l.year);
 }
 function nationalCup(w,year){
  if(w.national.some(h=>h.year===year))return;
  let leagues=['WHL','OHL','QMJHL'].map(x=>w.seasons[x]);if(!leagues.every(l=>l&&l.year===year&&l.phase==='complete'))return;
  const entries=leagues.map(l=>({name:l.teams[l.champion].name,league:l.league,rating:strengthD(l.teams[l.champion]).off,points:0,gf:0,ga:0}));
  let hostLeague=leagues[(year-START+3)%3],host=rankD(hostLeague).find(t=>t.id!==hostLeague.champion);entries.push({name:host.name,league:hostLeague.league,rating:strengthD(host).off,points:0,gf:0,ga:0,host:true});
  let games=[];function match(a,b,round){let x=poisson(clampD(3.2+(a.rating-b.rating)*.08,1.2,5.5)),y=poisson(clampD(3.2+(b.rating-a.rating)*.08,1.2,5.5));if(x===y){if(Math.random()<.5)x++;else y++;}if(round==='Pool'){a.gf+=x;a.ga+=y;b.gf+=y;b.ga+=x;(x>y?a:b).points+=2;}games.push({a:a.name,b:b.name,ga:x,gb:y,round});return x>y?a:b}
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)match(entries[i],entries[j],'Pool');let seeded=entries.slice().sort((a,b)=>b.points-a.points||(b.gf-b.ga)-(a.gf-a.ga));let finalist=match(seeded[1],seeded[2],'Semifinal'),winner=match(seeded[0],finalist,'Final');w.national.unshift({year,champion:winner.name,teams:entries.map(e=>e.name),games,host:host.name});w.national=w.national.slice(0,40);
 }
 function advanceRound(w,l){
  if(l.phase==='complete')return false;
  if(l.phase==='regular'){for(let [a,b] of l.schedule[l.day]||[])devGame(l,a,b);l.day++;if(l.day>=l.schedule.length)seedPlayoffs(l);return true}
  l.day++;
  for(let m of l.bracket){if(m.winner!==null)continue;let home=m.wa+m.wb<2||m.wa+m.wb===4||m.wa+m.wb===6,win=devGame(l,home?m.a:m.b,home?m.b:m.a,true);if(win===m.a)m.wa++;else m.wb++;if(m.wa>=cfg[l.league].series||m.wb>=cfg[l.league].series)m.winner=m.wa>m.wb?m.a:m.b;}
  if(l.bracket.every(m=>m.winner!==null)){if(l.bracket.length===1){let m=l.bracket[0];l.champion=m.winner;l.runner=m.winner===m.a?m.b:m.a;l.phase='complete';completeLeague(w,l)}else{let wins=l.bracket.map(m=>m.winner);l.round++;l.bracket=[];for(let i=0;i<wins.length;i+=2)l.bracket.push({a:wins[i],b:wins[i+1],wa:0,wb:0,winner:null})}}
  return true;
 }
 function simRounds(w,l,count){let n=0;while(n<count&&advanceRound(w,l))n++;return n}
 function assignDraftPaths(state){
  let choices=DEV_CLUBS.filter(c=>c.league!=='U SPORTS'&&c.name!=='Maryville (transition)');
  for(let p of state.draft||[])if(!p.league){let c=choices[hash(state.year+'/'+p.id+'/'+p.name)%choices.length];p.league=c.league;p.sourceClub=c.name;p.real=false;p.devGenerated=true}
 }
 function applyDevelopmentToDraft(state){
  let w=state.development;if(!w)return;
  let map=new Map((state.draft||[]).map(p=>[p.id,p]));
  for(let l of Object.values(w.seasons||{}))for(let t of l.teams)for(let p of t.players){let d=map.get(p.draftId);if(!d||d.devUpdatedYear===state.year)continue;let rate=p.gp?(p.g+p.a)/p.gp:0,boost=p.role==='G'?(p.sa&&p.sv/p.sa>.91?2:0):rate>1.1?3:rate>.65?2:rate>.35?1:0;d.ovr=clampD(d.ovr+boost,55,d.pot);d.est=clampD(d.est+boost,55,99);d.devStats={gp:p.gp,g:p.g,a:p.a,sv:p.sv,sa:p.sa,w:p.w};d.devUpdatedYear=state.year}
 }
 function advanceIntegrated(state,finish=false){
  let w=state.development??(state.development=newWorld(state.year));
  assignDraftPaths(state);
  for(let name of leagueNames){let l=ensureLeague(w,name,state);let target=Math.floor(Math.min(84,state.day)*l.schedule.length/84);if(finish)simRounds(w,l,Math.max(0,l.schedule.length-l.day)+35);else if(l.phase==='regular'&&target>l.day)simRounds(w,l,target-l.day);else if(l.phase==='playoffs')simRounds(w,l,1)}
  if(finish)applyDevelopmentToDraft(state)
 }
 const origDraft=makeDraft,origSimDay=simDay,origNext=nextSeason,origUpgrade=upgradeCareer,origDraftOne=draftOne;
 makeDraft=function(state){origDraft(state);assignDraftPaths(state)};
 upgradeCareer=function(state){state=origUpgrade(state);assignDraftPaths(state);return state};
 simDay=function(state){let before=state.phase;origSimDay(state);if(before==='regular')advanceIntegrated(state,state.phase!=='regular');else if(before==='playoffs'&&state.phase==='draft')advanceIntegrated(state,true)};
 draftOne=function(state,p){let ok=origDraftOne(state,p);if(ok&&p.league&&p.sourceClub){p.developmentHistory??=[];p.developmentHistory.push({year:state.year,league:p.league,club:p.sourceClub,stats:p.devStats||null})}return ok};
 nextSeason=function(state){
  if(state.phase!=='offseason')return origNext(state);
  advanceIntegrated(state,true);
  let summary={year:state.year,champion:state.champion,teams:standings(state).map(t=>({id:t.id,w:t.rec.w,l:t.rec.l,otl:t.rec.otl,pts:t.rec.pts})),awards:(state.awards||[]).map(a=>({...a})),leaders:state.players.filter(p=>p.team!==null&&!p.minor).slice().sort((a,b)=>b.stats.g+b.stats.a-a.stats.g-a.stats.a).slice(0,25).map(p=>({name:p.name,team:p.team,g:p.stats.g,a:p.stats.a,gp:p.stats.gp}))};
  let ok=origNext(state);if(ok){state.nsSeasonBook??=[];state.nsSeasonBook.unshift(summary);state.nsSeasonBook=state.nsSeasonBook.slice(0,40);let w=state.development;w.year=state.year;w.seasons={};w.packs=Object.fromEntries(Object.entries(w.packs).filter(([_,p])=>p.userImported));}return ok
 };
 // Public roster feeds. A failed request never marks a fictional roster as verified.
 const feedCfg={WHL:['whl','f1aa699db3d81487',0,'https://lscluster.hockeytech.com/feed/index.php'],OHL:['ohl','f1aa699db3d81487',1,'https://lscluster.hockeytech.com/feed/index.php'],QMJHL:['lhjmq','f322673b6bcae299',0,'https://cluster.leaguestat.com/feed/index.php']};
 const directoryCache={};
 async function getJson(url){let control=new AbortController(),timer=setTimeout(()=>control.abort(),12000);try{let r=await fetch(url,{signal:control.signal,credentials:'omit',cache:'no-store'});if(!r.ok)throw Error('Source returned HTTP '+r.status);let body=await r.text();if(body.length>8000000)throw Error('Source payload too large');let start=body.indexOf('{'),end=body.lastIndexOf('}');return JSON.parse(start>=0?body.slice(start,end+1):body)}finally{clearTimeout(timer)}}
 function hockeyURL(league,view,params={}){let [client,key,site,base]=feedCfg[league];return base+'?'+new URLSearchParams({feed:'modulekit',view,key,client_code:client,site_id:String(site),lang:'en',...params}).toString()}
 function playerRow(p,source){
  let name=p.full_name||p.fullName||p.displayName||p.name||[p.first_name||p.firstName,p.last_name||p.lastName].filter(Boolean).join(' ');
  let pos=posOf(p.position?.abbreviation||p.position?.name||p.position||p.pos||p.position_code),num=Number(p.jersey_number??p.jersey??p.number),age=Number(p.age);
  if(typeof name!=='string'||name.trim().length<3||name.length>100)return null;
  return {name:name.trim(),pos,number:Number.isInteger(num)&&num>=0&&num<=99?num:null,age:Number.isFinite(age)&&age>=14&&age<=40?age:null,birthDate:p.birth_date||p.birthDate||p.dateOfBirth||'',real:true,source};
 }
 async function fetchClubPack(c){
  if(feedCfg[c.league]){
   let idx=directoryCache[c.league];
   if(!idx){let season=await getJson(hockeyURL(c.league,'seasons')),rows=season.SiteKit?.Seasons||[],yr=START;
    let matches=rows.filter(q=>new RegExp(String(yr)).test(q.season_name||'')&&(/26[-/ ](?:20)?27|2026.*2027/.test(q.season_name||'')||String(q.start_date||'').startsWith('2026'))&&!/pre.?season|playoff|exhibition|all.star|memorial cup|training/i.test(q.season_name||'')&&String(q.playoff||'0')!=='1');
    let sid=matches[0]?.season_id;if(!sid)throw Error('2026–27 regular-season feed not found');
    let d=await getJson(hockeyURL(c.league,'teamsbyseason',{season:sid}));idx={sid,teams:d.SiteKit?.Teamsbyseason||[]};if(!idx.teams.length)throw Error('Team feed unavailable');directoryCache[c.league]=idx;
   }
   let wanted=norm(c.name),team=idx.teams.find(t=>[t.name,t.city+' '+t.nickname,t.city+' '+t.name,t.team_name,t.nickname].some(x=>norm(x)===wanted));if(!team)throw Error('Club name did not match source directory');
   let d=await getJson(hockeyURL(c.league,'roster',{team_id:team.id,season_id:idx.sid})),raw=d.SiteKit?.Roster;
   if(!Array.isArray(raw))throw Error('Roster response unavailable');
   let players=raw.map(p=>playerRow(p,c.league+' roster feed')).filter(Boolean),logo=validLogo(team.team_logo_url||team.logo);
   if(players.length<12)throw Error('Incomplete roster response');
   return {asOf:dateTag(),source:'HockeyTech '+c.league+' 2026–27 roster feed',players,logo};
  }
  if(c.league==='NCAA'){
   const base='https://site.api.espn.com/apis/site/v2/sports/hockey/mens-college-hockey/teams';
   let teams=directoryCache.NCAA;
   if(!teams){let d=await getJson(base+'?limit=1000');teams=(d.sports||[]).flatMap(x=>(x.leagues||[]).flatMap(l=>l.teams||[])).map(t=>t.team||t);if(!teams.length)throw Error('NCAA team directory unavailable');directoryCache.NCAA=teams;}
   const aliases={'Army West Point':['Army','Army West Point'],'UConn':['Connecticut','UConn'],'Massachusetts':['Massachusetts','UMass'],'UMass Lowell':['UMass Lowell','Massachusetts Lowell'],'Alaska':['Alaska','Alaska Fairbanks'],'Omaha':['Omaha','Nebraska Omaha'],'Augustana':['Augustana','Augustana SD'],'RPI':['RPI','Rensselaer'],'Long Island':['Long Island','LIU'],'Maryville (transition)':['Maryville']};
   let target=(aliases[c.name]||[c.name]).map(norm),t=teams.find(t=>[t.location,t.shortDisplayName,t.displayName,t.name,t.nickname].some(n=>target.includes(norm(n))));if(!t)throw Error('College name not matched in ESPN directory');
   let d=await getJson(base+'/'+encodeURIComponent(t.id)+'/roster?limit=500'),raw=(d.athletes||[]).flatMap(x=>Array.isArray(x.items)?x.items:Array.isArray(x.athletes)?x.athletes:[x]);
   let players=raw.map(p=>playerRow(p,'ESPN college roster feed')).filter(Boolean);if(players.length<12)throw Error('Complete NCAA roster unavailable from feed');
   return {asOf:dateTag(),source:'ESPN NCAA men’s hockey roster feed (current at refresh)',players,logo:validLogo(t.logos?.[0]?.href||t.logo)};
  }
  throw Error('Use the verified roster JSON import for Canadian university clubs.');
 }
 function applyPack(w,l,c,pack,state){
  let key=keyFor(c.league,c.name);w.packs[key]=pack;if(pack.logo)w.logos[key]=pack.logo;
  // Refresh identity pack immediately only before first game. Mid-season changes affect the source view, not the played season.
  if(l.phase==='regular'&&l.day===0){let t=l.teams.find(x=>x.name===c.name);if(t){let r=buildRoster(w,c,state,t);Object.assign(t,r)}}
 }
 function leagueSelection(){let w=world(),l=ensureLeague(w,devLeague,standalone?null:S);devTeam=clampD(devTeam,0,l.teams.length-1);return {w,l,t:l.teams[devTeam],c:directory(devLeague)[devTeam]}}
 async function refreshPack(all=false){
  if(busy)return;busy=true;message='Retrieving roster source…';showDev();
  let {w,l,c}=leagueSelection(),list=all?directory(devLeague):[c],ok=0,failed=0,last='';
  for(let start=0;start<list.length;start+=3){await Promise.all(list.slice(start,start+3).map(async club=>{try{let pack=await fetchClubPack(club);applyPack(w,l,club,pack,standalone?null:S);ok++}catch(e){failed++;last=String(e.message||e)}}));message=`Roster refresh: ${ok} updated · ${failed} unavailable${last?' · '+last:''}`;if(document.getElementById('ns-dev-status'))document.getElementById('ns-dev-status').textContent=message;}
  busy=false;persist();message+=l.day>0?' · Source packs saved; current simulated rosters are unchanged until a new season.':'';showDev();
 }
 function importPack(input){
  let file=input.files?.[0];if(!file)return;let {w,l,c}=leagueSelection(),reader=new FileReader();reader.onload=()=>{try{let d=JSON.parse(reader.result),raw=d.players;if(d.league!==c.league||d.team!==c.name||!Array.isArray(raw)||raw.length<1||raw.length>80||raw.some(p=>typeof p.name!=='string'||p.name.length>100))throw Error('Wrong team or invalid players');let players=raw.map(p=>playerRow(p,'User-supplied roster')).filter(Boolean);if(players.length!==raw.length)throw Error('Invalid player name');applyPack(w,l,c,{players,asOf:String(d.asOf||'User import (undated)').slice(0,40),source:'User-supplied roster (not independently verified)',userImported:true,logo:validLogo(d.logo)},standalone?null:S);message='Roster pack imported.';persist();showDev()}catch(e){message='Invalid roster file: '+String(e.message||e);showDev()}};reader.readAsText(file);
 }
 function clubMark(w,t,league){
  let key=keyFor(league,t.name),url=validLogo(w.logos[key]||w.packs[key]?.logo),abbr=t.name.split(/[\s-]+/).map(x=>x[0]).join('').slice(0,4).toUpperCase();return `<div class="crest ns-dev-crest" style="--c:${safeColor(t.base)}">${url?`<img src="${esc(url)}" alt="${esc(t.name)} logo" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span hidden>${esc(abbr)}</span>`:esc(abbr)}</div>`;
 }
 const knownStyles={
 'Edmonton Oil Kings':['t4 s14 t4','t4 s14 t4','Yoke'],'Calgary Hitmen':['t5 s11 t5 b4 s5','t5 s11 t5','Yoke'],'Medicine Hat Tigers':['t4 s14 t4','t4 s14 t4','None'],'Brandon Wheat Kings':['s9 b5 s9','s11','None'],'Vancouver Giants':['s15 t4 s7','s14 t4','Yoke'],'Regina Pats':['t4 s14 t4','t4 s14 t4','Yoke'],'Saskatoon Blades':['s10 b5 s10','s10 b5 s10','None'],'London Knights':['t5 s14 t5','t5 s14 t5','Yoke'],'Kitchener Rangers':['t5 s12 t5','t5 s12 t5','None'],'Ottawa 67’s':['s9 b5 s9','s9 b5 s9','None'],'Québec Remparts':['t4 s14 t4','t4 s14 t4','Yoke'],'Halifax Mooseheads':['t5 s12 t5','t5 s12 t5','Yoke'],'Michigan':['s11 b6 s11','s12','None'],'Michigan State':['s11 b5 s11','s11','None'],'Minnesota':['t4 s15 t4','t4 s15 t4','None'],'Wisconsin':['s10 b6 s10','s12','None'],'North Dakota':['s12 b6 s12','s12','None'],'Boston University':['s12 b5 s12','s10','None'],'Boston College':['t4 s14 t4','t4 s14 t4','Yoke'],'Denver':['t4 s15 t4','t4 s15 t4','Yoke'],'Alberta Golden Bears':['t4 s14 t4','t4 s14 t4','None']
 };
 function devKit(w,c,slot){
  let key=keyFor(c.league,c.name);w.kits[key]??={};if(w.kits[key][slot])return w.kits[key][slot];
  let away=slot==='Away',alt=slot==='Alternate',style=knownStyles[c.name]||[['t4 s14 t4','t4 s14 t4','Yoke'],['s10 b6 s10','s12','None'],['t6 s10 t6','t6 s10 t6','Raglan'],['s14 t5 s5','s14 t5','None']][hash(c.name)%4],base=away?'#f7f7f4':alt?c.stripe:c.base,stripe=away?c.base:alt?c.base:c.stripe,trim=away?c.stripe:'#ffffff',logo=validLogo(w.logos[key]||w.packs[key]?.logo);
  let k={base:safeColor(base),stripe:safeColor(stripe),trim:safeColor(trim),accentColor:safeColor(c.stripe),pattern:'Club pattern',clubLayout:{arm:style[0],hem:style[1],shape:'straight'},shoulder:away?'Yoke':style[2],shoulderColor:safeColor(away?c.base:base),sleeveColor:safeColor(base),cuffColor:safeColor(base),neck:'V-neck',neckColor:safeColor(stripe),numberColor:away?safeColor(c.base):'#ffffff',outlineColor:safeColor(away?c.stripe:stripe),font:'Block',crest:logo?'Team logo':'City wordmark',word:c.name.length<=16?c.name:c.name.split(' ').at(-1),name:'PLAYER',number:19,captain:'None',sleeveNumber:true,shoulderPatch:'None',stripeWidth:13,hemStripe:true,texture:'Fabric',hemText:'',motif:'None',helmet:away?'#ffffff':safeColor(c.base),pants:safeColor(c.base),socks:safeColor(base),gloves:safeColor(c.base),customLogo:''};w.kits[key][slot]=k;return k;
 }
 function devJerseyHTML(w,c,t){
  let k=devKit(w,c,devSlot),key=keyFor(c.league,c.name),url=validLogo(w.logos[key]||w.packs[key]?.logo),model={abbr:'DEV-'+hash(c.name),name:c.name,devLogo:url};
  if(k.crest==='Team logo'&&!url)model.abbr=c.name.split(' ').map(x=>x[0]).join('').slice(0,4);
  return `<div class="card"><div class="section-title"><h2>${esc(c.name)} uniform studio</h2>${btn('Reset kit','nsDevResetKit()')}</div><p class="small">Team-colour recreation, not exact licensed artwork. ${url?'Source club logo available.':'Official crest not loaded; refresh roster/logo or upload your own.'}</p><div class="pilltabs">${['Home','Away','Alternate'].map(x=>btn(x,`nsDevSlot('${x}')`,x===devSlot?'active':'')).join('')}</div><div id="ns-dev-jersey"><div class="jviews">${jerseySVG(k,model,false,'nsdevfront')}${jerseySVG(k,model,true,'nsdevback')}</div></div><div class="actions">${btn('Export jersey SVG','nsDevExportKit()')}<a href="${sourceLinks[c.league]}" target="_blank" rel="noopener">Official league / team references ↗</a></div></div><div class="card"><h2>Customize uniform</h2><div class="jfields">${[['base','Body'],['stripe','Main stripe'],['trim','Trim'],['accentColor','Accent'],['shoulderColor','Shoulders'],['sleeveColor','Sleeves'],['numberColor','Numbers'],['outlineColor','Outline'],['helmet','Helmet'],['pants','Pants'],['socks','Socks'],['gloves','Gloves']].map(([key,label])=>`<label class="jfield"><span>${label}</span><input type="color" value="${esc(k[key])}" onchange="nsDevEdit('${key}',this.value)"></label>`).join('')}<label class="jfield"><span>Striping</span><select onchange="nsDevEdit('pattern',this.value)">${opt(J_OPTIONS.pattern,k.pattern)}</select></label><label class="jfield"><span>Crest</span><select onchange="nsDevEdit('crest',this.value)">${opt(J_OPTIONS.crest.filter(x=>x!=='Remix crest'),k.crest)}</select></label><label class="jfield"><span>Nameplate</span><input maxlength="18" value="${esc(k.name)}" onchange="nsDevEdit('name',this.value)"></label><label class="jfield"><span>Chest lettering</span><input maxlength="18" value="${esc(k.word)}" onchange="nsDevEdit('word',this.value)"></label><label class="jfield"><span>Number</span><input type="number" min="0" max="99" value="${k.number}" onchange="nsDevEdit('number',Math.max(0,Math.min(99,Number(this.value)||0)))"></label><label class="jfield"><span>Upload crest</span><input type="file" accept="image/png,image/jpeg,image/webp" onchange="nsDevUploadLogo(this)"></label></div></div>`;
 }
 function standingsHTML(l,selected){return table(['#','Club','GP','W','L','OTL','PTS','GF','GA'],rankD(l).map((t,i)=>`<tr class="${t.id===selected?'mine':''}"><td>${i+1}</td><td><button class="playerlink" onclick="nsDevTeam(${t.id})">${esc(t.name)}</button><div class="small">${esc(t.conference)}</div></td><td>${gpD(t)}</td><td>${t.record.w}</td><td>${t.record.l}</td><td>${t.record.otl}</td><td><b>${ptsD(t)}</b></td><td>${t.record.gf}</td><td>${t.record.ga}</td></tr>`))}
 function statsHTML(l,goalies=false){return table(goalies?['Player','Club','Source','GP','W','SV%']:['Player','Club','Source','GP','G','A','PTS'],leaders(l,goalies).slice(0,100).map(({p,team})=>`<tr><td>${esc(p.name)}</td><td>${esc(team)}</td><td>${p.real?'Named':'Simulated'}</td><td>${p.gp}</td>${goalies?`<td>${p.w}</td><td>${p.sa?(100*p.sv/p.sa).toFixed(1)+'%':'—'}</td>`:`<td>${p.g}</td><td>${p.a}</td><td><b>${p.g+p.a}</b></td>`}</tr>`))}
 function historyHTML(w,filter='All'){let rows=w.history.filter(h=>filter==='All'||h.league===filter);return table(['Season','League','Champion','Runner-up','Scoring leader','PTS'],rows.map(h=>`<tr><td>${h.year}–${String(h.year+1).slice(-2)}</td><td>${esc(h.league)}</td><td><b>${esc(h.champion)}</b></td><td>${esc(h.runner)}</td><td>${esc(h.leader)}</td><td>${h.points}</td></tr>`))+(filter==='All'&&w.national.length?`<h2 style="margin:18px 0 8px">Memorial Cup · simulated</h2>${table(['Season','Champion','Host','Participants'],w.national.map(h=>`<tr><td>${h.year}</td><td>${esc(h.champion)}</td><td>${esc(h.host)}</td><td>${esc(h.teams.join(' · '))}</td></tr>`))}`:'')}
 function leaguePage(){
  let {w,l,t,c}=leagueSelection(),key=keyFor(c.league,c.name),upcoming=l.phase==='regular'?l.schedule.slice(l.day).map((pairs,i)=>({pairs,day:l.day+i})).find(x=>x.pairs.some(p=>p.includes(t.id))):null,next=upcoming?.pairs.find(p=>p.includes(t.id)),opp=next?l.teams[next.find(x=>x!==t.id)]:null;
  let tabs=['Overview','Roster','Standings','Schedule','Playoffs','Stats','Scouting','Jerseys','History Book'];
  let html=section('Development franchise','CHL · NCAA · U SPORTS | independent playable league seasons and NHL draft pathways')+`<div class="pilltabs">${leagueNames.map(x=>btn(x,`nsDevLeague('${x}')`,x===devLeague?'active':'')).join('')}</div><div class="card ns-dev-toolbar"><div class="filters"><select aria-label="Development team" onchange="nsDevTeam(Number(this.value))">${l.teams.map(t=>`<option value="${t.id}" ${t.id===devTeam?'selected':''}>${esc(t.name)}</option>`).join('')}</select>${btn('My managed team','nsDevMyTeam()')}${btn('Manage this team','nsDevManage()','primary',w.control[devLeague]===t.id)}</div><div class="small">${l.year}–${String(l.year+1).slice(-2)} · ${cfg[devLeague].games} scheduled games per club · ${l.phase==='complete'?'Season complete':l.phase==='playoffs'?'Playoffs · round '+l.round:'Regular season'}</div><div class="actions">${btn('Sim next day','nsDevSim(1)','primary',l.phase==='complete')}${btn('Sim week','nsDevSim(7)','',l.phase==='complete')}${btn('Sim season & playoffs','nsDevSim(500)','',l.phase==='complete')}${btn('New season','nsDevNewSeason()','',l.phase!=='complete')}</div><p class="small" id="ns-dev-status">${esc(message)}</p></div><div class="pilltabs ns-scroll-tabs">${tabs.map(x=>btn(x,`nsDevTab('${x}')`,devTab===x?'active':'')).join('')}</div>`;
  if(devTab==='Overview'){
   html+=`<div class="hero ns-dev-match"><div class="eyebrow">${esc(t.conference)} · ${esc(cfg[devLeague].cup)}</div><div class="match"><div class="club">${clubMark(w,t,devLeague)}<b>${esc(t.name)}</b><small>${t.record.w}–${t.record.l}–${t.record.otl}</small></div><div class="score">${opp?'VS':l.phase==='complete'?'FINAL':'PLAYOFFS'}</div><div class="club">${opp?clubMark(w,opp,devLeague):''}<b>${esc(opp?.name||l.teams[l.champion]?.name||'Postseason')}</b>${opp?`<small>${opp.record.w}–${opp.record.l}–${opp.record.otl}</small>`:''}</div></div></div><div class="cards">${metric('League rank','#'+(rankD(l).findIndex(x=>x.id===t.id)+1))}${metric('Points',ptsD(t))}${metric('Roster names',t.players.filter(p=>p.real).length,'Named source players')}${metric('Team rating',Math.round(strengthD(t).off),'Simulated rating')}</div><div class="grid2"><div class="card"><h2>Team tactics</h2><div class="split-stat"><span>Coach strategy</span><select onchange="nsDevTactic(this.value)">${opt(['Balanced','Attack','Defensive'],t.tactic)}</select></div><p class="small">Promote players in Roster to change active lines. Simulated outcomes respond to lineup and tactics.</p><div class="actions">${btn('Manage lineup',"nsDevTab('Roster')")}${btn('Recruit simulated prospect',"nsDevTab('Scouting')")}</div></div><div class="card"><h2>Roster provenance</h2><p>${esc(t.source)}</p><p class="small">Source date: ${esc(t.asOf)}. Ratings, unverified positions, results and generated roster slots are simulated. Refreshing mid-season does not rewrite played games.</p>${btn('View source roster',"nsDevTab('Roster')")}</div></div>`;
  }else if(devTab==='Roster'){
   let pack=seedPack(w,c,standalone?null:S),players=t.players.slice().sort((a,b)=>a.rank-b.rank);html+=`<div class="card"><h2>${esc(t.name)} roster</h2><p class="small">Starting identities: ${esc(t.source)} · ${esc(t.asOf)}. Source roster: ${pack.players.length} names (${esc(pack.asOf)}). ${l.day>0?'This season is a simulation; refreshed source packs are separate.':''} Positions shown as — were not supplied by the source. NHL ratings and roles are game estimates.</p><div class="actions">${btn('Refresh this roster','nsDevRefresh(false)','primary',busy||devLeague==='U SPORTS')}${btn('Refresh entire league','nsDevRefresh(true)','',busy||devLeague==='U SPORTS')}${btn('Import roster JSON',"document.getElementById('ns-dev-import').click()")}${btn('Export import template','nsDevTemplate()')}<input id="ns-dev-import" type="file" accept=".json,application/json" hidden onchange="nsDevImport(this)"></div>${table(['Player','Source pos.','Sim role','No.','OVR','GP','PTS','Identity','Lineup'],players.map(p=>`<tr><td><b>${esc(p.name)}</b></td><td>${esc(p.pos)}</td><td>${esc(p.role)}</td><td>${p.number??'—'}</td><td>${p.ovr}</td><td>${p.gp}</td><td>${p.g+p.a}</td><td>${p.real?esc(p.source):'Fictional'}</td><td>${btn('Promote',`nsDevPromote(${t.players.indexOf(p)})`,'',p.rank===0)}</td></tr>`))}<details><summary>Current source identity list (${pack.players.length})</summary>${table(['Name','Position','Number'],pack.players.map(p=>`<tr><td>${esc(p.name)}</td><td>${esc(p.pos||'—')}</td><td>${p.number??'—'}</td></tr>`))}</details><a href="${sourceLinks[devLeague]}" target="_blank" rel="noopener">League roster reference ↗</a></div>`;
  }else if(devTab==='Standings')html+=standingsHTML(l,t.id);
  else if(devTab==='Schedule'){
   let done=new Map(l.results.filter(r=>!r[6]&&(r[1]===t.id||r[2]===t.id)).map(r=>[r[0],r]));html+=table(['Day','Opponent','Venue','Result'],l.schedule.flatMap((g,i)=>g.filter(p=>p.includes(t.id)).map(([a,b])=>{let r=done.get(i),other=a===t.id?b:a;return `<tr><td>${i+1}</td><td>${esc(l.teams[other].name)}</td><td>${a===t.id?'Home':'Away'}</td><td>${r?`${r[1]===t.id?r[3]:r[4]}–${r[1]===t.id?r[4]:r[3]}${r[5]?' OT':''}`:'Scheduled'}</td></tr>`})));
  }else if(devTab==='Playoffs'){
   html+=`<div class="card"><h2>${esc(cfg[devLeague].cup)}</h2><p class="small">Game-designed qualification and playoff format. CHL series are best of seven; collegiate national brackets are single elimination. Not the exact real-world conference or eligibility rules.</p>${l.champion!==null?`<h2>${esc(l.teams[l.champion].name)} · Champions</h2>`:''}${l.bracket.length?`<div class="grid2">${l.bracket.map(m=>`<div class="series"><b>${esc(l.teams[m.a].name)}</b><b>${m.wa}</b><b>${esc(l.teams[m.b].name)}</b><b>${m.wb}</b></div>`).join('')}</div>`:'<p>Complete the regular season to qualify.</p>'}</div>${w.national.length?`<div class="card"><h2>Memorial Cup · ${w.national[0].year}</h2><p>${esc(w.national[0].champion)} won the simulated championship.</p>${table(['Round','Home','Score','Away'],w.national[0].games.map(g=>`<tr><td>${g.round}</td><td>${esc(g.a)}</td><td>${g.ga}–${g.gb}</td><td>${esc(g.b)}</td></tr>`))}</div>`:''}`;
  }else if(devTab==='Stats')html+=`<h2>Skater leaders</h2>${statsHTML(l)}<h2 style="margin:18px 0 8px">Goalie leaders</h2>${statsHTML(l,true)}`;
  else if(devTab==='Scouting'){
   let linked=t.players.filter(p=>p.draftId!==null),recruits=Array.from({length:6},(_,i)=>({name:'Sim recruit '+(hash(t.name+l.year+i)%900+100),pos:['C','LW','RW','D','D','G'][i],ovr:58+(hash(t.name+i)%14)}));html+=`<div class="card"><h2>NHL draft connections</h2><p class="small">${standalone?'Standalone seasons are independent of your NHL save. Use Development leagues inside an NHL career to link prospect development to the draft.':'Named draft prospects and fictional draft classes are linked to these clubs. Season performance modifies simulated scouting estimates before the NHL draft.'}</p>${table(['Prospect','Pos','GP','PTS','OVR','Potential'],linked.map(p=>`<tr><td>${esc(p.name)}</td><td>${p.role}</td><td>${p.gp}</td><td>${p.g+p.a}</td><td>${p.ovr}</td><td>${p.pot}</td></tr>`))}<h2 style="margin-top:18px">${devLeague==='NCAA'||devLeague==='U SPORTS'?'Recruiting & transfer portal':'Junior recruitment'}</h2><p class="small">Game-generated recruits only; no claim of actual recruitment or eligibility. Offseason / preseason transactions.</p>${table(['Recruit','Pos','OVR','Action'],recruits.map((p,i)=>`<tr><td>${esc(p.name)}</td><td>${p.pos}</td><td>${p.ovr}</td><td>${btn('Recruit',`nsDevRecruit(${i})`,'',l.phase==='playoffs'||l.phase==='regular'&&l.day>0||t.players.some(q=>q.name===p.name))}</td></tr>`))}</div>`;
  }else if(devTab==='Jerseys')html+=`<div class="grid2">${devJerseyHTML(w,c,t)}</div>`;
  else if(devTab==='History Book')html+=historyHTML(w,devLeague);
  return html;
 }
 function showDev(){if(standalone){$('app').innerHTML=`<div class="ns-standalone"><div class="ns-dev-head"><div class="logo"><span class="logo-mark">✦</span>NORTHSTAR <small>DEVELOPMENT GM</small></div><button onclick="nsDevBack()">NHL main menu</button></div><main>${leaguePage()}<div class="actions" style="margin:16px 0"><button onclick="nsDevBackup()">Export development save</button><button onclick="document.getElementById('ns-dev-save-import').click()">Import development save</button><input id="ns-dev-save-import" type="file" accept=".json,application/json" hidden onchange="nsDevLoadBackup(this)"></div></main></div>`;}else if(S){page='Development leagues';render()}}
 const origStart=startScreen;
 startScreen=function(){standalone=false;origStart();let target=document.querySelector('.start-banner .actions');if(target)target.insertAdjacentHTML('beforeend',`<button class="primary" onclick="nsOpenDevelopment()">Junior &amp; college franchise →</button>`)};
 devPage=function(){return leaguePage()};
 function changeLeague(name){if(!leagueNames.includes(name)||busy)return;devLeague=name;let w=world();devTeam=w.control[name]??0;message='';showDev()}
 function changeTeam(i){if(busy)return;devTeam=Number(i)||0;message='';showDev()}
 function newSeason(){
  let {w,l}=leagueSelection();if(l.phase!=='complete')return;if(!standalone){message='NHL-linked leagues advance with the NHL offseason. Start your next NHL season from the franchise hub.';showDev();return}
  // Complete the current year across all leagues before advancing the universe.
  for(let name of leagueNames){let q=ensureLeague(w,name,null);simRounds(w,q,500)}w.year++;w.seasons={};w.packs=Object.fromEntries(Object.entries(w.packs).filter(([_,p])=>p.userImported));message='New season started. Future rosters are simulated unless you import a new source pack.';persist();showDev()
 }
 Object.assign(window,{
  nsOpenDevelopment(){standalone=true;world(null);devLeague='WHL';devTeam=world().control.WHL??0;devTab='Overview';showDev()},
  nsDevBack(){persist();standalone=false;startScreen()},
  nsDevLeague:changeLeague,nsDevTeam:changeTeam,nsDevTab(tab){devTab=tab;showDev()},nsDevManage(){let {w,t}=leagueSelection();w.control[devLeague]=t.id;persist();showDev()},nsDevMyTeam(){let w=world();devTeam=w.control[devLeague]??0;showDev()},
  nsDevSim(n){let {w,l}=leagueSelection();if(busy)return;let count=simRounds(w,l,Math.max(1,Math.min(500,Number(n)||1)));message=`Simulated ${count} league dates.`;persist();showDev()},nsDevNewSeason:newSeason,
  nsDevTactic(v){let {t}=leagueSelection();if(['Balanced','Attack','Defensive'].includes(v)){t.tactic=v;persist();showDev()}},nsDevPromote(i){let {t}=leagueSelection(),p=t.players[i];if(p){let sort=t.players.slice().sort((a,b)=>a.rank-b.rank);sort=sort.filter(q=>q!==p);sort.unshift(p);sort.forEach((q,j)=>q.rank=j);persist();showDev()}},
  nsDevRefresh:refreshPack,nsDevImport:importPack,nsDevTemplate(){let {c}=leagueSelection();downloadFile(JSON.stringify({league:c.league,team:c.name,asOf:'YYYY-MM-DD',logo:'',players:[{name:'Player name',pos:'C',number:19}]},null,2),'northstar-roster-template.json','application/json')},
  nsDevRecruit(i){let {w,l,t,c}=leagueSelection();if(l.phase==='playoffs'||l.phase==='regular'&&l.day>0||i<0||i>5)return;let name='Sim recruit '+(hash(t.name+l.year+i)%900+100);if(t.players.some(p=>p.name===name))return;let p=makeDevPlayer({name,pos:['C','LW','RW','D','D','G'][i],real:false,source:'Fictional recruit'},t.players.length,c,l.year);p.ovr=58+(hash(t.name+i)%14);t.players.push(p);persist();showDev()},
  nsDevSlot(slot){if(['Home','Away','Alternate'].includes(slot)){devSlot=slot;showDev()}},nsDevResetKit(){let {w,c}=leagueSelection();if(confirm('Reset this development uniform?')){delete w.kits[keyFor(c.league,c.name)]?.[devSlot];persist();showDev()}},nsDevEdit(key,v){let {w,c}=leagueSelection();let k=devKit(w,c,devSlot);if(Object.prototype.hasOwnProperty.call(k,key)){k[key]=v;persist();showDev()}},
  nsDevUploadLogo(input){let f=input.files?.[0],{w,c}=leagueSelection();if(!f||!/^image\/(png|jpeg|webp)$/.test(f.type)||f.size>8000000)return;let reader=new FileReader();reader.onload=()=>{let im=new Image();im.onload=()=>{let cv=document.createElement('canvas');cv.width=cv.height=220;let ctx=cv.getContext('2d'),r=Math.min(220/im.width,220/im.height),x=im.width*r,y=im.height*r;ctx.drawImage(im,(220-x)/2,(220-y)/2,x,y);let k=devKit(w,c,devSlot);k.customLogo=cv.toDataURL('image/png');k.crest='Custom logo';persist();showDev()};im.src=reader.result};reader.readAsDataURL(f)},
  nsDevExportKit(){let {w,c}=leagueSelection(),k=devKit(w,c,devSlot),t={abbr:'DEV-'+hash(c.name),name:c.name,devLogo:validLogo(w.logos[keyFor(c.league,c.name)])};let a=jerseySVG(k,t,false,'nsdexpf').replace('<svg ','<svg x="0" width="300" height="260" '),b=jerseySVG(k,t,true,'nsdexpb').replace('<svg ','<svg x="320" width="300" height="260" ');downloadFile(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 260">${a}${b}</svg>`,'northstar-development-jersey.svg','image/svg+xml')},
  nsDevBackup(){downloadFile(JSON.stringify(world()),'northstar-development-save.json','application/json')},
  nsDevLoadBackup(input){let f=input.files?.[0];if(!f)return;let r=new FileReader();r.onload=()=>{try{let data=JSON.parse(r.result);if(data.version!==1||!data.seasons||!data.packs||!data.kits||!Array.isArray(data.history)||!Number.isInteger(data.year))throw Error();for(let [name,l] of Object.entries(data.seasons))if(!leagueNames.includes(name)||!Array.isArray(l.teams)||l.teams.length!==directory(name).length||!Array.isArray(l.schedule)||!Array.isArray(l.results))throw Error();if(confirm('Replace your independent development career?')){local=data;persist();showDev()}}catch(e){message='Invalid development save.';showDev()}};r.readAsText(f)}
 });
 // Franchise dashboard, history book, and stats centre.
 const baseDashboard=dashboard,baseHistory=historyPage,baseStats=statsPage,baseRender=render;
 function hubLink(label,description,icon,target){return `<button class="ns-hub-tile" onclick="go('${target}')"><span class="ns-hub-icon">${icon}</span><span><b>${label}</b><small>${description}</small></span><span class="ns-arrow">›</span></button>`}
 dashboard=function(){
  if(!S)return baseDashboard();let t=S.teams[S.team],st=strength(S,S.team),rank=standings(S,t.conf).findIndex(x=>x.id===S.team)+1,next=S.phase==='regular'?S.schedule[S.day]?.find(g=>g.includes(S.team)):null,op=next?.find(x=>x!==S.team),opp=op!==undefined?S.teams[op]:null,top=roster(S,S.team).filter(p=>p.pos!=='G').sort((a,b)=>b.stats.g+b.stats.a-a.stats.g-a.stats.a).slice(0,3),r=recent().slice(0,4),phase=S.phase;
  let advance=phase==='regular'?btn('Advance day','sim(1)','primary')+btn('Sim week','sim(7)')+btn('Sim season','sim(84-S.day)'):phase==='playoffs'?btn('Advance playoff day','sim(1)','primary')+btn('Sim playoffs','sim(28)'):nextAction();
  let days=phase==='regular'?Array.from({length:7},(_,i)=>S.day+i).filter(d=>d<84).map(d=>{let a=S.schedule[d]?.find(g=>g.includes(S.team)),id=a?.find(x=>x!==S.team);return id===undefined?'':`<div class="ns-calendar-day ${d===S.day?'current':''}"><span>GAME ${d+1}</span>${crest(S.teams[id])}<b>${S.teams[id].abbr}</b><small>${a[0]===S.team?'HOME':'AWAY'}</small></div>`}).join(''):'';
  let ticker=(S.media?.[0]?.results||[]).slice(0,8).map(g=>`<span>${S.teams[g.a]?.abbr} ${g.ga}–${g.gb} ${S.teams[g.b]?.abbr}${g.ot?' OT':''}</span>`).join('');
  return `<div class="ns-hub-top"><div><div class="eyebrow">NORTHSTAR / FRANCHISE</div><h1>Franchise hub</h1><p class="small">${esc(S.gm)} · ${yr()} · ${phaseName()}</p></div><div class="actions">${advance}</div></div>${ticker?`<div class="ns-ticker"><b>LEAGUE TONIGHT</b>${ticker}</div>`:''}<div class="ns-hub-grid"><div class="ns-main-column"><div class="ns-match-card"><div class="eyebrow">NEXT MATCHUP · ${phaseName()}</div>${opp?`<div class="ns-versus"><div>${crest(t,true)}<h2>${esc(t.city)}</h2><span>${t.rec.w}–${t.rec.l}–${t.rec.otl}</span></div><div class="ns-vs"><strong>${next[0]===S.team?'VS':'@'}</strong><small>GAME ${S.day+1}</small></div><div>${crest(opp,true)}<h2>${esc(opp.city)}</h2><span>${opp.rec.w}–${opp.rec.l}–${opp.rec.otl}</span></div></div><div class="ns-match-metrics"><span>Team OVR <b>${st.ovr}</b></span><span>Conference rank <b>#${rank}</b></span><span>Points <b>${t.rec.pts}</b></span></div>`:`<h2>${phase==='offseason'?'Offseason front office':phase==='draft'?'Build the next generation':'The playoff race'}</h2><p>${esc(S.objective)}</p>`}<div class="actions">${btn('Game centre',"go('Game centre')",'primary')}${btn('Team lines',"go('Lines')")}${btn('Schedule',"go('Schedule')")}</div></div>${days?`<div class="card"><div class="section-title"><h2>Upcoming games</h2>${btn('Full schedule',"go('Schedule')",'ghost')}</div><div class="ns-calendar">${days}</div></div>`:''}<div class="card"><div class="section-title"><h2>Recent results</h2>${btn('Game centre',"go('Game centre')",'ghost')}</div>${r.map(resultRow).join('')||'<p class="small">The season has not started.</p>'}</div></div><div class="ns-side-column"><div class="card"><div class="eyebrow">TEAM STATUS</div><div class="ns-status-grid"><div><span>Cap space</span><b>${money(capRoom(S,S.team))}</b></div><div><span>Active roster</span><b>${roster(S,S.team).length}/23</b></div><div><span>Board confidence</span><b>${S.board}%</b></div><div><span>Scout reports</span><b>${S.scoutPoints}</b></div></div><div class="bar"><i style="width:${clampD(S.board,0,100)}%"></i></div><p class="small">Objective: ${esc(S.objective)}</p></div><div class="card"><div class="section-title"><h2>Points leaders</h2>${btn('Stats Centre',"go('League stats')",'ghost')}</div>${top.map((p,i)=>`<div class="split-stat"><span>${i+1}. ${esc(p.name)}<small style="display:block">${p.pos} · ${p.stats.g}G ${p.stats.a}A</small></span><b>${p.stats.g+p.stats.a}</b></div>`).join('')}</div><div class="card"><h2>Award tracker</h2>${(S.awards||[]).slice(0,3).map(a=>`<div class="split-stat"><span>${esc(a.award)}</span><b>${esc(a.player)}</b></div>`).join('')||'<p class="small">End-of-season awards will appear here.</p>'}</div></div></div><div class="ns-hub-heading"><h2>Front office</h2><p class="small">Quick access to every department</p></div><div class="ns-hub-links">${hubLink('Roster','Players and contracts','♟','Roster')}${hubLink('Line combinations','Deploy your team','▦','Lines')}${hubLink('Trade centre','Build the roster','⇄','Trade centre')}${hubLink('Free agency','Sign available players','＋','Free agents')}${hubLink('Scouting & draft','Prospects and draft board','◎','Scouting & draft')}${hubLink('Development leagues','WHL · OHL · QMJHL · NCAA · U SPORTS','▤','Development leagues')}${hubLink('Stats Centre','NHL and development leaders','★','League stats')}${hubLink('History Book','Champions, awards and records','♜','Career history')}${hubLink('Jersey studio','Authentic-inspired and custom kits','◇','Jersey studio')}${hubLink('News network','Scoreboard and interviews','◉','News network')}${hubLink('Coaching','Staff and strategy','⚙','Staff & strategy')}${hubLink('Settings','Save and restore','☰','Settings')}</div>`;
 };
 function scopeTabs(options,selected,action){return `<div class="pilltabs ns-scroll-tabs">${options.map(x=>btn(x,`${action}('${x}')`,x===selected?'active':'')).join('')}</div>`}
 statsPage=function(){
  let tabs=scopeTabs(['NHL','Career totals',...leagueNames],statsScope,'nsStatsScope');
  if(statsScope==='NHL')return tabs+baseStats().replace('League statistics','Stats Centre · NHL');
  if(statsScope==='Career totals'){let p=S.players.filter(p=>p.team!==null).slice().sort((a,b)=>(b.career.g+b.career.a+b.stats.g+b.stats.a)-(a.career.g+a.career.a+a.stats.g+a.stats.a));return section('Stats Centre · Career totals','Active players in this save. Retired players removed before this upgrade are not recoverable.')+tabs+table(['Player','Club','GP','G','A','PTS'],p.slice(0,150).map(p=>`<tr><td>${esc(p.name)}</td><td>${esc(S.teams[p.team].abbr)}</td><td>${p.career.gp+p.stats.gp}</td><td>${p.career.g+p.stats.g}</td><td>${p.career.a+p.stats.a}</td><td>${p.career.g+p.career.a+p.stats.g+p.stats.a}</td></tr>`))}
  let l=ensureLeague(world(),statsScope,S);return section('Stats Centre · '+statsScope,'Simulated season leaders, goalie statistics and team records.')+tabs+`<h2>Skater leaders</h2>${statsHTML(l)}<h2 style="margin:16px 0 8px">Goalie leaders</h2>${statsHTML(l,true)}<h2 style="margin:16px 0 8px">Standings</h2>${table(['Club','GP','W','L','OTL','PTS'],rankD(l).map(t=>`<tr><td>${esc(t.name)}</td><td>${gpD(t)}</td><td>${t.record.w}</td><td>${t.record.l}</td><td>${t.record.otl}</td><td>${ptsD(t)}</td></tr>`))}`;
 };
 historyPage=function(){
  let tabs=scopeTabs(['All','NHL',...leagueNames],historyScope,'nsHistoryScope'),w=world(),nhl=baseHistory().replace('Career history','History Book · NHL');
  let archived=(S.nsSeasonBook||[]).map(h=>`<details class="card" style="margin:8px 0"><summary>${h.year}–${String(h.year+1).slice(-2)} · ${h.champion===null?'Season':esc(S.teams[h.champion]?.name||'Champion')}</summary><h3>Season standings</h3>${table(['Club','W','L','OTL','PTS'],h.teams.map(t=>`<tr><td>${esc(S.teams[t.id].abbr)}</td><td>${t.w}</td><td>${t.l}</td><td>${t.otl}</td><td>${t.pts}</td></tr>`))}<h3>Award winners</h3>${h.awards.map(a=>`<div class="split-stat"><span>${esc(a.award)}</span><b>${esc(a.player)}</b></div>`).join('')}<h3>Scoring leaders</h3>${table(['Player','Club','GP','G','A','PTS'],h.leaders.map(p=>`<tr><td>${esc(p.name)}</td><td>${esc(S.teams[p.team]?.abbr||'—')}</td><td>${p.gp}</td><td>${p.g}</td><td>${p.a}</td><td>${p.g+p.a}</td></tr>`))}</details>`).join('');
  if(historyScope==='NHL')return tabs+nhl+`<h2 style="margin:18px 0 8px">Season-by-season archive</h2>${archived||'<p class="small">Detailed archives begin with seasons completed after this upgrade.</p>'}`;
  return section('History Book','Your simulated hockey universe: champions, records and season archives.')+tabs+(historyScope==='All'?nhl+`<h2 style="margin:18px 0 8px">NHL season archive</h2>${archived}<h2 style="margin:18px 0 8px">Development champions</h2>`:'')+historyHTML(w,historyScope);
 };
 window.nsStatsScope=v=>{statsScope=v;render()};window.nsHistoryScope=v=>{historyScope=v;render()};
 render=function(){if(standalone){showDev();return}baseRender();if(!S)return;let navButtons=document.querySelectorAll('.side nav button');for(let b of navButtons){if(b.textContent.includes('League stats'))b.innerHTML='<span>★</span> Stats Centre';if(b.textContent.includes('Career history'))b.innerHTML='<span>♜</span> History Book';}}
 // Tests can exercise the engine without the DOM or external requests.
 window.nsDevelopmentTest=function(){
  const counts=Object.fromEntries(leagueNames.map(l=>[l,directory(l).length])),testWorld=newWorld(START),samples={};
  for(let name of leagueNames){let l=ensureLeague(testWorld,name,null),scheduled=Array(l.teams.length).fill(0),valid=true;for(let day of l.schedule){let used=new Set();for(let [a,b] of day){if(a===b||used.has(a)||used.has(b))valid=false;used.add(a);used.add(b);scheduled[a]++;scheduled[b]++}}let roster=l.teams[0].players;simRounds(testWorld,l,500);samples[name]={schedule:valid&&scheduled.every(n=>n===cfg[name].games),finished:l.phase==='complete',champion:l.champion!==null,stats:leaders(l)[0]?.p.gp>0,roster:roster.length};}
  return {counts,samples,whlNames:directory('WHL').reduce((n,c)=>n+NS_WHL_OPENING.teams[c.name].length,0),history:testWorld.history.length,memorial:testWorld.national.length,saveBytes:JSON.stringify(testWorld).length,restore:JSON.parse(JSON.stringify(testWorld)).history.length===5};
 };
})();
