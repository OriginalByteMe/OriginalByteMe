import * as T from 'three';
import { at, ball, block, group, mesh, paint } from './model';

const ink = '#233249', blue = '#345477', steel = '#7596ae', cream = '#fff1d4', foam = '#faf9f1',
  wood = '#b56b3f', oak = '#f7b56e', teal = '#17abac', mint = '#89e4cf', yellow = '#ffb32a', red = '#fb5b3d';
const half = Math.PI / 2;

function drum(parent: T.Object3D, color: string, x: number, y: number, z: number, r: number, h: number, base = r) {
  return mesh(parent, new T.CylinderGeometry(r, base, h, 32), color, x, y, z);
}

function ring(parent: T.Object3D, color: string, x: number, y: number, z: number, radius: number, width: number) {
  return mesh(parent, new T.TorusGeometry(radius, width, 8, 40), color, x, y, z);
}

function glow(part: ReturnType<typeof mesh>, strength = .65) {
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

function room(root: T.Group, wall: string, side: string, metal = false) {
  block(root, metal ? ink : wood, 0, -34, 0, 782, 57, 562, 19);
  block(root, metal ? steel : oak, 0, -14, 0, 784, 23, 564, 10);
  for (let i = -5; i <= 5; i++) {
    block(root, (metal ? ['#495e7d','#445977'] : ['#f2b97e','#fac78e'])[Math.abs(i % 2)], 0,-5,i*50,770,10,49,2);
  }
  block(root, wall, 0,224,-264,774,462,26,9);
  block(root, side, -375,224,0,26,462,554,9);
  for (const y of [13,449]) {
    block(root, metal ? blue : cream, 0,y,-248,754,18,14,3);
    block(root, metal ? blue : cream, -358,y,0,14,18,532,3);
  }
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

function printer(root: T.Group, glove: boolean) {
  const p = group(root, glove ? -258 : 246, glove ? 10 : 116, glove ? -113 : -174);
  p.rotation.y = glove ? .28 : .16;
  if (glove) p.scale.setScalar(1.23);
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
  drum(spool,glove ? teal : red,0,0,0,26,32).rotation.z = half;
  for (const x of [-16,16]) drum(spool,ink,x,0,0,31,4).rotation.z = half;
  const rail = group(p,0,152,0);
  block(rail,blue,0,0,-16,156,12,21);
  const nozzle = group(rail);
  block(nozzle,red,0,-2,0,37,34,30,5);
  drum(nozzle,ink,0,-2,16,11,4).rotation.x = half;
  drum(nozzle,yellow,0,-22,0,7,10,2);
  const print = group(p,0,39,0);
  if (glove) {
    print.rotation.y = -.39;
    block(print,teal,0,15,0,56,30,37,6);
    block(print,cream,0,50,0,59,48,40,9);
    for (let i = 0; i < 4; i++) {
      const x = i*15-22;
      block(print, yellow, x,82,0,13,32,23,6);
      block(print, ink, x,76,11,13,6,6,2);
    }
    block(print,cream,-34,58,7,17,32,23,6).rotation.z = .48;
    glow(drum(print,teal,0,51,21,13,4)).rotation.x = half;
  } else {
    drum(print, teal,0,14,0,34,28,26);
    drum(print, teal,0,36,0,16,18,34);
    drum(print, teal,0,55,0,23,20,16);
  }
  return (t: number) => {
    const height = (glove ? 100 : 65) * (.36 + .64 * ((t / 10 + .53) % 1));
    print.scale.y = height / (glove ? 100 : 65);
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

function screen(root: T.Group, x: number, y: number, z: number, chart = false) {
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
      if (chart) {
        const h = 50+15*i+Math.sin(i*3.5)*38;
        ctx.fillRect(14+i*23,230-h,16,h);
      } else {
        const left = 13 + i%4 * 16;
        ctx.fillRect(left,42+20*i,24,8);
        ctx.fillStyle = '#92abd1';
        ctx.fillRect(left+32,42+20*i,65+57*Math.cos(i*3.68)**2,8);
      }
    }
  }, 1);
  return monitor;
}

function office(root: T.Group) {
  room(root,'#8ed6c9','#ffdda4');
  city(root,-362,280,-3,half);
  const carpet = group(root,0,3,45);
  carpet.scale.z = .7;
  drum(carpet,'#3eb2b2',0,0,0,280,5);
  drum(carpet,mint,0,3,0,265,2);
  drum(carpet,'#36abae',0,4,0,260,2);
  plant(root,-294,0,181,1.18,red);
  plant(root,313,0,163,1.12,cream);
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

function panel(parent: T.Group, x: number, y: number, z: number, w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const map = paint(draw, 2);
  map.anisotropy = 8;
  return at(parent, new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map})), x,y,z);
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

