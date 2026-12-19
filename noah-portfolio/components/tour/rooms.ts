import * as T from 'three';
import { at, ball, block, group, mesh, paint } from './model';

const ink = '#233249', blue = '#345477', steel = '#7596ae', cream = '#fff1d4', foam = '#faf9f1',
  wood = '#b56b3f', oak = '#f7b56e', teal = '#17abac', mint = '#89e4cf', yellow = '#ffb32a', red = '#fb5b3d';
const half = Math.PI / 2;

export function drum(parent: T.Object3D, color: string, x: number, y: number, z: number, r: number, h: number, base = r) {
  return mesh(parent, new T.CylinderGeometry(r, base, h, 32), color, x, y, z);
}

export function ring(parent: T.Object3D, color: string, x: number, y: number, z: number, radius: number, width: number) {
  return mesh(parent, new T.TorusGeometry(radius, width, 8, 40), color, x, y, z);
}

export function glow(part: ReturnType<typeof mesh>, strength = .65) {
  part.material.emissive.copy(part.material.color);
  part.material.emissiveIntensity = strength;
  return part;
}

export function shadow(parent: T.Group, x: number, y: number, z: number, w: number, d: number) {
  const shade = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 v; void main(){gl_FragColor=vec4(.18,.10,.12,.42*pow(max(0.,1.-4.*dot(v-.5,v-.5)),3.));}',
  });
  return at(parent, new T.Mesh(new T.PlaneGeometry(w, d), shade), x, y, z).rotateX(-half);
}

function plant(root: T.Group, x: number, y: number, z: number, scale = 1, color = cream) {
  const pot = group(root, x,y,z);
  pot.scale.setScalar(scale);
  shadow(pot,0,1,0,158,133);
  drum(pot,color,0,31,0,37,60,28);
  drum(pot,color,0,59,0,40,11);
  drum(pot,'#714835',0,65,0,34,3);
  for (let i = 0; i < 9; i++) {
    const stem = group(pot,0,64,0);
    stem.rotation.set(0, i * 2.4, .23 + i * .122, 'YXZ');
    const h = 68 - i * 3.7;
    ball(stem, ['#268758','#91c345','#4dac59'][i%3], 0,h*.79,0,17,h,9);
  }
}

export function printer(root: T.Group, glove: boolean) {
  const p = group(root, glove ? -429 : 246, glove ? 31 : 116, glove ? -137 : -174);
  p.rotation.y = glove ? .4 : .16;
  if (glove) p.scale.setScalar(1.76);
  block(p, ink, 0,15,0,163,31,135,7);
  block(p, steel, 0,34,0,144,8,116);
  block(p, blue, -19,15,67,80,16,4);
  glow(block(p, mint, -19,15,70,63,8,2));
  ball(p, yellow, 54,16,68,7);
  for (const s of [-1,1]) {
    block(p,ink,s*72,97,-16,15,175,22);
    block(p,steel,s*72,97,-4,3,162,3);
  }
  block(p,ink,0,184,-16,158,14,24);
  const spool = group(p,-30,219,-16);
  drum(spool,glove ? yellow : red,0,0,0,26,32).rotation.z = half;
  for (const x of [-16,16]) drum(spool,ink,x,0,0,31,4).rotation.z = half;
  const rail = group(p,0,152,0);
  block(rail,blue,0,0,-16,156,12,21);
  const nozzle = group(rail);
  block(nozzle,red,0,-2,0,37,34,30,5);
  drum(nozzle,ink,0,-2,16,11,4).rotation.x = half;
  drum(nozzle,yellow,0,-22,0,7,10,2);
  const print = group(p,0,39,0);
  if (glove) {
    const brass = '#bc6d19', gold = '#ffba37';
    print.rotation.y = -.18;
    drum(print,brass,0,16,0,21,32,34).scale.z=.74;
    for (const y of [2,23,31]) drum(print,gold,0,y,0,y<5 ? 35 : 25,5).scale.z=.78;
    block(print,brass,0,49,0,56,44,35,10);
    block(print,gold,0,50,14,52,40,12,7);
    const gem = (x:number,y:number,z:number,r:number,color:string) => {
      ring(print,'#7e4221',x,y,z,r+1,2);
      glow(ball(print,color,x,y,z,r,r*1.12,r*.7),.48);
    };
    for (let i=0;i<4;i++) {
      const x = i*14-21;
      const finger=group(print,x,68,1);
      finger.rotation.z = -.005*x;
      const len = [8,10,11,10][i];
      for(let j=0;j<3;j++) drum(finger,j===1 ? brass : gold,0,len*(j+.5),0,6, len,6.5);
      ball(finger,gold,0,len*3,0,6);
      gem(x,62,20,4.6,['#ff9e00','#f63830','#1385ff','#9350f2'][i]);
    }
    block(print,gold,35,52,0,15,45,20,7).rotation.z=-.51;
    gem(34,50,10,5,'#26d268');
    gem(0,42,21,9,'#ffff33');
  } else {
    drum(print, teal,0,14,0,34,28,26);
    drum(print, teal,0,36,0,16,18,34);
    drum(print, teal,0,55,0,23,20,16);
  }
  const layer = new T.Plane(new T.Vector3(0,-1,0));
  print.traverse(part=>{
    if (part instanceof T.Mesh) part.material.clippingPlanes = [layer];
  });
  return (t: number) => {
    const height = glove ? 72+35*((t/17+.89)%1) : 65*(.36 + .64*((t/10 + .53)%1));
    print.updateWorldMatrix(true,false);
    layer.constant = print.matrixWorld.elements[13] + height*p.scale.y;
    rail.position.y = height + 66;
    nozzle.position.x = Math.sin(t * 4) * 20;
    spool.rotation.x = t;
  };
}

