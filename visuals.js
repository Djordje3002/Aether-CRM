// All visual views run on one canvas, sharing a clock, gestures and motion settings.
const visuals={
 Atlas:{title:'Client Atlas',hint:'Drag to spin · Select a city',options:['Global','Americas','Asia']},
 Pulse:{title:'Revenue Pulse',hint:'Move across the waves to explore',options:['7 days','30 days','12 months']},
 Flow:{title:'Deal Flow',hint:'Select an account to trace its path',options:['All deals','Open','Won']},
 Core:{title:'Agent Core',hint:'Drag to rotate · Tap to reshape',options:['Halo','Knot','Bloom']}
};
function createVisuals(canvas,marks,readout,accounts,agents,icon){
 const c=canvas.getContext('2d'),{sin,cos,PI,pow,abs,max,min,sqrt}=Math,TAU=2*PI;
 const clamp=(x,a,b)=>min(max(a,x),b),mix=(a,b,t)=>a+(b-a)*t,rad=x=>x*PI/180;
 const palettes=[
  ['#ffa26f','#ffd3a5','#efa0fb','#9c9aff','#6fdffb','#6df1cb'],
  ['#82f6db','#60c8ff','#9990ff','#ef80d8','#ffa5ba','#ffd8a8'],
  ['#d28dff','#ff95b3','#ffc18b','#fff2a1','#67e5dc','#6aaaff'],
  ['#75a6ff','#76e1ff','#b6ffdf','#ffdc86','#ff9c74','#ee87be']
 ];
 const cities=[['New York',40.71,-74,0],['London',51.5,-.12,1],['Tokyo',35.67,139.7,2],['Sydney',-33.87,151.2,3],['São Paulo',-23.55,-46.6,4],['Cape Town',-33.91,18.42,5],['Dubai',25.2,55.27,6],['San Francisco',37.77,-122.42,7]];
 const indices={Atlas:0,Pulse:1,Flow:0,Core:0},hues={Atlas:0,Pulse:0,Flow:0,Core:0};
 let mode='',W=0,H=0,CX,CY,R,small=false,ratio,frameId,last=0,time=0,run=!document.body.classList.contains('still');
 let yaw=0,pitch=0,gy=0,gp=0,pl=palettes[0],pointer=null,mouse=.62,axis=.62,inspect=-1,variation=0,selectedCity=-1;
 let seed=37435;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const stars=Array.from({length:520},()=>[rnd(),rnd(),rnd()**3*1.6+.35,rnd()*6.28]);
 const $m=n=>marks.children[n],ease=n=>n*n*(3-2*n);
 const money=v=>'$'+Math.round(v).toLocaleString('en-US');
 function resize(){
  if(!mode)return;
  W=canvas.clientWidth;H=canvas.clientHeight;if(!W||!H)return;
  small=W<711;ratio=min(2,window.devicePixelRatio||1);
  canvas.width=W*ratio;canvas.height=H*ratio;c.setTransform(ratio,0,0,ratio,0,0);
  CX=W*.5;CY=H*.5+(small?30:0);R=min(W*.37,H*.355,small?max(55,(H-222)*.47):H);
  if(mode==='Core')R=min(W*.345,H*.37,small?max(55,(H-222)*.47):H);
  if(mode==='Atlas')CX=W*(small?.5:.575);
  if(mode==='Core')CX=W*(small?.5:.56);
  schedule()
 }
 const observer=new ResizeObserver(resize);observer.observe(canvas);
 const sprites=new Map();
 function glow(x,y,r,col,k=1,stretch=1){
  if(!sprites.has(col)){
   const b=document.createElement('canvas');b.width=b.height=96;
   const g=b.getContext('2d'),gr=g.createRadialGradient(48,48,0,48,48,48);
   for(const [stop,alpha] of [[0,'ff'],[.13,'a0'],[.42,'3c'],[.75,'0b'],[1,'00']])gr.addColorStop(stop,col+alpha);
   g.fillStyle=gr;g.fillRect(0,0,96,96);sprites.set(col,b)
  }
  c.globalAlpha=k;c.drawImage(sprites.get(col),x-r,y-r*stretch,r*2,r*2*stretch)
 }
 function dot(x,y,r,col,a=1){
  c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
 }
 function ring(x,y,r,col,alpha){
  c.globalAlpha=alpha;c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle=col;c.lineWidth=1;c.stroke()
 }
 function line(x,y,u,v,col,a=.3,width=1){
  c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
 }
 function place(el,x,y,on=true){
  if(!el)return;
  el.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) translate(-50%,-50%)';
  el.classList.toggle('off',!on);el.tabIndex=on?0:-1
 }
 const times=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 const pulseData=[
  [4200,7650,5310,9200,8950,12500,14690],
  [10320,12210,9910,8970,9200,16730,15370,13600,11000,14780,21400,20300,15190,8900,6300,10100,10700,13000,12200,14900,17800,22200,20400,17970,14200,12540,13700,16800,21300,25800],
  [39700,45300,56240,48900,67800,85900,76800,58200,69000,91100,89300,127100]
 ];
 const stages=['New lead','Discovery','Proposal','Won'],stageHue=[0,4,2,5];
 const volume=accounts.map(a=>parseInt(a[3].replace(/\D/g,'')));
 function markup(){
  const idx=indices[mode];
  const pill=(label,i,col,other='')=>'<button class="marker '+other+'" style="--tone:'+col+'" data-point="'+i+'"><b></b>'+label+'</button>';
  const metric=(label,value,caption)=>'<div class="eyebrow">'+label+'</div><strong>'+value+'</strong><small>'+caption+'</small>';
  let text='',tags='';
  if(mode==='Atlas'){
   tags=cities.map(([n],i)=>pill(n,i,pl[i%6])).join('');
   text=metric('Account network','8 cities','5 continents')+'<div class="miniRows">'+[0,1,2,3].map(i=>'<button data-city="'+i+'"><b style="--tone:'+pl[i]+'"></b>'+cities[i][0]+'<small>'+accounts[i][3]+'</small></button>').join('')+'</div>'
  }
  if(mode==='Pulse'){
   text=metric('Revenue','<span id="rev"></span>','<span id="change"></span>');
   tags='<div class="marker tracker"></div>'
  }
  if(mode==='Flow'){
   const rows=accounts.map(([n,a,s,v],i)=>pill('<span>'+a+'</span><small>'+v+'</small>',i,pl[stageHue[stages.indexOf(s)]],'source')).join('');
   tags=rows+stages.map((s,k)=>pill(s,k+8,pl[stageHue[k]],'sink')).join('');
  }
  if(mode==='Core'){
   text=metric('Agent activity','1,284','Tasks this week')+'<div class="miniRows">'+agents.slice(0,4).map((a,i)=>'<button data-act="agent:'+i+'"><b style="--tone:'+a[2]+'"></b>'+a[0]+'<small>'+[468,342,278,196][i]+'</small></button>').join('')+'</div>'
  }
  readout.innerHTML=text;marks.innerHTML=tags;
  if(mode==='Flow'){
   [...marks.children].forEach((el,i)=>{
    el.onpointerenter=()=>{inspect=i;schedule()};el.onpointerleave=()=>{inspect=-1;schedule()};
    if(i<8)el.dataset.act='record:'+i;else el.onclick=()=>{const k=i-8;modal(stages[k],accounts.map((a,j)=>a[2]===stages[k]?accountRow(j):'').join(''))}
   })
  }
  if(mode==='Atlas'){
   [...marks.children].forEach((el,i)=>{el.dataset.act='record:'+i;el.onpointerenter=()=>inspect=i;el.onpointerleave=()=>inspect=-1});
   readout.querySelectorAll('button').forEach((el,i)=>el.onclick=()=>{flyTo(i);selectedCity=i;schedule()});
  }
 }
 function flyTo(i){
  const a=-rad(cities[i][2]);gy=a+Math.round((yaw-a)/TAU)*TAU;gp=rad(cities[i][1])*.8
 }
 function reset(){
  inspect=-1;selectedCity=-1;mouse=.62;gy=gp=0;
  if(mode==='Atlas'){gy=[.24,1.64,-2.07][indices.Atlas];gp=[.26,.28,.13][indices.Atlas]}
  if(mode==='Core'){gy=-.2;gp=.35}
  schedule()
 }
 let shapeMix=[1,0,0];
 function select(i){
  indices[mode]=i;inspect=-1;selectedCity=-1;
  if(mode==='Atlas')reset();
  if(mode==='Pulse')mouse=.68;
  markup();schedule()
 }
 function open(v){
  if(mode===v){resize();return}
  mode=v;time=0;last=0;pl=palettes[hues[v]];pointer=null;
  reset();yaw=gy-(run?.32:0);pitch=gp;resize();markup();
  if(mode==='Core')shapeMix=[0,1,2].map(i=>+(i===indices.Core));
  schedule()
 }
 function close(){cancelAnimationFrame(frameId);frameId=0;mode='';marks.innerHTML=readout.innerHTML='';pointer=null}
 function shuffle(){
  hues[mode]=(hues[mode]+1+Math.floor(Math.random()*3))%4;
  pl=palettes[hues[mode]];variation=Math.random()*TAU;
  select((indices[mode]+1+Math.floor(Math.random()*(visuals[mode].options.length-1)))%visuals[mode].options.length);
  if(mode==='Core'){gy+=1.4;gp=(Math.random()-.5)*1.35}
 }
 function schedule(){if(mode&&!frameId)frameId=requestAnimationFrame(draw)}
 function motion(on){run=on;schedule()}
 canvas.addEventListener('pointerdown',e=>{
  canvas.setPointerCapture(e.pointerId);pointer={x:e.clientX,y:e.clientY,id:e.pointerId,drag:0};selectedCity=-1;track(e)
 });
 function track(e){const b=canvas.getBoundingClientRect();mouse=clamp((e.clientX-b.left)/W,0,1);schedule()}
 canvas.addEventListener('pointermove',e=>{
  if(mode==='Pulse')track(e);
  if(!pointer||e.pointerId!==pointer.id)return;
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
  gy+=dx/R;gp=clamp(gp+dy/R,-1.34,1.34);pointer.drag+=abs(dx)+abs(dy);
  pointer.x=e.clientX;pointer.y=e.clientY;schedule()
 });
 canvas.addEventListener('pointerup',e=>{
  if(mode==='Core'&&pointer&&pointer.drag<6){select((indices.Core+1)%3);syncOptions()}
  pointer=null;schedule()
 });
 canvas.onlostpointercapture=()=>pointer=null;
 canvas.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();const d=e.key==='ArrowLeft'?-1:1;
   if(mode==='Pulse')mouse=clamp(mouse+d/(pulseData[indices.Pulse].length-1),0,1);else gy+=d*.4;
   schedule()
  }
  if(e.key==='Enter'&&mode==='Core'){select((indices.Core+1)%3);syncOptions()}
 });
 // Approximate coastlines in longitude/latitude for the decorative dot globe.
 const coasts=[
 [-168,66,-159,71,-144,70,-136,68,-129,70,-113,69,-101,73,-83,69,-87,64,-96,63,-94,57,-83,54,-77,62,-65,59,-55,51,-66,48,-55,46,-67,43,-73,41,-76,35,-81,31,-80,25,-84,28,-91,29,-96,27,-97,21,-91,19,-86,22,-88,16,-83,15,-82,9,-77,8,-79,7,-87,11,-93,16,-103,19,-110,24,-115,32,-123,38,-124,48,-131,54,-146,60,-161,55,-165,60],
 [-74,60,-61,65,-54,60,-43,60,-30,68,-20,70,-16,78,-24,82,-45,84,-63,81,-73,76,-61,70],
 [-80,9,-71,12,-62,10,-50,1,-43,-2,-34,-7,-39,-18,-41,-22,-48,-25,-52,-33,-58,-38,-63,-42,-65,-51,-68,-55,-74,-52,-75,-42,-71,-32,-70,-20,-77,-13,-82,-4],
 [-17,16,-14,26,-8,29,-5,36,9,37,12,33,20,32,28,32,33,30,36,23,43,12,51,11,47,3,42,-1,40,-10,35,-18,33,-26,28,-33,18,-35,13,-25,12,-15,13,-6,8,0,9,5,3,6,-8,4,-14,10],
 [-10,36,-9,44,-1,43,-5,49,3,51,8,54,12,55,7,58,5,62,14,68,25,71,33,70,42,67,38,64,45,68,57,69,68,72,80,72,90,77,111,76,116,73,132,72,142,72,153,70,170,68,180,68,179,62,165,60,158,51,155,60,142,58,135,55,140,46,130,42,129,35,125,38,122,40,119,36,122,31,119,25,110,21,107,20,109,12,105,9,101,15,99,10,104,2,102,1,97,12,94,17,91,22,87,22,82,16,78,8,76,11,72,21,67,24,61,25,56,27,50,30,48,28,54,24,57,25,60,22,52,16,43,13,38,22,35,30,35,36,28,36,25,40,35,42,40,43,36,46,29,45,23,40,22,37,16,42,13,45,17,40,16,38,10,44,5,43,1,41,-5,36],
 [113,-22,122,-17,131,-12,136,-12,139,-18,143,-10,148,-18,153,-26,151,-34,146,-39,137,-35,130,-32,117,-35,114,-30],
 [95,5,102,1,106,-6,103,-5],[109,2,117,7,119,0,114,-4,109,-3],[105,-6,115,-7,114,-9,106,-8],[130,-2,137,-2,147,-6,151,-10,140,-8],[130,32,135,35,141,42,145,44,144,41,140,36,133,33],[119,18,124,15,125,7,121,10],
 [-8,50,-5,58,-2,59,0,56,2,52],[-11,51,-10,55,-6,55,-6,52],[-24,64,-20,67,-14,66,-13,64],
 [48,-13,50,-16,46,-26,44,-21],[167,-46,171,-42,174,-40,176,-35,179,-38,175,-42,169,-47],
 [-80,72,-76,82,-62,80,-67,72],[-120,72,-113,78,-99,76,-98,72],[-92,72,-90,79,-80,80,-85,73],[-85,22,-77,22,-74,20,-80,21],[145,-40,149,-41,147,-44,145,-43]
 ];
 function land(x,y){
  return coasts.some(p=>{
   let inside=false;
   for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)
    if((p[i+1]>y)!==(p[j+1]>y)&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])inside=!inside;
   return inside
  })
 }
 function sphere(lat,lon){return [cos(lat)*sin(lon),-sin(lat),cos(lat)*cos(lon)]}
 let earth;
 function buildEarth(){
  earth=[];
  for(let lat=-79;lat<=82;lat+=1.37){
   let step=1.37/cos(rad(lat));
   for(let lon=-180+rnd()*step;lon<180;lon+=step){
    if(land(lon+rnd()*.85,lat+rnd()*.85)||lat<-71+sin(rad(lon*6))*4)
     earth.push([...sphere(rad(lat),rad(lon)),rnd()])
   }
  }
 }
 const cityPoints=cities.map(a=>sphere(rad(a[1]),rad(a[2])));
 const routes=[[0,1],[1,6],[5,1],[6,2],[4,0],[6,3],[1,4],[7,0],[7,2],[3,2],[4,5],[6,5],[1,2],[0,5]].map(([a,b],k)=>{
  const points=[],p=cityPoints[a],q=cityPoints[b];
  for(let i=0;i<=64;i++){
   const t=i/64,u=p.map((v,l)=>mix(v,q[l],t)),r=(1+sin(t*PI)*(.16+k%4*.056))/Math.hypot(...u);
   points.push(u.map(v=>v*r))
  }return points
 });
 function atlas(){
  if(!earth)buildEarth();
  const si=sin(yaw),co=cos(yaw),ca=cos(pitch),sa=sin(pitch);
  function project(p){
   const x=p[0]*co+p[2]*si,z=p[2]*co-p[0]*si;
   return [CX+R*x,CY+R*(p[1]*ca+z*sa),z*ca-p[1]*sa]
  }
  glow(CX,CY,R*1.6,pl[4],.59);
  const ocean=c.createRadialGradient(CX-R*.25,CY-R*.35,R*.18,CX,CY,R);
  ocean.addColorStop(0,'#173954');ocean.addColorStop(.71,'#0d192f');ocean.addColorStop(.93,'#172844');ocean.addColorStop(1,'#3a6b89');
  c.globalAlpha=.96;c.globalCompositeOperation='source-over';c.fillStyle=ocean;
  c.beginPath();c.arc(CX,CY,R,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';
  ring(CX,CY,R,'#b4ebff',.88);ring(CX,CY,R+3,pl[4],.34);
  for(let side=0;side<2;side++){
   for(let i=-6;i<6;i++){
    c.beginPath();let prev=false;
    for(let j=0;j<=112;j++){
     const a=TAU*j/112,b=i*PI/12;
     let [x,y,z]=project(side?sphere(a,b):sphere(b,a));
     if(z>0){if(prev)c.lineTo(x,y);else c.moveTo(x,y)}
     prev=z>0;
    }
    c.globalAlpha=.12;c.strokeStyle=pl[4];c.lineWidth=.8;c.stroke()
   }
  }
  for(const p of earth){
   const [x,y,z]=project(p);if(z<=0)continue;
   const s=max(.7,R*.008)*(.61+.52*z);
   c.fillStyle=p[3]>.86?'#e2faff':pl[4];c.globalAlpha=(.44+.38*p[3])*(.4+.6*z);
   c.fillRect(x-s*.5,y-s*.5,s,s)
  }
  routes.forEach((path,k)=>{
   const a=(time*(.15+.025*(k%4))+k*.39)%1;
   const col=pl[k%2?1:3];
   const ps=path.map(project);
   const front=([x,y,z])=>z>0||(x-CX)**2+(y-CY)**2>=R*R;
   c.beginPath();let prev=false;
   for(let p of ps){const yes=front(p);if(yes){if(prev)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])}prev=yes}
   c.lineWidth=1.05;c.strokeStyle=col;c.globalAlpha=.54;c.stroke();
   const n=64*a,j=Math.floor(n),p=ps[j],b=ps[j+1],x=mix(p[0],b[0],n-j),y=mix(p[1],b[1],n-j);
   if(front([x,y,p[2]])){glow(x,y,13,col);dot(x,y,1.7,'#ffffff')}
  });
  const placed=[];
  cityPoints.forEach((p,i)=>{
   const [x,y,z]=project(p),color=pl[i%6],puls=(time*.53+i*.38)%1;
   if(z<.015){place($m(i),x,y,false);return}
   glow(x,y,18,color,.95);ring(x,y,4+puls*18,color,1-puls);dot(x,y,3,'#fff5db');
   const dx=clamp(x+(x<CX?-1:1)*(small?45:72),62,W-62),dy=y+(y<CY?-24:24);
   const ok=dy>(small?154:74)&&dy<H-(small?70:74)&&!placed.some(([u,v])=>abs(dx-u)<105&&abs(dy-v)<33);
   if(ok){line(x,y,dx,dy,color,.65);placed.push([dx,dy])}place($m(i),dx,dy,ok)
  })
 }
 function pulse(){
  const period=indices.Pulse,values=pulseData[period],n=values.length;
  const top=small?max(185,H*.32):H*.32,base=H-(small?111:117),margin=small?21:40,width=W-2*margin;
  const h=max(52,base-top),hi=max(...values),lo=min(...values);
  function value(t){
   const j=clamp(t,0,1)*(n-1),i=Math.floor(j);
   return mix(values[i],values[min(i+1,n-1)],ease(j-i))
  }
  function point(t,f=0){
   const level=(value(t)-lo)/(hi-lo);
   return base-h*(.23+.65*level)+f*h*(.17+.16*sin(t*9+time*.56+variation+f*1.7)+.09*sin(16*t-f*4+time*.7))*(.6+level*.55)
  }
  const dt=(i)=>period===0?times[i]:period===1?'Dec '+(i+1):months[i];
  const idx=Math.round(clamp((axis*W-margin)/width,0,1)*(n-1)),v=values[idx],prev=values[max(0,idx-1)];
  const change=100*(v-prev)/prev;
  const rev=readout.querySelector('#rev'),sub=readout.querySelector('#change');
  if(rev.textContent!==money(v)){
   rev.textContent=money(v);
   sub.textContent=dt(idx)+(idx?'   ·   '+(change>=0?'+':'')+change.toFixed(1)+'% vs prior '+(period===2?'month':'day'):'   ·   Start of period')
  }
  c.font='12px Inter, sans-serif';c.textAlign='center';
  const count=small?4:period===0?7:period===1?10:12;
  for(let i=0;i<count;i++){
   const j=Math.round((n-1)*i/(count-1)),x=margin+width*j/(n-1);
   line(x,top,x,base,'#eed7cb',.12);
   c.globalAlpha=.78;c.fillStyle='#fff3ec';c.fillText(dt(j),clamp(x,25,W-26),base+23)
  }
  for(let j=0;j<5;j++)line(margin,base-h*j*.25,W-margin,base-h*j*.25,'#ffeddd',.13);
  const gradient=c.createLinearGradient(margin,0,W-margin,0);
  [4,3,2,0,1].forEach((i,k)=>gradient.addColorStop(k/4,pl[i]));
  const rows=small?40:70;
  for(let z=rows;z>=0;z--){
   const f=z/rows;c.beginPath();
   for(let j=0;j<=266;j++){
    const t=j/266,x=margin+t*width,y=point(t,f);
    if(j===0)c.moveTo(x,y);else c.lineTo(x,y)
   }
   c.lineWidth=z===0?2:1;c.strokeStyle=gradient;
   c.globalAlpha=z===0?.99:.06+.22*(1-f)**2+.11*(.5+.5*sin(17*f+time));c.stroke()
  }
  for(let i=0;i<220;i++){
   const t=(stars[i][0]+time*(.03+.04*stars[i][1]))%1;
   const x=margin+t*width,y=point(t,stars[i][1]),size=stars[i][2];
   if(size>1.4)glow(x,y,8,pl[2],.75);dot(x,y,size*.87,'#ffefef',.71)
  }
  const t=idx/(n-1),x=margin+t*width,y=point(t);
  line(x,y-18,x,base,'#ffe0b1',.8,1);
  glow(x,y,30,pl[0]);dot(x,y,4,'#fff4de');ring(x,y,9,'#ffffff',.6);
  let m=$m(0);if(m.textContent!==money(v))m.textContent=money(v);
  place(m,clamp(x,58,W-58),y-35)
 }
 function flow(){
  const idx=indices.Flow,visible=accounts.map(a=>idx===0||(idx===1?a[2]!=='Won':a[2]==='Won'));
  const list=accounts.map((_,i)=>i).filter(i=>visible[i]);
  const ends=stages.map((_,i)=>i).filter(k=>list.some(i=>accounts[i][2]===stages[k]));
  const top=small?120:83,base=H-(small?77:79),h=base-top;
  const height=(i,n)=>top+h*((i+.5)/n);
  const left=small?91:clamp(W*.17,144,217),right=W-(small?88:clamp(W*.15,130,213));
  stages.forEach((s,k)=>{
   const active=ends.includes(k),y=height(ends.indexOf(k),ends.length);
   const b=$m(k+8);place(b,right+(small?39:64),y,active);
   if(!active)return;
   const val=accounts.reduce((a,p,i)=>p[2]===s?a+volume[i]:a,0);
   if(!b.querySelector('small'))b.insertAdjacentHTML('beforeend','<small>'+money(val)+'</small>');
   glow(right,y,48,pl[stageHue[k]],.35)
  });
  const width=right-left,dy=H*.076;
  accounts.forEach(([name,co,status,v],i)=>{
   const k=stages.indexOf(status),col=pl[stageHue[k]],a=height(list.indexOf(i),list.length),b=height(ends.indexOf(k),ends.length);
   const hot=inspect===i||inspect===k+8,alpha=inspect===-1||hot?1:.19;
   const el=$m(i);place(el,left-(small?42:67),a,visible[i]);if(!visible[i])return;
   el.classList.toggle('hot',hot);$m(k+8).classList.toggle('hot',inspect===k+8||accounts[inspect]?.[2]===status);
   const thickness=clamp(h*.06,8,34)*(.42+volume[i]/34000),freq=1.6+i*.08;
   function y(t,f){
    const s=sin(PI*t);
    return mix(a,b,ease(t)) + sin(5*t+i*.93+time*.63+variation)*s*dy*.52 + thickness*f*(.38+s*(1.12+.54*cos(time*.73+i+t*7)))+s*sin(t*7+time*.65+f*4+i)*6
   }
   for(let m=0;m<32;m++){
    c.beginPath();
    for(let j=0;j<=80;j++){
     let t=j/80;
     c.lineTo(left+width*t,y(t,m/31-.5))
    }
    c.strokeStyle=col;c.lineWidth=hot?1.6:1;c.globalAlpha=alpha*(hot?.34:.13);c.stroke()
   }
   for(let j=0;j<65;j++){
    const t=(j*.1457+time*(.115+(j%7)*.013)*freq)%1;
    const px=left+t*width,py=y(t,stars[i*65+j][1]-.5);
    if(j%12===0)glow(px,py,9,col,alpha*.9);
    dot(px,py,j%12===0?1.6:.8,col,alpha*.88)
   }
   glow(left,a,22,col,.87);dot(left,a,2.6,'#ffffff');dot(right,b,3,'#ffffff')
  })
 }
 // A common parametric grid preserves particle identity through each morph.
 function core(){
  const ca=cos(yaw),sa=sin(yaw),cb=cos(pitch),sb=sin(pitch),[a,b,d]=shapeMix;
  const rows=small?44:74,cols=small?130:192,t=time*.55+variation;
  glow(CX,CY,R*1.6,pl[3],.38);glow(CX-R*.18,CY,R,pl[2],.26);
  for(let i=0;i<rows;i++){
   const v=i/rows*TAU,cv=cos(v),sv=sin(v);
   const col=pl[Math.floor(i/rows*6)];
   let px,py;
   c.fillStyle=col;c.strokeStyle=col;
   for(let j=0;j<=cols;j++){
    const u=j/cols*TAU,s=sin(u),k=cos(u),f=t+u*3;
    const halo=.71+.23*cos(v+u*3+t)+.087*sin(f);
    const knot=.58+.27*cos(3*u+t)+.125*cv;
    const lat=v/2,flower=sin(lat)*(.83+.18*sin(u*6+t+4*lat)+.071*sin(lat*9-t));
    const x=(a*halo+d*flower)*k+b*knot*cos(u*2);
    const y=(a*halo+d*flower)*s+b*knot*sin(u*2);
    const z=a*(.24*sin(v+3*u+t)+.22*cos(f))+b*(.39*sin(3*u+t)+.14*sv)+d*.95*cos(lat);
    const xx=x*ca+z*sa,zz=z*ca-x*sa,depth=y*sb+zz*cb;
    const scale=R/(1-depth*.26),sx=CX+scale*xx,sy=CY+scale*(y*cb-zz*sb);
    const lum=.58+.42*cos(u*5-2*t+v*2),power=clamp(.52+depth*.57,.14,1);
    c.globalAlpha=min(1,power*(.5+.85*lum));
    const size=clamp(R*.0086,1.15,2.45)*(.55+power*.88);
    c.fillRect(sx,sy,size,size);
    if(i%3===0&&j){line(px,py,sx,sy,col,.29*power,.8)}
    if((i*47+j)%293===0)glow(sx,sy,size*5.5,col,power);
    px=sx;py=sy
   }
  }
 }
 function draw(now){
  frameId=0;if(!mode||!W||!H||document.hidden)return;
  const dt=last?clamp((now-last)/1000,.001,.05):.016;last=now;
  const smooth=run?1-Math.exp(-dt*8.5):1;

  if(run){
   time+=dt;
   if(!pointer&&selectedCity===-1&&inspect<0)gy+=dt*(mode==='Core'?.225:mode==='Atlas'?.098:0)
  }
  yaw=mix(yaw,gy,smooth);pitch=mix(pitch,gp,smooth);axis=mix(axis,mouse,smooth);
  shapeMix=shapeMix.map((v,i)=>mix(v,+(indices.Core===i),run?1-Math.exp(-dt*3.25):1));
  c.clearRect(0,0,W,H);c.save();c.globalCompositeOperation='lighter';
  for(const [x,y,size,v] of stars){
   const a=.14+.11*sin(v+time);c.globalAlpha=a;c.fillStyle='#f4e8ff';
   c.fillRect(x*W,y*H+sin(time*.46+v)*3,size,size)
  }
  if(mode==='Atlas')atlas();if(mode==='Flow')flow();if(mode==='Pulse')pulse();if(mode==='Core')core();
  c.restore();if(run)schedule()
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()});
 return {open,select,close,reset,shuffle,motion,toggle(){motion(!run)},get playing(){return run},get index(){return indices[mode]}}
}