function work(root: T.Group) {
  room(root, '#77b5bf','#a1d9cd');
  city(root,-360,295,-8,half);
  plant(root,-315,0,180,.94);
  block(root,wood,0,317,-241,598,228,14,9);
  panel(root,0,317,-232,578,210,ctx => {
    ctx.fillStyle='#285778';
    ctx.fillRect(0,0,256,256);
    ctx.lineWidth=.5;
    ctx.strokeStyle='#467895';
    for (let i=0;i<256;i+=8) {
      ctx.strokeRect(i,0,0,256);
      ctx.strokeRect(0,i,256,0);
    }
    ctx.strokeStyle='#b2e6e8';
    ctx.lineWidth=1;
    ctx.stroke(new Path2D('M6 193H250M13 207H243M24 193V81H60V193M16 81H73V56H32V81M31 48V29M11 81L68 25M88 193V42H147V193M93 42V23H125V42M117 42V193M155 117L199 32L242 117M165 100V193H233V100M171 193V121H222V193M204 120V193'));
    for(let i=0;i<4;i++) {
      ctx.strokeRect(27,90+25*i,30,16);
      ctx.strokeRect(93,55+32*i,48,21);
    }
  });
  for(const x of [-305,305]) block(root,wood,x,55,-71,42,110,270,5);
  block(root,wood,0,101,-71,710,27,302,8);
  block(root,cream,0,118,-71,718,14,310,6);
  block(root,blue,0,127,39,684,6,59);
  for(let i=-10;i<=10;i++) block(root,cream,i*32,131,39,15,2,3,0);
  const car = group(root,0,130,55);
  block(car,yellow,0,9,0,43,14,22,5);
  block(car,teal,0,18,0,26,12,20,5);
  for(const s of [-1,1]) drum(car,ink,s*12,6,10,6,4).rotation.x = half;
  const sites = [-230,0,230].map((x,i) => {
    const site = group(root,x,126,-103);
    block(site,'#90cc7d',0,4,0,213,12,203,6);
    block(site,foam,0,14,0,183,8,171);
    for(const s of [-1,1]) tree(site,s*88,66,.51);
    panel(root,x,100,81,154,32,ctx=>{
      ctx.fillStyle = ink;
      ctx.fillRect(0,0,256,256);
      ctx.fillStyle = foam;
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.scale(1,4.7);
      ctx.fillText(['Supa','MerchantSpring','Bowiq'][i],128,36);
    });
    return group(site,0,18,0);
  });
  const [supa,store,showroom] = sites;
  const strip = glow(block(root,yellow,0,118,84,162,6,6));
  block(supa,cream,0,83,-4,148,166,130,8);
  for(let i=0;i<3;i++) {
    block(supa,blue,0,26+i*44,62,119,27,5);
    for (const x of [-39,0,39]) block(supa,mint,x,26+i*44,65,30,21,3,1);
    block(supa,teal,0,44*i+46,0,162,7,143);
  }
  block(supa,ink,0,207,8,158,117,18,7);
  panel(supa,0,207,18,146,105,ctx=>{
    ctx.fillStyle='#c9eeff';
    ctx.fillRect(0,0,256,256);
    ctx.fillStyle='#80ca77';
    ctx.fillRect(0,151,256,110);
    ctx.fillStyle=red;
    ctx.beginPath();
    ctx.arc(122,153,49,0,7);
    ctx.fill();
    ctx.fillStyle='#32763a';
    ctx.beginPath();
    ctx.ellipse(143,90,27,13,-.6,0,7);
    ctx.fill();
    ctx.lineWidth=6;
    ctx.strokeStyle=ink;
    ctx.strokeRect(57,59,126,159);
    ctx.fillStyle=ink;
    ctx.fillRect(55,12,109,47);
    ctx.fillStyle=foam;
    ctx.font='bold 33px sans-serif';
    ctx.fillText('apple',65,44);
  });
  const scan = glow(block(supa,yellow,0,178,22,131,4,4));
  block(store,'#ffbc57',0,55,0,157,110,137,6);
  block(store,blue,0,45,70,137,88,6);
  for(const x of [-46,0,46]) block(store,mint,x,44,74,39,72,5);
  for(let i=-4;i<5;i++) {
    const color = i%2 ? cream : red;
    block(store,color,i*19,97,73,19,13,39).rotation.x=.48;
    ball(store,color,i*19,87,89,10,11,5);
  }
  block(store,ink,0,162,-40,151,112,16,9);
  const bars = [mint,teal,yellow,red,mint].map((color,i) => {
    const column = group(store,-55+i*26,117,-28);
    return block(column,color,0,1,0,17,2,6,1);
  });
  block(store,cream,0,147,29,62,58,30,5);
  ring(store,cream,0,175,29,16,5);
  for(const s of [-1,1]) ring(store,red,s*10,143,46,4,2);
  block(store,red,0,153,46,33,15,4);
  block(store,red,-17,161,46,5,11,4);
  block(showroom,'#985939',0,77,-68,169,154,15);
  block(showroom,ink,0,157,0,190,15,164);
  const lamps = [-1,0,1].map(i => {
    const x = i*53, y = i ? 104 : 82;
    block(showroom,ink,x,(y+149)/2,0,3,149-y,3);
    drum(showroom,i ? cream : yellow,x,y,0,10,25,24);
    const lamp = glow(ball(showroom,'#ffcd67',x,y-15,0,14));
    const light = drum(showroom,'#ffe895',x,(y-14)/2,0,16,y-14,37);
    light.material.transparent = true;
    light.material.depthWrite = false;
    return {lamp,light};
  });
  for(const s of [-1,1]) {
    block(showroom,wood,s*78,75,63,8,151,9);
    block(showroom,foam,s*44,18,-27,56,37,39,8);
  }
  return (t:number, topic:number) => {
    strip.position.x = (topic-1)*230;
    car.position.x = 302*Math.sin(t*.56);
    scan.position.y = 207+43*Math.sin(t*2.4);
    bars.forEach((bar,i) => {
      bar.position.y = bar.scale.y = 10 + 6*i + 8*Math.sin(t*2+i);
    });
    lamps.forEach(({lamp,light},i) => {
      const level = (1+Math.sin(t*1.45+i*2))*.5;
      lamp.material.emissiveIntensity = level*2;
      light.material.opacity = (.15+.31*level)*(topic===2 ? 1.25 : .8);
      light.material.color.setHSL(.11+.39*level,.9,.72);
    });
  };
}

