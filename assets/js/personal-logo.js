// Local files cannot use an external SVG mask in Chrome. Reuse the portal contour.
if (location.protocol === 'file:' && window.LOGO_PATH) {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 1120"><path fill-rule="evenodd" d="' + window.LOGO_PATH + '"/></svg>';
  document.documentElement.style.setProperty('--arch', 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")');
}
/* Shape source: original personal portfolio favicon.svg; reused with user approval. */
window.createPersonalLogoShapes = function (THREE) {
  const project = p => new THREE.Vector2((p.x-135)*.011, (112.5-p.y)*.011);
  const sample = d => {
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d',d);
    const length=path.getTotalLength(),count=Math.max(16,Math.ceil(length/1.5));
    return Array.from({length:count+1},(_,i)=>path.getPointAtLength(length*i/count));
  };
  const contour = (points,Type=THREE.Shape) => {
    const shape=new Type(),p=points.map(project);
    shape.moveTo(p[0].x,p[0].y);
    p.slice(1).forEach(v=>shape.lineTo(v.x,v.y));shape.closePath();return shape;
  };
  const stroke = points => {
    const left=[],right=[];
    points.forEach((p,i)=>{
      const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
      const length=Math.hypot(b.x-a.x,b.y-a.y)||1;
      const x=-(b.y-a.y)/length*5,y=(b.x-a.x)/length*5;
      left.push({x:p.x+x,y:p.y+y});right.push({x:p.x-x,y:p.y-y});
    });
    const cap = (center, edge, direction) => {
      const angle=Math.atan2(edge.y-center.y,edge.x-center.x);
      return Array.from({length:8},(_,i)=>{
        const theta=angle+direction*Math.PI*(i+1)/9;
        return {x:center.x+Math.cos(theta)*5,y:center.y+Math.sin(theta)*5};
      });
    };
    const end=cap(points[points.length-1],left[left.length-1],-1);
    const start=cap(points[0],right[0],-1);
    return contour([...left,...end,...right.reverse(),...start]);
  };
  return window.PersonalLogoPaths.map((d,i)=>{
    if(i===0||i>=4)return stroke(sample(d));
    const parts=d.match(/M[^M]+/g),shape=contour(sample(parts[0]));
    for(const part of parts.slice(1))shape.holes.push(contour(sample(part),THREE.Path));
    return shape;
  });
};
window.createPersonalLogoMaterial = function (base, index) {
  const material=base.clone();
  const colors=[0xf2ba52,0xf2784b,0xf2a766,0xf2ba52,0xd95e52,0x7a9fbf,0x7a9fbf];
  material.color.setHex(colors[index]??0xf2a766);
  material.emissive.setHex(colors[index]??0xf2a766);
  material.emissiveIntensity=.035;
  material.metalness=.8;
  material.roughness=.3;
  material.transmission=.08;
  material.opacity=1;
  return material;
};
window.updatePersonalStone = function (image, frame) {
  let mark=image.parentElement.querySelector('.p-stone-mark');
  if(!mark){
    mark=document.createElementNS('http://www.w3.org/2000/svg','svg');
    mark.setAttribute('viewBox','0 0 1920 1080');
    mark.setAttribute('aria-hidden','true');
    mark.setAttribute('class',image.className+' p-stone-mark');
    mark.innerHTML=`<defs><filter id="personal-stone-cut" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency=".18" numOctaves="3" seed="7" result="grain"/>
      <feDiffuseLighting in="grain" surfaceScale="3.5" diffuseConstant=".8" lighting-color="#777a72" result="stoneLight"><feDistantLight azimuth="225" elevation="42"/></feDiffuseLighting>
      <feComposite in="stoneLight" in2="SourceAlpha" operator="in" result="roughFloor"/>
      <feOffset in="SourceAlpha" dx="2" dy="2.8" result="offsetEdge"/>
      <feComposite in="SourceAlpha" in2="offsetEdge" operator="out" result="innerEdge"/>
      <feGaussianBlur in="innerEdge" stdDeviation=".55" result="softEdge"/>
      <feFlood flood-color="#080a08" flood-opacity=".9" result="shadowColor"/>
      <feComposite in="shadowColor" in2="softEdge" operator="in" result="cavityShadow"/>
      <feMerge result="carved"><feMergeNode in="roughFloor"/><feMergeNode in="cavityShadow"/></feMerge>
      <feDisplacementMap in="carved" in2="grain" scale="1.6" xChannelSelector="R" yChannelSelector="G"/>
      <feDropShadow dx=".8" dy="1.1" stdDeviation=".45" flood-color="#c9c8bb" flood-opacity=".52"/>
      <feDropShadow dx="-.7" dy="-.8" stdDeviation=".65" flood-color="#080a08" flood-opacity=".85"/>
    </filter><clipPath id="personal-stone-reveal"><rect width="270" height="0"/></clipPath></defs><g transform="translate(744 350) scale(1.6)" filter="url(#personal-stone-cut)"><g clip-path="url(#personal-stone-reveal)">${window.PersonalLogoPaths.map((d,i)=>`<path d="${d}" fill="${i===0||i>=4?'none':'#171916'}" stroke="#171916" stroke-width="${i===0||i>=4?10:1}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g></g>`;
    image.after(mark);
  }
  // Avoid invalidating the textured SVG when the stone frame has not changed.
  const imageStyle=image.style.cssText;
  if(mark.imageStyle!==imageStyle){
    mark.style.cssText=imageStyle;
    mark.style.pointerEvents='none';
    mark.imageStyle=imageStyle;
    mark.revealHeight=undefined;
  }
  const progress=Math.min(1,Math.max(0,(frame-179)/191));
  const height=Math.round(progress*225);
  if(mark.revealHeight!==height){
    mark.querySelector('clipPath rect').setAttribute('height',String(height));
    mark.style.visibility=height>0?'visible':'hidden';
    mark.revealHeight=height;
  }
};
window.PersonalLogoPaths = ["M39.8944 145.902C35.0177 130.893 33.7625 114.943 36.2312 99.3566C38.6999 83.7698 44.8224 68.9886 54.0983 56.2215C63.3741 43.4544 75.5399 33.0638 89.6009 25.8994C103.662 18.7349 119.219 15 135 15C150.781 15 166.338 18.7349 180.399 25.8993C194.46 33.0638 206.626 43.4543 215.902 56.2214C225.178 68.9886 231.3 83.7698 233.769 99.3565C236.238 114.943 234.982 130.893 230.106 145.902", "M96.7408 124.032C91.1369 129.123 95.8715 134.351 88.4293 142.093C85.0708 145.594 102.256 144.526 110.767 136.787C114.381 133.499 113.36 128.715 109.487 125.191C105.614 121.674 100.351 120.744 96.7408 124.032Z", "M123.404 71.9544C125.087 83.7112 122.983 102.229 118.671 113.304L116.041 120.059C115.678 120.866 115.286 121.622 114.748 122.298C114.489 121.85 114.177 121.367 113.83 120.938C112.351 119.008 110.287 117.614 107.659 116.91C104.993 116.195 102.355 116.392 100.084 117.339C99.5726 117.601 99.0467 117.838 98.5782 118.175C98.4067 117.247 98.4131 116.282 98.5907 115.384L99.6413 108.247C101.419 96.5138 108.877 79.3468 116.203 70.0459C117.354 68.6521 119 68.2317 120.426 68.6349C121.902 69.0093 123.168 70.168 123.404 71.9544Z", "M157 44C170.807 44 182 55.1929 182 69C182 81.0947 173.411 91.1826 162 93.499V139C162 141.761 159.761 144 157 144C154.239 144 152 141.761 152 139V93.499C140.589 91.1826 132 81.0947 132 69C132 55.1929 143.193 44 157 44ZM157 52.333C147.795 52.333 140.333 59.7953 140.333 69C140.333 78.2047 147.795 85.667 157 85.667C166.205 85.667 173.667 78.2047 173.667 69C173.667 59.7953 166.205 52.333 157 52.333Z", "M10 162H260", "M27.5 187H242.5", "M57.5 212H212.5"];
