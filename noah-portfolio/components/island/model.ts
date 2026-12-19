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

const coral = '#ff5838', skin = '#ee8d45', hair = '#35201a', gold = '#ffbb26';

function profile(points: [number, number][]) {
  return new T.LatheGeometry(points.map(([r, y]) => new T.Vector2(r, y)), 48, -Math.PI);
}

function leaf(ctx: CanvasRenderingContext2D) {
  for (let j = -2; j <= 2; j++) {
    ctx.beginPath();
    ctx.ellipse(j * 4, -11 + Math.abs(j) * 8, 4, 14, j * .54, 0, 7);
    ctx.fill();
  }
}

function afro(head: T.Group) {
  const shape = new T.SphereGeometry(1, 160, 100);
  const points = shape.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i), y = points.getY(i), z = points.getZ(i);
    const angle = Math.atan2(x, y);
    const curl = Math.sqrt(.51 + .5 * Math.cos(15 * angle + .4));
    const edge = (curl - .5) * 7 * (1 - z * z) ** 3;
    const fringe = 7 - 81 * x * x - 4 * Math.cos(15 * x);
    const front = T.MathUtils.smoothstep(y * 100 - fringe, -11, 16) * Math.max(0, z);
    points.setXYZ(i, x * (109 + edge), y * (99 + edge), z * 79 + 36 * front);
  }
  return mesh(head, shape, hair, 0, 33, -53);
}

export function flowingArm(arm: T.Group) {
  const shape = new T.CapsuleGeometry(14, 70, 8, 24, 30).translate(0, -56, 0);
  mesh(arm, shape, skin, 0, 0, 0);
  const { position, normal } = shape.attributes;
  const rest = position.clone(), normals = normal.clone();
  const point = new T.Vector3(), axis = new T.Vector3(), rotation = new T.Quaternion();
  const center = new T.Vector3();
  return (out: number, forward: number) => {
    const angle = Math.hypot(out, forward);
    const start = 24, end = 78;
    const radius = (end - start) / Math.max(angle, .0001);
    axis.set(-forward, 0, out).normalize();
    let row = 0;
    for (let i = 0; i < rest.count; i++) {
      const distance = -rest.getY(i);
      if (distance <= start) continue;
      if (distance !== row) {
        row = distance;
        const arc = (Math.min(distance, end) - start) / radius;
        rotation.setFromAxisAngle(axis, arc);
        center.set(axis.z, 0, -axis.x).multiplyScalar(radius * (1 - Math.cos(arc)));
        center.y = -start - radius * Math.sin(arc);
      }
      const width = 1 + .1 * T.MathUtils.smoothstep(distance, 69, 92);
      point.set(rest.getX(i) * width, Math.min(0, end - distance), rest.getZ(i) * width);
      point.applyQuaternion(rotation).add(center);
      position.setXYZ(i, point.x, point.y, point.z);
      point.fromBufferAttribute(normals, i).applyQuaternion(rotation);
      normal.setXYZ(i, point.x, point.y, point.z);
    }
    position.needsUpdate = normal.needsUpdate = true;
  };
}