function robot(root: T.Group, armor: string, scale: number) {
  const bot = group(root);
  bot.scale.setScalar(scale);
  block(bot,ink,0,86,0,51,70,42,10);
  block(bot,armor,0,122,0,89,58,55,13);
  block(bot,ink,0,128,30,62,29,9,6);
  for (let i=0; i<3; i++) glow(block(bot,mint,i*16-16,128,35,8,16,4));
  block(bot,ink,0,159,0,28,29,25);
  block(bot,armor,0,185,0,76,57,61,17);
  block(bot,ink,0,184,23,68,33,22,11);
  const arms = [-1,1].map(s => {
    glow(ball(bot,mint,s*15,184,34,6,9,4));
    drum(bot,blue,41*s,182,0,14,11).rotation.z=half;
    block(bot,blue,21*s,51,0,27,56,26,7);
    block(bot,armor,24*s,28,0,35,48,36,7);
    block(bot,ink,24*s,10,6,37,18,56,7);
    const arm = group(bot,s*53,130,0);
    ball(arm,armor,0,0,0,22);
    drum(arm,ink,0,-26,0,12,45);
    block(arm,armor,0,-57,0,34,46,40,9);
    ball(arm,ink,0,-84,0,16);
    arm.rotation.z = s*.19;
    return arm;
  });
  return {bot,arms};
}

