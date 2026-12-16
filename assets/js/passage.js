(async()=>{
const $=s=>document.querySelector(s),clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},at=(p,a,b)=>smooth((p-a)/(b-a)),lerp=(a,b,t)=>a+(b-a)*t;
const media=matchMedia('(prefers-reduced-motion: reduce)'),imgs={},posters=[];let playing=0,last=0,activeKind='entry',activeP=0,renderer,scene,camera,lastW=0,lastH=0,portals=[],worlds=[],floor,light,fit,aspect;
await document.fonts.ready;
// Only the standalone reduced-motion/error screen uses the poster.
let posterLoad;
async function showStaticPoster(){
  if(parent!==window)return;
  posterLoad??=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.onload=resolve;
    script.onerror=reject;
    script.src='./js/posters.js';
    document.head.append(script);
  }).then(async()=>{
    const img=new Image();
    img.src=window.STUDY_ASSETS['ieum-original.png'];
    await img.decode();
    imgs['ieum-original.png']=img;
    posters[0]=poster(0);
    $('#static-poster').style.backgroundImage='url("'+posterURL(0)+'")';
  }).catch(()=>document.body.classList.add('failed'));
  await posterLoad;
}
function poster(n,bare=false){const c=document.createElement('canvas');c.width=innerWidth*1.3;c.height=innerHeight*1.3;const x=c.getContext('2d'),w=c.width,h=c.height,mobile=w/h<.8;x.fillStyle=n?'#252b25':'#11100f';x.fillRect(0,0,w,h);const im=imgs[n?'deosup-original.jpg':'ieum-original.png'];x.save();if(n){const sx=0,sy=0,sw=im.width,sh=im.height;let scale=Math.max(w/sw,h/sh);x.drawImage(im,sx,sy,sw,sh,(w-sw*scale)/2,(h-sh*scale)/2,sw*scale,sh*scale)}else{const sw=im.width,sh=im.height;let scale=h/sh*1.16;x.drawImage(im,0,0,sw,sh,(w-sw*scale)/2,(h-sh*scale)/2,sw*scale,sh*scale)}x.restore();x.fillStyle=n?'#12170d4d':'#08070466';x.fillRect(0,0,w,h);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0008');g.addColorStop(.4,'#0000');g.addColorStop(1,'#000b');x.fillStyle=g;x.fillRect(0,0,w,h);if(bare)return c;x.textAlign='center';x.fillStyle='#f3f3ec';x.font=`${Math.round(w*(mobile?.044:.012))}px P`;x.fillText(n?'02 / Selected Works':'01 / Selected Works',w/2,h*.14);x.font=`400 ${Math.round(w*(n?(mobile?.195:.20):(mobile?.31:.29)))}px F`;x.fillText(n?'DEOSUP':'IEUM',w/2,h*.63);x.font=`${Math.round(w*(mobile?.037:.015))}px P`;x.fillText(n?'공간을 이해하고, 예약으로.':'다른 목소리, 하나의 노래.',w/2,h*.78);return c}
function posterURL(i){
  const art=posters[i];
  if(!art)return '';
  if(typeof art==='string')return art;
  return posters[i]=art.toDataURL();
}




const logoCache=[-197743571,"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"];
function logoShape(){
  // Rebuild with cache-logo.mjs when the SVG changes. Keep the original sampler as fallback.
  let hash=0;
  for(const c of LOGO_PATH)hash=(Math.imul(hash,31)+c.charCodeAt(0))|0;
  if(hash===logoCache[0]&&new Uint8Array(new Uint16Array([1]).buffer)[0]){
    const xy=new Float32Array(Uint8Array.from(atob(logoCache[1]),c=>c.charCodeAt(0)).buffer);
    const shape=new T.Shape();
    for(let i=0;i<xy.length;i+=2){
      const x=(xy[i]-668)*.012,y=(650-xy[i+1])*.012;
      if(i===0)shape.moveTo(x,y);else shape.lineTo(x,y);
    }
    shape.closePath();
    return shape;
  }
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

    const nc=document.createElement('canvas');nc.width=1024;nc.height=180;const nx=nc.getContext('2d');nx.fillStyle='#efeee7';nx.font='125px F';nx.textAlign='center';nx.fillText(n?'DEOSUP':'IEUM',512,135);
    const nt=new T.CanvasTexture(nc);nt.colorSpace=T.SRGBColorSpace;const label=new T.Mesh(new T.PlaneGeometry(6.4,1.125),new T.MeshBasicMaterial({map:nt,transparent:true,depthWrite:false}));label.position.set(0,6,0);label.visible=false;g.add(label);
    portals.push({g,logo,mask,label});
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
function fallback(){failed=true;document.body.classList.add('failed');showStaticPoster()}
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

function resetPortal(o){o.label.visible=false;o.logo.material.forEach(m=>{m.transparent=false;m.opacity=1});o.mask.visible=o.logo.visible=true}
try{
 renderer=new T.WebGLRenderer({antialias:true,stencil:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));renderer.setClearColor(0x1e211d,1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=1;build();buildWorlds();
 // The first frame already has its geometry and textures. Rebuild only on resize.
 lastW=innerWidth;lastH=innerHeight;renderer.setSize(lastW,lastH,false);
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;viewport.prepend(renderer.domElement);document.body.classList.add('webgl');
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
}catch(e){console.warn(e);fallback()}
function render(){
 document.body.classList.toggle('reduce',media.matches);
 if(media.matches){showStaticPoster();return}
 if(failed||!renderer)return;
 const resized=lastW!==innerWidth||lastH!==innerHeight;
 if(resized){lastW=innerWidth;lastH=innerHeight;layout();scene.traverse(o=>{o.geometry?.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material?.dispose()});build();buildWorlds();renderer.shadowMap.needsUpdate=true;renderer.setSize(innerWidth,innerHeight,false)}
 const{kind,p}=progress(scrollY);activeKind=kind;activeP=p;
 if(!resized&&state.kind===kind&&state.p===p)return;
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
   worlds.forEach(o=>{o.g.visible=true;o.intro.material.opacity=1;});portals.forEach(o=>{o.g.visible=true;o.label.visible=true;o.label.material.opacity=at(t,0,.12)*(1-at(t,.88,1));});
  }else{approach(1,smooth((p-.57)/.43));}
 }else{
  if(p<.27){returnOutside(1,p/.27);}
  else{
   const t=smooth((p-.27)/.73);
   approach(1,0);
   const z=outsideDistance()*(1+1.25*t);
   camera.position.set(24,2+1.6*t,z);
   camera.lookAt(24,2+1.6*t,z-25);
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