function city(root: T.Group, x: number, y: number, z: number, angle: number) {
  const win = group(root, x,y,z);
  win.rotation.y = angle;
  block(win,cream,0,0,0,357,239,18,10);
  const sky = block(win,'#8edcff',0,0,10,331,212,4);
  glow(sky,.28);
  glow(ball(win, '#ffcf48',80,49,13,32,32,2));
  for (let i=0; i<13; i++) {
    const h = 26 + 44 * Math.sin(7*i)**2;
    block(win,i%2 ? '#67b6db' : '#81c5e1',i*25-150,-104+h/2,15,26,h,3,1);
  }
  for (const s of [-1,1]) {
    const tower = group(win,-30+s*29,-104,18);
    for (let i=0; i<6; i++) {
      block(tower, '#5186b4',0,12+i*23,0,39-3*i,24,3,1);
      block(tower, '#d4f1fb',0,21+i*23,2,41-3*i,4,2,0);
    }
    block(tower,'#5186b4',0,156,0,6,40,3);
    for (let i=0;i<3;i++) ball(win, foam, 110*s+22*(i-1), 60-43*s,16,20,i===1?20:12,2);
    block(win,cream, 103*s,0,22,8,216,8,1);
  }
  block(win, '#5186b4',-30,-31,17,54,10,4);
  block(win, cream, 0,-116,14,378,15,44,4);
}

function screen(root: T.Group, x: number, y: number, z: number) {
  const monitor = group(root,x,y,z);
  block(monitor,ink,0,0,0,188,119,14,8);
  const display = mesh(monitor,new T.PlaneGeometry(174,105),foam,0,0,8);
  display.material.map = paint(ctx => {
    ctx.fillStyle = '#14243b';
    ctx.fillRect(0,0,256,256);
    for (let i=0;i<3;i++) {
      ctx.fillStyle = [red,yellow,mint][i];
      ctx.fillRect(10+i*13,10,7,9);
    }
    for (let i=0;i<10;i++) {
      ctx.fillStyle = [mint,'#82c5ff',yellow,'#f8978c'][i%4];
      const left = 13 + i%4 * 16;
      ctx.fillRect(left,42+20*i,24,8);
      ctx.fillStyle = '#92abd1';
      ctx.fillRect(left+32,42+20*i,65+57*Math.cos(i*3.68)**2,8);
    }
  }, 1);
  return monitor;
}

