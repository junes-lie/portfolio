window.introMarkup=`<div class="intro-sticky"><div class="intro-light"></div><div class="intro-copy"><h1>이지선<br><span>UI/UX Designer</span></h1><div><a href="#about-start">소개 보기 <span>↗</span></a><a href="#selected-works">대표작 보기 <span>↗</span></a></div><p>답답함을 덜고,<br>쓰는 즐거움을 더합니다.</p></div></div>`;
const limit=v=>Math.min(1,Math.max(0,v));
window.mountIntro=(el,st)=>{
  const host=el.querySelector('.intro-light'),copy=el.querySelector('.intro-copy');
  el.querySelector('a').href='#keyfacts-section';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let hero,last=-1,raf=0,started=false,finished=false;
  function fallback(){
    cancelAnimationFrame(raf);
    host.classList.add('flat');
    host.replaceChildren();
    hero=null;
  }
  try{
    hero=buildShadowHero(host);
    hero.canvas.addEventListener('webglcontextlost',fallback,{once:true});
  }catch{fallback()}
  function render(frame){
    if(last===frame)return;
    last=frame;
    hero?.render(frame,reduced.matches);
  }
  function finish(){
    finished=true;
    cancelAnimationFrame(raf);
    render(1);
  }
  // Keep keyboard focus off the covered page until the first visible frame.
  const covered=[];
  function uncover(){
    for(const node of covered.splice(0))node.inert=false;
  }
  function reveal(){
    uncover();
    if(started||!hero)return;
    started=true;
    if(reduced.matches||el.getBoundingClientRect().top<-1)return finish();
    let elapsed=0,previous;
    const tick=now=>{
      if(finished||!hero)return;
      // A long frame during loader teardown must not consume the whole reveal.
      elapsed+=Math.min(90,Math.max(0,now-(previous??now)));
      previous=now;
      const phase=limit(elapsed/1850);
      if(phase===1)return finish();
      render(phase*.68);
      raf=requestAnimationFrame(tick);
    };
    raf=requestAnimationFrame(tick);
  }
  function paint(){
    const footer=document.getElementById('site-footer');
    if(footer&&!reduced.matches){
      const f=limit(1-footer.getBoundingClientRect().top/innerHeight);
      footer.style.setProperty('--sun-x',(36+18*f)+'%');
      footer.style.setProperty('--shadow-x',((1-f)*7)+'vw');
    }
    const r=el.getBoundingClientRect();
    if(started&&!finished&&(reduced.matches||r.top<-.2*innerHeight))finish();
    const leaving=limit(1-r.bottom/innerHeight);
    // Keep the static introduction clear of the transparent fixed navigation.
    const clearance=document.querySelector('#nav')?.getBoundingClientRect().bottom||0;
    copy.style.clipPath='inset('+Math.max(0,clearance-copy.getBoundingClientRect().top)+'px 0 0)';
    host.style.opacity=1-limit(leaving/.65);
    copy.style.opacity=1-limit(leaving/.4);
  }
  function resize(){
    const phase=last;
    last=-1;
    if(reduced.matches)finish();
    else render(finished?1:Math.max(0,phase));
    paint();
  }
  render(reduced.matches?1:0);
  host.dataset.ready='pending';
  const deadline=performance.now()+6000;
  let checkFrame;
  function checkReady(){
    if(hero&&!hero.ready){
      if(performance.now()<deadline){checkFrame=requestAnimationFrame(checkReady);return}
      fallback();
    }
    last=-1;
    render(reduced.matches?1:0);
    host.dataset.ready='true';
  }
  checkReady();
  if(document.documentElement.dataset.trionnReady!=='true'){
    for(const node of document.querySelectorAll('#nav, main, #site-footer')){
      if(node.inert)continue;
      covered.push(node);
      node.inert=true;
    }
  }
  if(document.documentElement.dataset.trionnReady==='true')reveal();
  else {
    addEventListener('portfolio:prepare',reveal,{once:true});
    addEventListener('trionn-loader:complete',reveal,{once:true});
  }
  addEventListener('trionn-transition:complete',reveal,{once:true});
  addEventListener('scroll',paint);addEventListener('resize',resize);
  reduced.addEventListener('change',resize);paint();
  return ()=>{
    cancelAnimationFrame(raf);
    uncover();
    cancelAnimationFrame(checkFrame);
    removeEventListener('portfolio:prepare',reveal);removeEventListener('trionn-loader:complete',reveal);
    removeEventListener('trionn-transition:complete',reveal);
    removeEventListener('scroll',paint);removeEventListener('resize',resize);
    reduced.removeEventListener('change',resize);
    hero?.canvas.removeEventListener('webglcontextlost',fallback);
    host.replaceChildren();
  };
};
window.mountPassage=(root,st)=>{
  const journey=makeJourney(root);
  const getFrame=()=>root.querySelector('iframe');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let prev='',fail=false,raf=0,touch=0,until=0;
  let bookmark=null,viewportWidth=innerWidth,viewportHeight=innerHeight;
  let pending=null,restoreFrame=0,resizeTimer=0;
  const tracks=[...root.querySelectorAll('.passage')];
  // Keep an element from the original article. Two narrow stops can share
  // one wide stop, so the step number alone cannot identify the same work.
  function remember(a,b,c,h){
    const track=c.top<=0?2:b.top<=0?1:0;
    const offset=-[a,b,c][track].top/h;
    if(offset<0||(track===2&&offset>1.9)){bookmark=null;return}
    const base=track?5.4:3.2;
    const step=offset>=base?journey.current():null;
    const leaf=step&&(step.contains(bookmark?.leaf||null)?bookmark.leaf:
      step.querySelector('figure,.p-route-before,.p-kicker,h3,p'));
    const position=step?journey.indexOf(track,step):-1;
    bookmark={track,offset,leaf,within:offset-base-position};
  }
  function releaseBookmark(){
    if(!pending)return;
    pending=null;
    clearTimeout(resizeTimer);cancelAnimationFrame(restoreFrame);
  }
  function restorePosition(){
    if(!pending||inactive())return;
    const {mark,focus}=pending;
    const {track,leaf,within}=mark;
    const step=leaf?.closest('.depth-stop');
    const index=step?journey.indexOf(track,step):-1;
    const offset=index<0?mark.offset:(track?5.4:3.2)+index+within;
    const delta=tracks[track].getBoundingClientRect().top+innerHeight*offset;
    if(Math.abs(delta)>.6)scrollBy({top:delta,behavior:'instant'});
    bookmark=mark;prev='';paint(pending);
    if(focus?.isConnected&&focus!==document.activeElement)focus.focus({preventScroll:true});
  }
  function afterPins(){
    if(!pending)return;
    cancelAnimationFrame(restoreFrame);
    restoreFrame=requestAnimationFrame(restorePosition);
  }
  function resize(){
    let mark=inactive()?null:pending?.mark||bookmark;
    const focus=pending?.focus||(document.activeElement?.closest('.depth-stop:not([inert])')?document.activeElement:null);
    if(mark&&focus)mark.leaf=focus;
    if(raf&&mark){
      const next=atThreshold();
      if(next)mark={track:tracks.indexOf(next),offset:.648};
      cancelAnimationFrame(raf);raf=0;until=0;
    }
    touch=null;
    viewportWidth=innerWidth;viewportHeight=innerHeight;
    releaseBookmark();
    if(mark)pending={mark,focus};
    refresh();
    if(!pending)return;
    // Media queries can rebuild the About pin after this resize callback.
    restorePosition();
    resizeTimer=setTimeout(releaseBookmark,600);
  }
  function paint(restored){
    // Pin recalculation passes through unrelated stops. Only the restored
    // coordinates may retire the current video until input resumes.
    // A scroll event may precede the media change that rebuilds the reading stops.
    if(inactive()||root.classList.contains('no-passage'))return;
    if((pending&&restored!==pending)||innerWidth!==viewportWidth||innerHeight!==viewportHeight)return;
    const h=innerHeight,rect=root.getBoundingClientRect();
    if(rect.top>h*1.5&&prev==="entry0.00000"){bookmark=null;return}
    const [a,b,c]=tracks.map(el=>el.getBoundingClientRect());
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
    remember(a,b,c,h);
    const key=kind+p.toFixed(5);if(key===prev)return;prev=key;
    const outside=kind==='exit'?limit((p-.27)/.73):0;
    root.style.setProperty('--daylight',limit((outside-.32)/.68).toFixed(4));
    root.style.setProperty('--edge',limit((outside-.52)/.48).toFixed(4));
    root.dataset.playhead=kind;root.dataset.fraction=p.toFixed(4);
    getFrame().contentWindow?.postMessage({type:'seek',kind,p},'*');
  }
  function refresh(){
    const frame=getFrame();
    if(!media.matches&&!fail&&!frame.hasAttribute('src')&&frame.dataset.src){
      frame.src=frame.dataset.src;
      deadline=setTimeout(useText,12000);
    }
    cancelAnimationFrame(raf);raf=0;until=0;touch=null;
    const switching=inactive()&&!root.classList.contains('no-passage');
    const current=switching?root.querySelector('.depth-stop:not([inert])'):null;
    const anchor=current?.querySelector('h3,h4,.p-kicker,figure,p');
    const focus=current?.contains(document.activeElement)?document.activeElement:null;
    const after=switching&&root.getBoundingClientRect().bottom<=0?root.nextElementSibling:null;
    const offset=after?.getBoundingClientRect().top;
    root.style.removeProperty('--daylight');root.style.removeProperty('--edge');
    if(inactive()){
      delete root.dataset.playhead;
      delete root.dataset.fraction;
    }
    root.classList.toggle('no-passage',inactive());
    journey.layout(!inactive());prev='';paint();st.refresh();
    if(anchor?.isConnected){
      // A focused depth-stop is removed when its article returns to document flow.
      const target=focus?.isConnected?focus:anchor;
      target.scrollIntoView({block:'center',behavior:'instant'});
      if(focus){
        if(!target.hasAttribute('tabindex')&&target.tabIndex<0)target.tabIndex=-1;
        target.focus({preventScroll:true});
      }
    }else if(after){
      scrollBy(0,after.getBoundingClientRect().top-offset);
    }
  }
  // A failed iframe navigation can still fire load. Require a renderer response.
  let deadline=0;
  function useText(){
    clearTimeout(deadline);
    if(fail)return;
    fail=true;
    refresh();
  }
  function message(e){
    if(e.source!==getFrame().contentWindow||e.data?.type!=='portal-ready')return;
    clearTimeout(deadline);
    if(e.data.failed){useText();return}
    if(fail)return;
    // The preference can change while the iframe is finishing its first frame.
    if(inactive()!==root.classList.contains('no-passage'))refresh();
    else {prev='';paint()}
    requestAnimationFrame(()=>{
      if(root.isConnected&&inactive()!==root.classList.contains('no-passage'))refresh();
    });
  }
  function probe(){
    if(fail)return;
    const frame=getFrame();
    if(!frame.hasAttribute('src'))return;
    const doc=frame.contentDocument;
    if(!doc||(doc.URL!=='about:blank'&&!doc.getElementById('viewport'))){useText();return}
    frame.contentWindow?.postMessage({type:'portal-status'},'*');
    prev='';paint();
  }
  const inactive=()=>fail||media.matches;
  // The two articles are inert until their first readable scene enters the viewport.
  // Page keys and the keyboard shortcuts share the same reading position.
  function readStop(room,index){
    releaseBookmark();
    cancelAnimationFrame(raf);raf=0;until=0;
    window.dispatchEvent(new Event('portfolio:retreat'));
    const offset=(room?5.4:3.2)+index+.75;
    const top=scrollY+tracks[room].getBoundingClientRect().top+innerHeight*offset;
    window.scrollTo({top,behavior:'instant'});
    paint();
    const step=journey.current();
    if(!step)return;
    step.tabIndex=-1;
    const label=(room?'더숲':'이음')+' 상세 '+(index+1)+' / '+journey.count(room);
    step.setAttribute('aria-label',label);
    step.focus({preventScroll:true});
  }
  const shortcuts=document.createElement('div');
  shortcuts.className='p-project-shortcuts';
  ['이음','더숲'].forEach((name,n)=>{
    const button=document.createElement('button');
    button.type='button';
    button.textContent=name+' 본문으로 이동';
    button.addEventListener('click',()=>{
      if(inactive())return;
      readStop(n,0);
    });
    shortcuts.append(button);
  });
  root.querySelector('.portal-pin').prepend(shortcuts);
  function pageKey(e){
    if(e.defaultPrevented||inactive()||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
    if(!['PageDown','PageUp'].includes(e.key)||document.querySelector('dialog[open]'))return;
    if(e.target.closest?.('video,input,textarea,select,[contenteditable],#nav,[data-lenis-prevent]'))return;
    if(e.target.closest?.('button')&&!e.target.closest('.depth-stop'))return;
    const forward=e.key==='PageDown';
    if(forward&&(atThreshold()||raf)){move(1,e);return}
    if(!forward){
      // Return to the last caption from either threshold, including mid-retreat.
      const previous=tracks.slice(1).findIndex(el=>{
        const t=-el.getBoundingClientRect().top/innerHeight;
        return t>=0&&t<=.66;
      });
      if(previous>=0||raf){
        const room=previous>=0?previous:tracks.indexOf(atThreshold())-1;
        if(room>=0){
          e.preventDefault();
          readStop(room,journey.count(room)-1);
          return;
        }
      }
    }
    const room=['detail1','detail2'].indexOf(root.dataset.playhead);
    if(room<0)return;
    const start=tracks[room].getBoundingClientRect().top+innerHeight*(room?5.4:3.2);
    const current=-start/innerHeight;
    const target=forward?Math.floor(current+.4):Math.ceil(current-.95)-1;
    if(target<0||target>=journey.count(room))return;
    e.preventDefault();
    readStop(room,target);
  }
  addEventListener('keydown',pageKey);
  function atThreshold(){
    // The final stop is readable before the camera reaches its hold position.
    return [...root.querySelectorAll('.passage')].slice(1).find(el=>{
      const distance=el.getBoundingClientRect().top/innerHeight;
      return distance<=.41&&distance>=-.63;
    });
  }
  function move(delta,e,threshold){
    if(inactive()||document.querySelector('dialog[open]')||e.ctrlKey)return;
    if(delta<0){cancelAnimationFrame(raf);raf=0;until=0;return}
    if(!delta)return;
    const now=performance.now();
    if(raf||now<until){e.preventDefault();e.stopImmediatePropagation();return}
    const el=threshold||atThreshold();
    if(el){
      const y=el.getBoundingClientRect().top;
      e.preventDefault();e.stopImmediatePropagation();
      // End the pending smooth scroll before the doorway takes over.
      window.dispatchEvent(new Event('portfolio:retreat'));
      const from=scrollY,to=from+y+.648*innerHeight;
      function tick(time){
        const t=limit((time-now)/680);
        scrollTo(0,from+(to-from)*t);paint();
        if(t<1)raf=requestAnimationFrame(tick);else{raf=0;until=time+180}
      }
      raf=requestAnimationFrame(tick);
    }
  }
  // Ignore the fading end of the same wheel gesture after reaching the doorway.
  // A reversal, a stronger stroke or a gap starts a new gesture.
  let tailTime=0,tailDelta=0;
  function wheel(e){
    const dy=e.deltaY,now=performance.now();
    if(e.ctrlKey||inactive()||document.querySelector('dialog[open]')||Math.abs(dy)<=Math.abs(e.deltaX))return;
    const fading=dy>0&&tailDelta>0&&dy<tailDelta&&now-tailTime<135;
    if(!raf&&now>=until&&fading){
      e.preventDefault();e.stopImmediatePropagation();
    }else move(dy,e);
    tailDelta=dy>0&&e.defaultPrevented&&(raf||now<until||fading)?dy:0;
    tailTime=now;
  }
  function start(e){
    touch=null;
    if(e.touches.length!==1||inactive()||e.target.closest?.('dialog,video,#nav,[data-lenis-prevent]'))return;
    const threshold=atThreshold();
    if(!threshold&&!raf)return;
    const {clientX:x,clientY:y}=e.touches[0];
    touch={x,y,threshold,axis:''};
  }
  function drag(e){
    if(!touch||e.touches.length!==1)return;
    const dx=touch.x-e.touches[0].clientX,dy=touch.y-e.touches[0].clientY;
    if(!touch.axis){
      if(Math.max(Math.abs(dx),Math.abs(dy))<8)return;
      if(Math.abs(dx)>=Math.abs(dy))touch.axis='horizontal';
      else if(dy<0){
        touch=null;move(dy,e);return;
      }else{
        touch.axis='exit';
        move(dy,e,touch.threshold);return;
      }
    }
    // Keep the rest of this gesture out of Lenis, including a long finger hold.
    if(e.cancelable)e.preventDefault();
    e.stopImmediatePropagation();
  }
  const intent=['pointerdown','wheel','keydown','touchstart'];
  intent.forEach(type=>addEventListener(type,releaseBookmark,{capture:true,passive:true}));
  st.addEventListener('refresh',afterPins);
  addEventListener('message',message);addEventListener('scroll',paint);addEventListener('resize',resize);
  addEventListener('wheel',wheel,{capture:true,passive:false});addEventListener('touchstart',start,{passive:true});addEventListener('touchmove',drag,{capture:true,passive:false});
  media.addEventListener('change',refresh);getFrame().addEventListener('load',probe);refresh();
  const observer=new ResizeObserver(()=>{prev='';paint()});observer.observe(root);
  return ()=>{clearTimeout(deadline);getFrame()?.removeEventListener('load',probe);releaseBookmark();intent.forEach(type=>removeEventListener(type,releaseBookmark,true));st.removeEventListener('refresh',afterPins);observer.disconnect();shortcuts.remove();journey.dispose();cancelAnimationFrame(raf);removeEventListener('message',message);removeEventListener('scroll',paint);removeEventListener('resize',resize);removeEventListener('keydown',pageKey);removeEventListener('wheel',wheel,true);removeEventListener('touchstart',start);removeEventListener('touchmove',drag,true);media.removeEventListener('change',refresh)};
};

(() => {
  const sections = ['keyfacts-section', 'selected-works', 'other-works', 'skills', 'history', 'career-goal', 'site-footer'];
  function focusSection(section) {
    if (!section.hasAttribute('tabindex')) section.tabIndex=-1;
    section.focus({preventScroll:true});
  }
  // Preserve the keyboard reading position even when smooth scrolling cancels native navigation.
  document.addEventListener('click', event => {
    if (event.detail || event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link=event.target.closest?.('a[href^="#"]');
    if (!link || link.target==='_blank') return;
    const id=link.hash.slice(1);
    const section=document.getElementById(id);
    if (!section || (!sections.includes(id) && id!=='hero-section')) return;
    requestAnimationFrame(()=>{
      if (section.isConnected && [link,document.body,section].includes(document.activeElement)) focusSection(section);
    });
  },true);
  const initial = location.hash.slice(1);
  function galleryOffset(section) {
    // The desktop gallery shares its first frames with the DEOSUP exit.
    if (section.id !== 'other-works' || section.querySelector('.p-gallery-fallback')) return 0;
    return Math.max(0, section.offsetHeight - innerHeight) * .12;
  }
  if (sections.includes(initial)) {
    window.addEventListener('trionn-loader:complete', () => {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (location.hash.slice(1) !== initial) return;
        const section = document.getElementById(initial);
        if (!section) return;
        const anchor = section.closest('.pin-spacer') || section;
        const top = scrollY + anchor.getBoundingClientRect().top + galleryOffset(section);
        window.scrollTo({top, behavior: 'instant'});
        if(document.activeElement===document.body)focusSection(section);
      }));
    }, {once: true});
  }
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = event.target.closest?.('a[href="#other-works"]');
    const gallery = link && document.getElementById('other-works');
    if (!gallery || link.target === '_blank' || !galleryOffset(gallery)) return;
    event.preventDefault();
    const top = scrollY + gallery.getBoundingClientRect().top + galleryOffset(gallery);
    history.pushState(null, '', link.hash);
    const unhandled = window.dispatchEvent(new CustomEvent('trionn-scroll-to', {
      cancelable: true, detail: {target: top}
    }));
    if (unhandled) window.scrollTo({top, behavior: 'instant'});
  });
})();
