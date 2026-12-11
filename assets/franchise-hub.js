// Hub, statistics, season archive and history book. All statistics are generated in the game.
let nsStatsLeague='NHL',nsStatsKind='Skaters',nsStatsSort='Points',nsStatsClub='All',nsStatsScope='Season',nsHistoryTab='Champions',nsHistoryYear='Latest';
const NS_HUB_LINKS=[['Roster','▤','Roster & contracts'],['Lines','▦','Set your line combinations'],['Schedule','▧','Calendar and results'],['Standings','▥','League tables'],['Game centre','◉','Scores around the league'],['Scouting & draft','◎','Prospects and draft board'],['Trade centre','⇄','Trade and acquire players'],['Free agents','＋','Sign available players'],['Staff & strategy','⚙','Coaching and tactics'],['Jersey studio','◇','Uniforms and equipment'],['Development leagues','♜','Junior and college clubs'],['News network','◈','League news and interviews'],['Stats centre','▥','Leaders, splits and records'],['History book','★','Champions and career archive']];
function nsHubTile(p,icon,desc){return '<button class="ns-hub-tile" onclick="go(\''+p+'\')"><span class="ns-hub-icon">'+icon+'</span><span><b>'+esc(p)+'</b><small>'+esc(desc)+'</small></span><span class="ns-hub-arrow">›</span></button>'}
function nsHub(){
 let t=S.teams[S.team],d=nsDEnsure(S),rank=standings(S).findIndex(c=>c.id===S.team)+1,next=S.phase==='regular'?S.schedule[S.day]?.find(x=>x.includes(S.team)):null,opp=next?.find(x=>x!==S.team),o=opp===undefined?null:S.teams[opp],latest=recent().slice(0,4),lead=roster(S,S.team).filter(p=>p.pos!=='G').sort((a,b)=>(b.stats.g+b.stats.a)-(a.stats.g+a.stats.a)).slice(0,3),managed=NS_DEV_BY_KEY[d.managed];
 let buttons=S.phase==='regular'?btn('Sim next game','sim(1)','primary')+btn('Sim 7 games','sim(7)')+btn('Sim season','sim(84-S.day)'):S.phase==='playoffs'?btn('Sim next day','sim(1)','primary')+btn('Sim playoffs','sim(28)'):nextAction();
 return section('Franchise hub','Northstar Hockey GM · '+esc(yr())+' · '+esc(S.gm))+
 '<div class="ns-hub-hero" style="--club:'+esc(t.color)+'"><div class="ns-hub-hero-head"><span class="eyebrow">FRANCHISE HQ · '+esc(phaseName())+'</span><span class="ns-hub-chip">'+(S.day+1)+' / 84</span></div>'+
 (o?'<div class="ns-hub-match"><div>'+crest(t,true)+'<h2>'+esc(t.name)+'</h2><span>'+t.rec.w+'–'+t.rec.l+'–'+t.rec.otl+'</span></div><div class="ns-hub-vs"><small>NEXT GAME</small><b>'+(next[0]===S.team?'VS':'@')+'</b><small>'+esc(yr())+'</small></div><div>'+crest(o,true)+'<h2>'+esc(o.name)+'</h2><span>'+o.rec.w+'–'+o.rec.l+'–'+o.rec.otl+'</span></div></div>':'<div class="ns-hub-match"><div>'+crest(t,true)+'<h2>'+esc(t.name)+'</h2><span>'+esc(phaseName())+'</span></div><div><h2>'+esc(S.objective)+'</h2></div></div>')+
 '<div class="actions">'+buttons+'</div></div>'+
 '<div class="cards ns-hub-kpis">'+metric('League rank','#'+rank,t.rec.pts+' points')+metric('Cap space',money(capRoom(S,S.team)))+metric('Team overall',Math.round(strength(S,S.team).ovr))+metric('Board confidence',S.board+'%')+'</div>'+
 '<div class="ns-hub-section"><h2>Front office</h2><div class="ns-hub-grid">'+NS_HUB_LINKS.map(x=>nsHubTile(...x)).join('')+'</div></div>'+
 '<div class="grid2"><div class="card"><div class="section-title"><h2>Recent games</h2>'+btn('Full schedule',"go('Schedule')")+'</div>'+(latest.map(resultRow).join('')||'<p class="small">The season is about to begin.</p>')+'</div><div class="card"><div class="section-title"><h2>Club scoring leaders</h2>'+btn('Stats centre',"go('Stats centre')")+'</div>'+lead.map(p=>'<div class="split-stat"><button class="playerlink" onclick="playerModal('+p.id+')">'+esc(p.name)+'</button><b>'+(p.stats.g+p.stats.a)+' PTS</b></div>').join('')+'</div></div>'+
 '<div class="card ns-dev-hub"><div class="section-title"><h2>Development network</h2>'+btn('Open leagues',"go('Development leagues')",'primary')+'</div><p class="small">'+(managed?'Managing '+esc(managed.name)+' alongside your NHL franchise.':'Choose any junior or college club to manage alongside your NHL franchise.')+'</p><div class="ns-league-strip">'+NS_DEV_LEAGUES.map(l=>'<button onclick="nsHubLeague(\''+l+'\')"><b>'+esc(l)+'</b><small>'+NS_DEV_GROUPS[l].length+' clubs · Week '+d.leagues[l].week+'</small></button>').join('')+'</div></div>'+
 '<div class="card"><div class="section-title"><h2>News headlines</h2>'+btn('News network',"go('News network')")+'</div>'+S.news.slice(0,4).map(n=>'<div class="newsitem"><span class="tag">'+esc(n.type)+'</span><h3>'+esc(n.title)+'</h3><p>'+esc(n.body)+'</p></div>').join('')+'</div>';
}
function nsHubLeague(l){developmentLeague=l;devTeamIndex=0;nsDevTab='Club';go('Development leagues')}
const nsHubOldDashboard=dashboard;
dashboard=nsHub;
function nsPlayerStats(p,scope){
 const a=p.stats||{},c=scope==='Career'?(p.career||{}):{};let st={};for(const k of ['gp','g','a','w','sv','sa','ga','pm','shots'])st[k]=(Number(a[k])||0)+(Number(c[k])||0);return st;
}
function nsStatValue(s,k){if(k==='Points')return s.g+s.a;if(k==='Goals')return s.g;if(k==='Assists')return s.a;if(k==='Games')return s.gp;if(k==='Wins')return s.w;if(k==='Save %')return s.sa?s.sv/s.sa:-1;if(k==='Shots')return s.shots||0;if(k==='Plus/minus')return s.pm||0;return s.g+s.a}
function nsCollectStats(league,scope='Season'){
 if(league==='NHL'){
  let result=S.players.map(p=>({name:p.name,pos:p.pos,club:p.team===null?'Free agent':club(S,p.team),team:p.team,id:p.id,stats:nsPlayerStats(p,scope)})).filter(x=>scope==='Career'||x.team!==null);
  if(scope==='Career')for(const p of S.nsArchive?.retired||[])result.push(p);
  return result;
 }
 let d=nsDEnsure(S);return (NS_DEV_GROUPS[league]||[]).flatMap(c=>d.teams[c.key].roster.map(p=>{let st={...p.stats};if(scope==='Career')for(const prev of p.history||[])for(const key of ['gp','g','a','w','ga','sa','sv'])st[key]=(st[key]||0)+(prev[key]||0);return {name:p.name,pos:p.pos,club:c.name,team:c.key,stats:st,id:null}}));
}
function nsStatsChoose(l){nsStatsLeague=l;nsStatsClub='All';nsStatsSort=nsStatsKind==='Goalies'?'Wins':'Points';render()}
function nsStatsType(v){nsStatsKind=v;nsStatsSort=v==='Goalies'?'Wins':'Points';render()}
function nsStatsCentre(){
 let g=nsStatsKind==='Goalies',scope=nsStatsScope,all=nsCollectStats(nsStatsLeague,scope),clubs=nsStatsLeague==='NHL'?S.teams.map(t=>club(S,t.id)):NS_DEV_GROUPS[nsStatsLeague].map(c=>c.name),items=all.filter(p=>(g?p.pos==='G':p.pos!=='G')&&(nsStatsClub==='All'||p.club===nsStatsClub)&&p.stats.gp>0);
 if(nsStatsSort==='Save %')items=items.filter(p=>p.stats.sa>=20);
 items.sort((a,b)=>nsStatValue(b.stats,nsStatsSort)-nsStatValue(a.stats,nsStatsSort)||b.stats.gp-a.stats.gp||a.name.localeCompare(b.name));
 let sorted=items.slice(0,200),lead=sorted[0],statOptions=g?['Wins','Save %','Games']:nsStatsLeague==='NHL'&&scope==='Season'?['Points','Goals','Assists','Games','Shots','Plus/minus']:['Points','Goals','Assists','Games'];
 if(!statOptions.includes(nsStatsSort)){nsStatsSort=statOptions[0];return nsStatsCentre()}
 const title=nsStatsLeague+' '+nsStatsSort.toLowerCase()+' leader',v=lead?nsStatValue(lead.stats,nsStatsSort):null;
 return section('Stats centre','League-wide player statistics · simulated results, not live real-world records')+
 '<div class="pilltabs">'+['NHL',...NS_DEV_LEAGUES].map(l=>btn(l,"nsStatsChoose('"+l+"')",l===nsStatsLeague?'primary':'')).join('')+'</div>'+
 '<div class="cards">'+metric('Players with games',items.length)+metric(title,lead?esc(lead.name):'—',v===null?'No games played':nsStatsSort==='Save %'?(100*v).toFixed(1)+'%':String(v))+metric('Scope',scope)+metric('Season',esc(yr()))+'</div>'+
 '<div class="card"><div class="filters"><label>View <select onchange="nsStatsType(this.value)">'+opt(['Skaters','Goalies'],nsStatsKind)+'</select></label><label>Sort <select onchange="nsStatsSort=this.value;render()">'+opt(statOptions,nsStatsSort)+'</select></label><label>Scope <select onchange="nsStatsScope=this.value;render()">'+opt(['Season','Career'],scope)+'</select></label><label>Club <select onchange="nsStatsClub=this.value;render()">'+opt(['All',...clubs],nsStatsClub)+'</select></label></div>'+
 table(g?['#','Player','Club','GP','W','SA','SV','SV%']:['#','Player','Club','Pos','GP','G','A','PTS','PPG'],sorted.map((p,i)=>{let st=p.stats,name=p.id!==null&&p.id!==undefined?'<button class="playerlink" onclick="playerModal('+p.id+')">'+esc(p.name)+'</button>':esc(p.name);return '<tr><td>'+(i+1)+'</td><td><b>'+name+'</b></td><td>'+esc(p.club)+'</td>'+(g?'<td>'+st.gp+'</td><td>'+st.w+'</td><td>'+(st.sa||0)+'</td><td>'+(st.sv||0)+'</td><td>'+(st.sa?(100*st.sv/st.sa).toFixed(1)+'%':'—')+'</td>':'<td>'+p.pos+'</td><td>'+st.gp+'</td><td>'+st.g+'</td><td>'+st.a+'</td><td><b>'+(st.g+st.a)+'</b></td><td>'+((st.g+st.a)/Math.max(1,st.gp)).toFixed(2)+'</td>')+'</tr>'}))+ '<p class="small">Showing up to 200 players. Career totals include the simulated seasons retained in this save; some development careers and older saves have partial history.</p></div>';
}
function nsArchive(s){s.nsArchive??={seasons:[],retired:[]};return s.nsArchive}
function nsCaptureSeason(s,champ){
 let a=nsArchive(s);if(a.seasons.some(x=>x.year===s.year))return;
 let standingsRows=standings(s).map(t=>({id:t.id,...t.rec}));
 let top=(pos,k)=>s.players.filter(p=>pos==='G'?p.pos==='G'&&p.stats.sa>=100:p.pos!=='G'&&p.stats.gp>0).slice().sort((x,y)=>nsStatValue(y.stats,k)-nsStatValue(x.stats,k)).slice(0,15).map(p=>({name:p.name,team:p.team,pos:p.pos,...p.stats}));
 let d=s.development,dev=d?Object.fromEntries(NS_DEV_LEAGUES.map(l=>[l,d.leagues[l].champion||null])):{};
 a.seasons.unshift({year:s.year,champ,standings:standingsRows,leaders:{Points:top('S','Points'),Goals:top('S','Goals'),Assists:top('S','Assists'),Wins:top('G','Wins'),'Save %':top('G','Save %')},dev,memorial:d?.national.CHL?.champion||null});
 // Limit detailed snapshots to protect mobile local storage. The existing championship and GM history are retained separately.
 a.seasons=a.seasons.slice(0,12);
}
const nsHubOldFinish=finishSeason;
finishSeason=function(s,champ){nsCaptureSeason(s,champ);nsHubOldFinish(s,champ)};
const nsHubOldNext=nextSeason;
nextSeason=function(s){let before=s.players.map(p=>({id:p.id,name:p.name,pos:p.pos,club:p.team===null?'Free agent':club(s,p.team),team:p.team,stats:nsPlayerStats(p,'Career')}));let ok=nsHubOldNext(s);if(ok){let ids=new Set(s.players.map(p=>p.id)),a=nsArchive(s);for(const p of before)if(!ids.has(p.id)&&p.stats.gp>0)a.retired.push({...p,id:null});a.retired=a.retired.sort((x,y)=>(y.stats.g+y.stats.a)-(x.stats.g+x.stats.a)||y.stats.gp-x.stats.gp).slice(0,200)}return ok};
const nsHubOldUpgrade=upgradeCareer;
upgradeCareer=function(s){let v=nsHubOldUpgrade(s);nsArchive(v);return v};
function nsHistorySelect(t){nsHistoryTab=t;render()}
function nsHistoryBook(){
 let d=nsDEnsure(S),a=nsArchive(S),hist=S.history||[],tabs=['Champions','Franchise','Awards','Draft history','Season archive','Records'],view='';
 if(nsHistoryTab==='Champions'){
  view='<div class="card"><h2>Stanley Cup history</h2>'+table(['Season','Champion','Your franchise'],hist.map(h=>'<tr><td>'+h.year+'–'+String(h.year+1).slice(-2)+'</td><td>'+esc(S.teams[h.champ]?.city+' '+S.teams[h.champ]?.name)+'</td><td>'+esc(S.teams[h.team]?.name||'—')+'</td></tr>'))+'</div>';
  let dh=[...d.history];if(NS_DEV_LEAGUES.some(l=>d.leagues[l].champion))dh.unshift({year:d.year,champions:Object.fromEntries(NS_DEV_LEAGUES.map(l=>[l,d.leagues[l].champion])),memorial:d.national.CHL?.champion||null});
  view+='<div class="card"><h2>Junior and college champions</h2>'+table(['Season',...NS_DEV_LEAGUES,'Memorial Cup'],dh.map(h=>'<tr><td>'+h.year+'–'+String(h.year+1).slice(-2)+'</td>'+NS_DEV_LEAGUES.map(l=>'<td>'+esc(NS_DEV_BY_KEY[h.champions[l]]?.name||'—')+'</td>').join('')+'<td>'+esc(NS_DEV_BY_KEY[h.memorial]?.name||'—')+'</td></tr>'))+'</div>';
 }else if(nsHistoryTab==='Franchise'){
  view=nsLegacyHistoryPage();
 }else if(nsHistoryTab==='Awards'){
  view='<div class="card"><h2>Season awards</h2>'+table(['Season','Award','Player','Achievement'],hist.flatMap(h=>(h.awards||[]).map(x=>'<tr><td>'+h.year+'</td><td>'+esc(x.award)+'</td><td>'+esc(x.player)+'</td><td>'+esc(x.detail)+'</td></tr>')))+'</div>';
 }else if(nsHistoryTab==='Draft history'){
  view='<div class="card"><h2>Entry draft archive</h2>'+table(['Year','Pick','Round','Team','Player','Position','OVR'],S.draftLog.slice(0,400).map(x=>'<tr><td>'+x.year+'</td><td>'+x.pick+'</td><td>'+x.round+'</td><td>'+esc(S.teams[x.team]?.abbr||'—')+'</td><td>'+esc(x.name)+'</td><td>'+esc(x.pos)+'</td><td>'+x.ovr+'</td></tr>'))+'</div>';
 }else if(nsHistoryTab==='Season archive'){
  let snap=nsHistoryYear==='Latest'?a.seasons[0]:a.seasons.find(x=>String(x.year)===nsHistoryYear);
  view='<div class="card"><h2>Archived NHL seasons</h2><label>Season <select onchange="nsHistoryYear=this.value;render()">'+opt(['Latest',...a.seasons.map(x=>String(x.year))],nsHistoryYear)+'</select></label><p class="small">Detailed snapshots are recorded at season completion in this edition, up to 12 seasons.</p>'+(snap?table(['Club','GP','W','L','OTL','PTS'],snap.standings.map(t=>'<tr><td>'+esc(S.teams[t.id].city+' '+S.teams[t.id].name)+'</td><td>'+(t.gp??t.w+t.l+t.otl)+'</td><td>'+t.w+'</td><td>'+t.l+'</td><td>'+t.otl+'</td><td>'+t.pts+'</td></tr>')):'<p>No detailed archive has been recorded yet.</p>')+'</div>';
  if(snap)for(const [k,rows] of Object.entries(snap.leaders))view+='<div class="card"><h3>'+esc(k)+' leaders · '+snap.year+'</h3>'+table(['Player','Club',k],rows.map(p=>'<tr><td>'+esc(p.name)+'</td><td>'+esc(S.teams[p.team]?.abbr||'FA')+'</td><td>'+(k==='Save %'?(100*nsStatValue(p,k)).toFixed(1)+'%':nsStatValue(p,k))+'</td></tr>'))+'</div>';
 }else{
  let active=nsCollectStats('NHL','Career');
  view='<div class="grid2">'+['Points','Goals','Assists','Games','Wins'].map(k=>{let list=active.filter(p=>k==='Wins'?p.pos==='G':p.pos!=='G').filter(p=>p.stats.gp>0).sort((a,b)=>nsStatValue(b.stats,k)-nsStatValue(a.stats,k)).slice(0,10);return '<div class="card"><h2>Career '+esc(k.toLowerCase())+'</h2>'+table(['Player',k],list.map(p=>'<tr><td>'+esc(p.name)+'</td><td>'+nsStatValue(p.stats,k)+'</td></tr>'))+'</div>'}).join('')+'</div><p class="small">Records reflect your simulated career. Retired-player archive is limited to 200 entries.</p>';
 }
 return section('History book','A living archive of your franchise, league champions, awards and records')+'<div class="cards">'+metric('Seasons completed',hist.length)+metric('Stanley Cups',hist.filter(h=>h.champ===h.team).length)+metric('Development titles',d.history.filter(h=>h.memorial).length)+metric('Draft selections',S.draftLog.length)+'</div><div class="pilltabs">'+tabs.map(t=>btn(t,"nsHistorySelect('"+t+"')",t===nsHistoryTab?'primary':'')).join('')+'</div><div class="ns-history-stack">'+view+'</div>';
}
const nsLegacyHistoryPage=historyPage;
historyPage=nsHistoryBook;
statsPage=nsStatsCentre;
nav.push(['Stats centre','▥'],['History book','★']);
