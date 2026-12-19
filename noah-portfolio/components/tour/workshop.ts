import * as T from 'three';
import { ball, block, group, mesh } from './model';
import { drum, glow, printer, ring } from './rooms';

const ink = '#14233d', blue = '#344c67', steel = '#7394b7', silver = '#bbd4e0', foam = '#fff8e1';
const teal = '#11b5ba', mint = '#81f8f4', yellow = '#ffac21', red = '#ed3934', gold = '#ffc153';
const half = Math.PI/2;

function robot(parent: T.Group, kind: 'Soundwave' | 'Iron Man' | 'Noisy Boy', scale: number) {
  const bot = group(parent);
  bot.scale.setScalar(scale);
  const radio = kind === 'Soundwave', boxer = kind === 'Noisy Boy';
  const armor = radio ? '#1b52ac' : boxer ? '#48288b' : '#b7142f';
  const joint = radio ? silver : boxer ? '#251957' : gold;
  const width = radio ? 100 : boxer ? 86 : 66;
  drum(bot,ink,0,101,0,25,43,19);
  for(let i=0;i<4;i++) {
    const r=20+i*1.8;
    drum(bot,armor,0,85+8*i,0,r,7,r-2);
    if(boxer) drum(bot,gold,0,89+8*i,0,r,2);
  }
  block(bot,armor,0,79,0,54,19,32,7);
  block(bot,armor,0,135,0,width,53,46,radio ? 7 : 19);
  drum(bot,ink,0,163,0,13,18);
  block(bot,armor,0,182,0,43,44,43,radio ? 8 : 15);
  if(radio) {
    block(bot,gold,0,137,24,93,46,6,4);
    block(bot,ink,0,137,27,86,39,5,3);
    for (const s of [-1,1]) {
      block(bot,steel,s*30,136,30,2,35,1,0).rotation.z=-s*.67;
      block(bot,gold,s*7,137,31,5,20,4,1).rotation.z=s*-.55;
      block(bot,armor,s*21,193,0,7,34,36,3);
    }
    block(bot,silver,0,175,22,30,21,7,3);
    block(bot,armor,0,198,21,13,16,11,2);
    glow(block(bot,'#ff7819',0,187,24,37,6,4));
    const cannon=group(bot,-43,176,0);
    cannon.rotation.x=1.14;
    drum(cannon,armor,0,0,0,14,69);
    drum(cannon,ink,0,35,0,11,4);
    ring(cannon,silver,0,37,0,11,2).rotation.x=half;
  } else if (boxer) {
    drum(bot,armor,0,208,0,2,40,28);
    for(let i=0;i<3;i++) {
      drum(bot,gold,0,193+8*i,0,26-i*5,2);
      const stripe=ring(bot,gold,0,133+i*9,0,43,2);
      stripe.rotation.x=1.35;
      stripe.scale.y=.66;
    }
    block(bot,ink,0,184,19,40,16,9,4);
    glow(block(bot,yellow,0,186,24,31,4,3));
  } else {
    block(bot,gold,0,182,14,36,36,19,9);
    block(bot,armor,0,199,23,13,15,5,1);
    block(bot,ink,0,170,24,17,2,3,1);
    ring(bot,gold,0,139,24,13,3);
    glow(drum(bot,mint,0,139,25,11,5),1.4).rotation.x=half;
  }
  const arms = [-1,1].map(s=>{
    if (!radio && !boxer) glow(block(bot,mint,s*10,185,24,13,4,3,1),1.8).rotation.z=s*.22;
    const leg=group(bot,s*15,79,0);
    leg.rotation.z=s*.11;
    block(leg,joint,0,-19,0,22,40,24,6);
    block(leg,armor,0,-51,0,26,42,28,6);
    block(leg,radio ? red : joint,0,-35,14,18,13,5,2);
    block(leg,armor,0,-72,6,28,15,43,6);
    const arm = group(bot,s*(width/2+12),143,0);
    drum(arm,joint,0,-28,0,11,50);
    block(arm,armor,0,0,0,radio ? 39 : 33,39,39,radio ? 6 : 15);
    block(arm,radio ? silver : armor,0,-58,0,26,43,30,8);
    block(arm,radio ? red : joint,0,-71,0,27,7,31,2);
    ball(arm,radio ? ink : armor,0,-86,0,13,14,15);
    if (radio) {
      ring(arm,red,0,0,19,15,3);
      ring(arm,steel,0,0,19,10,3);
      drum(arm,ink,0,0,19,7,3).rotation.x = half;
    } else if(boxer) {
      drum(arm,gold,s*8,23,0,1,23,6).rotation.z=-s*.37;
      drum(arm,armor,0,-67,0,21,43,26);
      for(const y of [-86,-81,-58]) drum(arm,gold,0,y,0,26,3);
      ball(arm,armor,0,-94,0,25,18,25);
    }
    arm.rotation.z=s*.22;
    return arm;
  });
  bot.traverse(p=>{
    if(p instanceof T.Mesh) {
      p.material.roughness=.34;
      p.material.metalness=.2;
    }
  });
  return { bot, arms };
}

function sparring(root: T.Group) {
  const mat = group(root,331,5,85);
  mat.scale.setScalar(1.56);
  drum(mat,blue,0,6,0,117,12);
  ring(mat,foam,0,13,0,101,2).rotation.x = half;
  const {bot,arms} = robot(mat,'Noisy Boy',.76);
  bot.position.set(51,12,-12);
  bot.rotation.y = -.84;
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
      arms[i].rotation.x = -1.35-.43*punch;
    });
  };
}

