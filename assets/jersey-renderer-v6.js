// Updated jersey template renderer, editable replica-inspired designs. Reference photos remain authoritative.
const NS_PRIMARY_PLAYER={EDM:['MCDAVID',97],CGY:['HUBERDEAU',10],VAN:['PETTERSSON',40],SEA:['BENIERS',10],SJS:['CELEBRINI',71],LAK:['BYFIELD',55],ANA:['CARLSSON',91],VGK:['EICHEL',9],WPG:['HELLEBUYCK',37],COL:['MACKINNON',29],DAL:['ROBERTSON',21],MIN:['KAPRIZOV',97],CHI:['BEDARD',98],STL:['THOMAS',18],NSH:['FORSBERG',9],UTA:['KELLER',9],TOR:['MATTHEWS',34],MTL:['SUZUKI',14],OTT:['TKACHUK',7],BOS:['PASTRNAK',88],BUF:['DAHLIN',26],DET:['LARKIN',71],TBL:['KUCHEROV',86],FLA:['BARKOV',16],NYR:['FOX',23],NYI:['BARZAL',13],NJD:['HUGHES',86],PHI:['MICHKOV',39],PIT:['CROSBY',87],WSH:['OVECHKIN',8],CAR:['AHO',20],CBJ:['WERENSKI',8]};
const nsPreviousKit=defaultKit;
function nsJerseyPreset(i,slot){
 let old=nsPreviousKit(i,slot),abbr=TEAM_DATA[i][2],p=NS_PRIMARY_PLAYER[abbr]||['PLAYER',97],k={...old,name:p[0],number:p[1],captain:'None'};
 if(slot==='Home'||slot==='Away'){
  k={...k,presetRevision:3};
  if(abbr==='TOR')Object.assign(k,{shoulder:'None',shoulderColor:k.base,clubLayout:{...k.clubLayout,arm:'s8 b7 s8',hem:'s10'},neckColor:k.stripe});
  if(abbr==='DET')Object.assign(k,{shoulder:slot==='Away'?'Half sleeve':'None',clubLayout:{...k.clubLayout,arm:slot==='Away'?'s24':'s12',hem:'s12'}});
  return k;
 }
 if(slot==='Hometown Remix'){
  const [bb,ss,tt,aa,arm,hem,shoulder,mark,hemText,motif]=REMIX_UNIFORMS[abbr],b='#'+bb,s='#'+ss,t='#'+tt,a='#'+aa;
  const light=parseInt(bb.slice(0,2),16)*.299+parseInt(bb.slice(2,4),16)*.587+parseInt(bb.slice(4,6),16)*.114>155;
  let gear=abbr==='TOR'?'#080b52':b;
  return {...k,base:b,stripe:s,trim:t,accentColor:a,pattern:'Club pattern',clubLayout:{arm,hem,shape:abbr==='COL'?'peak':'straight',chest:'',edition:'2026-27',remix:true,mark},crest:'Remix crest',word:TEAM_DATA[i][0],shoulder,shoulderColor:shoulder==='None'?b:s,sleeveColor:b,cuffColor:b,neck:'Round',neckColor:abbr==='TOR'?s:t,numberColor:abbr==='TOR'?s:light?s:t,outlineColor:abbr==='TOR'?'#ffffff':light?t:s,font:'Block',hemText,motif,helmet:gear,pants:gear,socks:b,gloves:gear,hemStripe:!!hem,shoulderPatch:'None',texture:'Fabric',presetRevision:3};
 }
 if(slot==='Alternate'&&abbr==='TOR')return {...k,base:'#ffffff',stripe:'#167747',trim:'#167747',accentColor:'#ffffff',shoulder:'None',sleeveColor:'#ffffff',cuffColor:'#ffffff',neckColor:'#167747',numberColor:'#167747',outlineColor:'#ffffff',pattern:'Club pattern',clubLayout:{arm:'s11 b7 s11',hem:'s12',shape:'straight'},crest:'City wordmark',word:'ST. PATS',shoulderPatch:'None',helmet:'#167747',pants:'#167747',socks:'#ffffff',gloves:'#167747',presetRevision:3};
 return {...k,presetRevision:3};
}
defaultKit=nsJerseyPreset;
function nsJerseyMigrate(state){
 if(state.jerseyStudioRevision===3)return state;
 const structural=['base','stripe','trim','pattern','shoulder','shoulderColor','sleeveColor','cuffColor','neck','neckColor','numberColor','outlineColor','font','crest','word','motif','helmet','pants','socks','gloves','hemText','shoulderPatch','stripeWidth','hemStripe','texture','customLogo'];
 for(const [id,kits] of Object.entries(state.uniforms||{})){
  let i=Number(id);if(!TEAM_DATA[i]||!kits)continue;
  for(const slot of ['Home','Away','Alternate','Hometown Remix']){
   let k=kits[slot];if(!k||k.presetRevision===3)continue;
   const next=defaultKit(i,slot),prior=nsPreviousKit(i,slot),legacy=legacyDefaultKit(i,slot);
   const matches=p=>structural.every(key=>k[key]===p[key]||(key==='crest'&&k[key]==='Team initials'&&p[key]==='Team logo')||(key==='shoulderPatch'&&k[key]==='Initials'&&p[key]==='Team logo'));
   if(matches(prior)||matches(legacy)){kits[slot]={...next,name:k.name==='CAPTAIN'?next.name:k.name,number:k.name==='CAPTAIN'&&k.number===97?next.number:k.number,captain:k.captain==='C'&&k.name==='CAPTAIN'?'None':k.captain,sleeveNumber:k.sleeveNumber};}
  }
 }
 // Upgrade untouched pre-expansion junior/college defaults, but preserve any explicitly edited kits.
 for(const [key,kits] of Object.entries(state.devUniforms||{})){
  let c=NS_DEV_BY_KEY[key];if(!c||!kits)continue;
  for(const slot of ['Home','Away','Alternate']){let k=kits[slot];if(!k||k.devRevision)continue;let a=slot==='Away',base=a?'#f5f5f5':c.base;
   if(k.base===base&&k.stripe===(a?c.base:c.stripe)&&k.crest==='City wordmark'&&k.pattern==='Double'&&k.name==='PROSPECT'&&k.number===19&&!k.customLogo)kits[slot]=nsDDefaultKit(c,slot);
  }
 }
 state.jerseyStudioRevision=3;return state;
}
const nsJerseyUpgrade=upgradeCareer;
upgradeCareer=function(s){return nsJerseyMigrate(nsJerseyUpgrade(s))};
if(!J_OPTIONS.crest.includes('Remix crest'))J_OPTIONS.crest.unshift('Remix crest');
const NS_BLOCK_NUM={
'0':'M7 0H29L36 7V49L29 56H7L0 49V7ZM11 11V45H25V11Z',
'1':'M11 0H24V45H34V56H2V45H12V13L3 18V7Z',
'2':'M7 0H29L36 7V25L11 42V45H36V56H0V36L25 19V11H11V19H0V7Z',
'3':'M0 0H29L36 7V23L30 28L36 33V49L29 56H0V45H25V34H9V23H25V11H0Z',
'4':'M0 0H11V25H24V0H35V56H24V36H0Z',
'5':'M0 0H36V11H11V23H29L36 30V49L29 56H0V45H25V34H0Z',
'6':'M7 0H36V11H11V23H29L36 30V49L29 56H7L0 49V7ZM11 34V45H25V34Z',
'7':'M0 0H36V11L17 56H5L24 11H0Z',
'8':'M7 0H29L36 7V22L30 28L36 34V49L29 56H7L0 49V34L6 28L0 22V7ZM11 11V22H25V11ZM11 34V45H25V34Z',
'9':'M7 0H29L36 7V49L29 56H0V45H25V33H7L0 26V7ZM11 11V22H25V11Z'};
function nsJerseyNumber(value,x,y,h,fill,outline){
 let digits=String(Math.max(0,Math.min(99,Math.round(Number(value)||0)))).split(''),scale=h/56,width=(digits.length*36+(digits.length-1)*5)*scale;
 return '<g transform="translate('+(x-width/2)+' '+y+') scale('+scale+')" fill="'+fill+'" stroke="'+outline+'" stroke-width="1.4" stroke-linejoin="round" paint-order="stroke fill" fill-rule="evenodd">'+digits.map((d,i)=>'<path d="'+NS_BLOCK_NUM[d]+'" transform="translate('+(i*41)+' 0)"/>').join('')+'</g>';
}
// Simplified silhouette traced from the user's Toronto 1927-style leaf reference; not the standard Leafs crest.
const NS_TOR_LEAF='M27,3L27,6L26,7L25,6L25,13L24,14L20,12L19,13L20,17L22,19L21,21L22,22L22,24L21,25L20,25L17,22L17,21L12,17L9,17L8,16L3,17L4,22L7,25L6,26L4,26L6,28L5,29L7,31L6,32L14,39L13,41L11,41L9,43L9,44L4,48L4,51L7,52L8,54L13,54L14,55L15,54L18,54L21,52L23,56L27,56L29,54L30,55L30,59L29,61L32,61L32,55L33,54L37,55L38,54L42,54L43,53L47,55L50,55L55,52L55,50L53,48L53,44L51,43L49,39L47,39L45,37L48,35L50,35L57,27L57,24L59,22L58,20L59,18L55,18L54,19L51,18L49,20L48,19L44,23L42,24L40,22L40,21L41,20L41,18L43,16L43,11L41,9L40,9L39,7L37,8L37,10L36,11L34,7L33,7L29,3Z';
function nsJerseyRemix(k,t,col,txt){
 let type=k.clubLayout?.mark||REMIX_UNIFORMS[t.abbr]?.[7]||'club',n=col.n,s=col.s,tr=col.tr,a=col.a,b=col.b;
 const mark=(x=98,y=65,w=104,h=104)=>logoImage(t,b,x,y,w,h,txt(150,120,t.abbr,24));
 const label=(word,y=127,size=26,color=n)=>'<text x="150" y="'+y+'" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="900" font-size="'+size+'" fill="'+color+'" stroke="'+col.o+'" stroke-width=".6" paint-order="stroke fill">'+esc(word)+'</text>';
 if(type==='leaf'){
  let letters=(k.word||'TORONTO').toUpperCase().slice(0,12).split(''),half=(letters.length-1)/2;
  return '<g transform="translate(112 62) scale(1.22)" fill="'+s+'"><path d="'+NS_TOR_LEAF+'"/><path d="M31 59L30 16M30 42L12 24M30 42L51 23M30 48L13 48M31 48L48 47" fill="none" stroke="'+b+'" stroke-opacity=".12" stroke-width=".7"/></g>'+letters.map((ch,i)=>{let q=(i-half)/Math.max(1,half),x=150+(i-half)*13,y=150+9*(1-q*q);return '<text x="'+x+'" y="'+y+'" transform="rotate('+(-q*22)+' '+x+' '+y+')" font-family="Arial,Helvetica,sans-serif" font-weight="900" font-size="16" fill="'+s+'" text-anchor="middle">'+esc(ch)+'</text>'}).join('');
 }
 if(type==='bruins')return '<g transform="rotate(-6 150 114)">'+label('BRUINS',123,28,tr)+'</g>';
 if(type==='kings')return label('KINGS',105,33,tr)+'<path d="M113 116L124 136 150 119 176 136 187 116 181 151H119Z" fill="none" stroke="'+tr+'" stroke-width="4"/>';
 if(type==='newyork')return 'NEW YORK'.replace(' ','').split('').map((ch,i)=>txt(100+i*16,89+i*10,ch,23)).join('');
 if(type==='tusk')return '<path d="M104 78H128V123Q128 145 150 145Q172 145 172 123V78H196V122Q196 171 150 171Q104 171 104 122Z" fill="'+s+'" stroke="'+tr+'" stroke-width="4"/><path d="M104 125Q111 160 133 172L122 139M196 125Q189 160 167 172L178 139" fill="'+tr+'"/>';
 if(type==='anchor')return '<g stroke="'+tr+'" stroke-width="8" fill="none" stroke-linecap="round"><circle cx="150" cy="80" r="10"/><path d="M150 90V155M125 104H175M109 132Q114 159 150 165Q186 159 191 132M109 132L101 143M109 132L121 139M191 132L199 143M191 132L179 139"/></g>';
 if(type==='sj')return '<g transform="skewX(-9) translate(16 0)">'+label('SJ',135,61,s)+'</g>';
 if(type==='hockeytown')return mark(112,66,76,76)+label('HOCKEYTOWN',155,15,s);
 if(type==='tonal'||type==='gold')return mark().replace(/fill="#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})"/g,m=>{let v=m.slice(7,-1);if(v.length===3)v=v.split('').map(x=>x+x).join('');let lum=parseInt(v.slice(0,2),16)*.299+parseInt(v.slice(2,4),16)*.587+parseInt(v.slice(4,6),16)*.114;return 'fill="'+(type==='gold'?(lum>150?tr:lum>65?s:b):(lum>150?tr:lum>65?a:b))+'"';});
 // Keep a recognizable team mark rather than inventing an unverified exact special crest.
 return mark();
}
function nsDevelopmentCrest(t,x,y,w,h,fallback){
 if(!t.devKey)return fallback;
 let c=NS_DEV_BY_KEY[t.devKey],url=c?.logo,backup=c?.logoBackup;if(!url)return fallback;
 let code="this.setAttribute('visibility','hidden')";
 if(backup)code="if(!this.dataset.retry){this.dataset.retry='1';this.setAttribute('href',this.dataset.backup)}else{this.setAttribute('visibility','hidden')}";
 return '<g>'+fallback+'<image href="'+esc(url)+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMid meet" data-backup="'+esc(backup||'')+'" onload="this.previousElementSibling.setAttribute(\'visibility\',\'hidden\')" onerror="'+code+'"/></g>';
}
function nsJerseyWord(word,y,col,o,font,max=155,arch=false){
 let chars=String(word||'').toUpperCase().slice(0,20),size=Math.min(28,max/(Math.max(4,chars.length)*.65)),step=Math.min(15,max/Math.max(1,chars.length));
 if(!arch)return '<text x="150" y="'+y+'" fill="'+col+'" stroke="'+o+'" stroke-width=".7" paint-order="stroke fill" font-size="'+size+'" font-weight="900" font-family="'+font+'" text-anchor="middle">'+esc(chars)+'</text>';
 return chars.split('').map((ch,i)=>{let q=(i-(chars.length-1)/2)/Math.max(1,(chars.length-1)/2),x=150+(i-(chars.length-1)/2)*step,yy=y-10*(1-q*q);return '<text x="'+x+'" y="'+yy+'" transform="rotate('+(q*15)+' '+x+' '+yy+')" fill="'+col+'" stroke="'+o+'" stroke-width=".7" paint-order="stroke fill" font-size="'+size+'" font-weight="900" font-family="'+font+'" text-anchor="middle">'+esc(ch)+'</text>'}).join('');
}
const nsLegacyJerseyRenderer=jerseySVG;
jerseySVG=function(k,t,back=false,uid='f'){
 const c=(v,f='#ffffff')=>/^#[0-9a-f]{6}$/i.test(v||'')?v:f;
 const b=c(k.base),s=c(k.stripe),tr=c(k.trim),a=c(k.accentColor,tr),sh=c(k.shoulderColor,b),sl=c(k.sleeveColor,b),nc=c(k.neckColor,s),cu=c(k.cuffColor,b),n=c(k.numberColor),o=c(k.outlineColor,b),w=Math.max(4,Math.min(25,Number(k.stripeWidth)||13));
 const col={b,s,tr,a,sh,n,o},palette={b,s,t:tr,a},layout=k.clubLayout||{},club=k.pattern==='Club pattern';
 const font=({'Block':'Arial,Helvetica,sans-serif','Varsity':'Georgia,serif','Modern':'Arial,sans-serif','Serif':'Georgia,serif','Slanted':'Arial,Helvetica,sans-serif'})[k.font]||'Arial,sans-serif';
 const txt=(x,y,v,size,extra='')=>'<text x="'+x+'" y="'+y+'" fill="'+n+'" stroke="'+o+'" stroke-width="'+(size>30?1.2:.5)+'" paint-order="stroke fill" font-family="'+font+'" font-size="'+size+'" font-weight="900" '+(k.font==='Slanted'?'font-style="italic" ':'')+'text-anchor="middle" '+extra+'>'+esc(v)+'</text>';
 const num=(v,x,y,h)=>k.font==='Block'?nsJerseyNumber(v,x,y,h,n,o):txt(x,y+h*.88,String(v),h*1.18);
 const body='M90 37L126 19Q150 31 174 19L210 37Q223 57 222 109L222 237Q150 253 78 237L78 109Q77 57 90 37Z';
 const sleeve='M-25 0Q0 -10 25 0L28 108Q0 116 -28 108Z';
 const defs='<defs><clipPath id="b-'+uid+'"><path d="'+body+'"/></clipPath><clipPath id="a-'+uid+'"><path d="'+sleeve+'"/></clipPath><linearGradient id="fabric-'+uid+'"><stop stop-color="#000" stop-opacity=".14"/><stop offset=".23" stop-color="#fff" stop-opacity=".09"/><stop offset=".5" stop-color="#fff" stop-opacity=".025"/><stop offset=".78" stop-color="#000" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".17"/></linearGradient><linearGradient id="mix-'+uid+'" x1="0" y1="0" x2="0" y2="1"><stop stop-color="'+s+'"/><stop offset="1" stop-color="'+tr+'"/></linearGradient><pattern id="mesh-'+uid+'" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".4" fill="#000" opacity=".15"/></pattern></defs>';
 const scale=Math.max(.55,Math.min(1.5,w/13));
 const parse=spec=>String(spec||'').split(/\s+/).map(x=>/^([bsta])(\d{1,2})$/.exec(x)).filter(Boolean).map(m=>({color:palette[m[1]],height:Number(m[2])*scale}));
 const specFor=part=>{if(club)return layout[part]||'';switch(k.pattern){case 'None':return '';case 'Single':return 's18';case 'Double':return 's8 b5 s8';case 'Thin':return 't3 s6 t3';case 'Six stripes':return 's3 b2 s3 b2 s3 b2 s3 b2 s3 b2 s3';default:return 't4 s14 t4';}};
 function stripes(part){
  let rows=parse(specFor(part)),total=rows.reduce((z,r)=>z+r.height,0),y=part==='arm'?65-total/2:245-total,art='';
  if(k.pattern==='Gradient'||(club&&layout.remix&&t.abbr==='WPG'))return part==='arm'?'<rect x="-35" y="45" width="70" height="40" fill="url(#mix-'+uid+')"/>':'<rect x="70" y="220" width="160" height="32" fill="url(#mix-'+uid+')"/>';
  for(const r of rows){const h=r.height;
   if(part==='arm'){
    let d=(k.pattern==='Chevron'||(club&&layout.remix&&['ANA','UTA','NJD'].includes(t.abbr)))?'M-35 '+(y-9)+'L0 '+(y+8)+' 35 '+(y-9):k.pattern==='Teeth'||(club&&layout.remix&&t.abbr==='SJS')?'M-35 '+y+'L-24 '+(y+7)+' -13 '+y+' 0 '+(y+7)+' 13 '+y+' 24 '+(y+7)+' 35 '+y:k.pattern==='Wave'||(club&&layout.remix&&['NYI','STL'].includes(t.abbr))?'M-35 '+y+'Q-15 '+(y-10)+' 0 '+y+'T35 '+y:'';
    art+=d?'<path d="'+d+'" stroke="'+r.color+'" stroke-width="'+h+'" fill="none" stroke-linejoin="round"/>':'<rect x="-35" y="'+y+'" width="70" height="'+h+'" fill="'+r.color+'"/>';
   }else{
    const d=club&&layout.shape==='peak'?'M70 '+y+'L105 '+(y-12)+' 145 '+(y+1)+' 187 '+(y-12)+' 230 '+y:'M70 '+(y-3)+'Q150 '+(y+13)+' 230 '+(y-3);
    art+='<path d="'+d+'" fill="none" stroke="'+r.color+'" stroke-width="'+h+'" transform="translate(0 '+h/2+')"/>';
   }y+=h;
  }return art;
 }
 function arm(right){
  const x=right?207:93,angle=right?-44:44;
  const panel=k.shoulder==='Half sleeve'||k.shoulder==='Raglan'||(club&&layout.sleeve==='panel')?'<rect x="-35" y="-10" width="70" height="'+(k.shoulder==='Half sleeve'?57:40)+'" fill="'+sh+'"/>':'';
  const digits=k.sleeveNumber?num(k.number??97,0,16,18):'';
  return '<g transform="translate('+x+' 45) rotate('+angle+')"><g clip-path="url(#a-'+uid+')"><path d="'+sleeve+'" fill="'+sl+'"/>'+panel+stripes('arm')+'<path d="M-35 105H35V116H-35Z" fill="'+cu+'"/>'+(k.texture!=='Flat'?'<path d="'+sleeve+'" fill="url(#'+(k.texture==='Mesh'?'mesh-':'fabric-')+uid+')"/>':'')+digits+'</g><path d="'+sleeve+'" fill="none" stroke="#768493" stroke-opacity=".55" stroke-width=".7"/><path d="M-25 105Q0 111 25 105" fill="none" stroke="#000" stroke-opacity=".15" stroke-width=".8"/></g>';
 }
 let shoulder=k.shoulder==='Yoke'?'<path d="M75 18H225V61Q198 78 174 52L150 45 126 52Q102 78 75 61Z" fill="'+sh+'"/>':k.shoulder==='Raglan'?'<path d="M76 18H126L104 66 78 111Z M224 18H174L196 66 222 111Z" fill="'+sh+'"/>':'';
 let chestBand='';
 if((club&&['habs','panthers','wild'].includes(layout.chest))||k.pattern==='Chest band'){let yy=layout.chest==='panthers'?101:91,hh=layout.chest==='panthers'?32:44;chestBand='<rect x="75" y="'+yy+'" width="150" height="'+hh+'" fill="'+s+'"/><path d="M75 '+yy+'H225M75 '+(yy+hh)+'H225" stroke="'+tr+'" stroke-width="3"/>';}
 let art='',word=String(k.word||t.abbr).toUpperCase().slice(0,18);
 if(back){
  let name=String(k.name||'PLAYER').toUpperCase().slice(0,18),fs=Math.min(17,130/Math.max(1,name.length)*1.6),np=club&&layout.nameplate;
  if(np&&palette[np])art+='<rect x="85" y="60" width="130" height="23" rx="1" fill="'+palette[np]+'"/>';
  art+=txt(150,77,name,fs).replace('fill="'+n+'"','fill="'+(np?palette[layout.nameColor]||n:n)+'"');art+=num(k.number??97,150,88,88);
 }else{
  if(k.crest==='Remix crest')art=nsJerseyRemix(k,t,col,txt);
  else if(k.crest==='Development logo'||(t.devKey&&k.crest==='Team logo'))art=nsDevelopmentCrest(t,98,62,104,108,'<g>'+nsJerseyWord(t.name,128,n,o,font,143)+'</g>');
  else if(k.crest==='School wordmark')art=nsJerseyWord(word,110,n,o,font,134,true)+(k.sleeveNumber?num(k.number??19,150,126,45):'');
  else if(k.crest==='Team logo')art=logoImage(t,b,98,64,104,105,txt(150,125,t.abbr,25));
  else if(k.crest==='Custom logo'&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(k.customLogo||''))art='<image href="'+k.customLogo+'" x="98" y="64" width="104" height="105" preserveAspectRatio="xMidYMid meet"/>';
  else if(k.crest==='Diagonal wordmark'||k.crest==='Stair-step wordmark'){const letters=word.replace(/\s/g,'').split(''),dx=Math.min(27,104/Math.max(1,letters.length-1));art=letters.map((ch,i)=>txt(150+(i-(letters.length-1)/2)*dx,93+i*Math.min(17,65/Math.max(1,letters.length-1)),Math.min(33,dx*1.5))).join('');}
  else if(k.crest==='City wordmark')art=nsJerseyWord(word,119,n,o,font,143)+(word==='ST. PATS'?'':txt(150,143,t.name.toUpperCase(),Math.min(13,145/Math.max(1,t.name.length))));
  else if(k.crest==='Shield')art='<path d="M104 80L150 67 196 80V126Q190 151 150 170Q110 151 104 126Z" fill="'+s+'" stroke="'+tr+'" stroke-width="3"/>'+txt(150,126,word,23);
  else if(k.crest==='Circle')art='<circle cx="150" cy="119" r="45" fill="'+s+'" stroke="'+tr+'" stroke-width="3"/>'+txt(150,126,word,23);
  else if(k.crest==='Star')art='<path d="M150 70L164 103 201 106 174 130 183 165 150 145 117 165 126 130 99 106 136 103Z" fill="'+s+'" stroke="'+tr+'" stroke-width="3"/>'+txt(150,126,word,20);
  else if(k.crest!=='Blank')art=nsJerseyWord(word,130,n,o,font,132);
  if(k.captain!=='None')art+=txt(202,72,k.captain,14);
 }
 if(k.shoulderPatch==='Team logo'){if(t.devKey)art+=nsDevelopmentCrest(t,86,39,22,21,'<g/>')+nsDevelopmentCrest(t,192,39,22,21,'<g/>');else art+=logoImage(t,b,86,39,22,21,'')+logoImage(t,b,192,39,22,21,'')}
 else if(k.shoulderPatch!=='None')art+=txt(97,54,k.shoulderPatch==='Stars'?'✦':t.abbr,9)+txt(203,54,k.shoulderPatch==='Stars'?'✦':t.abbr,9);
 if(k.hemText&&!back)art+='<text x="150" y="241" font-family="Arial,sans-serif" font-weight="700" font-size="6.2" fill="'+(layout.remix&&t.abbr==='TOR'?tr:n)+'" text-anchor="middle">'+esc(k.hemText.toUpperCase().slice(0,24))+'</text>';
 let motif='';if(k.motif!=='None'&&!(layout.remix&&t.abbr==='TOR')){const glyph=({'Stars':'✦','Fleur-de-lis':'⚜','Diamonds':'◆','Warning bars':'╱','Lightning':'ϟ','Leaf veins':'❧','Oak leaves':'✿','Western scroll':'❦','Gothic arches':'∩','Brickwork':'▤','Hockeytown':'★','Liberty':'✦','Liberty bell':'◈','Halftone':'·','Pinstripes':'│','Angular flames':'⌃','Marble':'≈','Sunrise':'☀'})[k.motif];if(glyph)motif=Array.from({length:7},(_,i)=>'<text x="'+(90+i*20)+'" y="224" fill="'+tr+'" font-size="10" opacity=".5" text-anchor="middle">'+glyph+'</text>').join('');else motif='<g opacity=".24" stroke="'+tr+'" fill="none" stroke-width="1.5"><path d="M78 220Q104 202 132 220T190 220T224 220"/></g>'}
 let neck=k.neck==='Round'?'<path d="M125 19Q150 48 175 19" fill="#17202c" stroke="'+nc+'" stroke-width="7"/>':'<path d="M126 19L150 43 174 19" fill="#17202c" stroke="'+nc+'" stroke-width="6"/>';
 if(k.neck==='Lace-up')neck+='<path d="M144 29L156 36M156 29L144 36M144 36L156 43M156 36L144 43" stroke="#e9eef4" stroke-width="1.3"/>';
 if(layout.remix&&t.abbr==='TOR')neck+='<path d="M130 21Q150 40 170 21" fill="none" stroke="'+tr+'" stroke-width="1.8"/>';
 return '<svg class="jersey-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 260" role="img" aria-label="'+(back?'Back':'Front')+' uniform preview">'+defs+arm(false)+arm(true)+'<g clip-path="url(#b-'+uid+')"><path d="'+body+'" fill="'+b+'"/>'+shoulder+chestBand+(k.hemStripe?stripes('hem'):'')+motif+(k.texture!=='Flat'?'<path d="'+body+'" fill="url(#'+(k.texture==='Mesh'?'mesh-':'fabric-')+uid+')"/>':'')+art+neck+'<path d="M89 40Q80 70 83 108M211 40Q220 70 217 108M80 235Q150 249 220 235" fill="none" stroke="#000" stroke-opacity=".13" stroke-width=".8"/></g><path d="'+body+'" fill="none" stroke="#768493" stroke-opacity=".55" stroke-width=".8"/></svg>';
};
