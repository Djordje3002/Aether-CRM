const $=q=>document.querySelector(q),$$=q=>Array.from(document.querySelectorAll(q));
const icon=(name,size=18)=>'<svg viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>';
$$('[data-i]').forEach(e=>e.outerHTML=icon(e.dataset.i));
const agents=[
 ['Sales Scout','Qualifying leads','#ffb078','#ea5727','Scored 24 inbound leads and flagged three high-intent accounts.','Sales Pipeline'],
 ['Outreach','Drafting emails','#d2a7ff','#7644ed','Prepared six follow-ups for accounts with proposals in review.','Contacts'],
 ['Research','Enriching contacts','#7fe8f0','#128ac1','Matched 18 contacts to company profiles and added role information.','Companies'],
 ['Analyst','Tracking revenue','#8dffce','#15926f','Updated the forecast using open opportunities and recent wins.','Finance'],
 ['Content Studio','Idle','#ff98bb','#cb3669','Saved a draft of the December product newsletter.','Marketing'],
 ['Ops Assistant','Idle','#fcdc82','#d4832e','Linked meeting notes to the relevant project folders.','Projects']
];
const groups=[
 ['Knowledge Base',642,'#ffcf94',0,0,.025,.199,'BookOpen','Playbooks, notes and internal documentation.',['Sales playbook','Onboarding guide','Q4 strategy notes']],
 ['Contacts',428,'#fbb099',-.59,.08,.037,.163,'Contact','People across your customer and partner network.',['Elena Ward','Julian Park','Noah Flores']],
 ['Sales Pipeline',163,'#b5a0ff',.59,-.17,.03,.171,'ChartNoAxesCombined','Opportunities from the first call through the close.',['Meridian expansion','Forma annual plan','Atlas pilot']],
 ['Companies',186,'#81dbff',-.38,-.61,.014,.132,'Building2','Accounts linked to your contacts and deals.',['Northstar','Studio Forma','Halcyon']],
 ['Projects',94,'#78efd2',.23,-.72,.028,.119,'Folders','Active timelines and recent deliverables.',['Website relaunch','Partner program','Brand refresh']],
 ['Marketing',137,'#ffa6cd',.34,.60,.036,.142,'Target','Customer campaigns and audience research.',['Winter launch','Partner newsletter','Customer interviews']],
 ['Finance',81,'#f8df8a',-.38,.61,.04,.122,'BadgeDollarSign','Revenue reports and account forecasts.',['Revenue forecast','December invoices','Annual renewals']],
 ['Team',32,'#a9bfff',-.79,-.35,.015,.086,'UsersRound','Team members and their responsibilities.',['Sofia Chen','Sam Rivera','Alex Hayes']],
 ['Inbox',68,'#ffbf8d',.78,.29,.012,.094,'Inbox','Conversations that need a reply.',['Renewal question','Pilot feedback','Intro to Studio Forma']],
 ['Meetings',56,'#ebb2ff',-.02,.83,.018,.08,'CalendarDays','Upcoming calls, notes and decisions.',['Growth review','Discovery call','Design sync']],
 ['Agents',6,'#b7efca',.008,-.78,.018,.072,'Orbit','Your assistants and their recent activity.',agents.map(a=>a[0])]
].map(([name,count,color,x,z,y,size,symbol,desc,items])=>({name,count,color,x,z,y,size,symbol,desc,items}));
const agentsHTML=(a,i,compact=false)=>'<span class="orb" style="--c:'+a[2]+';--d:'+a[3]+'">'+(compact?'':'<svg viewBox="0 0 60 60">'+Array.from({length:13},(_,n)=>'<ellipse cx="30" cy="30" rx="29" ry="'+(8+n*.9)+'" transform="rotate('+(i*27+n*7)+' 30 30)" fill="none" stroke="#fff" stroke-width=".55" opacity=".61"/>').join('')+'</svg>')+'</span>';
const signal=i=>'<span class="signal">'+[.6,1,.8,1.24,.85].map((v,j)=>'<i style="animation-delay:-'+(i+j*.18)+'s;animation-duration:'+v+'s"></i>').join('')+'</span>';
const nav=[['Network','Company Brain','home'],['Inbox','Inbox','inbox'],['UsersRound','Contacts','contacts'],['ChartNoAxesCombined','Pipeline','pipeline'],['Building2','Companies','companies']];
const modes=[['Orbit','Network','Memory'],['Core','Orbit','Orbs'],['Flow','Workflow','Relay'],['Pulse','Activity','Studio'],['Atlas','Globe','Atlas'],['Board','Columns3','Board'],['List','List','List']];
let team='Overview',cameraMode='Overview',sectionIndex=-1;
function teamView(which){
 team=which;
 $('#teamTabs').innerHTML=['Overview','Skills','Org Chart'].map(t=>'<button class="'+(which===t?'active':'')+'" data-act="team:'+t+'">'+t+'</button>').join('');
 const cards=$('#cards');cards.dataset.layout=which;
 if(which==='Overview')cards.innerHTML=agents.slice(0,4).map((a,i)=>agentItem(a,i,true)).join('');
 if(which==='Skills')cards.innerHTML=['Lead scoring','Email drafts','Enrichment','Forecasting'].map((name,i)=>{
  let a=agents[i],pct=[88,74,95,82][i];
  return '<button class="card skillCard" data-act="agent:'+i+'" style="--n:'+i+';--c:'+a[2]+'"><span>'+name+'<small>'+pct+'%</small></span><span class="skillbar">'+Array.from({length:32},(_,j)=>'<b style="--delay:'+(j*15)+'ms;opacity:'+(j/32<pct*.01?1:.14)+'"></b>').join('')+'</span></button>'
 }).join('');
 if(which==='Org Chart')cards.innerHTML='<div class="tree"><button class="teamLead" data-act="profile"><span class="avatar">AK</span>Alex K.</button><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 50H30C52 50 40 15 65 15H100 M30 50C52 50 40 85 65 85H100"/></svg><span class="treeGroups"><span>Sales</span><span>Operations</span></span><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 15H100 M0 85H100"/></svg><div class="treeAgents">'+agents.slice(0,4).map((a,i)=>'<button data-act="agent:'+i+'">'+agentsHTML(a,i,true)+a[0]+'</button>').join('')+'</div></div>';
}
function cameraUI(){
 $('#camera').innerHTML=[['Overview','Scan'],['Orbit','Orbit'],['Pan','Hand']].map(([n,s])=>'<button data-act="cam:'+n+'" title="'+n+'" aria-label="'+n+'" class="'+(n===cameraMode?'active':'')+'">'+icon(s,16)+'<span>'+n+'</span></button>').join('')
}
function clearSection(){sectionIndex=-1;$('#sector').textContent='Sections';scene.reset()}
function focusSection(i){
 sectionIndex=i;scene.focus(i);$('#sector').textContent=groups[i].name
}
const snav=(name,label,act,extra='')=>'<button class="navline" data-act="'+act+'">'+(paths[name]?icon(name):name)+label+extra+'</button>';
const section=(name,act)=>'<div class="sectiontitle">'+name+(act?'<button data-act="'+act+'" aria-label="Browse '+name+'">'+icon('Plus',16)+'</button>':'')+'</div>';
const sectionBtn=i=>snav('<span style="color:'+groups[i].color+'">'+icon('FolderClosed')+'</span>',groups[i].name,'node:'+i);
const visualModes=modes.filter(([key])=>Object.hasOwn(visuals,key));
const workspace=[nav[0],...visualModes.map(([key,symbol,label])=>[symbol,label,'view:'+key]),...nav.slice(1)];
$('#sidenav').innerHTML=section('Workspace')+'<nav aria-label="Workspace" id="workspace">'+workspace.map(([s,n,a])=>snav(s,n,a,a==='inbox'?'<span class="badge">8</span>':'')).join('')+'</nav>'+section('Agent chats','agents')+agents.slice(0,4).map((a,i)=>snav(agentsHTML(a,i,true),a[0],'agent:'+i)).join('')+section('Favorites','favorites')+[0,4,5].map(sectionBtn).join('');
const agentItem=(a,i,card)=>'<button data-act="agent:'+i+'" style="--n:'+i+';--c:'+a[2]+'" class="'+(card?'card':'agentline')+'">'+agentsHTML(a,i)+'<span class="info"><strong>'+a[0]+'</strong><small>'+a[1]+'</small></span>'+(i<4?signal(i):icon('Pause',16))+'</button>';
teamView(team);cameraUI()
const app=$('#app'),dialog=$('#dialog'),popup=$('#popup'),other=$('#other'),space=$('#space');
const scene=makeScene(groups,i=>act('node:'+i));
let view='Orbit',page='home',selected=null,mask=groups.map(()=>true),timer;