export function office(root: T.Group) {
  block(root, wood, 85, -34, 0, 952, 57, 562, 19);
  block(root, oak, 85, -14, 0, 954, 23, 564, 10);
  for (let i = -5; i <= 5; i++) {
    block(root, ['#f2b97e','#fac78e'][Math.abs(i % 2)], 85,-5,i*50,940,10,49,2);
  }
  block(root, '#8ed6c9', 85,224,-264,944,462,26,9);
  block(root, '#ffdda4', -375,224,0,26,462,554,9);
  for (const y of [13,449]) {
    block(root, cream, 85,y,-248,924,18,14,3);
    block(root, cream, -358,y,0,14,18,532,3);
  }
  city(root,-362,280,-3,half);
  const carpet = group(root,0,3,45);
  carpet.scale.z = .7;
  drum(carpet,'#3eb2b2',0,0,0,280,5);
  drum(carpet,mint,0,3,0,265,2);
  drum(carpet,'#36abae',0,4,0,260,2);
  plant(root,-294,0,181,1.18,red);
  plant(root,392,0,213,1.18,cream);
  block(root,wood,245,55,-177,219,110,138,8);
  block(root,oak,245,111,-177,226,12,146,4);
  for (const y of [32,80]) {
    block(root,cream,245,y,-106,200,43,9);
    block(root,wood,245,y,-100,41,7,6);
  }
  const print = printer(root,false);
  block(root,oak,-83,343,-213,451,14,72);
  for (const x of [-251,92]) block(root,wood,x,323,-236,16,40,18);
  for (let i = 0; i < 7; i++) {
    const height = 46+24*Math.cos(i*3.96)**2;
    block(root,[red,teal,cream,yellow,blue][i%5],-258+i*17,350+height/2,-214,16,height,47);
    block(root,foam,-258+i*17,364,-190,12,4,2,0);
  }
  plant(root,82,350,-214,.56,cream);
  for (let i = 0; i < 3; i++) {
    const x = -108+i*46;
    drum(root,[yellow,red,mint][i],x,377,-214,25,32).rotation.z = half;
    for (const s of [-1,1]) drum(root,ink,x+17*s,377,-214,28,4).rotation.z = half;
  }
  block(root,wood,-179,57,-180,266,113,122,6);
  block(root,oak,-179,118,-180,275,11,133);
  block(root,ink,-182,156,-206,15,71,10);
  screen(root,-185,224,-206).rotation.y = .12;
  plant(root,-297,124,-166,.46,yellow);
  const clock = group(root, 288,385,-241);
  drum(clock,ink,0,0,0,47,10).rotation.x=half;
  drum(clock,cream,0,0,6,41,3).rotation.x=half;
  block(clock,ink,0,12,10,5,26,3);
  block(clock,ink,10,5,10,23,5,3).rotation.z=.5;
  ball(clock,red,0,0,13,5);
  const desk = group(root,0,0,138);
  shadow(desk,0,11,2,716,320);
  for (const x of [-172,172]) {
    block(desk,wood,x,62,0,21,120,128);
    block(desk,oak,x,60,61,24,112,15);
  }
  block(desk,wood,0,88,24,350,47,19);
  block(desk,oak,0,117,0,418,20,160,7);
  block(desk,ink,-26,129,-3,224,4,113);
  block(desk,steel,-46,134,-14,158,6,79);
  for (let i=0;i<4;i++) block(desk,ink,-45,138,-42+i*13,137,2,8);
  const lid = group(desk,-46,136,25);
  lid.rotation.x=.16;
  block(lid,blue,0,50,0,159,103,9,6);
  for (const s of [-1,1]) for (const v of [-1,1]) block(lid,cream,s*17,51+v*6,5,4,17,3).rotation.z=s*v*.86;
  block(lid,yellow,0,51,5,5,32,3).rotation.z=-.32;
  ball(desk,foam,63,137,2,14,10,21);
  drum(desk,red,114,148,13,20,42,17);
  ring(desk,red,133,150,13,12,4);
  drum(desk,'#542f21',114,169,13,17,2);
  plant(desk,171,128,-33,.38,cream);
  const lamp = group(desk,-173,129,0);
  drum(lamp,yellow,0,5,0,27,10);
  block(lamp,ink,-14,59,0,7,114,7).rotation.z=.29;
  block(lamp,ink,2,142,0,7,92,7).rotation.z=-.79;
  ball(lamp,yellow,-29,110,0,11);
  const shade = group(lamp,28,148,0);
  shade.rotation.z=.47;
  drum(shade,yellow,0,0,0,16,41,39);
  glow(ball(shade,cream,0,-19,0,21,14,21));
  const chair = group(root,0,0,-27);
  block(chair,ink,0,86,12,125,22,99,10);
  block(chair,blue,0,156,-34,132,160,26,12);
  drum(chair,ink,0,40,10,10,80);
  drum(chair,ink,0,16,10,58,8);
  return print;
}

