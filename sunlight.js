// One light direction, sampled at the centre of each scroll scene.
(()=>{
 const clamp=v=>Math.max(0,Math.min(1,v));
 const ease=v=>v*v*(3-2*v);
 const find=s=>document.querySelector(s);
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const names=['Home','About','Selected Works','Other Works','Skills & Tools','History','Career Goal','Contact'];
 const selectors=['.combined-intro','#keyfacts-section','#selected-works','#other-works','#skills','#history','#career-goal','#site-footer'];
 let scheduled=false;
 const schedule=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update)}};
 function update(){
   scheduled=false;
   const sections=selectors.map(find),nav=find('#nav');
   if(!nav||sections.some(el=>!el))return;
   const h=innerHeight,small=innerWidth<768;
   const boxes=sections.map(el=>(el.parentElement.classList.contains('pin-spacer')?el.parentElement:el).getBoundingClientRect());
   let index=0;
   for(let i=0;i<sections.length;i++){
     const el=sections[i],b=boxes[i];
     if(b.top<=h*.36)index=i;
     if(b.bottom<0||b.top>h)continue;
     let p=reduced.matches?.5:clamp((h-b.top)/(b.height+h));
     const set=(k,v)=>el.style.setProperty('--'+k,v);
     set('travel',p.toFixed(4));
     set('ray',(14+72*p)+'%');
     set('lean',((p-.5)*16)+'deg');
     set('cast',((.5-p)*64)+'px');
     if(i===1){
       const cards=el.querySelectorAll('.p-about-card');
       cards.forEach((card,j)=>{
         const t=reduced.matches?1:ease(clamp((p-.26-j*.045)/.26));
         card.style.setProperty('--reveal',t);
       });
     }
     if(i===4){
       const progress=clamp(-b.top/Math.max(1,b.height-h));
       set('beam',(12+progress*76)+'%');
     }
     if(i===5){
       const arc=clamp((-b.top/h-2.75)/2.4);
       set('orbit',arc);
       set('angle',(p*220-110)+'deg');
       set('rise',(58-arc*19)+'%');
     }
   }
   if(index===3&&boxes[2].bottom>h*.6)index=2;
   const tracker=nav.querySelector('.sun-index');
   if(tracker){
     const line=tracker.getBoundingClientRect();
     const crossing=!small&&[...document.querySelectorAll('#keyfacts-section h2,#keyfacts-section .p-about-intro,#career-goal h2,.p-faq summary')].some(node=>{
       const b=node.getBoundingClientRect();
       return b.top<line.bottom+14&&b.bottom>line.top-14&&b.left<line.right&&b.right>line.left;
     });
     tracker.style.opacity=crossing?'0':'1';
     const label=String(index+1).padStart(2,'0')+'   /   '+names[index];
     if(tracker.textContent!==label)tracker.textContent=label;
     tracker.style.setProperty('--phase',((index/7)*135-67.5)+'deg');
   }
   const f=boxes[7];
   sections[7].style.setProperty('--setting',(reduced.matches?1:ease(clamp(1-f.top/h))));
 }
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule);
 addEventListener('load',schedule);
 document.addEventListener('toggle',schedule,true);
 reduced.addEventListener('change',schedule);
 const watch=new MutationObserver(()=>{if(find('#site-footer')&&find('#nav')){watch.disconnect();schedule()}});
 watch.observe(document.documentElement,{childList:true,subtree:true});
 document.addEventListener('click',e=>{
   const a=e.target.closest('a[href="#other-works"],#nav .logo');
   if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;
   const works=a.hash==='#other-works';
   if(works&&!find('#dribbble-gallery'))return;
   if(!works){e.preventDefault();scrollTo({top:0,behavior:'instant'});return}
   requestAnimationFrame(()=>{const el=find('#other-works');if(el)scrollTo({top:scrollY+el.getBoundingClientRect().top+innerHeight,behavior:'instant'})});
 });
})();