$('#tilt').oninput=e=>scene.tilt(Number(e.target.value));
const isVisual=()=>page==='home'&&Boolean(visuals[view]);
const fmt=n=>n.toLocaleString('en-US');
function updateStats(){
 let total=groups.reduce((s,g,i)=>s+(mask[i]?g.count:0),0);
 $('#stats').innerHTML=fmt(total)+' items <em>·</em> '+fmt(Math.round(total*2.077))+' links';
 $('#filter-label').textContent=mask.every(Boolean)?'Filters':'Filters ('+mask.filter(Boolean).length+')';
 scene.filter(mask);
}
function pauseButton(){
 const pause=$('[data-act=pause]'),art=isVisual(),run=art?studio.playing:scene.auto;
 pause.innerHTML=icon(run?'Pause':'Play');pause.setAttribute('aria-label',(run?'Pause ':'Start ')+(art?'animation':'rotation'));
}
function toast(t){$('#toast').textContent=t;$('#toast').classList.add('in');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('in'),2100)}
function item(i){const g=groups[i];return '<button class="item" data-act="node:'+i+'" style="--c:'+g.color+'"><span class="folder">'+icon(g.symbol,20)+'</span><span class="info"><strong>'+g.name+'</strong><small>'+g.desc+'</small></span><span class="end">'+fmt(g.count)+'</span>'+icon('ChevronRight',16)+'</button>'}
const accounts=[['Elena Ward','Meridian','Proposal','$24,000'],['Julian Park','Studio Forma','Discovery','$12,400'],['Noah Flores','Atlas','New lead','$8,500'],['Amelia Hart','Northstar','Won','$31,200'],['Harper Lee','Halcyon','Proposal','$16,000'],['Vincent Chen','Foundry','New lead','$6,300'],['Eva Santos','Alba','Discovery','$18,900'],['James Gray','Doubleline','Won','$9,800']];
const mail=['Reviewing the proposal','Annual plan for Studio Forma','Pilot program details','Onboarding next steps','Updated timeline','Requesting a demo','Following up on our call','Thanks for the walkthrough'];
const studio=createVisuals($('#art'),$('#marks'),$('#readout'),accounts,agents,icon);
function accountRow(i){let [n,c,s,v]=accounts[i],inbox=page==='inbox';return '<button class="item" data-act="record:'+i+'"><span class="avatar">'+n.split(' ').map(x=>x[0]).join('')+'</span><span class="info"><strong>'+(inbox?mail[i]:page==='companies'?c:n)+'</strong><small>'+(page==='companies'?n:c)+'</small></span><span class="end">'+(inbox?(i+1)+'h ago':s)+'</span>'+icon('ChevronRight',16)+'</button>'}
function render(){
 const home=page==='home',orbit=home&&view==='Orbit',art=isVisual(),meta=visuals[view],flat=!orbit&&!art;
 const brain=$('#brain'),old=brain.dataset.mode;
 brain.dataset.mode=home?view:page;
 if(home&&old&&old!==view&&location.protocol!=='file:')history.replaceState(null,'',location.pathname+location.search+(view==='Orbit'?'':'#'+modes.find(m=>m[0]===view)[2].toLowerCase()));
 brain.classList.toggle('artwork',art);
 $('#visual').hidden=!art;
 $('[data-act=shuffle]').hidden=!home||flat;
 $('[data-act=filter]').hidden=art;
 $('#options').hidden=!art;
 if(art){
   studio.open(view);
   $('#options').innerHTML=meta.options.map((n,i)=>'<button data-act="option:'+i+'" class="'+(studio.index===i?'active':'')+'">'+n+'</button>').join('');
   $('#art').setAttribute('aria-label',meta.title+'. '+meta.hint);
 }else studio.close();
 if(old&&old!==brain.dataset.mode&&!document.body.classList.contains('still')){
   const target=art?$('#visual'):orbit?space:other;
   target.animate([{opacity:0,transform:'scale(.945) translateY(12px)',filter:'blur(8px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:580,easing:'cubic-bezier(.2,.7,.18,1)'});
   $('.titlebox').animate([{opacity:0,transform:'translateX(-12px)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'})
 }
 pauseButton();
 const workspaceKey=art?'view:'+view:page;
 $$('#workspace .navline').forEach(b=>{
  const current=b.dataset.act===workspaceKey;
  b.classList.toggle('active',current);
  if(current)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
 });
 $('#title').textContent=art?meta.title:nav.find(a=>a[2]===page)[1];
 $('#brain').classList.toggle('flat',flat);$('#brain').classList.toggle('sub',!home);
 $('#views').innerHTML=modes.map(([n,s,label])=>'<button title="'+label+'" aria-label="'+label+'" aria-pressed="'+(n===view)+'" class="'+(n===view?'active':'')+'" data-act="view:'+n+'">'+icon(s,16)+'<span>'+label+'</span></button>').join('');
 space.hidden=!orbit;scene.show(orbit);other.hidden=!flat;
 if(art)$('#stats').textContent=meta.hint;else if(home)updateStats();
 else $('#stats').textContent=page==='pipeline'?'8 deals · $127,100 total':page==='inbox'?'8 unread messages':page==='companies'?'8 linked accounts':'8 active contacts';
 if(flat){
  let html='';
  if(!home&&page==='pipeline'){
   html='<div class="kanban">'+['New lead','Discovery','Proposal','Won'].map((s,k)=>'<div><h3><b class="pin" style="--c:'+agents[k][2]+'"></b>'+s+'</h3>'+accounts.map(([n,c,status,v],i)=>status===s?'<button class="deal" data-act="record:'+i+'"><strong>'+c+'</strong><small>'+n+'</small><span>'+v+'</span></button>':'').join('')+'</div>').join('')+'</div>'
  }else if(!home)html=accounts.map((_,i)=>accountRow(i)).join('');
  else html='<div class="'+(view==='Board'?'tiles':'')+'">'+groups.map((g,i)=>mask[i]?item(i):'').join('')+'</div>';
  other.innerHTML=html;other.scrollTop=0;
  $$('#other button').forEach((b,i)=>b.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:380,delay:Math.min(i*42,330),fill:'backwards'}))
 }
}
function modal(title,content,extra=''){
 popup.hidden=true;
 dialog.className=extra;
 dialog.innerHTML='<header class="subhead"><h2>'+title+'</h2><button class="icon end" data-act="close" aria-label="Close">'+icon('X')+'</button></header>'+content;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
function showNode(i){
 const g=groups[i];selected=i;
 if(page==='home'&&view==='Orbit'){if(!mask[i]){mask[i]=true;updateStats()}scene.focus(i)}
 modal('<b class="pin" style="--c:'+g.color+'"></b>'+g.name,'<p>'+g.desc+'</p><div class="metric">'+fmt(g.count)+' <small>items</small></div><div class="sectiontitle">Recent items</div>'+g.items.slice(0,3).map((n,j)=>'<button class="item" data-act="detail:'+i+'-'+j+'">'+icon(g.symbol)+n+icon('ChevronRight',16)+'</button>').join('')+'<div class="sectiontitle">Connected to</div><div class="chips">'+[...new Set([0,1,2,3,4])].filter(k=>k!==i).slice(0,3).map(k=>'<button class="control" data-act="node:'+k+'">'+groups[k].name+'</button>').join('')+'</div>','inspect')
}
function search(){
 modal('Search workspace','<label class="query">'+icon('Search')+'<input id="query" placeholder="Find a group, agent or contact…" autocomplete="off"></label><div id="results"></div>');
 const entries=[...groups.map((g,i)=>[g.name,item(i)]),...agents.map((a,i)=>[a[0],agentItem(a,i,false)]),...accounts.map(([n,c],i)=>[n+' '+c,accountRow(i)])];
 const q=$('#query');q.focus();q.oninput=()=>{$('#results').innerHTML=entries.filter(([n])=>n.toLowerCase().includes(q.value.toLowerCase().trim())).map(v=>v[1]).join('')||'<p>No matching records</p>'};q.oninput();
 q.onkeydown=e=>{if(e.key==='Enter')$('#results button')?.click()}
}
function filters(){
 popup.innerHTML='<div class="subhead">Visible groups<button class="end all" data-act="clear">Show all</button></div>'+groups.map((g,i)=>'<button class="navline" data-act="filterGroup:'+i+'"><b class="pin" style="--c:'+g.color+'"></b>'+g.name+'<span class="end">'+(mask[i]?icon('Check',16):'')+'</span></button>').join('');
 popup.hidden=false;
 const b=$('[data-act=filter]').getBoundingClientRect();popup.style.top=b.bottom+8+'px';popup.style.right=innerWidth-b.right+'px';popup.style.maxHeight=innerHeight-b.bottom-25+'px';
}
function settings(){
 modal('Appearance','<p>Adjust the workspace preview.</p><label class="setting">Glass opacity<input type="range" min="25" max="78" value="'+parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fade'))*100+'"></label><label class="setting">Wallpaper brightness<input type="range" min="35" max="115" value="'+($('#wall').dataset.light||100)+'"></label><label class="setting">Ambient motion<input type="checkbox" '+(document.body.classList.contains('still')?'':'checked')+'></label>');
 const [fade,light,anim]=$$('dialog input');
 fade.oninput=()=>document.documentElement.style.setProperty('--fade',fade.value/100);
 light.oninput=()=>{$('#wall').style.filter='brightness('+light.value+'%)';$('#wall').dataset.light=light.value};
 anim.onchange=()=>{document.body.classList.toggle('still',!anim.checked);scene.motion(anim.checked);studio.motion(anim.checked);pauseButton()}
}
function closeDialog(){
 if(dialog.open)dialog.close();
 if(selected!==null){if(sectionIndex>=0)focusSection(sectionIndex);else{scene.release();scene.zoom(0)}selected=null}
}
function syncOptions(){
 $$("#options button").forEach((b,i)=>b.classList.toggle('active',i===studio.index));
}
function act(action){
 let [k,v]=action.split(':'),i=Number(v);
 const small=innerWidth<=850;
 if(!['filter','filterGroup','clear'].includes(k))popup.hidden=true;
 if(k!=='nav'&&small)app.classList.remove('nav-open');
 if(!['node','close','detail'].includes(k)&&dialog.open)closeDialog();
 if(nav.some(n=>n[2]===k)){page=k;if(k==='home')view='Orbit';render();return}
 switch(k){
 case 'team': teamView(v);break;
 case 'cam':cameraMode=v;cameraUI();scene.camera(v);if(v==='Overview')clearSection();break;
 case 'step':{
  let at=sectionIndex<0?(i<0?0:-1):sectionIndex;
  do{at=(at+i+groups.length)%groups.length}while(!mask[at]);
  focusSection(at);break}
 case 'sections':if(sectionIndex!==-1){clearSection();break}
  modal('Sections',groups.map((g,j)=>mask[j]?'<button data-act="goto:'+j+'" class="item"><b class="pin" style="--c:'+g.color+'"></b>'+g.name+'<small class="end">'+g.count+'</small></button>':'').join(''));break;
 case 'goto':focusSection(i);break;
 case 'view':page='home';view=v;render();break;
 case 'option':studio.select(i);syncOptions();break;
 case 'shuffle':if(!isVisual()){view=visualModes[Math.floor(Math.random()*visualModes.length)][0];render()}studio.shuffle();syncOptions();break;
 case 'pause':if(isVisual())studio.toggle();else scene.toggle();pauseButton();break;
 case 'reset':if(isVisual())studio.reset();else clearSection();break;
 case 'plus':case 'minus':case 'zoom':scene.zoom(k==='plus'?.15:k==='minus'?-.15:0);break;
 case 'expand':{
  const full=app.classList.toggle('expanded'),b=$('[data-act=expand]');b.innerHTML=icon(full?'Minimize2':'Maximize2');b.setAttribute('aria-label',full?'Exit expanded view':'Expand view');
  $('#brain').animate([{opacity:.62,transform:'scale(.975)'},{opacity:1,transform:'scale(1)'}],{duration:460,easing:'cubic-bezier(.2,.75,.22,1)'});break}
 case 'nav':app.classList.toggle(small?'nav-open':'collapsed');break;
 case 'search':search();break;
 case 'node':showNode(i);break;
 case 'agents':modal('Agents',agents.map((a,j)=>agentItem(a,j,false)).join(''));break;
 case 'agent':{
  let a=agents[i];modal('Agent chat','<div class="agentline" style="--c:'+a[2]+'">'+agentsHTML(a,i)+'<span class="info"><strong>'+a[0]+'</strong><small>'+a[1]+'</small></span>'+(i<4?signal(i):'')+'</div><div class="bubble">'+a[4]+'</div><button class="control" data-act="node:'+groups.findIndex(g=>g.name===a[5])+'">'+icon('Network',16)+'View '+a[5]+'</button>');break}
 case 'detail':{
  let [a,b]=v.split('-').map(Number),g=groups[a];
  if(a===10)return act('agent:'+b);
  if(a===1||a===2){closeDialog();return act('record:'+b)}
  modal(g.items[b],'<p>'+g.desc+'</p><div class="bubble">Linked to '+g.name+' and reviewed by '+agents[b][0]+'.</div><button class="control" data-act="node:'+a+'">Back to '+g.name+'</button>','inspect');break}
 case 'record':{
  const [n,c,s,v]=accounts[i];modal(n,'<p>'+c+'</p><div class="metric">'+v+'</div><div class="setting">Stage <strong>'+s+'</strong></div><div class="setting">Latest message <strong>'+mail[i]+'</strong></div>');break}
 case 'close':closeDialog();break;
 case 'settings':settings();break;
 case 'profile':modal('Alex K.','<p>Personal workspace</p><div class="bubble">Aether CRM preview · Sample data</div><button class="control" data-act="settings">'+icon('Settings',16)+'Appearance</button>');break;
 case 'favorites':modal('Workspace groups',groups.map((_,j)=>item(j)).join(''));break;
 case 'filter':if(!popup.hidden)popup.hidden=true;else filters();break;
 case 'filterGroup':if(mask[i]&&mask.filter(Boolean).length===1)return toast('Keep at least one group visible');mask[i]=!mask[i];if(sectionIndex===i)clearSection();render();filters();break;
 case 'clear':mask.fill(true);render();filters();break;
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');
 if(b)act(b.dataset.act);
 else if(!popup.contains(e.target))popup.hidden=true;
});
dialog.addEventListener('click',e=>{
 if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.x<r.left||e.x>r.right||e.y<r.top||e.y>r.bottom)closeDialog()}
});
dialog.addEventListener('cancel',e=>{e.preventDefault();closeDialog()});
$('#shade').onclick=()=>app.classList.remove('nav-open');
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();act('search')}
 if(e.key==='Escape'&&!dialog.open){
  if(!popup.hidden)popup.hidden=true;
  else if(app.classList.contains('nav-open'))app.classList.remove('nav-open');
  else if(sectionIndex>=0)clearSection();else if(app.classList.contains('expanded'))act('expand')
 }
});
window.addEventListener('resize',()=>popup.hidden=true);
if(matchMedia('(prefers-reduced-motion: reduce)').matches)document.body.classList.add('still');
function openLinkedView(){
 const m=modes.find(([name,symbol,label])=>[name.toLowerCase(),label.toLowerCase()].includes(location.hash.slice(1).toLowerCase()));
 if(m){page='home';view=m[0]}else if(!location.hash){page='home';view='Orbit'}render()
}
window.addEventListener('hashchange',openLinkedView);openLinkedView();
