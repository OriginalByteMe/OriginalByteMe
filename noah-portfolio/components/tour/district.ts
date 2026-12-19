import * as T from 'three';
import { at, ball, block, group, mesh, paint } from './model';
import { drum, glow, ring, shadow } from './rooms';

const ink = '#172d42', stone = '#ead8bf', bronze = '#ce8a41', paper = '#fffaf0';
const ivoryLight = '#ffeac0', aqua = '#5cecf9', amber = '#ffb549', pink = '#fb3c55';

function gallery(root: T.Group) {
  const floor = (x:number,z:number,w:number,d:number) => {
    block(root,'#8b513d',x,-39,z,w,60,d,8);
    block(root,'#f2bc86',x,-8,z,w,16,d,5);
  };
  floor(36,-122,1372,704);
  floor(-188,350,924,240);
  floor(642,350,160,240);
  for (const x of [263,573]) {
    block(root,ink,x,0,350,20,9,240);
    for (let j=0;j<8;j++) block(root,amber,x,5,246+j*30,18,4,10,1).rotation.y=-.44;
  }
  block(root,ink,0,307,-458,1306,642,42,17);
  block(root,'#244259',0,325,-429,1164,537,19,18);
  for (let i=-11;i<=11;i++) block(root,'#355569',48*i,323,-416,3,516,4,0);
  for (const x of [-604,604]) {
    block(root,'#b26b42',x,302,-414,88,615,67,8);
    for (let i=-2;i<=2;i++) block(root,'#eca263',x+i*17,302,-379,9,596,11,2);
    glow(block(root,'#ffeabd',x*.89,333,-413,8,503,9));
  }
  for (const y of [87,582]) block(root,bronze,0,y,-408,1104,11,15);
  block(root,'#254250',-633,284,-128,33,591,638,13);
  for(let z=-351;z<172;z+=95) block(root,'#477087',-610,302,z,23,559,25);
  for(const x of [-529,529]) {
    block(root,ink,x,567,-333,9,97,194);
    drum(root,bronze,x,509,-240,19,56,46);
    glow(drum(root,'#ffebb7',x,478,-240,41,8));
  }
  block(root,'#844931',695,68,-133,50,150,645,10);
  block(root,bronze,695,145,-133,56,13,649,7);
  const table = group(root,0,0,-95);
  shadow(table,0,1,0,1690,986);
  block(table,ink,0,52,0,1008,102,522,39);
  glow(block(table,amber,0,75,0,1020,12,528,6));
  block(table,'#975632',0,108,0,1132,51,617,23);
  block(table,bronze,0,129,0,1135,16,621,8);
  block(table,stone,0,142,0,1126,17,615,8);
  block(table,'#415871',0,152,0,1109,7,598,3);
  return group(table,0,156,0);
}

function glass(color: string, highlight: string) {
  return paint(ctx => {
    const gradient = ctx.createLinearGradient(0,0,180,256);
    gradient.addColorStop(0,highlight);
    gradient.addColorStop(.51,color);
    gradient.addColorStop(1,'#132b46');
    ctx.fillStyle = gradient;
    ctx.fillRect(0,0,256,256);
    for(let i=0;i<10;i++) for(let j=0;j<13;j++) {
      const r = Math.sin(i*117+j*42);
      ctx.fillStyle = r>.78 ? '#ffdfa2' : r>0 ? '#c6faff55' : '#0f213850';
      ctx.fillRect(i*25.6+3,j*19.7+4,20,11);
    }
  },1);
}

