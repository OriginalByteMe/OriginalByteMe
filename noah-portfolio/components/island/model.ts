import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function at<M extends T.Object3D>(parent: T.Object3D, item: M, x = 0, y = 0, z = 0) {
  item.position.set(x, y, z);
  parent.add(item);
  return item;
}

export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  return at(parent, new T.Group(), x, y, z);
}

export function mesh(parent: T.Object3D, shape: T.BufferGeometry, color: string, x: number, y: number, z: number) {
  return at(parent, new T.Mesh(shape, new T.MeshStandardMaterial({ color, roughness: .86 })), x, y, z);
}

export function ball(parent: T.Object3D, color: string, x: number, y: number, z: number, w: number, h = w, d = w) {
  const obj = mesh(parent, new T.SphereGeometry(1, w > 22 ? 32 : 16, w > 22 ? 24 : 12), color, x, y, z);
  obj.scale.set(w, h, d);
  return obj;
}

export function block(parent: T.Object3D, color: string, x: number, y: number, z: number, w: number, h: number, d: number, radius = 3) {
  return mesh(parent, new RoundedBoxGeometry(w, h, d, 3, radius), color, x, y, z);
}

function paint(draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(4, 4);
  draw(ctx);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

function face(expression: string) {
  return paint(ctx => {
    ctx.translate(128, 146);
    ctx.scale(1.12, 1.06);
    ctx.lineCap = ctx.lineJoin = 'round';
    const ink = '#291817';
    function path(d: string, fill: string, width = 0) {
      ctx.strokeStyle = ctx.fillStyle = fill;
      ctx.lineWidth = width;
      if (width) ctx.stroke(new Path2D(d));
      else ctx.fill(new Path2D(d));
    }
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, -1);
      path('M24 34 Q42 43 58 34', ink, 13);
      if (expression === 'happy') path('M23 -4 Q38 23 55 -4', ink, 8);
      else if (expression === 'wink' && side === 1) path('M53 10L26 1L50 -10', ink, 9);
      else if (expression === 'blink') path('M23 1Q40 -6 54 1', ink, 6);
      else {
        path('M19 -1C20 24 55 23 59 -1C57 -22 20 -22 19 -1', '#fffaf1');
        ctx.beginPath();
        ctx.ellipse(36, 0, 13, 16, 0, 0, 7);
        ctx.fillStyle = '#321c16';
        ctx.fill();
        path('M19 1C22 22 54 23 59 1', '#201515', 5);
        ctx.beginPath();
        ctx.arc(36 - side * 4, 8, 2.8, 0, 7);
        ctx.fillStyle = 'white';
        ctx.fill();
      }
      ctx.restore();
    }
    path('M-2 10Q-9 23 1 23', '#663015', 4);
    path('M-30 31Q0 35 30 31C25 64-24 64-30 31', '#311518');
    path('M-15 49Q-3 41 14 50Q0 58-15 49', '#da4039');
    path('M-22 34Q0 38 22 34Q20 45 0 44Q-20 45-22 34', '#fff');
    path('M-30 31L-5 32M5 32L30 31', ink, 7);
  });
}

const coral = '#ff5838', skin = '#ee8d45', hair = '#402820', ink = '#252030', gold = '#ffbb26';

