import * as T from 'three';
import { block, group, mesh, paint } from './model';
import { door, entry, hatch, inlet, landing, outlet, travel } from './path';
import { stops } from './stops';

const navy = '#223349', brass = '#ffae34', ivory = '#fff0ce', blue = '#366381', light = '#b0fff8';

function doorway(scene: T.Scene, point: T.Vector3, yaw: number) {
  const frame = group(scene);
  frame.position.copy(point);
  frame.rotation.y = yaw + Math.PI/2;
  for (const s of [-1,1]) {
    block(frame,navy,138*s,219,0,24,437,49,6);
    block(frame,ivory,138*s,219,25,16,435,7);
  }
  block(frame,navy,0,434,0,300,35,49,9);
  block(frame,brass,0,436,25,233,9,6);
  block(frame,brass,0,5,0,262,10,44);
  return frame;
}

export function connections(scene: T.Scene) {
  const left = doorway(scene,door,stops[0].angle);
  const right = doorway(scene,entry,stops[1].angle);
  const hinge = group(left,126,0,0);
  block(hinge,'#138688',-126,211,0,250,412,19,8);
  for (const z of [-11,11]) {
    block(hinge,'#0c666d',-126,87,z,188,117,6,8);
    block(hinge,'#21a19e',-126,87,z,169,101,6,8);
    mesh(hinge,new T.TorusGeometry(70,10,8,48),brass,-126,290,z);
    block(hinge,brass,-213,173,z*1.8,52,12,17,5);
  }
  for (const s of [-1,1]) mesh(hinge,new T.CircleGeometry(70,48),navy,-126,290,12*s).rotation.y=s<0 ? Math.PI : 0;
  block(hinge,ivory,-126,290,18,70,10,6);
  for (const s of [-1,1]) block(hinge,ivory,-98,290+15*s,18,10,48,6).rotation.z=s*.8;

  const hall = group(scene);
  hall.position.lerpVectors(door,entry,.5);
  hall.rotation.y = -Math.atan2(entry.z-door.z,entry.x-door.x);
  const length = door.distanceTo(entry);
  block(hall,navy,0,-25,0,length+126,46,239,9);
  for (let i=-6;i<=6;i++) block(hall,'#d79557',i*36,-3,0,35,8,235,1);
  for (const s of [-1,1]) {
    block(hall,brass,0,2,104*s,length,4,7);
    for (let j=-2;j<=2;j++) block(hall,ivory,j*74,3,20*s,9,5,51).rotation.y=-s*.74;
  }
  const lift = group(scene);
  lift.position.copy(landing);
  lift.rotation.y = stops[2].angle;
  const depth = hatch.y-landing.y;
  const shaft = group(lift,0,542,0);
  for (const section of [lift,shaft]) {
    const h = section===lift ? 542 : depth-542;
    for (const s of [-1,1]) {
      block(section,navy,s*126,h/2,-89,28,h,41);
      block(section,blue,s*126,h/2,-65,16,h,19);
      block(section,light,s*126,h/2,-54,7,h,6);
      block(section,blue,s*97,h/2,-119,7,h,11);
    }
    block(section,'#152941',0,h/2,-136,276,h,19);
    for (let i=0;i<h-63;i+=132) {
      block(section,blue,0,i+28,-118,255,15,22);
      block(section,brass,0,i+63,-122,79,8,9);
    }
  }
  block(lift,navy,0,520,-85,305,59,121,12);
  for(const s of [-1,1]) block(lift,brass,s*20,517,-21,51,11,8).rotation.z=-s*.46;
  const schematic = mesh(lift,new T.PlaneGeometry(196,297),ivory,0,254,-101);
  schematic.material.map = paint(ctx=>{
    ctx.fillStyle='#184163';
    ctx.fillRect(0,0,256,256);
    ctx.strokeStyle='#386987';
    for(let n=0;n<256;n+=32) for(let j=0;j<256;j+=32) ctx.strokeRect(n,j,32,32);
    ctx.translate(128,29);
    ctx.fillStyle='#285783';
    ctx.strokeStyle='#97eafa';
    ctx.lineWidth=3;
    for(let i=0;i<2;i++) {
      ctx.scale(-1,1);
      for(const d of ['M0 0H17L12 24H0','M0 28L55 22L42 71L23 94L26 116H0','M48 11L78 17L99 48L83 64L93 89L105 125L79 131L58 88L60 66L45 58Z','M6 118L32 116L53 192L65 204H18L13 161Z']) {
        const part = new Path2D(d);
        ctx.fill(part);
        ctx.stroke(part);
      }
    }
    ctx.fillStyle='#ffac3b';
    ctx.fillRect(-12,9,24,4);
    ctx.beginPath();
    ctx.arc(0,56,16,0,Math.PI*2);
    ctx.fill();
  },1);
  const car = group(lift);
  block(car,navy,0,-16,0,255,38,202,13);
  block(car,blue,0,4,0,245,9,194,5);
  block(car,brass,0,-12,101,239,22,6);
  for (let i=-5;i<=5;i++) block(car,navy,i*20,-12,105,10,24,4,1).rotation.z=-.42;
  const rails = group(car);
  for (const s of [-1,1]) {
    block(rails,brass,s*116,61,-91,13,119,16);
    block(rails,brass,s*116,61,63,13,119,16);
    block(rails,brass,s*116,124,-15,15,13,175);
  }
  const shutters = group(scene);
  shutters.position.copy(hatch);
  shutters.rotation.y = stops[1].angle;
  const panels = [-1,1].map(s=>{
    const panel = group(shutters);
    block(panel,navy,0,-10,0,145,18,238);
    for (let i=0;i<5;i++) block(panel,'#be855a',0,-3,i*47-94,140,6,46);
    block(panel,brass,-s*64,2,0,11,4,214);
    for (const v of [-1,1]) block(panel,ivory,-s*12+v*15,3,0,14,5,55).rotation.y=v*.69;
    return panel;
  });
  const tube = group(scene);
  tube.position.copy(inlet);
  const high = outlet.y-inlet.y;
  const glass = mesh(tube,new T.CylinderGeometry(126,126,high,48,1,true),'#6bcbff',0,high/2,0);
  glass.material.transparent = true;
  glass.material.opacity = .18;
  glass.material.depthWrite = false;
  for (const s of [-1,1]) {
    block(tube,'#89d8ed',s*126,high/2,0,6,high,6);
    block(tube,'#e4ffff',s*110,high/2,62,5,high,5);
  }
  for (let i=0; i<9; i++) {
    const y = high*(i+.5)/9;
    mesh(tube,new T.TorusGeometry(126,9,8,32,Math.PI),'#30799e',0,y,0).rotation.x = -Math.PI/2;
    for (const s of [-1,1]) block(tube,light,s*97,y+s*48,85,5,54,5);
  }
  return (pose: ReturnType<typeof travel>, position: number) => {
    left.visible = position<1;
    right.visible = position>0 && position<1.9;
    hall.visible = position>0 && position<1;
    hinge.rotation.y = pose.open*1.73;
    shutters.visible = position>0 && position<1.96;
    panels[0].position.x = -(panels[1].position.x = 72 + pose.gap*151);
    panels[0].position.y = panels[1].position.y = -14*pose.gap;
    lift.visible = position > 1.04 && position < 3;
    shaft.scale.y = 1-T.MathUtils.smoothstep(position,1.74,1.95);
    shaft.visible = shaft.scale.y > 0;
    const deployed = T.MathUtils.smoothstep(position,1.13,1.28);
    rails.scale.y = .001 + deployed*(1 - T.MathUtils.smoothstep(position,1.73,1.83));
    car.position.y = pose.level*depth-8-(1-deployed)*43;
    tube.visible = position>3.12 && position<3.85;
  };
}
