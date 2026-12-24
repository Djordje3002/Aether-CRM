// Perspective camera and particle renderer. Coordinates use the radius of the orbit as one unit.
function makeScene(data,onSelect){
 const canvas=document.querySelector('#map'),ctx=canvas.getContext('2d'),layer=document.querySelector('#labels'),TAU=Math.PI*2;
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n)),mix=(a,b,f)=>a+(b-a)*f;
 let seed=176,panning=false,ordered=false,order=0,baseAngle=.4;
 const dial=document.querySelector('#tilt'),degrees=document.querySelector('#slope output');
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 let w=0,h=0,r=0,dpr=1,time=0,last=0,yaw=0,goal=0,pitch=0,tilt=0,zoom=1,target=1,panX=0,panY=0,toX=0,toY=0,drift=0,hover=-1,focus=-1,active=true,visible=true,age=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let flight=0,auto=!reduced,enabled=data.map(()=>true),motion=!reduced;
 const labels=data.map((d,i)=>{
  const el=document.createElement('button');el.className='node';el.style.setProperty('--c',d.color);
  el.innerHTML='<b class="pin"></b>'+d.name+'<small>'+d.count.toLocaleString('en-US')+'</small>';
  el.addEventListener('click',()=>onSelect(i));
  el.onpointerenter=()=>hover=i;el.onpointerleave=el.onblur=()=>hover=-1;
  layer.appendChild(el);return {el,offset:0,x:0,y:0,width:0,height:0};
 });
 function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
  dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
  r=Math.min(w*.445,h*1.02);
  if(w<650)r=w*.465;
  labels.forEach(l=>{l.width=l.el.offsetWidth;l.height=l.el.offsetHeight});
 }
 new ResizeObserver(resize).observe(canvas);document.fonts.ready.then(resize);resize();
 // Pre-bake radial halos instead of blurring thousands of points in every frame.
 function sprite(c,star=false){
  const buf=document.createElement('canvas');buf.width=buf.height=128;
  const g=buf.getContext('2d'),grad=g.createRadialGradient(64,64,0,64,64,64);
  for(const [f,a] of (star?[[0,'#ffffff'],[.09,'#fff9ef'],[.17,c+'bf'],[.35,c+'55'],[1,c+'00']]:[[0,c+'ff'],[.28,c+'82'],[.6,c+'26'],[1,c+'00']]))grad.addColorStop(f,a);
  g.fillStyle=grad;g.fillRect(0,0,128,128);return buf;
 }
 const glow=(sp,x,y,a,b,alpha)=>{ctx.globalAlpha=alpha;ctx.drawImage(sp,x-a,y-b,2*a,2*b)};
 const warm=sprite('#ffc593',true);
 const clouds=data.map((d,i)=>{
  const count=i===0?1650:Math.round(245+Math.sqrt(d.count)*14);
  const points=Array.from({length:count},(_,j)=>{
   const scatter=j%6===0;
   const t=(j+.5)/count,radius=(.07+Math.pow(t,.79))*(scatter?1.32:1);
   const a=(j%5)*TAU/5+radius*5.8+rand()*(scatter?TAU:.87)+i;
   const depth=(rand()-.5)*(.11+(.95-radius)**2*.47)*(scatter?2.2:1);
   const ring=Math.floor(Math.sqrt(j/Math.PI)),first=Math.ceil(Math.PI*ring**2),last=Math.ceil(Math.PI*(ring+1)**2);
   const ph=(j-first)*TAU/(last-first),dist=1.15*Math.sqrt(first/count);
   return {rx:Math.cos(ph)*dist,rz:Math.sin(ph)*dist,rh:Math.max(0,.5-dist*.44)**2*1.3,x:Math.cos(a)*radius,z:Math.sin(a)*radius,y:depth+.115*Math.sin(a*2+radius*3)*radius,phase:rand()*TAU,size:rand()**4*1.45+.62,light:rand()};
  });
  return {...d,points,sp:sprite(d.color),star:sprite(d.color,true),angle:Math.atan2(d.z,d.x),radius:Math.hypot(d.z,d.x),power:1};
 });
 const dust=Array.from({length:1900},(_,j)=>{let a=rand()*TAU,q=.14+rand()**.78*.9;return {x:Math.cos(a)*q,z:Math.sin(a)*q,y:(rand()-.5)*(j%7===0?.5:.08),a,size:rand()**4*1.8+.45}});
 let cy,cx,cs,sn,sy,sz,radius,flat;
 function project(x,z,y=0){
  const dx=x*cs-z*sn,dz=z*cs+x*sn;
  const k=1/(1-.16*(dz*sz+y*sy));
  return {x:cx+radius*k*dx,y:cy+radius*k*(dz*flat-y*sz),z:dz,k};
 }
 function path(points,color,width,alpha,loop=false){
  ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);
  for(let j=1;j<points.length;j++)ctx.lineTo(points[j].x,points[j].y);
  if(loop)ctx.closePath();ctx.lineWidth=width;ctx.strokeStyle=color;ctx.globalAlpha=alpha;ctx.stroke();
 }
 function circle(a,q=1,y=0){return project(Math.cos(a)*q,Math.sin(a)*q,y)}
 function rings(){
  for(let m=1;m<=13;m++){
   const q=m<10?m*.1:m===10?.979:m===11?.991:m===12?1:1.034;
   let points=[];
   for(let j=0;j<168;j++)points.push(circle(j*TAU/168,q));
   if(m===11)ctx.setLineDash([1,5]);
   path(points,'#ffe0c5',m===12?1:.65,m===12?.54:m>=10?.33:m%3===0?.225:.122,true);
   ctx.setLineDash([]);
  }
  for(let j=0;j<120;j++){
   let a=j*TAU/120;
   if(j%5===0)path([circle(a,.09),circle(a,.98)],'#ffdeca',.55,.14);
   path([circle(a,j%5===0?.96:.987),circle(a,1)],'#ffe2cf',.8,j%5===0?.6:.28);
  }
  for(let i=0;i<6;i++){
   let a=i*TAU/6+time*.079;
   const pt=circle(a,1);glow(warm,pt.x,pt.y,10,10,.95);
   path(Array.from({length:14},(_,j)=>circle(a-j*.009,1)),'#ffddc7',1,.5);
  }
 }
 function link(a,b,n,lit){
  const ht=(.08+(n%4)*.04)*radius;
  const p0=a.p,p2=b.p,p1={x:mix(p0.x,p2.x,.45),y:mix(p0.y,p2.y,.45)-ht};
  ctx.beginPath();ctx.moveTo(p0.x,p0.y);ctx.quadraticCurveTo(p1.x,p1.y,p2.x,p2.y);
  ctx.strokeStyle=lit?'#fff7e7':b.color;ctx.lineWidth=lit?1.25:.85;ctx.globalAlpha=lit?.85:.45;ctx.stroke();
  function pos(t){let u=1-t;return {x:u*u*p0.x+2*t*u*p1.x+t*t*p2.x,y:u*u*p0.y+2*t*u*p1.y+t*t*p2.y}}
  const t=(time*(.17+n%4*.055)+n*.378)%1;
  const p=pos(t);
  path([pos(Math.max(0,t-.049)),p],'#fff7e1',lit?2:1.3,.77);
  glow(b.star,p.x,p.y,lit?19:11,lit?19:11,1);
 }
 // Ripples of ordered lights on the orbital surface
 const ripples=[];
 for(let row=0;row<20;row++){
  const q=.14+row*.042,n=Math.round(178*q);
  for(let j=0;j<n;j++){
   const a=TAU*(j+(row%2)*.5)/n;
   ripples.push({x:q*Math.cos(a),z:q*Math.sin(a),phase:q*14-a*3,swirl:a*2+q*11,q});
  }
 }
 function waveField(){
  ctx.fillStyle='#ffe4cd';
  for(const d of ripples){
   const peak=.5+.5*Math.sin(d.phase-time*.83);
   const ht=peak*.069+.024*Math.cos(d.swirl+time*1.3)-.056;
   const pt=project(d.x,d.z,ht);
   const s=pt.k*(.74+peak**3*1.36)*clamp(radius/500,.68,1.65);
   ctx.globalAlpha=(.14+peak**2*.64)*(1-.4*d.q);
   ctx.fillRect(pt.x,pt.y,s,s);
  }
 }
 function drawCloud(c,i){
  const p=c.p,sz0=radius*c.size*p.k*(1+.04*Math.sin(time*1.5+i)),power=c.power;
  const rotation=time*(i?.15:.21)+yaw*1.2,ca=Math.cos(rotation),sa=Math.sin(rotation);
  glow(c.sp,p.x,p.y,sz0*1.65,sz0*(.63+Math.abs(flat)*.65),.44*power);
  glow(c.sp,p.x,p.y,sz0*.76,sz0*(.26+Math.abs(flat)*.37),.63*power);
  let dx=0,dz=0,dy=0;
  for(let j=0;j<c.points.length;j++){
   const pt=c.points[j];const u=mix(pt.x,pt.rx,order),v=mix(pt.z,pt.rz,order);
   dx=u*ca-v*sa;dz=v*ca+u*sa;
   dy=dz*flat-mix(pt.y,pt.rh,order)*sz+.056*Math.sin(u*5+time*1.6+i)*(1-order*.64);
   const x=p.x+sz0*dx,y=p.y+sz0*dy;
   const t=.68+.32*Math.sin(pt.phase+time*2.2),s=mix(pt.size,1.36,order)*p.k*clamp(radius/475,.7,1.7);
   if(j%38===0&&order<.55)glow(c.star,x,y,s*6,s*6,t*power);
   ctx.fillStyle=pt.light>.46?'#ffefdb':c.color;ctx.globalAlpha=mix(t,.94,order)*power;
   ctx.fillRect(x,y,s,s);
  }
  glow(c.star,p.x,p.y,24*p.k,24*p.k,power);
 }
 function drawLabels(){
  const placed=[],mobile=w<650,margin=mobile?7:14,top=w<711?120:78,bottom=h-(w<571?110:77);
  labels.forEach((l,i)=>{
   const {p,color}=clouds[i],el=l.el,bw=l.width,bh=l.height;
   let show=enabled[i]&&p.x>-5&&p.x<w+5&&p.y>top-22&&p.y<bottom+26&&(!mobile||i<7||zoom>1.2||focus===i);
   let x=clamp(p.x,margin+bw/2,w-bw/2-margin),side=p.z>.32&&i!==0?1:-1;
   let offset=side*(mobile?32:clamp(radius*clouds[i].size*.46+22,37,73));
   let y=clamp(p.y+offset,top+bh/2,bottom-bh/2);
   if(show){
    const collides=(ty)=>clouds.some((c,j)=>enabled[j]&&Math.abs(c.p.x-x)<bw/2+13&&Math.abs(c.p.y-ty)<bh/2+(j===i?14:9))||placed.some(a=>Math.abs(a.x-x)<(bw+a.w)/2+7&&Math.abs(a.y-ty)<(bh+a.h)/2+8);
    if(collides(y)){
     const opt=[p.y-offset,...[-1,1,-2,2,-3,3].map(n=>y+n*(bh+9))].filter(a=>a>top+bh/2&&a<bottom-bh/2&&!collides(a)).sort((a,b)=>Math.abs(a-y)-Math.abs(b-y));
     if(opt.length)y=opt[0];else show=false;
    }
   }
   if(show){
    placed.push({x,y,w:bw,h:bh});
    l.offset=l.shown?mix(l.offset,y-p.y,.25):y-p.y;
    y=p.y+l.offset;
    const hot=hover===i||focus===i;
    el.classList.toggle('hot',hot);
    path([p,{x,y}],color,hot?1.5:1,hot?.99:.66);
    ctx.beginPath();ctx.arc(p.x,p.y,3.1,0,TAU);ctx.fillStyle='#fff9ef';ctx.globalAlpha=1;ctx.fill();
    el.style.transform='translate3d('+Math.round(x-bw/2)+'px,'+Math.round(y-bh/2)+'px,0) scale('+(hot?1.055:1)+')';
    el.style.zIndex=hot?30:Math.round(10+p.z*6);
   }
   let revealed=show&&(age>.41+i*.056||!motion);
   if(revealed!==l.revealed){el.style.opacity=revealed?1:0;el.style.pointerEvents=revealed?'auto':'none';el.tabIndex=revealed?0:-1;l.revealed=revealed}
   l.shown=show;
  });
 }
 function render(now){
  requestAnimationFrame(render);
  if(!active||!visible||!w||!h||now-last<12)return;
  let dt=clamp((now-last)*.001,0,.045);last=now;
  age+=dt;
  if(motion)time+=dt;
  order=mix(order,ordered?1:0,motion?Math.min(1,dt*5):1);
  if(!pointers.size&&focus<0&&hover<0&&!panning){
   if(auto){goal+=.068*dt;flight+=dt}
   goal+=drift*dt;drift*=Math.exp(-dt*4.1);
  }
  const ease=motion?1-Math.exp(-dt*8):1;
  yaw=mix(yaw,goal,ease);pitch=mix(pitch,tilt,ease);zoom=mix(zoom,target,ease);panX=mix(panX,toX,ease);panY=mix(panY,toY,ease);
  let f=motion?1-(1-clamp(age/1.68,0,1))**4:1;
  radius=r*zoom*(.54+.46*f);
  let angle=yaw-(1-f)*.43;
  cs=Math.cos(angle);sn=Math.sin(angle);
  baseAngle=Math.asin(clamp((h-105)*.365/r,.22,w<650?.99:.75));
  const deg=Math.round((baseAngle+tilt)*180/Math.PI);
  if(degrees.textContent!==deg+'°'){degrees.textContent=deg+'°';dial.value=deg}
  const slope=baseAngle+pitch+.31*(1-f)+(w>650?.056:0)*Math.sin(flight*.34);
  sy=Math.sin(slope);sz=Math.cos(slope);flat=sy*(w<650?clamp((h-128)*.358/r,1,1.62):1);
  cx=w*.5+panX*w;cy=h*.51-radius*flat*.105+panY*h;
  if(focus>=0){const d=clouds[focus],p=project(d.x,d.z,d.y);toX=clamp((cx-p.x)/w-(w>=650?.12:0),-1.5,1.5);toY=clamp((cy-p.y)/h-(w<650?.17:0),-1.5,1.5)}
  ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
  rings();waveField();
  if(order>.01){
   for(let i=-11;i<=11;i++){
    const u=i/12,v=Math.sqrt(1-u*u);
    path([project(u,-v),project(u,v)],'#ffe3c9',.68,order*.21);
    path([project(-v,u),project(v,u)],'#ffe3c9',.68,order*.21)
   }
  }
  const pulse=(time*.23)%1;
  path(Array.from({length:144},(_,j)=>circle(j*TAU/144,pulse)),'#ffdfbc',1.5,(1-pulse)*.36,true);
  for(const d of dust){
   const p=project(d.x,d.z,d.y),s=d.size*p.k;
   if(d.size>2.05)glow(warm,p.x,p.y,s*3,s*3,.52);
   ctx.globalAlpha=.5+.32*Math.sin(5*d.a+time*1.3);ctx.fillStyle='#ffe5d5';ctx.fillRect(p.x,p.y,s,s);
  }
  clouds.forEach((c,i)=>{
   c.p=project(c.x,c.z,c.y+.012*Math.sin(time+i));c.power=mix(c.power,!enabled[i]?.035:hover===i||i===focus?1:hover!==-1||focus!==-1?.45:1,ease);
  });
  clouds.forEach((c,i)=>{
   if(i&&enabled[i]){
    if(enabled[0])link(clouds[0],c,i,hover===i||focus===i);
    const n=[0,3,5,7,2,8,1,9,4,6,3][i];
    if(enabled[n])link(c,clouds[n],i+12,hover===i||hover===n);
   }
  });
  clouds.forEach(drawCloud);
  ctx.globalCompositeOperation='source-over';drawLabels();
 }
 const pointers=new Map();
 let px,py,distance=0,stamp;
 function pointerDist(){const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 function setZoom(n){target=clamp(n,.5,2.8);document.querySelector('#zoom').textContent=Math.round(target*100)+'%'}
 function release(){focus=-1;toX=toY=0}
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);drift=0;px=e.x;py=e.y;stamp=e.timeStamp;
  if(pointers.size===2)distance=pointerDist();
 }
 canvas.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return;
  pointers.set(e.pointerId,e);
  if(pointers.size===2){const d=pointerDist();if(distance)setZoom(target*d/distance);distance=d}
  else if(pointers.size===1){
   if(panning||e.shiftKey){focus=-1;toX=clamp(toX+(e.x-px)/w,-1.2,1.2);toY=clamp(toY+(e.y-py)/h,-1.2,1.2)}
   else{let dx=(e.x-px)/w*4.3;goal+=dx;tilt=clamp(tilt+(py-e.y)/h*1.75,.105-baseAngle,1.36-baseAngle);drift=clamp(500*dx/Math.max(8,e.timeStamp-stamp),-2,2)}
  }
  px=e.x;py=e.y;stamp=e.timeStamp;
 };
 canvas.onlostpointercapture=e=>{
  pointers.delete(e.pointerId);if(pointers.size){let p=pointers.values().next().value;px=p.x;py=p.y}
  if(e.timeStamp-stamp>90)drift=0;
 };
 canvas.addEventListener('wheel',e=>{e.preventDefault();setZoom(target*Math.exp(-e.deltaY*.0015))},{passive:false});
 canvas.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')goal+=e.key==='ArrowLeft'?-.32:.32;
  if(['ArrowUp','ArrowDown'].includes(e.key))tilt=clamp(tilt+(e.key==='ArrowUp'?.13:-.13),.105-baseAngle,1.36-baseAngle);
  if(e.key==='+'||e.key==='-')setZoom(target+(e.key==='+'?.15:-.15))
 };
 document.addEventListener('visibilitychange',()=>visible=!document.hidden);
 requestAnimationFrame(render);
 return {
  tilt(deg){tilt=deg*Math.PI/180-baseAngle},
  camera(name){panning=name==='Pan';if(!panning)ordered=name==='Orbit';if(ordered&&!panning){tilt=.34-baseAngle;setZoom(1.16)}},
  get auto(){return auto},toggle(){auto=!auto;drift=0},zoom(n){setZoom(n?target+n:1)},
  reset(){release();goal=Math.round(yaw/TAU)*TAU;flight=drift=tilt=0;setZoom(1)},
  focus(i){focus=i;drift=0;tilt=0;setZoom(1.79)},release,
  show(on){active=on;if(on){resize();setZoom(target)}},filter(mask){enabled=mask},motion(on){motion=on;auto=on}
 };
}