export function character(root: T.Group) {
  const body = group(root, 0, 94);
  const head = group(body, 0, 158, 4);
  const fro = afro(head);
  for (const side of [-1, 1]) {
    ball(head, skin, side * 58, -18, 13, 11, 12, 9);
  }
  ball(head, skin, 0, 6, 0, 62, 66, 53);
  const beard = new T.Shape();
  beard.moveTo(-19, 5);
  beard.bezierCurveTo(-5, -1, -7, 9, 0, 9);
  beard.bezierCurveTo(7, 9, 5, -1, 19, 5);
  beard.bezierCurveTo(18, -7, 10, -10, 0, -12);
  beard.bezierCurveTo(-10, -10, -18, -7, -19, 5);
  const tuft = new T.ExtrudeGeometry(beard, { depth: 7, bevelSize: 1.5, bevelThickness: 2 });
  const chin = tuft.attributes.position;
  for (let i = 0; i < chin.count; i++) {
    chin.setZ(i, chin.getZ(i) + chin.getY(i) * .94 - chin.getX(i) ** 2 * .013);
  }
  at(head, new T.Mesh(tuft, new T.MeshBasicMaterial({ color: '#34211b' })), 0, -56, 19);
  const expressions = ['smile', 'wink', 'happy', 'blink'].map(face);
  const features = mesh(head, new T.SphereGeometry(1, 64, 56, .32, Math.PI - .64, .36, Math.PI - .72), '#fff', 0, 6, 0);
  features.scale.set(62.6, 66.6, 53.6);
  features.material.transparent = true;
  features.material.depthWrite = false;
  features.material.map = expressions[0];

  ball(body, skin, 0, 91, 0, 18, 27, 18);
  const shirt = at(body, new T.Mesh(profile([[0,0],[40,0],[43,2],[43,7],[42,24],[40,43],
    [38,61],[36,75],[32,84],[26,90],[17,93],[0,93]]), new T.MeshBasicMaterial()));
  shirt.scale.z = .76;
  const { position, uv } = shirt.geometry.attributes;
  for (let i = 0; i < position.count; i++) uv.setY(i, position.getY(i) / 93);
  shirt.material.map = paint(ctx => {
    ctx.fillStyle = coral;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#ffab83';
    for (let i = 0; i < 18; i++) {
      ctx.save();
      ctx.translate(17 + i % 6 * 42 + Math.floor(i / 6) % 2 * 10, 56 + Math.floor(i / 6) * 80 + 10 * Math.sin(7 * i));
      ctx.scale(.82, 1.15);
      ctx.rotate(i * 2);
      leaf(ctx);
      ctx.restore();
    }
    ctx.fillStyle = '#e44629';
    ctx.fillRect(127, 42, 2, 214);
    ctx.fillStyle = '#ffb97c';
    for (const y of [85, 147, 209]) {
      ctx.beginPath();
      ctx.ellipse(128, y, 2.4, 6, 0, 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.fillStyle = '#ec8942';
    ctx.fill(new Path2D('M110 0L128 52L146 0Z'));
    ctx.fillStyle = '#ff8157';
    ctx.fill(new Path2D('M97 39L108 0L127 56L112 38L102 54ZM159 39L148 0L129 56L144 38L154 54Z'));
  });
  const sleevePrint = paint(ctx => {
    ctx.fillStyle = coral;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#ffab83';
    ctx.translate(128, 146);
    ctx.scale(1.03, 1.2);
    leaf(ctx);
  });
  const shoePrint = paint(ctx => {
    ctx.fillStyle = '#252333';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#fff8e8';
    ctx.fillRect(0, 160, 256, 96);
    ctx.lineCap = 'round';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#fff8e8';
    for (const y of [47, 71]) {
      ctx.beginPath();
      ctx.moveTo(106, y);
      ctx.quadraticCurveTo(128, y - 11, 150, y);
      ctx.stroke();
    }
  });
  const sneaker = profile([[0,-12],[16,-12],[20,-11],[21,-9],[21,-6],[20,-3],[20,0],
    [19,4],[17,8],[14,11],[10,13],[5,14],[0,15]]);
  const limbs = [-1, 1].map(side => {
    const arm = group(body, side * 31, 73);
    const sleeve = profile([[0,-35],[19,-35],[21,-34],[21,-30],[20,-10],[18,2],[15,9],[9,14],[0,16]]);
    at(arm, new T.Mesh(sleeve, new T.MeshBasicMaterial({ map: sleevePrint })));
    const leg = group(root, side * 19, 96);
    leg.rotation.z = side * .082;
    mesh(leg, profile([[0,-80],[14,-80],[16,-78],[19,3],[0,3]]), gold, 0, 0, 0);
    const shoe = mesh(leg, sneaker, 'white', 0, -84, 7);
    shoe.rotation.set(0, side * .33, -leg.rotation.z);
    shoe.scale.z = 1.5;
    shoe.material.map = shoePrint;
    return { arm, bend: flowingArm(arm), leg, side };
  });
  const rays = group(head, -92, 98, 20);
  for (let i = 0; i < 3; i++) {
    const pivot = group(rays);
    pivot.rotation.z = .27 + i * .53;
    const mark = mesh(pivot, new T.CylinderGeometry(7, 3, i === 2 ? 26 : 34, 8), '#ff9c00', 0, 29, 0);
    mark.material.emissive.set('#ec6200');
  }
  return { head, body, fro, expressions, features, rays, limbs };
}
