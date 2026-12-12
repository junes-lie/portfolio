(async()=>{
const $=s=>document.querySelector(s),clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},at=(p,a,b)=>smooth((p-a)/(b-a)),lerp=(a,b,t)=>a+(b-a)*t;
const media=matchMedia('(prefers-reduced-motion: reduce)'),imgs={},posters=[],textures=[],bareTextures=[];let playing=0,last=0,activeKind='entry',activeP=0,renderer,scene,camera,lastW=0,lastH=0,portals=[],worlds=[],floor,light,fit,aspect;
await document.fonts.ready;
await Promise.all(Object.entries(STUDY_ASSETS).map(async([k,v])=>{const im=new Image();im.src=v;try{await im.decode();imgs[k]=im}catch{imgs[k]=null}}));
document.querySelectorAll('[data-src]').forEach(e=>e.src=STUDY_ASSETS[e.dataset.src]);
function poster(n,bare=false){const c=document.createElement('canvas');c.width=innerWidth*1.3;c.height=innerHeight*1.3;const x=c.getContext('2d'),w=c.width,h=c.height,mobile=w/h<.8;x.fillStyle=n?'#252b25':'#11100f';x.fillRect(0,0,w,h);const im=imgs[n?'deosup-original.jpg':'ieum-original.png'];x.save();if(n){const sx=0,sy=0,sw=im.width,sh=im.height;let scale=Math.max(w/sw,h/sh);x.drawImage(im,sx,sy,sw,sh,(w-sw*scale)/2,(h-sh*scale)/2,sw*scale,sh*scale)}else{const sw=im.width,sh=im.height;let scale=h/sh*1.16;x.drawImage(im,0,0,sw,sh,(w-sw*scale)/2,(h-sh*scale)/2,sw*scale,sh*scale)}x.restore();x.fillStyle=n?'#12170d4d':'#08070466';x.fillRect(0,0,w,h);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0008');g.addColorStop(.4,'#0000');g.addColorStop(1,'#000b');x.fillStyle=g;x.fillRect(0,0,w,h);if(bare)return c;x.textAlign='center';x.fillStyle='#f3f3ec';x.font=`${Math.round(w*(mobile?.044:.012))}px P`;x.fillText(n?'02 / Selected Works':'01 / Selected Works',w/2,h*.14);x.font=`400 ${Math.round(w*(n?(mobile?.195:.20):(mobile?.31:.29)))}px F`;x.fillText(n?'DEOSUP':'IEUM',w/2,h*.63);x.font=`${Math.round(w*(mobile?.037:.015))}px P`;x.fillText(n?'공간을 이해하고, 예약으로.':'다른 목소리, 하나의 노래.',w/2,h*.78);return c}
function rebuildArt(){for(const t of [...textures,...bareTextures])t.dispose();bareTextures.length=0;textures.length=0;posters.length=0;for(let i=0;i<2;i++){const c=poster(i);posters.push(c.toDataURL());const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;textures.push(t);const bt=new T.CanvasTexture(poster(i,true));bt.colorSpace=T.SRGBColorSpace;bareTextures.push(bt)}document.querySelectorAll('[data-art]').forEach(e=>e.style.backgroundImage=`url("${posters[+e.dataset.art]}")`)}



function logoShape(){
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',LOGO_PATH);
  const len=path.getTotalLength(),s=new T.Shape();
  for(let i=0;i<=1100;i++){const p=path.getPointAtLength(len*i/1100),x=(p.x-668)*.012,y=(650-p.y)*.012;if(i===0)s.moveTo(x,y);else s.lineTo(x,y)}s.closePath();return s;
}
function openingShape(){const s=new T.Shape();s.moveTo(-1.985,-2.57);s.lineTo(-1.985,.7);s.bezierCurveTo(-1.985,2.0,-1.22,2.81,0,2.81);s.bezierCurveTo(1.23,2.81,2,1.96,2,.7);s.lineTo(2,-2.57);s.closePath();return s}
function build(){
  aspect=innerWidth/innerHeight;fit=4/Math.tan(34*Math.PI/360);
  scene=new T.Scene();camera=new T.PerspectiveCamera(34,aspect,.015,220);
  scene.add(new T.AmbientLight(0xfff3dd,.85));
  light=new T.DirectionalLight(0xfff1d8,2.6);light.position.set(-9,15,12);light.castShadow=true;light.shadow.mapSize.set(1024,1024);Object.assign(light.shadow.camera,{left:-26,right:28,top:20,bottom:-20,near:.1,far:75});light.shadow.bias=-.00015;scene.add(light);
  const ground=new T.MeshStandardMaterial({color:'#272921',roughness:.94});
  floor=new T.Mesh(new T.PlaneGeometry(250,240),ground);floor.rotation.x=-Math.PI/2;floor.position.set(5,-2.58,-45);floor.receiveShadow=true;scene.add(floor);ground.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,vec3(0.0091,0.0123,0.0144),smoothstep(20.0,65.0,length(vViewPosition)));\n#include <opaque_fragment>')};
  const geo=new T.ExtrudeGeometry(logoShape(),{depth:3,bevelEnabled:true,bevelSize:.055,bevelThickness:.055,bevelSegments:3,steps:1});
  const face=new T.MeshStandardMaterial({color:'#eee0c2',roughness:.4,metalness:.14}),edge=new T.MeshStandardMaterial({color:'#9a896d',roughness:.48,metalness:.18});
  portals=[];
  for(let n=0;n<2;n++){
    const g=new T.Group();g.position.x=24*n;scene.add(g);
    const logo=new T.Mesh(geo,[face,edge]);logo.position.z=-2.475;logo.castShadow=true;logo.receiveShadow=true;logo.renderOrder=1;g.add(logo);
    const maskMat=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false,side:2,stencilWrite:true,stencilRef:n+1,stencilFunc:519,stencilZPass:7681});
    const mask=new T.Mesh(new T.ExtrudeGeometry(openingShape(),{depth:.001,bevelEnabled:false,curveSegments:64}),maskMat);mask.position.z=-2.49;mask.renderOrder=3;g.add(mask);
    const artMat=new T.MeshBasicMaterial({map:bareTextures[n],depthTest:false,depthWrite:false,stencilWrite:true,stencilRef:n+1,stencilFunc:514,stencilZPass:7680});
    const art=new T.Mesh(new T.PlaneGeometry(8*aspect,8),artMat);art.position.set(0,-.6,-20);art.renderOrder=4;g.add(art);const title=new T.Mesh(art.geometry,new T.MeshBasicMaterial({map:textures[n],transparent:true,opacity:0,depthTest:false,depthWrite:false,stencilWrite:true,stencilRef:n+1,stencilFunc:514,stencilZPass:7680}));title.renderOrder=5;g.add(title);
    const pool=new T.Group();
    const nc=document.createElement('canvas');nc.width=1024;nc.height=180;const nx=nc.getContext('2d');nx.fillStyle='#efeee7';nx.font='125px F';nx.textAlign='center';nx.fillText(n?'DEOSUP':'IEUM',512,135);
    const nt=new T.CanvasTexture(nc);nt.colorSpace=T.SRGBColorSpace;const label=new T.Mesh(new T.PlaneGeometry(6.4,1.125),new T.MeshBasicMaterial({map:nt,transparent:true,depthWrite:false}));label.position.set(0,6,0);label.visible=false;g.add(label);
    portals.push({g,logo,mask,art,title,pool,label});
  }
}
const chapters=[
 [
  {title:'함께할 곡을 발견하다.',desc:'곡을 살펴보고, 참여할 작업으로 들어갑니다.',image:'ieum-live-home-430.png',foot:'이음 · 최신 배포본 화면 / React 구현'},
  {title:'내가 맡을 파트를 고르다.',desc:'곡의 상세에서 참여할 파트를 확인하고 선택합니다.',image:'ieum-live-part-430.png',foot:'이음 · 곡 탐색 → 상세 → 파트 선택'},
  {title:'서로의 소리를 이어가다.',desc:'함께하는 작업을 한 공간에서 확인합니다.',image:'ieum-live-workspace-430.png',foot:'데모 화면의 수치는 실제 검증 성과가 아닙니다.'}
 ],[
  {title:'예약 전에, 무엇을 확인할까.',desc:'기존 데스크톱의 세미나룸 안내. 비교할 과업은 이용 조건 확인 → 예약 진입입니다.',image:'deosup-before-seminar.png',foot:'더숲 · 기존 데스크톱 / 동일 과업 비교'},
  {title:'조건 확인에서 예약까지.',desc:'428px 모바일 웹앱에서 이용 안내와 예약 진입을 이어갑니다.',image:'deosup-live-seminar-428.png',foot:'4인 팀 · 더숲안내 담당 / 메인 공동'},
  {title:'방문할 공간을 살펴보다.',desc:'모바일에서 공간 정보를 살펴보는 흐름까지 이어집니다.',image:'deosup-live-space-detail-428.png',foot:'팀 결과 화면 · 개인 담당 범위와 구분'}
 ]
];
const points=[{x:0,y:-.6,z:-30+4/Math.tan(34*Math.PI/360)},{x:0,y:0,z:-24},{x:-2.8,y:.6,z:-46},{x:2,y:0,z:-62},{x:0,y:2,z:-77.5}];
function travel(p){
 const linear=(a,b,u)=>({x:lerp(a.x,b.x,u),y:lerp(a.y,b.y,u),z:lerp(a.z,b.z,u)});
 const curve=(a,b,via,u)=>{const c={x:2*via-(a.x+b.x)/2,y:(a.y+b.y)/2+.3,z:(a.z+b.z)/2};const v=1-u;return{x:v*v*a.x+2*v*u*c.x+u*u*b.x,y:v*v*a.y+2*v*u*c.y+u*u*b.y,z:v*v*a.z+2*v*u*c.z+u*u*b.z}};
 if(p<.18)return linear(points[0],points[1],smooth(p/.18));
 if(p<=.31)return points[1];
 if(p<.46)return curve(points[1],points[2],6.5,smooth((p-.31)/.15));
 if(p<=.59)return points[2];
 if(p<.74)return curve(points[2],points[3],-8.3,smooth((p-.59)/.15));
 if(p<=.87)return points[3];
 return points[3];
}
function buildWorlds(){worlds=buildProjectSpaces(T,scene,imgs,chapters,points,aspect);}
const phases=[{kind:'entry',length:3.2},{kind:'detail1',length:8},{kind:'exchange',length:5.4},{kind:'detail2',length:8},{kind:'exit',length:2.4}];
let sum=0;phases.forEach(a=>{a.start=sum;sum+=a.length});
const viewport=$('#viewport'),journey=$('#journey');
function layout(){journey.style.height=(sum+1)*innerHeight+'px'}
function total(){return document.documentElement.scrollHeight-innerHeight}
function progress(y){const t=clamp(y/(sum*innerHeight))*sum;const a=phases.find(a=>t<a.start+a.length)||phases.at(-1);return{kind:a.kind,p:clamp((t-a.start)/a.length)}}
function seekStage(kind,p){playing=0;retreat=null;const a=phases.find(a=>a.kind===kind);if(a)scrollTo(0,(a.start+a.length*clamp(p))*innerHeight);render()}
function seekAll(p){scrollTo(0,clamp(p)*total());render()}
let state={},lastCopy='',failed=false;
function fallback(){failed=true;document.body.classList.add('failed');$('#static-poster').style.backgroundImage=`url("${posters[0]}")`}
function drawSpace(n,p){
 const q=roomPath(p,n);
 camera.position.set(q.x+24*n,q.y,q.z);camera.lookAt(q.x+24*n,q.y,q.z-25);
 worlds.forEach((o,i)=>o.g.visible=i===n);floor.visible=true;
 worlds[n].intro.material.opacity=1-at(p,0,.044);
 portals[n].g.visible=false;
}
function outsideDistance(){return aspect<.8?Math.max(29,15.7/aspect):18.5;}
function approach(n,t){
 const z=lerp(outsideDistance(),-30+fit,t),y=lerp(2,-.6,t);
 camera.position.set(24*n,y,z);camera.lookAt(24*n,y,z-25);
 const o=portals[n];o.g.visible=true;o.logo.visible=o.mask.visible=z>=-2.5;
 worlds[n].g.visible=true;worlds[n].intro.material.opacity=1;worlds[n].content.forEach(s=>{s.visible=true;s.material.opacity=0;});
}
function returnOutside(n,p){
 // No reading holds on retreat. A single ease keeps the passage a quick sweep.
 const t=smooth(p),split=.66;
 if(t<split){
   const u=(1-t/split)*.48;
   const backward=u<.18?u:u<.33?.31+u-.18:.59+u-.33;
   drawSpace(n,1-t/split);$('#space-copy').style.opacity=0;$('#space-footer').style.opacity=0;
 }else approach(n,1-(t-split)/(1-split));
}