function lab(root: T.Group) {
  block(root,ink,200,-41,-12,2070,76,910,22);
  block(root,steel,200,-11,-12,2067,17,905,8);
  for (let i=0;i<10;i++) block(root, i%2 ? '#394f68' : '#344a64',200,-5,392-i*90,2064,10,89,1);
  block(root,ink,-149,301,-452,1370,623,40,14);
  block(root,blue,-807,297,-174,36,604,546,11);
  for(let i=0;i<5;i++) {
    const x = -685+i*269;
    block(root,blue,x,281,-428,256,546,30,6);
    block(root,'#253951',x,267,-409,215,478,11,5);
    for(let j=0;j<4;j++) block(root,ink,x,436+j*17,-403,153,7,6,0);
    glow(block(root,i%2 ? mint : yellow,x,547,-408,192,7,12));
  }
  for (const x of [-785,-242,187,524]) {
    block(root,ink,x,295,-384,35,581,75);
    glow(block(root,mint,x,318,-345,9,341,6));
    block(root,steel,x,87,-374,56,170,80,5);
  }
  for (const y of [589,618]) {
    block(root,steel,-132,y,-408,1383,21,23,7);
    for(let i=0;i<7;i++) block(root,ink,i*205-720,y,-408,12,27,27);
  }
  for (let i=0;i<28;i++) block(root,yellow,i*45-722,2,371,21,3,34,1).rotation.y=.44;
  for(const x of [-427,0]) {
    drum(root,ink,x,14,-110,177,28);
    glow(ring(root,x ? yellow : mint,x,29,-110,163,4)).rotation.x=half;
  }
  const suit = robot(root,'Iron Man',2.06);
  suit.bot.position.set(342,81,-297);
  suit.bot.rotation.y = -.15;
  drum(root,ink,342,40,-297,147,80);
  glow(drum(root,mint,342,52,-297,149,8));
  block(root,ink,342,546,-336,278,29,178,8);
  glow(drum(root,foam,342,528,-294,78,11));
}

export function workshop(root: T.Group) {
  lab(root);
  const racks = servers(group(root,870,0,0));
  const train = sparring(root);
  const print = printer(root,true);
  const globe = group(root,-438,494,-261);
  const core = glow(ball(globe,teal,0,0,0,54),.24);
  core.material.roughness=.18;
  for(let i=0;i<3;i++) {
    const orbit=group(globe);
    orbit.rotation.set(i*.95,.76,i);
    glow(ring(orbit,i ? mint : yellow,0,0,0,68+i*9,2.5));
    ball(orbit,foam,0,68+i*9,0,8);
  }
  block(root,ink,0,644,-236,148,31,402,9);
  block(root,yellow,0,634,-40,139,17,19);
  const hoist = group(root,0,626,-103);
  for(let i=0; i<10; i++) ring(hoist,steel,0,-i*14,0,11,4).rotation.y=i%2 ? half : 0;
  const {bot,arms} = robot(hoist,'Soundwave',2.01);
  bot.position.y = -548;
  arms[0].rotation.x = -.56;
  arms[1].rotation.x = -.26;
  const drones = [-1,1].map(()=>{
    const drone = group(root);
    drone.scale.setScalar(1.26);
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
  return (t:number) => {
    print(t);
    train(t);
    racks(t);
    globe.rotation.y = t*.46;
    hoist.rotation.z = Math.sin(t*1.5)*.038;
    drones.forEach(({drone,propellers},i)=>{
      const a = .21+t*.79+i*Math.PI;
      drone.position.set(Math.cos(a)*323-99,651+Math.sin(a*2+i)*36,34+Math.sin(a)*168);
      drone.rotation.set(.12, Math.sin(a)*.76, .12*Math.sin(a));
      propellers.forEach(propeller=>propeller.rotation.y=t*23);
    });
  };
}

function servers(root: T.Group) {
  block(root,ink,-35,-29,-626,426,60,350,11);
  block(root,ink,-81,45,-798,178,93,9);
  for (let i=0;i<8;i++) {
    const size = 1-i*.115;
    const arch = group(root,-i*11,4,-185-i*82);
    arch.scale.setScalar(size);
    block(arch,ink,0,466,0,665,44,96,6);
    glow(block(arch,i%2 ? teal : mint,0,450,48,275,9,10),.25);
    for(const s of [-1,1]) {
      block(arch,blue,s*255,221,0,176,447,112,7);
      block(arch,ink,s*246,224,55,143,406,18);
      glow(block(arch,mint,s*157,222,58,6,422,7),.29);
      for(let j=0;j<9;j++) block(arch,j%3 ? steel : teal,s*246,66+j*40,66,116,8,6,0);
    }
  }
  for(const s of [-1,1]) {
    glow(block(root,mint,s*140,2,85,7,4,648));
    for(let i=0;i<6;i++) block(root,steel,s*127,2,272-i*99,25,4,5);
  }
  const pad = group(root,245,2,289);
  drum(pad,ink,0,5,0,105,11);
  glow(ring(pad,mint,0,12,0,94,5)).rotation.x=half;
  for (const s of [-1,1]) for(const z of [-20,22]) block(pad,foam,s*21,14,z,59,5,13).rotation.y=-s*.61;
  const fans: T.Group[] = [];
  const leds: ReturnType<typeof mesh>[] = [];
  for (const s of [-1,1]) for(let i=0; i<2; i++) {
    const rack = group(root,s*264,0,i*157-107);
    rack.rotation.y = -s*(i===1 ? .34 : 1.28);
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
  return (t: number) => {
    leds.forEach((led,i)=>led.material.emissiveIntensity = Math.sin(t*7+i*17)>.1 ? 1.1 : .04);
    fans.forEach(fan=>fan.rotation.z = t*2);
  };
}