function blocks(city:T.Group) {
  const miniature = new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),1400);
  const part = new T.Object3D();
  let count=0;
  function box(color: string,x:number,y:number,z:number,w:number,h:number,d:number) {
    part.position.set(x,y,z);
    part.scale.set(w,h,d);
    part.updateMatrix();
    miniature.setMatrixAt(count,part.matrix);
    miniature.setColorAt(count++,new T.Color(color));
  }
  const facades = ['#7cbcc7','#b7cfd6','#99a5c4','#77a0b3','#a6d0c3'];
  const windows = glass('#326482','#bcdfeb');
  const skyline = new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({map:windows}),128);
  let buildings = 0;
  for (let row=0;row<3;row++) for(let col=0;col<6;col++) {
    const cx=(col-2.5)*180, cz=(row-1)*190;
    box('#d6d7c9',cx,3,cz,147,6,142);
    for(let i=0;i<4;i++) {
      const x=cx+((i%2)*2-1)*33, z=cz+(i<2 ? -34 : 34);
      if(row===1 && Math.abs(x-360*Math.round(x/360))<90) continue;
      const seed=i+col*13+row*19;
      const h = 13+(2.15-row*.83)*(14+69*Math.sin(seed*3.95)**2);
      const w = 38+14*(seed%3)*.5;
      const color = facades[seed%facades.length];
      part.position.set(x,h*.5+6,z);
      part.scale.set(w,h,48);
      part.updateMatrix();
      skyline.setMatrixAt(buildings++,part.matrix);
      box(seed%3 ? paper : color,x,h+6,z,w+3,5,52);
      box(color,x+4,h+12,z-4,w*.55,10,23);
      for (const s of [-1,1]) box(color,x+s*w*.44,h*.5+6,z,w*.1,h,51);
    }
    for(let j=0;j<4;j++) box('#ffeed1',cx+j*10-16,1,cz-83,5,2,11);
  }
  for(let i=-17;i<=17;i++) {
    box('#ffc967',i*31,1,0,15,2,4);
    for(const s of [-1,1]) box(paper,i*31,1,95*s,15,2,3);
  }
  for(const x of [-540,-360,-180,0,180,360,540]) for(let i=-8;i<=8;i++) {
    if(Math.abs(x)%360===0 && Math.abs(i)<3) continue;
    box('#ffe8ba',x,1,32*i,3,2,13);
  }
  miniature.count = count;
  skyline.count = buildings;
  city.add(miniature,skyline);
  const trees = new T.InstancedMesh(new T.SphereGeometry(1,10,8),new T.MeshStandardMaterial(),80);
  let n=0;
  for(const z of [-268,-121,121,258]) for(let i=-9;i<=9;i++) {
    part.position.set(i*56,15,z);
    part.scale.set(10,11+i*i%13,9);
    part.updateMatrix();
    trees.setMatrixAt(n,part.matrix);
    trees.setColorAt(n++,new T.Color(i%2 ? '#50a77c' : '#89ca78'));
  }
  trees.count = n;
  city.add(trees);
  const cars = Array.from({length:12},(_,i)=>{
    const car = group(city,0,6,[103,-104,286][i%3]);
    block(car,[amber,pink,paper][i%3],0,0,0,27,11,13);
    block(car,ink,0,7,0,16,6,12);
    glow(block(car,ivoryLight,i%3 ? 14 : -14,0,0,2,4,11));
    return car;
  });
  return (t:number) => cars.forEach((car,i)=>{
    car.position.x = (i%3 ? 1 : -1)*((t*78+i*265)%1060-530);
  });
}

function apple(root: T.Group) {
  const fruit = group(root);
  const skin = mesh(fruit,new T.LatheGeometry([[0,27],[18,36],[36,34],[45,17],[41,-7],[33,-29],[21,-38],[0,-34]].reverse().map(([x,y])=>new T.Vector2(x,y)),48),'#f92c4c',0,0,0);
  skin.material.roughness = .23;
  skin.material.emissive.set('#650718');
  drum(fruit,'#663c22',2,39,0,4,26).rotation.z=-.24;
  ball(fruit,'#8dea64',21,50,0,23,10,10).rotation.z=.58;
  for (const s of [-1,1]) for(const v of [-1,1]) {
    glow(block(root,aqua,s*62,v*48,0,4,24,5));
    glow(block(root,aqua,s*52,v*60,0,24,4,5));
  }
  const beam = glow(ring(root,aqua,0,0,0,54,2.8));
  beam.rotation.x=Math.PI/2;
  const slice = glow(drum(root,aqua,0,0,0,53,3));
  slice.material.transparent=true;
  slice.material.opacity=.37;
  return (t:number)=>{
    fruit.rotation.y=Math.sin(t)*.78;
    slice.position.y=beam.position.y=Math.sin(t*2.8)*37;
  };
}

