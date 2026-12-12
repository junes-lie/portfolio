// Interpretive listening / reading interiors. Source UI stays unaltered.
function buildProjectSpaces(T, scene, imgs, chapters, points, aspect) {
  const worlds=[];
  const tex=(draw,w=1024,h=1024)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;};
  const rand=i=>{const x=Math.sin(i*127.1+17)*43758.5453;return x-Math.floor(x);};
  const material=(color,map,roughness=.75)=>new T.MeshStandardMaterial({color,map:map||null,roughness,emissive:color,emissiveIntensity:.12});
  const timber=tex((c,w,h)=>{c.fillStyle='#ac916d';c.fillRect(0,0,w,h);for(let i=0;i<3400;i++){c.strokeStyle=i%3?'#4a2a1120':'#fff7da22';c.lineWidth=.3+rand(i)*1.1;c.beginPath();const y=rand(i+6)*h;c.moveTo(0,y);c.bezierCurveTo(w*.3,y+rand(i+1)*12,w*.7,y-rand(i+2)*12,w,y+rand(i+4)*4);c.stroke();}},1024,512);
  const plaster=tex((c,w,h)=>{c.fillStyle='#e5dfd0';c.fillRect(0,0,w,h);for(let i=0;i<18000;i++){c.fillStyle=i%2?'#ffffff18':'#736b5b12';c.fillRect(rand(i)*w,rand(i+3)*h,1+rand(i+1)*4,1+rand(i+2)*4);}});
  const linen=tex((c,w,h)=>{c.fillStyle='#c2b79e';c.fillRect(0,0,w,h);for(let i=0;i<w;i+=3){c.fillStyle=i%2?'#fff4':'#0002';c.fillRect(i,0,1,h);c.fillRect(0,i,w,1);}},512,512);
  const shadow=tex((c,w,h)=>{const q=c.createRadialGradient(w/2,h/2,1,w/2,h/2,w/2);q.addColorStop(0,'#100d09a0');q.addColorStop(.45,'#100d0940');q.addColorStop(1,'#100d0900');c.fillStyle=q;c.fillRect(0,0,w,h);},128,128);
  function mesh(g,geo,m,x,y,z){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o;}
  function box(g,w,h,d,x,y,z,m,r=.035){
    if(!r)return mesh(g,new T.BoxGeometry(w,h,d),m,x,y,z);
    r=Math.min(r,w/3,h/3,d/3);const s=new T.Shape(),a=-w/2+r,b=-h/2+r,W=w-2*r,H=h-2*r;
    s.moveTo(a,b);s.lineTo(a+W,b);s.lineTo(a+W,b+H);s.lineTo(a,b+H);s.closePath();
    const geo=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:3,steps:1});geo.translate(0,0,-d/2+r);
    return mesh(g,geo,m,x,y,z);
  }
  function oval(g,rx,ry,d,x,y,z,m){const s=new T.Shape();s.absellipse(0,0,rx,ry,0,Math.PI*2,false,0);return mesh(g,new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:2,curveSegments:40}),m,x,y,z);}
  function ao(g,x,z,w=3,d=3,opacity=.55){const o=mesh(g,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shadow,transparent:true,opacity,depthWrite:false}),x,-2.575,z);o.rotation.x=-Math.PI/2;o.castShadow=false;}
  for(let n=0;n<2;n++){
    const worldScene=new T.Scene(),g=new T.Group();g.position.x=n*24;worldScene.add(g);
    worldScene.add(new T.AmbientLight(n?0xfff1df:0xc5d4e3,1.05));
    const key=new T.DirectionalLight(0xffdfaa,2.3);key.position.set(n*24+9,12,-15);key.target.position.set(n*24-7,-2,-45);worldScene.add(key,key.target);
    const fill=new T.DirectionalLight(0xd6e3f0,.5);fill.position.set(n*24-10,5,-50);worldScene.add(fill);
    const wood=material(n?'#d6c09e':'#80634b',timber),wall=material(n?'#eee8d8':'#747b77',plaster),cloth=material(n?'#b9bba2':'#555f5d',linen),dark=material('#242c29'),paper=material('#dbcfb3'),brass=material('#9e8761',null,.32);
    const sky=tex((c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,n?'#e9e6da':'#707f82');q.addColorStop(1,n?'#cec5b0':'#b4aa91');c.fillStyle=q;c.fillRect(0,0,w,h);});
    const bh=2*150*Math.tan(34*Math.PI/360)*1.01,backdrop=mesh(worldScene,new T.PlaneGeometry(bh*aspect,bh),new T.MeshBasicMaterial({map:sky,depthTest:false,depthWrite:false}),0,0,0);backdrop.renderOrder=-100;
    const floorTex=tex((c,w,h)=>{c.fillStyle=n?'#bfb5a0':'#6e736d';c.fillRect(0,0,w,h);for(let i=0;i<48000;i++){c.fillStyle=i%2?'#fff1':'#0001';c.fillRect(rand(i)*w,rand(i+1)*h,2,2);}for(let y=0;y<h;y+=128){c.fillStyle='#38312815';c.fillRect(0,y,w,1);}const q=c.createLinearGradient(0,0,w,0);q.addColorStop(0,'#171c2435');q.addColorStop(.52,'#fff0');q.addColorStop(1,'#ffebbb35');c.fillStyle=q;c.fillRect(0,0,w,h);},1024,2048);
    box(g,25,.15,104,0,-2.68,-48,material('#fff',floorTex),0);
    // Peripheral built-ins, human-scaled seating and an open central route.
    for(const side of [-1,1]){
      box(g,.25,8,100,side*12.1,1.4,-48,wall,.04);
      box(g,.28,.18,100,side*11.92,-2.46,-48,wood,.04);
      for(let z=-15;z>-90;z-=18){
        ao(g,side*10,z,7,9,.5);
        if(side===-1 && n){
          box(g,1,4.8,5.6,-11.3,-.15,z,wood,.06);
          for(let k=0;k<4;k++){
            const y=-2.25+k*1.03;box(g,1.8,.09,5.6,-10.8,y,z,wood);
            for(let b=0;b<18;b++){const h=.44+rand(b+k*23)*.26,th=.1+rand(b+4)*.08;const book=box(g,.65,h,th,-10.5,y+.07+h/2,z-2.5+b*.28,[paper,cloth,wood,dark][(b+k)%4],.008);book.rotation.x=(rand(b)*2-1)*.055;}
          }
        }else if(side===-1){
          // Acoustic slats and record sleeves along the listening-room wall.
          for(let i=0;i<29;i++)box(g,.26,7.4,.095,-11.84,1.2,z-8.5+i*.61,wood,0);
          for(let i=0;i<3;i++){
            const sleeve=new T.Group();sleeve.position.set(-10.85,.48,z+4.55*(i-1));sleeve.rotation.y=1.18;g.add(sleeve);
            box(sleeve,3.34,3.34,.095,0,0,0,[cloth,brass,wood][i]);
            oval(sleeve,1.52,1.52,.07,0,0,.08,dark);
            oval(sleeve,.49,.49,.02,0,0,.16,[brass,paper,cloth][i]);
            oval(sleeve,.055,.055,.02,0,0,.2,dark);
          }
          box(g,1.95,.11,15,-11,-1.32,z,wood);
        }else{
          // Recessed tall windows, softly graded rather than emissive white boxes.
          const windowTex=tex((c,w,h)=>{const q=c.createLinearGradient(0,0,w,h);q.addColorStop(0,'#fcf3dc');q.addColorStop(.5,'#d7ddcc');q.addColorStop(1,'#7d9182');c.fillStyle=q;c.fillRect(0,0,w,h);for(let i=0;i<60;i++){c.fillStyle='#455b3a06';c.beginPath();c.ellipse(rand(i)*w,rand(i+2)*h,30+rand(i)*80,80,rand(i),0,7);c.fill();}});
          const win=mesh(g,new T.PlaneGeometry(6.6,5.5),new T.MeshBasicMaterial({map:windowTex}),11.94,1.35,z);win.rotation.y=-Math.PI/2;
          for(const dz of[-3.35,0,3.35])box(g,.17,5.65,.075,11.8,1.35,z+dz,wood,.02);
          box(g,.48,.12,6.9,11.7,-1.45,z,wood);
          // A low upholstered seat: rounded cushion, slim legs, curved back.
          const chair=new T.Group();chair.position.set(8.9,0,z+1);chair.rotation.y=-.4;g.add(chair);
          box(chair,1.9,.3,1.55,0,-1.63,0,cloth,.14);
          box(chair,1.95,1.05,.25,0,-1.05,-.66,cloth,.12);
          for(const x of[-.7,.7])for(const dz of[-.48,.48]){const leg=box(chair,.07,.78,.07,x,-2.18,dz,wood,.02);leg.rotation.z=-x*.06;}
          for(const x of[-1,1])box(chair,.12,.15,1.6,x,-1.2,0,wood,.05);
          ao(g,8.9,z+1,4,4,.65);
          const top=oval(g,.65,.65,.08,7.2,-1.65,z+1.3,wood);top.rotation.x=-Math.PI/2;
          box(g,.085,.9,.085,7.2,-2.12,z+1.3,brass,.02);ao(g,7.2,z+1.3,2.2,2.2,.4);
        }
      }
    }
    // A shallow vault replaces the repeated heavy rectangular ceiling grid.
    const vault=new T.PlaneGeometry(24,100,40,1),v=vault.attributes.position;
    for(let i=0;i<v.count;i++){const x=v.getX(i),z=v.getY(i);v.setXYZ(i,x,5.8+2.3*Math.sqrt(Math.max(0,1-x*x/144)),z-48);}vault.computeVertexNormals();
    const ceilingTex=tex((c,w,h)=>{const q=c.createLinearGradient(0,0,w,0);q.addColorStop(0,n?'#c8bda6':'#575e5b');q.addColorStop(.48,n?'#e5ddca':'#839087');q.addColorStop(1,n?'#f5ebd7':'#abb6a8');c.fillStyle=q;c.fillRect(0,0,w,h);for(let i=0;i<12000;i++){c.fillStyle=i%2?'#fff1':'#0001';c.fillRect(rand(i)*w,rand(i+3)*h,1,1);}});
    mesh(g,vault,new T.MeshBasicMaterial({map:ceilingTex,side:2}),0,0,0);
    // Soft sunlight pools and contact shadows anchor objects without hard black blocks.
    const sun=tex((c,w,h)=>{const q=c.createLinearGradient(0,0,w,h);q.addColorStop(0,'#ffdb9800');q.addColorStop(.35,'#ffe3ae55');q.addColorStop(.72,'#ffe9be33');q.addColorStop(1,'#ffe9be00');c.fillStyle=q;c.fillRect(0,0,w,h);},256,256);
    for(let z=-18;z>-90;z-=18){const p=mesh(g,new T.PlaneGeometry(16,5),new T.MeshBasicMaterial({map:sun,transparent:true,opacity:n?.6:.35,depthWrite:false}),2,-2.565,z);p.rotation.set(-Math.PI/2,0,-.38);}
    if(!n){for(const z of[-32,-51,-74])for(const x of[-8.7,8.7]){box(g,.85,1.6,.65,x,-1.76,z,dark,.08);oval(g,.28,.28,.025,x,-1.95,z+.34,material('#151b1c'));oval(g,.1,.1,.02,x,-1.35,z+.34,brass);ao(g,x,z,2.2,2.2);}}
        function turned(profile,rows){
      const geo=new T.PlaneGeometry(1,1,40,rows),v=geo.attributes.position;
      for(let i=0;i<v.count;i++){
        const a=2*Math.PI*(i%41)/40,[r,h]=profile(Math.floor(i/41)/rows);
        v.setXYZ(i,r*Math.sin(a),h,r*Math.cos(a));
      }
      geo.computeVertexNormals();return geo;
    }
    const shade=turned(t=>[.13+.56*t,.21-.42*t],1);
    const bulb=turned(t=>[.345*Math.sin(t*Math.PI),.345*Math.cos(t*Math.PI)],18);
    // Reading room and listening room share the same brass pendant system.
    const glow=new T.MeshBasicMaterial({color:n?0xffefce:0xffd397});
    const halo=tex((c,w,h)=>{
      const grad=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
      grad.addColorStop(0,'#ffe6b98c');grad.addColorStop(.19,'#ffdd9945');grad.addColorStop(1,'#ffc88c00');
      c.fillStyle=grad;c.fillRect(0,0,w,h);
    },128,128);
    for(let i=0;i<6;i++){
      const z=-28-i*10.4,x=(i%2?-1:1)*5.7;
      const y=3.78+.32*Math.sin(i*2);
      box(g,.026,5,.026,x,y+2.5,z,brass,0);
      mesh(g,shade,brass,x,y,z);
      mesh(g,bulb,glow,x,y-.14,z);
      const bloom=mesh(g,new T.PlaneGeometry(4,4),new T.MeshBasicMaterial({map:halo,depthWrite:false,transparent:true,blending:2}),x,y-.2,z+.43);
      bloom.castShadow=false;
      if(n){
        const tx=-6.35+rand(i)*.32;
        box(g,2.7,.145,1.28,tx,-1.25,z,wood,.052);
        for(const s of [-1,1])box(g,.09,1.35,1,tx+s,-1.93,z,wood);
        for(let b=0;b<3;b++){
          const volume=box(g,.78,.096,.55,tx+.15*b,-1.12+b*.12,z,[cloth,paper,wood][b],.015);
          volume.rotation.y=b*.19;
        }
        ao(g,tx,z,4.6,2.4,.42);
      }else{
        for(let k=0;k<7;k++){
          const strip=box(g,13,.13,.39,0,5.72,z-.87*k,wood,0);
          strip.receiveShadow=false;
        }
      }
    }

    const title=tex((c,w,h)=>{c.textAlign='center';c.fillStyle=n?'#314539':'#fff0d7';c.font='25px P';c.fillText(n?'02 / SELECTED WORKS':'01 / SELECTED WORKS',w/2,h*.2);c.font=`400 ${n?240:330}px F`;c.fillText(n?'DEOSUP':'IEUM',w/2,h*.64);c.font='26px P';c.fillText(n?'공간을 이해하고, 예약으로.':'다른 목소리, 하나의 노래.',w/2,h*.81);},1536,768);
    const intro=mesh(g,new T.PlaneGeometry(8*Math.min(aspect,2),4*Math.min(aspect,2)),new T.MeshBasicMaterial({map:title,transparent:true,depthWrite:false}),0,-.2,-30);
    const screens=[],content=[];
    worlds.push({g,scene:worldScene,backdrop,intro,screens,content});
  }
  return worlds;
}