function sparring(root: T.Group) {
  const mat = group(root,257,5,20);
  drum(mat,blue,0,6,0,117,12);
  ring(mat,foam,0,13,0,101,2).rotation.x = half;
  const {bot,arms} = robot(mat,'#ff8354',.72);
  bot.position.set(51,12,-12);
  bot.rotation.y = -1.02;
  for (const arm of arms) {
    ball(arm,blue,0,-89,0,27,17,30);
    ball(arm,yellow,0,-99,0,19,10,22);
  }
  const kid = group(mat,-54,12,20);
  kid.rotation.y = 1.21;
  const skin = '#b16340';
  ball(kid,teal,0,56,0,22,30,18);
  ball(kid,skin,0,96,1,25,26,25);
  ball(kid,ink,0,107,-4,28,22,27);
  const fists = [-1,1].map(s=>{
    ball(kid,ink,s*11,95,23,3,5,3);
    block(kid,blue,s*11,24,0,14,44,15,7);
    block(kid,foam,s*11,6,6,18,12,30,5);
    const arm = group(kid,s*18,65,0);
    ball(arm,skin,0,2,15,8,9,20);
    ball(arm,red,0,5,37,15);
    return arm;
  });
  return (t:number) => {
    kid.position.y = 13+Math.abs(Math.sin(t*5))*4;
    bot.rotation.z = Math.sin(t*5)*.08;
    fists.forEach((arm,i)=>{
      const punch = Math.max(0,Math.cos(t*5+i*Math.PI))**3;
      arm.rotation.x = -.78+punch*.59;
      arm.scale.z = 1+punch*.45;
      arms[i].rotation.x = -1.57-.22*punch;
    });
  };
}

export function spanner(scene: T.Scene) {
  const tool = group(scene);
  block(tool,steel,0,24,0,11,62,8);
  ring(tool,foam,0,63,0,12,5);
  const sparks = Array.from({length:7},(_,i)=>ball(tool,i%2 ? yellow : foam,0,0,0,4));
  return (hand: T.Vector3 | null, t: number) => {
    tool.visible = !!hand;
    if (!hand) return;
    tool.position.copy(hand);
    tool.rotation.z = -.51 + Math.sin(t*7)*.32;
    sparks.forEach((spark,i)=>{
      const age = (t*1.8+i/7)%1;
      spark.position.set(Math.sin(i*5)*age*49,63+53*age-86*age**2,age*21);
      spark.scale.setScalar(4*(1-age));
    });
  };
}

