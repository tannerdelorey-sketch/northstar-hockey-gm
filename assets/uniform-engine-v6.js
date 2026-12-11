(function installNorthstarUniforms(){
 const oldKit=defaultKit,oldUpgrade=upgradeCareer,oldJerseyPage=jerseyPage,oldRefresh=refreshJersey,oldEdit=editJersey;
 const sample={EDM:['MCDAVID',97],CGY:['HUBERDEAU',10],VAN:['PETTERSSON',40],SEA:['BENIERS',10],SJS:['CELEBRINI',71],LAK:['BYFIELD',55],ANA:['CARLSSON',91],VGK:['EICHEL',9],WPG:['HELLEBUYCK',37],COL:['MACKINNON',29],DAL:['ROBERTSON',21],MIN:['KAPRIZOV',97],CHI:['BEDARD',98],STL:['THOMAS',18],NSH:['FORSBERG',9],UTA:['KELLER',9],TOR:['MATTHEWS',34],MTL:['SUZUKI',14],OTT:['TKACHUK',7],BOS:['PASTRNAK',88],BUF:['DAHLIN',26],DET:['LARKIN',71],TBL:['KUCHEROV',86],FLA:['BARKOV',16],NYR:['FOX',23],NYI:['BARZAL',13],NJD:['HUGHES',86],PHI:['MICHKOV',39],PIT:['CROSBY',87],WSH:['OVECHKIN',8],CAR:['AHO',20],CBJ:['WERENSKI',8]};
 const validColor=(v,f='#ffffff')=>/^#[0-9a-f]{6}$/i.test(v||'')?v:f;
 const light=v=>{let a=validColor(v).slice(1).match(/../g).map(x=>parseInt(x,16));return a[0]*.299+a[1]*.587+a[2]*.114>155};
 if(!J_OPTIONS.crest.includes('Remix crest'))J_OPTIONS.crest.unshift('Remix crest');
 defaultKit=function(i,slot){
  const abbr=TEAM_DATA[i][2],k=oldKit(i,slot),p=sample[abbr]||['PLAYER',97];
  const sampleFields={name:p[0],number:p[1],captain:'None'};
  if(slot==='Hometown Remix'){
   const [b,s,t,a,arm,hem,shoulder,mark,hemText,motif]=REMIX_UNIFORMS[abbr];
   let base='#'+b,stripe='#'+s,trim='#'+t,accentColor='#'+a,gear=abbr==='TOR'?stripe:base;
   return {...k,...sampleFields,base,stripe,trim,accentColor,pattern:'Club pattern',clubLayout:{arm,hem,shape:abbr==='COL'?'peak':'straight',chest:'',remix:true,mark},crest:'Remix crest',word:TEAM_DATA[i][0].toUpperCase(),shoulder,shoulderColor:shoulder==='None'?base:stripe,sleeveColor:base,cuffColor:base,neck:'Round',neckColor:abbr==='TOR'?stripe:trim,numberColor:abbr==='TOR'?stripe:light(base)?stripe:trim,outlineColor:abbr==='TOR'?'#ffffff':light(base)?trim:stripe,helmet:gear,pants:gear,socks:base,gloves:gear,hemText,motif,hemStripe:!!hem,shoulderPatch:'None',texture:'Fabric',presetRevision:3};
  }
  if(slot==='Home'||slot==='Away'){
   let out={...k,...sampleFields,presetRevision:3};
   if(abbr==='TOR')Object.assign(out,{shoulder:'None',shoulderColor:k.base,clubLayout:{...k.clubLayout,arm:'s8 b7 s8',hem:'s10'},neckColor:k.stripe});
   return out;
  }
  return {...k,...sampleFields};
 };
 upgradeCareer=function(state){
  state=oldUpgrade(state);if(state.nsUniformRevision===3)return state;
  let keys=['base','stripe','trim','accentColor','pattern','shoulder','shoulderColor','sleeveColor','cuffColor','neck','neckColor','numberColor','outlineColor','font','crest','word','motif','helmet','pants','socks','gloves','hemText','shoulderPatch','stripeWidth','hemStripe','texture','customLogo','clubLayout'];
  for(let [id,kits] of Object.entries(state.uniforms||{})){
   let i=Number(id);if(!Number.isInteger(i)||!TEAM_DATA[i]||!kits)continue;
   for(let slot of ['Home','Away','Hometown Remix']){
    let k=kits[slot];if(!k||k.presetRevision===3)continue;let prior=oldKit(i,slot),legacy=legacyDefaultKit(i,slot),next=defaultKit(i,slot);
    let same=p=>keys.every(key=>JSON.stringify(k[key]??null)===JSON.stringify(p[key]??null)||(key==='accentColor'&&k[key]===k.trim&&p[key]===undefined)||(key==='shoulderPatch'&&k[key]==='Initials'&&p[key]==='Team logo')||(key==='crest'&&k[key]==='Team initials'&&p[key]==='Team logo'));
    if(same(prior)||same(legacy))kits[slot]={...next,name:k.name==='CAPTAIN'?next.name:k.name,number:k.name==='CAPTAIN'&&k.number===97?next.number:k.number,captain:k.name==='CAPTAIN'&&k.captain==='C'?'None':k.captain,sleeveNumber:k.sleeveNumber};
   }
  }state.nsUniformRevision=3;return state;
 };
 const digits={
  0:'M7 0H29L36 7V49L29 56H7L0 49V7ZM11 11V45H25V11Z',1:'M11 0H24V45H34V56H2V45H12V13L3 18V7Z',2:'M7 0H29L36 7V25L11 42V45H36V56H0V36L25 19V11H11V19H0V7Z',3:'M0 0H29L36 7V23L30 28L36 33V49L29 56H0V45H25V34H9V23H25V11H0Z',4:'M0 0H11V25H24V0H35V56H24V36H0Z',5:'M0 0H36V11H11V23H29L36 30V49L29 56H0V45H25V34H0Z',6:'M7 0H36V11H11V23H29L36 30V49L29 56H7L0 49V7ZM11 34V45H25V34Z',7:'M0 0H36V11L17 56H5L24 11H0Z',8:'M7 0H29L36 7V22L30 28L36 34V49L29 56H7L0 49V34L6 28L0 22V7ZM11 11V22H25V11ZM11 34V45H25V34Z',9:'M7 0H29L36 7V49L29 56H0V45H25V33H7L0 26V7ZM11 11V22H25V11Z'
 };
 const maple='M27 3L27 8L25 6L25 13L24 14L20 12L19 13L22 20L21 25L17 22L12 17L8 16L3 17L4 22L7 25L4 26L6 29L6 32L14 39L13 41L9 43L4 48L4 51L8 54L14 55L18 54L21 52L23 56L27 56L29 54L30 59L29 61H32L32 55L33 54L37 55L42 54L43 53L47 55L50 55L55 52L53 44L51 43L49 39L45 37L50 35L57 27L57 24L59 22L58 20L59 18L55 18L54 19L51 18L49 20L48 19L44 23L42 24L40 22L41 18L43 16L43 11L40 9L39 7L37 8L36 11L34 7L33 7L29 3Z';
 function athletic(value,x,y,h,fill,outline){
  let chars=String(Math.max(0,Math.min(99,Math.round(Number(value)||0)))).split(''),scale=h/56,width=(chars.length*36+(chars.length-1)*5)*scale;
  return `<g transform="translate(${x-width/2} ${y}) scale(${scale})" fill="${fill}" stroke="${outline}" stroke-width="1.5" stroke-linejoin="round" paint-order="stroke fill" fill-rule="evenodd">${chars.map((d,i)=>`<path d="${digits[d]}" transform="translate(${i*41} 0)"/>`).join('')}</g>`;
 }
 function safeLogo(t,x,y,w,h,fallback){
  if(t.devLogo&&/^https:\/\/[a-z0-9.-]+(?:[:/][^\s"'<>]*)?$/i.test(t.devLogo))return `<image href="${esc(t.devLogo)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" onerror="this.style.display='none'"/>`;
  return logoImage(t,'',x,y,w,h,fallback);
 }
 function remixMark(k,t,col,txt){
  let {b,s,tr,a,n,o}=col,type=k.clubLayout?.mark||'club';
  const logo=(x=99,y=62,w=102,h=104)=>safeLogo(t,x,y,w,h,txt(150,126,t.abbr,25));
  const text=(v,y,size,color=n)=>`<text x="150" y="${y}" fill="${color}" font-family="Arial,Helvetica,sans-serif" font-weight="900" font-size="${size}" text-anchor="middle" stroke="${o}" stroke-width=".6" paint-order="stroke fill">${esc(v)}</text>`;
  if(type==='leaf'){
   const chars=(k.word||'TORONTO').slice(0,12).toUpperCase().split(''),half=(chars.length-1)/2;
   return `<g transform="translate(110 65) scale(1.22)" fill="${s}"><path d="${maple}"/><path d="M31 59L30 15M30 42L12 24M30 42L51 23M30 48L13 48M31 48L48 47" stroke="${b}" stroke-opacity=".15" stroke-width=".7" fill="none"/></g>`+chars.map((ch,i)=>{let q=(i-half)/Math.max(1,half),x=150+(i-half)*13,y=150+8*(1-q*q);return `<text x="${x}" y="${y}" transform="rotate(${-q*22} ${x} ${y})" font-family="Arial,sans-serif" font-weight="900" font-size="16" fill="${s}" text-anchor="middle">${esc(ch)}</text>`}).join('');
  }
  if(type==='bruins')return text('BRUINS',129,29,tr);
  if(type==='kings')return text('KINGS',105,32,tr)+`<path d="M112 116L125 138 150 119 175 138 188 116 182 152H118Z" fill="none" stroke="${tr}" stroke-width="4"/>`;
  if(type==='newyork')return 'NEWYORK'.split('').map((ch,i)=>txt(100+i*16,90+i*10,ch,23)).join('');
  if(type==='tusk')return `<path d="M103 78H128V122Q128 145 150 145Q172 145 172 122V78H197V122Q197 171 150 171Q103 171 103 122Z" fill="${s}" stroke="${tr}" stroke-width="4"/><path d="M103 125Q111 159 133 172L122 138M197 125Q189 159 167 172L178 138" fill="${tr}"/>`;
  if(type==='anchor')return `<g stroke="${tr}" stroke-width="7" fill="none" stroke-linecap="round"><circle cx="150" cy="80" r="9"/><path d="M150 89V157M125 104H175M107 131Q113 160 150 166Q187 160 193 131M107 131L100 142M107 131L121 139M193 131L200 142M193 131L179 139"/></g>`;
  if(type==='sj')return text('SJ',139,65,s);
  if(type==='hockeytown')return logo(113,65,74,75)+text('HOCKEYTOWN',156,15,s);
  if(type==='dome')return `<g fill="${tr}" stroke="${a}" stroke-width="2"><path d="M105 135Q110 102 142 91V80H158V91Q190 102 195 135Z"/><path d="M99 137H201V148H99ZM112 150H188V160H112Z"/><path d="M150 65L155 77H145Z"/></g>`+text('CAPITALS',177,13,tr);
  if(type==='skull')return `<g fill="${s}" stroke="${tr}" stroke-width="2"><path d="M111 107Q111 74 150 74Q189 74 189 107Q189 126 173 134L171 151H129L127 134Q111 126 111 107Z"/><path d="M120 106L142 113 135 126 121 122ZM180 106L158 113 165 126 179 122ZM145 130L150 122 155 130Z" fill="${b}"/></g>`;
  if(type==='cannon')return `<g fill="${s}" stroke="${a}" stroke-width="3"><circle cx="145" cy="135" r="25"/><circle cx="145" cy="135" r="13" fill="${b}"/><path d="M114 101L190 81 197 97 124 120Z"/><path d="M113 150H184V158H113Z"/></g>`;
  if(type==='tonal'||type==='gold')return logo().replace(/fill="#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})"/g,(m,v)=>{if(v.length===3)v=v.split('').map(x=>x+x).join('');let l=parseInt(v.slice(0,2),16)*.299+parseInt(v.slice(2,4),16)*.587+parseInt(v.slice(4,6),16)*.114;return `fill="${type==='gold'?(l>150?tr:l>65?s:b):(l>150?tr:l>65?a:b)}"`});
  // For special artwork not available as licensed vectors, retain recognizable club marks rather than inventing exact logos.
  return logo();
 }
 jerseySVG=function(k,t,back=false,uid='f'){
  const b=validColor(k.base),s=validColor(k.stripe),tr=validColor(k.trim),a=validColor(k.accentColor,tr),sh=validColor(k.shoulderColor,b),sl=validColor(k.sleeveColor,b),nc=validColor(k.neckColor,s),cu=validColor(k.cuffColor,b),n=validColor(k.numberColor),o=validColor(k.outlineColor,b),w=Math.max(4,Math.min(25,Number(k.stripeWidth)||13)),layout=k.clubLayout||{},club=k.pattern==='Club pattern',palette={b,s,t:tr,a};
  const font=({'Block':'Arial,Helvetica,sans-serif','Varsity':'Georgia,serif','Modern':'Arial,sans-serif','Serif':'Georgia,serif','Slanted':'Arial,Helvetica,sans-serif'})[k.font]||'Arial,sans-serif';
  const txt=(x,y,v,size,extra='')=>`<text x="${x}" y="${y}" fill="${n}" stroke="${o}" stroke-width="${size>30?1.2:.5}" paint-order="stroke fill" font-family="${font}" font-size="${size}" font-weight="900" ${k.font==='Slanted'?'font-style="italic"':''} text-anchor="middle" ${extra}>${esc(v)}</text>`;
  const num=(v,x,y,h)=>k.font==='Block'?athletic(v,x,y,h,n,o):txt(x,y+h*.88,String(v),h*1.18);
  const body='M90 37L126 19Q150 31 174 19L210 37Q223 57 222 109L222 237Q150 253 78 237L78 109Q77 57 90 37Z',sleeve='M-25 0Q0 -10 25 0L28 108Q0 116 -28 108Z';
  const defs=`<defs><clipPath id="b-${uid}"><path d="${body}"/></clipPath><clipPath id="a-${uid}"><path d="${sleeve}"/></clipPath><linearGradient id="fabric-${uid}"><stop stop-color="#000" stop-opacity=".14"/><stop offset=".23" stop-color="#fff" stop-opacity=".09"/><stop offset=".5" stop-color="#fff" stop-opacity=".025"/><stop offset=".78" stop-color="#000" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".17"/></linearGradient><linearGradient id="mix-${uid}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${s}"/><stop offset="1" stop-color="${tr}"/></linearGradient><pattern id="mesh-${uid}" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".4" fill="#000" opacity=".15"/></pattern></defs>`;
  const scale=Math.max(.55,Math.min(1.5,w/13));
  const parse=spec=>String(spec||'').split(/\s+/).map(x=>/^([bsta])(\d{1,2})$/.exec(x)).filter(Boolean).map(m=>({color:palette[m[1]],height:Number(m[2])*scale}));
  const specFor=part=>club?layout[part]||'':({None:'',Single:'s18',Double:'s8 b5 s8',Thin:'t3 s6 t3','Six stripes':'s3 b2 s3 b2 s3 b2 s3 b2 s3 b2 s3'})[k.pattern]??'t4 s14 t4';
  function stripes(part){
   let rows=parse(specFor(part)),total=rows.reduce((z,r)=>z+r.height,0),y=part==='arm'?65-total/2:245-total,art='';
   if(k.pattern==='Gradient'||(club&&layout.remix&&t.abbr==='WPG'))return part==='arm'?`<rect x="-35" y="45" width="70" height="40" fill="url(#mix-${uid})"/>`:`<rect x="70" y="220" width="160" height="32" fill="url(#mix-${uid})"/>`;
   for(let r of rows){let h=r.height;if(part==='arm'){
    let d=(k.pattern==='Chevron'||layout.remix&&['ANA','UTA','NJD'].includes(t.abbr))?`M-35 ${y-9}L0 ${y+8} 35 ${y-9}`:k.pattern==='Teeth'||layout.remix&&t.abbr==='SJS'?`M-35 ${y}L-24 ${y+7} -13 ${y} 0 ${y+7} 13 ${y} 24 ${y+7} 35 ${y}`:k.pattern==='Wave'||layout.remix&&['NYI','STL'].includes(t.abbr)?`M-35 ${y}Q-15 ${y-10} 0 ${y}T35 ${y}`:'';
    art+=d?`<path d="${d}" stroke="${r.color}" stroke-width="${h}" fill="none" stroke-linejoin="round"/>`:`<rect x="-35" y="${y}" width="70" height="${h}" fill="${r.color}"/>`;
   }else{let d=layout.shape==='peak'?`M70 ${y}L105 ${y-12} 145 ${y+1} 187 ${y-12} 230 ${y}`:`M70 ${y-3}Q150 ${y+13} 230 ${y-3}`;art+=`<path d="${d}" fill="none" stroke="${r.color}" stroke-width="${h}" transform="translate(0 ${h/2})"/>`;}y+=h;
   }return art;
  }
  function arm(right){
   let x=right?207:93,angle=right?-44:44,panel=k.shoulder==='Half sleeve'||k.shoulder==='Raglan'||layout.sleeve==='panel'?`<rect x="-35" y="-10" width="70" height="${k.shoulder==='Half sleeve'?57:40}" fill="${sh}"/>`:'',digitsArt=k.sleeveNumber?num(k.number??97,0,16,18):'';
   return `<g transform="translate(${x} 45) rotate(${angle})"><g clip-path="url(#a-${uid})"><path d="${sleeve}" fill="${sl}"/>${panel}${stripes('arm')}<path d="M-35 105H35V116H-35Z" fill="${cu}"/>${k.texture!=='Flat'?`<path d="${sleeve}" fill="url(#${k.texture==='Mesh'?'mesh-':'fabric-'}${uid})"/>`:''}${digitsArt}</g><path d="${sleeve}" fill="none" stroke="#768493" stroke-opacity=".55" stroke-width=".7"/><path d="M-25 105Q0 111 25 105" fill="none" stroke="#000" stroke-opacity=".15" stroke-width=".8"/></g>`;
  }
  let shoulder=k.shoulder==='Yoke'?`<path d="M75 18H225V61Q198 78 174 52L150 45 126 52Q102 78 75 61Z" fill="${sh}"/>`:k.shoulder==='Raglan'?`<path d="M76 18H126L104 66 78 111Z M224 18H174L196 66 222 111Z" fill="${sh}"/>`:'',chestBand='';
  if(['habs','panthers','wild'].includes(layout.chest)||k.pattern==='Chest band'){let yy=layout.chest==='panthers'?101:91,hh=layout.chest==='panthers'?32:44;chestBand=`<rect x="75" y="${yy}" width="150" height="${hh}" fill="${s}"/><path d="M75 ${yy}H225M75 ${yy+hh}H225" stroke="${tr}" stroke-width="3"/>`;}
  let art='',word=(k.word||t.abbr||'TEAM').toUpperCase().slice(0,18);
  if(back){
   let name=(k.name||'PLAYER').toUpperCase().slice(0,18),fs=Math.min(17,130/Math.max(1,name.length)*1.6),np=club&&layout.nameplate;
   if(np&&palette[np])art+=`<rect x="85" y="60" width="130" height="23" rx="1" fill="${palette[np]}"/>`;
   art+=txt(150,77,name,fs).replace(`fill="${n}"`,`fill="${np?palette[layout.nameColor]||n:n}"`)+num(k.number??97,150,88,88);
  }else{
   if(k.crest==='Remix crest')art=remixMark(k,t,{b,s,tr,a,n,o},txt);
   else if(k.crest==='Team logo')art=safeLogo(t,98,64,104,105,txt(150,125,t.abbr,25));
   else if(k.crest==='Custom logo'&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(k.customLogo||''))art=`<image href="${k.customLogo}" x="98" y="64" width="104" height="105" preserveAspectRatio="xMidYMid meet"/>`;
   else if(k.crest==='Diagonal wordmark'||k.crest==='Stair-step wordmark'){let letters=word.replace(/\s/g,'').split(''),dx=Math.min(27,104/Math.max(1,letters.length-1));art=letters.map((ch,i)=>txt(150+(i-(letters.length-1)/2)*dx,93+i*Math.min(17,65/Math.max(1,letters.length-1)),Math.min(33,dx*1.5))).join('');}
   else if(k.crest==='City wordmark')art=txt(150,119,word,Math.min(29,180/Math.max(1,word.length)))+txt(150,143,(t.name||'').toUpperCase(),Math.min(13,145/Math.max(1,(t.name||'').length)));
   else if(k.crest==='Shield')art=`<path d="M104 80L150 67 196 80V126Q190 151 150 170Q110 151 104 126Z" fill="${s}" stroke="${tr}" stroke-width="3"/>`+txt(150,126,word,23);
   else if(k.crest==='Circle')art=`<circle cx="150" cy="119" r="45" fill="${s}" stroke="${tr}" stroke-width="3"/>`+txt(150,126,word,23);
   else if(k.crest==='Star')art=`<path d="M150 70L164 103 201 106 174 130 183 165 150 145 117 165 126 130 99 106 136 103Z" fill="${s}" stroke="${tr}" stroke-width="3"/>`+txt(150,126,word,20);
   else if(k.crest!=='Blank')art=txt(150,130,word,Math.min(34,140/Math.max(1,word.length)));
   if(k.captain!=='None'&&k.captain)art+=txt(202,72,k.captain,14);
  }
  if(k.shoulderPatch==='Team logo')art+=safeLogo(t,86,39,22,21,'')+safeLogo(t,192,39,22,21,'');
  else if(k.shoulderPatch!=='None'&&k.shoulderPatch)art+=txt(97,54,k.shoulderPatch==='Stars'?'✦':t.abbr,9)+txt(203,54,k.shoulderPatch==='Stars'?'✦':t.abbr,9);
  if(k.hemText&&!back)art+=`<text x="150" y="242" font-family="Arial,sans-serif" font-weight="700" font-size="6.2" fill="${layout.remix&&t.abbr==='TOR'?tr:n}" text-anchor="middle">${esc(k.hemText.toUpperCase().slice(0,24))}</text>`;
  let motif=k.motif!=='None'&&layout.remix&&t.abbr!=='TOR'?`<g opacity=".18" stroke="${tr}" fill="none" stroke-width=".8">${Array.from({length:8},(_,i)=>`<path d="M${84+i*17} 216l8 -7 8 7"/>`).join('')}</g>`:'';
  let neck=k.neck==='Round'?`<path d="M125 19Q150 48 175 19" fill="#17202c" stroke="${nc}" stroke-width="7"/>`:`<path d="M126 19L150 43 174 19" fill="#17202c" stroke="${nc}" stroke-width="6"/>`;
  if(k.neck==='Lace-up')neck+='<path d="M144 29L156 36M156 29L144 36M144 36L156 43M156 36L144 43" stroke="#e9eef4" stroke-width="1.3"/>';
  if(layout.remix&&t.abbr==='TOR')neck+=`<path d="M130 21Q150 40 170 21" fill="none" stroke="${tr}" stroke-width="1.8"/>`;
  return `<svg class="jersey-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 260" role="img" aria-label="${back?'Back':'Front'} uniform preview">${defs}${arm(false)}${arm(true)}<g clip-path="url(#b-${uid})"><path d="${body}" fill="${b}"/>${shoulder}${chestBand}${k.hemStripe?stripes('hem'):''}${motif}${k.texture!=='Flat'?`<path d="${body}" fill="url(#${k.texture==='Mesh'?'mesh-':'fabric-'}${uid})"/>`:''}${art}${neck}<path d="M89 40Q80 70 83 108M211 40Q220 70 217 108M80 235Q150 249 220 235" fill="none" stroke="#000" stroke-opacity=".13" stroke-width=".8"/></g><path d="${body}" fill="none" stroke="#768493" stroke-opacity=".55" stroke-width=".8"/></svg>`;
 };
 jerseyPage=function(){
  let html=oldJerseyPage().replace('2026–27 club-inspired template','2026–27 editable recreation').replace('editable concept</div>','editable recreation</div>');
  html=html.replace('${jerseyKit}',jerseyKit);
  if(jerseyKit==='Hometown Remix')html=html.replace('<div id="jersey-preview"></div>',`<div class="actions" style="margin:8px 0"><button class="primary" onclick="nsUniformPhoto(false)">Editable jersey</button><button onclick="nsUniformPhoto(true)">Official photo</button></div><div id="jersey-preview"></div><p class="small">The photo is the real design. The editable uniform recreates its palette, cut and details; special marks may differ.</p>`);
  return html;
 };
 let photo=false;
 window.nsUniformPhoto=function(show){photo=!!show;refreshJersey()};
 refreshJersey=function(){if(jerseyKit==='Hometown Remix'&&photo){let el=$('jersey-preview'),i=currentJerseyClub();if(el){el.innerHTML=`<div class="reference"><img src="${remixPhoto(i)}" alt="Official Hometown Remix photo" loading="eager" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><p class="small" hidden>Photo unavailable; choose Editable jersey or open the official collection.</p><a href="${REMIX_SOURCE}" target="_blank" rel="noopener">NHL / Fanatics collection ↗</a></div>`;return;}}oldRefresh()};
 editJersey=function(key,v){photo=false;return oldEdit(key,v)};
 window.nsUniformTest=function(){let k=defaultKit(16,'Hometown Remix'),t={abbr:'TOR',name:'Maple Leafs'},front=jerseySVG(k,t,false,'testtor'),back=jerseySVG(k,t,true,'testtorb');return {toronto:k.crest==='Remix crest'&&k.shoulder==='None'&&k.helmet===k.stripe&&k.number===34&&front.includes(maple)&&back.includes('MATTHEWS'),all:TEAM_DATA.every((t,i)=>['Home','Away','Hometown Remix','Alternate'].every(slot=>{let p=defaultKit(i,slot),a=jerseySVG(p,{abbr:t[2],name:t[1]},false,'test'+i+slot),b=jerseySVG(p,{abbr:t[2],name:t[1]},true,'testb'+i+slot);return a.startsWith('<svg')&&b.endsWith('</svg>')&&!a.includes('undefined')&&!b.includes('NaN')}))}};
})();
