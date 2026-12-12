window.introMarkup=`<div class="intro-sticky"><div class="intro-light"></div><div class="intro-copy"><h1>이지선<br><span>UI/UX Designer</span></h1><div><a href="#about-start">소개 보기 <span>↗</span></a><a href="#selected-works">대표작 보기 <span>↗</span></a></div><p>답답함을 덜고,<br>쓰는 즐거움을 더합니다.</p></div></div>`;
const limit=v=>Math.min(1,Math.max(0,v));
window.mountIntro=(el,st)=>{
  const host=el.querySelector('.intro-light'),copy=el.querySelector('.intro-copy');
  el.querySelector('a').href='#keyfacts-section';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let hero,last=-1,raf;
  try{hero=buildShadowHero(host)}catch{host.classList.add('flat')}
  function paint(){
    const footer=document.getElementById('site-footer');
    if(footer&&!reduced.matches){
      const f=limit(1-footer.getBoundingClientRect().top/innerHeight);
      footer.style.setProperty('--sun-x',(36+18*f)+'%');
      footer.style.setProperty('--shadow-x',((1-f)*7)+'vw');
    }
    const r=el.getBoundingClientRect(),p=limit(-r.top/Math.max(1,r.height-innerHeight));
    if(hero&&!hero.ready&&!document.body.classList.contains('failed')){raf=requestAnimationFrame(paint);return}
    if(last!==p){last=p;hero?.render(p,reduced.matches)}
    const leaving=limit(1-r.bottom/innerHeight);
    // Keep the static introduction clear of the transparent fixed navigation.
    const clearance=document.querySelector('#nav')?.getBoundingClientRect().bottom||0;
    copy.style.clipPath=reduced.matches?'inset('+Math.max(0,clearance-copy.getBoundingClientRect().top)+'px 0 0)':'';
    host.style.opacity=1-limit(leaving/.65);
    copy.style.opacity=1-limit(leaving/.4);
  }
  function resize(){last=-1;paint()}
  addEventListener('scroll',paint);addEventListener('resize',resize);paint();
  return ()=>{cancelAnimationFrame(raf);removeEventListener('scroll',paint);removeEventListener('resize',resize)};
};
window.mountPassage=(root,st)=>{
  const journey=makeJourney(root);
  const getFrame=()=>root.querySelector('iframe');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let prev='',fail=false,raf=0,touch=0,until=0;
  function paint(){
    if(fail||media.matches)return;
    const h=innerHeight,rect=root.getBoundingClientRect();
    if(rect.top>h*1.5&&prev==="entry0.00000")return;
    const [a,b,c]=[...root.querySelectorAll('.passage')].map(el=>el.getBoundingClientRect());
    let kind,p;
    if(b.top>0){
      const t=Math.max(0,-a.top/h);
      kind=t<3.2?'entry':'detail1';
      if(t<3.2){p=t/3.2;journey.clear()}
      else p=journey.show(0,t-3.2);
    }else{
      const exiting=c.top<=0;
      const t=-(exiting?c:b).top/h;
      if(!exiting&&t>=5.4){
        kind='detail2';p=journey.show(1,t-5.4);
      }else{
        kind=exiting?'exit':'exchange';
        // The wheel lands on the threshold. Only further scrolling opens the view.
        p=exiting?(t<=.648?t/2.4:.27+.73*limit((t-.648)/1.25)):t/5.4;
        if(t<.18)journey.show(exiting?1:0,100,t/.18);
        else journey.clear();
      }
    }
    const key=kind+p.toFixed(5);if(key===prev)return;prev=key;
    const outside=kind==='exit'?limit((p-.27)/.73):0;
    root.style.setProperty('--daylight',limit((outside-.32)/.68).toFixed(4));
    root.style.setProperty('--edge',limit((outside-.52)/.48).toFixed(4));
    root.dataset.playhead=kind;root.dataset.fraction=p.toFixed(4);
    getFrame().contentWindow?.postMessage({type:'seek',kind,p},'*');
  }
  function refresh(){
    root.style.removeProperty('--daylight');root.style.removeProperty('--edge');
    root.classList.toggle('no-passage',fail||media.matches);
    journey.layout(!(fail||media.matches));prev='';paint();st.refresh();
  }
  function message(e){if(e.source===getFrame().contentWindow&&e.data?.type==='portal-ready'){fail=e.data.failed;refresh()}}
  function move(delta,e){
    if(fail||media.matches||document.querySelector('dialog[open]'))return;
    if(delta<0){cancelAnimationFrame(raf);raf=0;until=0;return}
    if(!delta)return;
    const now=performance.now();
    if(raf||now<until){e.preventDefault();e.stopImmediatePropagation();return}
    for(const el of [...root.querySelectorAll('.passage')].slice(1)){
      const y=el.getBoundingClientRect().top;
      if(y>.47*innerHeight||y<-.63*innerHeight)continue;
      e.preventDefault();e.stopImmediatePropagation();
      const from=scrollY,to=from+y+.648*innerHeight;
      function tick(time){
        const t=limit((time-now)/680);
        scrollTo(0,from+(to-from)*t);paint();
        if(t<1)raf=requestAnimationFrame(tick);else{raf=0;until=time+180}
      }
      raf=requestAnimationFrame(tick);break;
    }
  }
  const wheel=e=>move(e.deltaY,e),start=e=>touch=e.touches[0].clientY,drag=e=>{const y=e.touches[0].clientY;move(touch-y,e);touch=y};
  addEventListener('message',message);addEventListener('scroll',paint);addEventListener('resize',refresh);
  addEventListener('wheel',wheel,{capture:true,passive:false});addEventListener('touchstart',start,{passive:true});addEventListener('touchmove',drag,{capture:true,passive:false});
  media.addEventListener('change',refresh);getFrame().onload=()=>{prev='';paint()};refresh();
  const observer=new ResizeObserver(()=>{prev='';paint()});observer.observe(root);
  return ()=>{observer.disconnect();journey.dispose();cancelAnimationFrame(raf);removeEventListener('message',message);removeEventListener('scroll',paint);removeEventListener('resize',refresh);removeEventListener('wheel',wheel,true);removeEventListener('touchstart',start);removeEventListener('touchmove',drag,true);media.removeEventListener('change',refresh)};
};