function workshop(root: T.Group) {
  room(root, '#2e4461','#374f72',true);
  for (const x of [-327,-185,141,326]) {
    block(root,ink,x,225,-232,22,451,37,5);
    glow(block(root,mint,x,278,-211,7,244,4));
    block(root,yellow,x,108,-211,22,52,5);
  }
  for (const z of [-170,-9,159]) {
    block(root,ink,-345,209,z,35,418,36);
    glow(block(root,'#72eee6',-325,245,z,7,282,8));
  }
  for (let i=0;i<17;i++) block(root,yellow,i*41-331,2,216,21,2,32,1).rotation.y=.38;
  const print = printer(root,true);
  const globe = group(root,-204,335,-130);
  const globeCore = glow(mesh(globe,new T.IcosahedronGeometry(58,2),teal,0,0,0));
  globeCore.material.wireframe = true;
  ball(globe,blue,0,0,0,55);
  for (let i=0;i<3;i++) glow(ring(globe,mint,0,0,0,67+i*7,2)).rotation.set(i*.94,.76,i);
  const drones = [-1,1].map(s=>{
    const drone = group(root,s*217,382,101);
    block(drone,foam,0,0,0,49,25,54,10);
    block(drone,ink,0,-2,26,39,15,12,5);
    glow(ball(drone,teal,0,-2,33,6));
    const propellers = [-1,1].flatMap(dx=>[-1,1].map(dz=>{
      block(drone,blue,dx*23,0,dz*21,62,7,9).rotation.y=-dx*dz*.74;
      drum(drone,yellow,dx*44,6,dz*40,8,19);
      return block(drone,ink,dx*44,17,dz*40,65,4,9);
    }));
    return {drone,propellers};
  });
  block(root,ink,0,411,-126,164,24,202,5);
  block(root,yellow,0,403,-25,164,16,15);
  const hoist = group(root,0,406,-48);
  for(let i=0; i<7; i++) ring(hoist,steel,0,-i*14,0,10,4).rotation.y=i%2 ? half : .04;
  const { bot, arms } = robot(hoist, yellow, 1.09);
  bot.position.y = -333;
  arms[0].rotation.x=-.8;
  drum(root, ink,0,11,-89,105,21);
  glow(ring(root,mint,0,23,-89,88,3)).rotation.x=half;
  const suit = robot(root,cream,1.07);
  suit.bot.position.set(254,106,-169);
  suit.bot.rotation.y = -.16;
  block(root,blue,252,55,-167,176,110,138,8);
  for(const y of [49,95]) glow(block(root,mint,252,y,-95,159,6,7));
  const train = sparring(root);
  return (t: number) => {
    print(t);
    train(t);
    globe.rotation.y = t*.46;
    hoist.rotation.z = Math.sin(t*1.5)*.038;
    drones.forEach(({drone,propellers},i)=>{
      const a = .88+t*.83+i*Math.PI;
      drone.position.set(Math.cos(a)*270,427+Math.sin(a*2+i)*28,56+Math.sin(a)*121);
      drone.rotation.set(.12, Math.sin(a)*.76, .12*Math.sin(a));
      propellers.forEach(propeller=>propeller.rotation.y=t*23);
    });
  };
}

function servers(root: T.Group) {
  room(root, '#273b59','#233451',true);
  block(root,blue,377,224,0,27,455,554,10);
  for (const s of [-1,1]) {
    glow(block(root,mint,s*154,2,0,7,4,519));
    block(root,ink,s*118,203,-236,26,407,27);
    glow(block(root,teal,s*118,203,-218,8,382,8));
    for (const z of [-221,191]) block(root,ink,s*276,440,z,174,21,28);
  }
  const fans: T.Group[] = [];
  const leds: ReturnType<typeof mesh>[] = [];
  for (const s of [-1,1]) for(let i=0; i<3; i++) {
    const rack = group(root,s*280,0,i*157-158);
    rack.rotation.y = -s*(i===2 ? .36 : 1.36);
    block(rack,ink,0,201,0,149,397,127,9);
    block(rack,blue,0,202,64,136,369,6);
    for (const x of [-65,65]) block(rack,steel,x,202,69,6,376,6);
    for(let j=0;j<9;j++) {
      const y=48+j*26;
      block(rack,ink,0,y,70,119,21,9);
      for(const x of [-42,-18,6]) block(rack,steel,x,y,76,16,6,4,0);
      leds.push(glow(ball(rack,j%3 ? mint : yellow,41,y,76,4)));
    }
    for (const x of [-30,30]) {
      const fan = group(rack,x,318,72);
      drum(fan,ink,0,0,0,28,7).rotation.x=half;
      glow(ring(fan,s<0 ? '#74bbff' : mint,0,0,5,25,2));
      for(let j=0;j<3;j++) block(fan,steel,0,0,6,42,6,4).rotation.z=j*Math.PI/3;
      fans.push(fan);
    }
    glow(block(rack, i%2 ? yellow : teal,0,367,72,106,7,5));
  }
  block(root,ink,0,432,-201,719,27,31);
  glow(block(root,foam,0,426,-185,288,6,6));
  screen(root,0,299,-227,true);
  for(let i=0;i<8;i++) block(root,steel,0,45+i*21,-233,167,9,10);
  return (t: number) => {
    leds.forEach((led,i)=>led.material.emissiveIntensity = Math.sin(t*7+i*17)>.1 ? 1.1 : .04);
    fans.forEach(fan=>fan.rotation.z = t*2);
  };
}

export const outlet = new T.Vector3(-197,132,58);

function mailbox(root: T.Group) {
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
  const pipe = group(root,outlet.x,6,outlet.z);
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

export const builders = [office,work,workshop,servers,mailbox];