export function work(root:T.Group, refresh:()=>void) {
  const city = gallery(root);
  const drive = blocks(city);
  const towerGlass = [glass('#a4475d','#ffcdab'),glass('#143965','#68b9db'),glass('#a26f48','#ffda8e')];
  const badges = ['supa.png','merchantspring.svg','bowiq.png'];
  const loader = new T.TextureLoader();
  const strips: T.MeshStandardMaterial[] = [];
  const signs = badges.map((badge,i)=>{
    const tower = group(city,(i-1)*360,0,0);
    const height = [271,366,253][i];
    const trim = [pink,amber,ivoryLight][i];
    const facade = [paper,ink,'#ffe4be'][i];
    const tile = towerGlass[i];
    block(tower,ink,0,9,0,179,22,159,9);
    block(tower,facade,0,23,0,171,9,154);
    if (i === 2) {
      for(let j=0;j<10;j++) {
        const tier=group(tower,0,33+j*22,0);
        tier.rotation.y = j*.082;
        const slab=drum(tier,facade,0,17,0,92,7);
        slab.scale.z=.69;
        const pane = drum(tier,paper,0,6,0,78,19);
        pane.scale.z=.67;
        pane.material.map=tile;
        const strip = glow(drum(tier,amber,0,12,0,81,4),.32);
        strip.scale.z=.68;
        strips.push(strip.material);
      }
    } else {
      for (const s of [-1,1]) {
        const pane = block(tower,paper,s*33,height/2,0,71,height,119,7);
        pane.material.map=tile;
        pane.material.roughness=.28;
        if (i===1) {
          const wing = block(tower,paper,s*86,115,0,36,228,91,6);
          wing.material.map=tile;
          for(let j=0;j<3;j++) block(tower,amber,s*(84-5*j),226+8*j,0,40-9*j,7,96-13*j);
          block(tower,bronze,s*97,115,47,5,217,5);
        }
        block(tower,facade,s*69,height/2,0,12,height,127,3);
        for(let j=0;j<4;j++) block(tower,facade,s*(j*16+8),height/2,62,3,height,5,1);
        for(let j=0;j<3;j++) block(tower,facade,s*76,height/2,j*43-42,7,height,6,1);
        glow(block(tower,trim,s*64,height/2,64,4,height,4),.28);
      }
      for(let y=45;y<height;y+=56) block(tower,facade,0,y,0,156,6,132,2);
      block(tower,facade,0,height-7,0,162,14,133);
    }
    const h = height+27;
    block(tower,i===1 ? '#284878' : facade,0,h,0,159,61,120,9);
    if (i===1) ring(tower,amber,0,h,63,42,3);
    const logo = loader.load('/logos/'+badge, refresh);
    logo.colorSpace=T.SRGBColorSpace;
    logo.anisotropy=8;
    if (i===0) {
      logo.repeat.y=.36;
      logo.offset.y=.32;
    }
    at(tower,new T.Mesh(new T.PlaneGeometry(i===1 ? 82 : 144,i===1 ? 82 : 53),
      new T.MeshBasicMaterial({map:logo,transparent:true})),0,h,65);
    drum(tower,ink,0,h+36,0,62,13);
    const emitter=glow(ring(tower,trim,0,h+44,0,55,4));
    emitter.rotation.x=Math.PI/2;
    const cone=glow(drum(tower,aqua,0,h+88,0,67,84,32),.26);
    cone.material.transparent=true;
    cone.material.depthWrite=false;
    cone.material.opacity=.12;
    const icon = group(tower,0,h+141,0);
    return {icon,cone,emitter};
  });
  const scan=apple(signs[0].icon);
  const shop = signs[1].icon;
  glow(block(shop,'#2b8fe4',0,-6,0,106,84,40,13),.27);
  glow(ring(shop,amber,0,35,0,26,6));
  const bars = [aqua,paper,amber].map((c,i)=>glow(block(shop,c,i*25-25,0,23,15,12,6)));
  const lamp = signs[2].icon;
  glow(drum(lamp,amber,0,17,0,23,55,59),.26);
  drum(lamp,bronze,0,52,0,10,27);
  glow(ball(lamp,ivoryLight,0,-13,0,22));
  for (let j=-2;j<=2;j++) glow(block(lamp,amber,j*25,-48,0,5,22,5)).rotation.z=j*.24;
  return (t:number, topic:number) => {
    drive(t);
    scan(t);
    strips.forEach((strip,i)=>strip.emissiveIntensity = topic===2 ? .68+.58*Math.sin(t*3-i*.53) : .23);
    bars.forEach((bar,i)=>{
      const h=19+i*15+11*Math.cos(t*2.5+i);
      bar.scale.y=h/12;
      bar.position.y=h/2-32;
    });
    signs.forEach(({icon,cone,emitter},i)=>{
      const pulse = Math.sin(t*2+i);
      icon.position.y = emitter.position.y+97+pulse*8;
      icon.rotation.y = .2+Math.sin(t+i)*.31;
      emitter.material.emissiveIntensity = i===topic ? 1.2 : .35;
      cone.material.opacity = i===topic ? .19+.04*pulse : .07;
    });
  };
}
