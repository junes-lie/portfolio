// Perspective shared by the 34-degree Three camera and the readable DOM layers.
window.roomPath=(p,n)=>{
  const z=-30+4/Math.tan(17*Math.PI/180);
  return {x:(n?-1:1)*4.9*Math.sin(p*Math.PI*2),
    y:-.6+1.35*Math.sin(p*Math.PI*.83),z:z-(z+70)*p};
};
window.makeJourney=root=>{
  const pin=root.querySelector('.portal-pin');
  const stage=document.createElement('div');
  stage.className='depth-stage';
  pin.append(stage);
  const articles=[...root.querySelectorAll('.p-project')];
  const anchors=[];
  function move(parent,nodes){
    for(const node of nodes){
      if(node.parentNode){const slot=document.createComment('depth');node.before(slot);anchors.push([slot,node])}
      parent.append(node);
    }
  }
  const tracks=[...root.querySelectorAll('.passage')];
  const number=document.createElement('span');
  number.className='depth-count';
  stage.append(number);
  let groups=[],state='',active=null;
  const make=(tag,name)=>Object.assign(document.createElement(tag),{className:name});
  function layout(on){
    const compact=innerWidth<800||innerWidth/innerHeight<.92;
    const mode=on?(compact?'small':'wide'):'off';
    if(state!==mode){
      if(state&&state!=='off'){
        groups.flat().forEach(el=>el.remove());
        for(const [slot,node] of anchors.reverse())slot.replaceWith(node);
        anchors.length=0;
      }
      state=mode;active=null;
      if(!on){
        stage.hidden=true;
        articles.forEach(el=>el.hidden=false);
        tracks.forEach(el=>el.style.removeProperty('height'));
        return;
      }
      stage.hidden=false;
      groups=articles.map((el,n)=>{
        const list=[];
        function add(...nodes){
          const section=make('section','depth-stop p-case-editorial '+(n?'forest':'sound'));
          const body=make('div','depth-body');
          move(body,nodes.filter(Boolean));section.append(body);
          stage.append(section);list.push(section);section.inert=true;
          section.style.visibility='hidden';
        }
        const all=[...el.querySelectorAll('section')];
        for(const s of all){
          const kids=[...s.children];
          if(s.matches('.p-compare-section')){
            add(kids[0]);
            if(compact){
              const [before,after]=kids[1].children;
              add(before);add(after,kids[2]);
              const [old,now]=kids[3].children;
              add(old);add(now,kids[4]);
            }else{add(kids[1],kids[2]);add(kids[3],kids[4])}
          }else if(s.matches('.p-case-opening,.p-case-closing')){
            add(...kids);
          }else{
            const pic=s.querySelector(':scope > figure,:scope > .p-screen-pair');
            const copy=kids.filter(k=>k!==pic);
            if(compact){
              for(const unit of copy)add(unit);
              if(pic)add(pic);
            }else{
              const prose=make('div','depth-prose');move(prose,copy);
              add(prose,pic);
            }
          }
        }
        el.hidden=true;
        tracks[n].style.height=((n?540:320)+list.length*152)+'vh';
        return list;
      });
    }
    if(!on)return;
    for(const el of groups.flat()){
      const body=el.firstChild;
      body.style.zoom='1';
      const fit=Math.min(1,innerHeight*.78/body.scrollHeight,innerWidth*.94/body.scrollWidth);
      body.style.zoom=fit;
    }
  }
  function show(n,t,retreat=0){
    const list=groups[n],count=list.length;
    const raw=Math.min(count,Math.max(0,t/1.52));
    const step=Math.floor(raw),frac=raw-step;
    const v=Math.min(1,frac/.67),ease=v*v*(3-2*v);
    const u=step+ease,p=u/count;
    // Front content leaves the camera frustum before the next stop is exposed.
    const idx=Math.round(u)-1,el=list[idx];
    if(active!==el){
      if(active){
        active.style.visibility='hidden';active.inert=true;
        active.querySelectorAll('video').forEach(v=>v.pause());
      }
      active=el;
      if(el){
        el.style.visibility='visible';el.inert=false;
        number.textContent=(n?'02   /   DEOSUP':'01   /   IEUM')+'     '+String(idx+1).padStart(2,'0')+'  —  '+String(count).padStart(2,'0');
      }
    }
    const delta=u-idx-1;
    const alpha=el?limit((.49-Math.abs(delta))/.26)*(1-retreat):0;
    stage.dataset.room=n?'forest':'sound';
    stage.style.setProperty('--shade',limit(u*1.6)*(.54+.46*alpha)*(1-retreat));
    number.style.opacity=alpha;
    if(el){
      const at=roomPath((idx+1)/count,n),eye=roomPath(p,n);
      const f=innerHeight/(2*Math.tan(17*Math.PI/180));
      const unit=f/(.55*53.08/count);
      const x=(at.x-eye.x)*unit,y=(eye.y-at.y)*unit;
      const z=(at.z-eye.z)*unit-retreat*f*.8;
      el.style.opacity=alpha;
      // Artwork sits nearer the eye than its accompanying type.
      const media=el.querySelectorAll('figure');
      media.forEach((node,i)=>{
        const amount=(i?.28:.52)*delta;
        node.style.transform='translateX('+(-amount*12)+'%) scale('+(1+amount)+')';
      });
      el.style.transform='translate3d('+x+'px,'+y+'px,'+z+'px)';
      el.inert=alpha<.25;
    }
    return p;
  }
  function clear(){
    if(active){active.style.visibility='hidden';active.inert=true;active.querySelectorAll('video').forEach(v=>v.pause());active=null}
    stage.style.setProperty('--shade',0);number.style.opacity=0;
  }
  return {layout,show,clear,count:n=>groups[n].length,dispose:()=>{layout(false);stage.remove()}};
};