function tree(root: T.Group, x: number, z: number, scale: number) {
  const plant = group(root,x,0,z);
  plant.scale.setScalar(scale);
  shadow(plant,0,1,0,124,94);
  drum(plant,wood,0,37,0,6,70,11);
  ball(plant,'#3caa67',0,78,0,39,52,40);
  ball(plant,'#79c342',-20,65,9,33,35,31);
  ball(plant,'#79c342',20,98,7,30,31,28);
}

export function spanner(scene: T.Scene) {
  const tool = group(scene);
  block(tool,steel,0,34,0,12,86,9);
  ring(tool,foam,0,83,0,14,5);
  const sparks = Array.from({length:7},(_,i)=>ball(tool,i%2 ? yellow : foam,0,0,0,4));
  return (hand: T.Vector3 | null, t: number) => {
    tool.visible = !!hand;
    if (!hand) return;
    tool.position.copy(hand);
    tool.rotation.z = -.51 + Math.sin(t*7)*.32;
    sparks.forEach((spark,i)=>{
      const age = (t*1.8+i/7)%1;
      spark.position.set(Math.sin(i*5)*age*49,83+53*age-86*age**2,age*21);
      spark.scale.setScalar(4*(1-age));
    });
  };
}

export function mailbox(root: T.Group) {
  block(root,wood,0,-41,0,746,62,517,28);
  block(root,'#8dca55',0,-11,0,764,34,542,17);
  for(let i=0;i<5;i++) block(root,cream,125-i*27,8,226-i*67,128,7,54,11).rotation.y=-.39;
  for(const y of [54,118]) block(root,cream,0,y,-183,696,16,18);
  for(let i=0;i<17;i++) block(root,foam,i*41-328,80,-166,29,151,18,8);
  tree(root,261,-123,2.69);
  tree(root,-289,-121,2.18);
  for (const s of [-1,1]) {
    for(let i=0;i<5;i++) ball(root,i%2 ? '#379764' : '#57aa49',s*(295-i*41),25,-93+5*i,54,42+i%3*12,55);
    for(let i=0;i<6;i++) {
      const flower = group(root,s*(305-i*22),6,80+124*Math.sin(i*85)**2);
      const h = 30+i%3*16;
      drum(flower,'#409749',0,h/2,0,3,h);
      for(let j=0;j<5;j++) ball(flower,i%2 ? cream : red,Math.cos(j*1.257)*10,h+Math.sin(j*1.257)*10,0,8);
      ball(flower,yellow,0,h,5,7);
    }
  }
  const pipe = group(root,-197,6,58);
  shadow(pipe,0,1,0,303,320);
  for(const y of [12,113]) drum(pipe,teal,0,y,0,99,24);
  drum(pipe,ink,0,125,0,82,3);
  glow(drum(pipe,mint,0,93,0,90,15));
  drum(pipe,blue,0,54,0,89,66);
  const post = group(root,199,6,38);
  shadow(post,0,1,0,271,208);
  block(post,wood,0,76,0,26,155,30);
  block(post,oak,0,136,0,122,15,129);
  block(post,red,0,181,0,115,90,124,11);
  drum(post,red,0,219,0,58,125).rotation.x=half;
  block(post,'#c63c2d',0,187,64,97,77,6,3);
  drum(post,'#c63c2d',0,218,64,49,6).rotation.x=half;
  block(post,ink,0,222,68,83,12,5);
  const flag = group(post,62,203,-5);
  block(flag,blue,0,48,0,7,96,9);
  block(flag,yellow,0,92,18,8,40,44);
  ball(flag,cream,0,0,0,12);
  const letter = group(root);
  block(letter,cream,0,0,0,87,54,6,4);
  for(const s of [-1,1]) block(letter,red,s*21,12,4,3,50,3).rotation.z=-s*.99;
  ball(letter,red,0,-2,5,7,7,3);
  return (t:number) => {
    const phase=t%5;
    const flight = T.MathUtils.smoothstep(phase,1.1,2.6);
    letter.position.set(31+168*flight,205+206*Math.sin(flight*Math.PI)+22*flight,139-33*flight);
    letter.rotation.z=.19*(1-flight)-.37*Math.sin(flight*6.28);
    letter.scale.setScalar(.01+T.MathUtils.smoothstep(phase,0,.5)*(1-T.MathUtils.smoothstep(flight,.88,1)));
    flag.rotation.x = half*(1-T.MathUtils.smoothstep(flight,.8,1));
  };
}