function resetPortal(o){o.label.visible=false;o.logo.material.forEach(m=>{m.transparent=false;m.opacity=1});o.art.visible=o.title.visible=false;o.art.material.transparent=false;o.art.material.opacity=1;o.art.material.stencilFunc=514;o.title.material.stencilFunc=514;o.title.material.opacity=0;o.mask.visible=o.logo.visible=true;o.art.position.set(0,-.6,-30);o.art.scale.setScalar(1);o.title.position.copy(o.art.position);o.title.scale.copy(o.art.scale)}
try{
 rebuildArt();renderer=new T.WebGLRenderer({antialias:true,stencil:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));renderer.setClearColor(0x1e211d,1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=1;build();buildWorlds();renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;viewport.prepend(renderer.domElement);document.body.classList.add('webgl');
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
}catch(e){console.warn(e);fallback()}
function render(){
 document.body.classList.toggle('reduce',media.matches);
 if(media.matches){$('#static-poster').style.backgroundImage=`url("${posters[0]}")`;return}
 if(failed||!renderer)return;
 if(lastW!==innerWidth||lastH!==innerHeight){lastW=innerWidth;lastH=innerHeight;layout();rebuildArt();scene.traverse(o=>{o.geometry?.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material?.dispose()});build();buildWorlds();renderer.shadowMap.needsUpdate=true;renderer.setSize(innerWidth,innerHeight,false)}
 const{kind,p}=progress(scrollY);activeKind=kind;activeP=p;
 const inside=-30+fit;let which=kind==='detail2'||kind==='exit'||kind==='exchange'?1:0;
 $('.opening').style.opacity=kind==='entry'?1-at(p,0,.18):0;
 $('#space-copy').style.opacity=0;$('#space-footer').style.opacity=0;$('#leave-title').style.opacity=0;$('#exit-wash').style.opacity=0;
 worlds.forEach(o=>{o.g.visible=false;o.content.forEach(s=>s.material.opacity=0);});portals.forEach(o=>{o.g.visible=false;resetPortal(o)});floor.visible=true;
 if(kind==='detail1'||kind==='detail2')drawSpace(which,p);
 else if(kind==='entry'){
  approach(0,at(p,.08,1));
 }else if(kind==='exchange'){
  if(p<.12){which=0;returnOutside(0,p/.12);}
  else if(p<.57){
   const t=smooth((p-.12)/.45),z=outsideDistance()+Math.sin(t*Math.PI)*((aspect<.8?36/(2*Math.tan(34*Math.PI/360)*aspect):34)-outsideDistance()),y=2+Math.sin(t*Math.PI)*1.2;
   camera.position.set(24*t,y,z);camera.lookAt(24*t,y,z-25);
   worlds.forEach(o=>{o.g.visible=true;o.intro.material.opacity=1;});portals.forEach(o=>{o.g.visible=true;o.title.material.opacity=1;o.label.visible=true;o.label.material.opacity=at(t,0,.12)*(1-at(t,.88,1));});
  }else{approach(1,smooth((p-.57)/.43));}
 }else{
  if(p<.27){returnOutside(1,p/.27);}
  else{
   const t=smooth((p-.27)/.73);camera.position.set(24,2,outsideDistance()+26*t);camera.lookAt(24,2,outsideDistance()-25+26*t);
   const o=portals[1];o.g.visible=t<1;worlds[1].g.visible=t<1;worlds[1].intro.material.opacity=1;o.title.material.opacity=1;
   o.logo.material.forEach(m=>{m.transparent=true;m.opacity=1-t;});o.art.material.transparent=true;o.art.material.opacity=1-t;o.title.material.opacity=1-t;
   $('#exit-wash').style.opacity=at(t,0,.8);$('#leave-title').style.opacity=at(t,.5,1);$('#leave-title').style.transform=`translateY(${45*(1-at(t,.5,1))}px)`;
  }
 }

 const inDeosup=worlds[1].g.visible&&camera.position.z<-2.5;
 $('#space-copy').style.color=inDeosup?'#203b2c':'#f2f1e7';$('#space-footer').style.color=inDeosup?'#203b2c':'#f2f1e7';
 const lightState=kind+':'+which+':'+worlds.map(o=>o.g.visible).join(',');if(state.lightState!==lightState)renderer.shadowMap.needsUpdate=true;
 renderer.autoClear=false;renderer.clear();renderer.render(scene,camera);
 // Preserve the doorway stencil across passes. Each portal reveals a complete
 // world, not a poster; after crossing its threshold that world fills the view.
 worlds.forEach((w,n)=>{
   if(!w.g.visible)return;
   const clipped=camera.position.z>=-2.5;
   w.scene.traverse(o=>{if(!o.material)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){
     m.stencilWrite=true;m.stencilRef=n+1;m.stencilFunc=clipped?514:519;m.stencilZPass=7680;
   }});
   w.backdrop.position.set(camera.position.x,camera.position.y,camera.position.z-150);
   renderer.clearDepth();renderer.render(w.scene,camera);
 });
 $('#status').textContent=({entry:'입구 너머 이음으로 접근',detail1:'이음 상세 공간',exchange:'이음에서 후진 → 문 밖 → 더숲 진입',detail2:'더숲 상세 공간',exit:'Other Works로 이탈'})[kind]+' '+Math.round(p*100)+'%';$('#scrub').value=Math.round(scrollY/total()*1000);
 state={kind,p,lightState,camera:camera.position.toArray(),which,overflow:document.documentElement.scrollWidth>innerWidth,copyOpacity:$('#space-copy').style.opacity,screenPositions:worlds[which]?.screens.map(s=>s.position.toArray()),webgl:!failed,reduced:media.matches};
}
$('#play').onclick=()=>{if(scrollY>=total()-1)seekAll(0);playing=1};$('#reverse').onclick=()=>{if(scrollY<2)seekAll(1);playing=-1};$('#pause').onclick=()=>{playing=0;retreat=null;};$('#scrub').oninput=e=>{playing=0;retreat=null;seekAll(e.target.value/1000)};$('#hide').onclick=()=>$('#review').classList.toggle('collapsed');
document.querySelectorAll('[data-stop]').forEach(e=>e.onclick=()=>seekStage(e.dataset.stop,e.dataset.stop.startsWith('detail')?.245:0));
// The final reading stop consumes one forward gesture and sweeps to the same
// doorway. Geometry still derives from scroll position, so reverse remains exact.
let retreat=null,lastGesture=0,settledUntil=0,touchY=0;
function forwardGesture(delta,e){
 playing=0;
 if(media.matches||failed||!delta||e.target.closest?.('#review'))return;
 const now=performance.now(),gap=now-lastGesture;lastGesture=now;
 if(delta<0){retreat=null;settledUntil=0;return;}
 if(retreat||(now<settledUntil&&gap<180)){e.preventDefault();return;}
 const s=progress(scrollY),alreadyReturning=s.kind==='exchange'&&s.p<.12||s.kind==='exit'&&s.p<.27,idx=s.kind==='detail1'||s.kind==='exchange'&&s.p<.12?2:s.kind==='detail2'||s.kind==='exit'&&s.p<.27?4:-1;
 // .87 is the end of the third reading hold; .74–.87 stays freely readable.
 if(idx<0||!alreadyReturning&&s.p<.87)return;
 const next=phases[idx],end=next.start+next.length*(idx===2?.12:.27);
 e.preventDefault();const from=alreadyReturning?scrollY:next.start*innerHeight;scrollTo(0,from);render();
 retreat={start:now,from,to:end*innerHeight,duration:720};
}
addEventListener('wheel',e=>forwardGesture(e.deltaY,e),{passive:false});
addEventListener('touchstart',e=>{playing=0;touchY=e.touches[0]?.clientY||0;},{passive:true});
addEventListener('touchmove',e=>{const y=e.touches[0]?.clientY||0,dy=touchY-y;touchY=y;forwardGesture(dy,e);},{passive:false});
addEventListener('keydown',e=>{if(['PageDown','ArrowDown',' '].includes(e.key))forwardGesture(1,e);else if(['PageUp','ArrowUp'].includes(e.key))forwardGesture(-1,e);else if(e.key==='Escape'){retreat=null;playing=0;}});
addEventListener('scroll',render,{passive:true});addEventListener('resize',()=>{retreat=null;render()});media.addEventListener('change',()=>{retreat=null;layout();render()});
function tick(t){
 if(retreat&&!media.matches&&!failed){const q=retreat,u=clamp((t-q.start)/q.duration);scrollTo(0,lerp(q.from,q.to,u));render();if(u===1){retreat=null;settledUntil=t+350;}}
 else if(playing&&!media.matches&&!failed){const direction=playing;seekAll(scrollY/total()+direction*Math.min(50,t-last)/110000);if(scrollY<=0&&direction<0||scrollY>=total()-1&&direction>0)playing=0}
 last=t;requestAnimationFrame(tick)
}requestAnimationFrame(tick);
function checkClearance(){
 const hits=[];
 worlds.forEach((world,n)=>{for(let i=0;i<=1000;i++){const q=travel(i/1000);world.g.children.forEach(o=>{if(o.geometry?.type!=='BoxGeometry')return;o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;const v={x:q.x-o.position.x,y:q.y-o.position.y,z:q.z-o.position.z};if(['x','y','z'].every(k=>v[k]>b.min[k]-.12&&v[k]<b.max[k]+.12))hits.push({n,p:i/1000,position:o.position.toArray()});});}});return{sampleCount:2002,hits};
}
window.study={checkClearance,seek:seekStage,seekAll,snapshot:()=>({...state,scroll:scrollY,playing,retreat:!!retreat,reduced:media.matches,failed,content:worlds[state.which]?.content.map(o=>({role:o.userData.role,size:[o.geometry.parameters.width,o.geometry.parameters.height],position:o.position.toArray(),distance:camera.position.z-o.position.z,visible:o.visible,opacity:o.material.opacity}))}),loseContext:()=>renderer.forceContextLoss()};layout();window.studyReady=true;render();
})();