export function character(root: T.Group) {
  const body = group(root, 0, 94);
  const head = group(body, 0, 158, 4);
  const fro = group(head, 0, 35, -47);
  const curls = [7.5, 3.5].map(depth => {
    const shape = new T.SphereGeometry(1, 192, 128);
    const points = shape.attributes.position;
    for (let i = 0; i < points.count; i++) {
      const x = points.getX(i), y = points.getY(i), z = points.getZ(i);
      const angle = Math.atan2(x, y);
      const curl = Math.abs(Math.cos(8 * angle + .35));
      const ripple = depth * (1 - z*z) * (Math.sqrt(curl) - .5 + .15 * Math.sin(9 * angle));
      points.setXYZ(i, x * (104 + ripple), y * (97 + ripple), z * (74 + ripple * .4));
    }
    shape.computeVertexNormals();
    return mesh(fro, shape, hair, 0, 0, 0);
  });
  for (const side of [-1, 1]) {
    ball(head, skin, side * 58, -18, 19, 11, 12, 9);
    ball(head, '#df763c', side * 60, -19, 26, 5, 7, 3);
    ball(head, hair, side * 60, 23, 12, 15, 35, 24).rotation.z = side * .24;
    ball(head, hair, side * 44, 54, 19, 31, 26, 28);
    ball(head, '#37201a', side * 9, -55, 31, 12, 10, 8).rotation.z = -side * .6;
  }
  ball(head, hair, 0, 68, 25, 43, 33, 31);
  ball(head, skin, 0, 6, 0, 62, 66, 53);
  ball(head, '#36201a', 0, -58, 29, 13, 15, 9);
  ball(head, '#36201a', 0, -47, 38, 5, 6, 4);
  const expressions = ['smile','wink','happy','blink'].map(face);
  const features = mesh(head, new T.SphereGeometry(1, 64, 56, .32, Math.PI - .64, .36, Math.PI - .72), '#fff', 0, 6, 0);
  features.scale.set(62.6, 66.6, 53.6);
  features.material.transparent = true;
  features.material.depthWrite = false;
  features.material.map = expressions[0];

  ball(body, skin, 0, 91, 0, 18, 27, 18);
  const shirt = mesh(body, new T.CylinderGeometry(33, 43, 92, 48), 'white', 0, 45, 0);
  shirt.scale.z = .76;
  shirt.material.map = paint(ctx => {
    ctx.fillStyle = coral;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#ffad86';
    for (let i = 0; i < 18; i++) {
      ctx.save();
      ctx.translate(16 + i % 6 * 42 + Math.floor(i / 6) % 2 * 13, 36 + Math.floor(i / 6) * 87 + 14 * Math.sin(7 * i));
      ctx.scale(.93, 1.32);
      ctx.rotate(i * 2);
      for (let j = -2; j <= 2; j++) {
        ctx.beginPath();
        ctx.ellipse(j * 4, -11 + Math.abs(j) * 8, 4, 14, j * .54, 0, 7);
        ctx.fill();
      }
      ctx.restore();
    }
  });
  block(body, '#d13e23', 0, 36, 30, 2, 72, 2).rotation.x = -.08;
  for (let i = 0; i < 3; i++) ball(body, '#ffb97c', 0, 12 + i * 23, 34 - i * 2, 2.3);
  const limbs = [-1, 1].map(side => {
    block(body, '#ff7752', side * 13, 82, 23, 16, 29, 6).rotation.z = -side * .67;
    const arm = group(body, side * 33, 74);
    ball(arm, coral, 0, -8, 0, 18, 24, 18);
    mesh(arm, new T.CylinderGeometry(16, 21, 36, 32), coral, 0, -16, 0);
    for (let i = -2; i <= 2; i++) ball(arm, '#ffab87', i * 4, -14 - Math.abs(i) * 3, 18, 2.9, 7, 2).rotation.z = -i * .59;
    ball(arm, skin, 0, -36, 0, 13, 25, 13);
    const elbow = group(arm, 0, -49, 0);
    ball(elbow, skin, 0, -18, 0, 13.5, 32, 13.5);
    const hand = group(elbow, 0, -40);
    ball(hand, skin, 0, -3, 0, 15, 18, 14);
    ball(hand, skin, -side * 11, -1, 6, 6, 10, 7);
    const leg = group(root, side * 19, 96);
    leg.rotation.z = side * .082;
    mesh(leg, new T.CylinderGeometry(19, 16, 83, 32), gold, 0, -37, 0);
    const shoe = group(leg, 0, -84, 7);
    shoe.rotation.y = side * .24;
    block(shoe, '#fff4dc', 0, -7, 0, 42, 9, 61, 5);
    block(shoe, ink, 0, 2, 0, 41, 22, 60, 11);
    for (let i = 0; i < 2; i++) block(shoe, 'white', 0, 14 - i * 2, 16 + i * 8, 20, 2.5, 2.5);
    return { arm, elbow, hand, leg, side };
  });
  const rays = group(head, -92, 98, 20);
  for (let i = 0; i < 3; i++) {
    const pivot = group(rays);
    pivot.rotation.z = .27 + i * .53;
    const mark = mesh(pivot, new T.CylinderGeometry(7, 3, i === 2 ? 26 : 34, 8), '#ff9c00', 0, 29, 0);
    mark.material.emissive.set('#ec6200');
  }
  return { head, body, fro, curls, expressions, features, rays, limbs };
}
