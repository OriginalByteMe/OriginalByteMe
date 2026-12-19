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
  return mesh(parent, radius ? new RoundedBoxGeometry(w, h, d, 2, radius) : new T.BoxGeometry(w, h, d), color, x, y, z);
}

export function paint(draw: (ctx: CanvasRenderingContext2D) => void, scale = 4) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256 * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);
  draw(ctx);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

type Eyes = 'open' | 'wink' | 'happy' | 'blink';

function face(ctx: CanvasRenderingContext2D, eyes: Eyes, open: number) {
  ctx.save();
  const tone = ctx.createRadialGradient(125, 144, 15, 126, 145, 93);
  tone.addColorStop(0, '#e9904a');
  tone.addColorStop(.62, '#e28842');
  tone.addColorStop(1, '#b65e2c');
  ctx.fillStyle = tone;
  ctx.fillRect(0, 0, 256, 256);
  const shade = ctx.createLinearGradient(0, 86, 0, 103);
  shade.addColorStop(0, '#7a341554');
  shade.addColorStop(1, '#7a341500');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 256, 104);
  const beard = ctx.createRadialGradient(120, 201, 2, 128, 204, 32);
  beard.addColorStop(0, '#423027');
  beard.addColorStop(.62, '#32231d');
  beard.addColorStop(1, '#251912');
  ctx.fillStyle = beard;
  ctx.fill(new Path2D('M96 216Q95 190 104 196Q122 202 122 194Q122 192 126 192H130Q134 192 134 194Q134 202 152 196Q161 190 160 216L162 232Q128 251 94 232Z'));
  ctx.translate(128, 145);
  ctx.scale(.84, .8);
  ctx.lineCap = ctx.lineJoin = 'round';
  const ink = '#281f19';
  function path(d: string, fill: string, width = 0) {
    ctx.strokeStyle = ctx.fillStyle = fill;
    ctx.lineWidth = width;
    if (width) ctx.stroke(new Path2D(d));
    else ctx.fill(new Path2D(d));
  }
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, -1);
    const brow = 34 + 2 * open - (eyes === 'wink' && side === 1 ? 5 : 0);
    path(`M22 ${brow} Q43 ${brow + 7} 59 ${brow}`, ink, 13);
    if (eyes === 'happy') path('M23 -4 Q38 23 55 -4', ink, 8);
    else if (eyes === 'wink' && side === 1) path('M53 10L26 1L50 -10', ink, 9);
    else if (eyes === 'blink') path('M23 1Q40 -6 54 1', ink, 6);
    else {
      path('M19 -1C20 22 55 21 59 -1C57 -21 20 -21 19 -1', '#fffaf1');
      ctx.beginPath();
      ctx.ellipse(34, 0, 12.7, 14.4, 0, 0, 7);
      ctx.fillStyle = '#20110b';
      ctx.fill();
      path('M19 1C22 22 54 23 59 1', '#201515', 5);
    }
    ctx.restore();
  }
  path('M0 11Q-7 24 2 24', '#301507', 3.8);

  const width = 17 + 15 * open;
  const corner = 43 - 12 * open;
  const top = 49 - 16 * open;
  const bottom = 52 + 5 * open;
  const mouth = new Path2D();
  mouth.moveTo(-width, corner);
  mouth.bezierCurveTo(-11, top, 11, top, width, corner);
  mouth.bezierCurveTo(.7 * width, bottom, -.7 * width, bottom, -width, corner);
  ctx.fillStyle = ctx.strokeStyle = '#291515';
  ctx.lineWidth = 2;
  ctx.fill(mouth);
  ctx.stroke(mouth);
  ctx.save();
  ctx.clip(mouth);
  ctx.translate(0, .25 * corner + .75 * top);
  ctx.scale(width / 32, 1);
  path('M-21 16Q0 6 21 16L21 24H-21Z', '#b11e20');
  ctx.scale(1, T.MathUtils.smoothstep(open, .1, .76));
  path('M-24 -3H24Q24 8 0 8Q-24 8-24 -3', '#fffdf9');
  ctx.restore();
  const lip = 34 - 3 * open;
  path(`M-31 ${lip}Q-16 34 -5 33M5 33Q16 34 31 ${lip}`, '#211813', 7);
  ctx.restore();
}

function portrait(skull: T.Group) {
  const map = paint(ctx => face(ctx, 'open', 0), 3);
  const ctx = map.image.getContext('2d')!;
  const head = at(skull, new T.Mesh(faceGeometry(), new T.MeshBasicMaterial({ map })));
  let lastEyes: Eyes = 'open', lastFrame = 0;
  return (eyes: Eyes, open: number) => {
    head.morphTargetInfluences![0] = open;
    const frame = Math.round(open * 16);
    if (eyes === lastEyes && frame === lastFrame) return;
    face(ctx, eyes, frame / 16);
    map.needsUpdate = true;
    lastEyes = eyes;
    lastFrame = frame;
  };
}

const coral = '#ff603e', skin = '#ee8d45', hair = '#3e271e', gold = '#ffc138';

function profile(points: [number, number][], gap = 0) {
  return new T.LatheGeometry(points.map(([r, y]) => new T.Vector2(r, y)), 48, gap || -Math.PI, 2 * (Math.PI - gap));
}

function shadeTop(part: ReturnType<typeof mesh>, start: number, end: number) {
  const { position } = part.geometry.attributes;
  const colors = new T.BufferAttribute(new Float32Array(position.count * 3), 3);
  for (let i = 0; i < position.count; i++) {
    const shade = 1 - .36 * T.MathUtils.smoothstep(position.getY(i), start, end);
    colors.setXYZ(i, shade, shade, shade);
  }
  part.geometry.setAttribute('color', colors);
  part.material.vertexColors = true;
}

function aloha(ctx: CanvasRenderingContext2D, sleeve = false) {
  ctx.fillStyle = coral;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#ffb58a';
  const leaves = sleeve ? [[16,139,.48],[112,139,3.36],[192,139,5.76]] : [
    [11,34,.6],[56,38,-.4],[110,55,-.35],[151,101,.08],[202,40,-1],
    [30,105,-.3],[79,136,1.3],[106,141,.53],[130,173,-.3,.68],[177,128,-.7],[223,115,.75],
    [14,196,.86],[66,216,-.2],[101,221,.65],[151,211,-.7],[196,193,.76],[236,245,-.3],
  ];
  for (const [x, y, rotation, size = .91] of leaves) {
    ctx.save();
    ctx.translate(x, y);
    if (sleeve) ctx.scale(1.78, 3.4);
    else ctx.scale(size, 2.25 * size);
    ctx.rotate(rotation);
    leaf(ctx, y > 180);
    ctx.restore();
  }
  if (sleeve) return;
  const fold = ctx.createLinearGradient(123, 0, 129, 0);
  fold.addColorStop(0, '#a9321400');
  fold.addColorStop(.51, '#a9321470');
  fold.addColorStop(.57, '#ffb39360');
  fold.addColorStop(1, '#ffb39300');
  ctx.fillStyle = fold;
  ctx.fillRect(123, 0, 6, 256);
  const shadow = ctx.createLinearGradient(0, 0, 0, 79);
  shadow.addColorStop(0, '#98241580');
  shadow.addColorStop(1, '#98241500');
  ctx.fillStyle = shadow;
  ctx.fillRect(0, 0, 256, 79);
}

function leaf(ctx: CanvasRenderingContext2D, sprig = false) {
  if (sprig) {
    ctx.fill(new Path2D('M-1 14Q2 2-1-12Q3-4 0 14Z'));
    for (const side of [-1, 1]) {
      for (const y of [-5, 3, 10]) {
        ctx.beginPath();
        ctx.ellipse(side * 5, y - 4, 2.6, 6.6, side * .95, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.beginPath();
    ctx.ellipse(0, -12, 2.5, 6, -.1, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fill(new Path2D('M-2 8Q-10 10-9 5Q-15-1-11-3Q-9-4-5 0Q-12-11-6-10Q-3-10-1-4Q-1-15 4-12Q8-10 4-2Q13-9 13-3Q14 1 4 5Q12 6 8 9Q6 11 0 9L-2 13L-4 12Z'));
  }
}

function shirt(body: T.Group) {
  const cloth = profile([[0,0],[41,0],[43,1.25],[43,3],[42,15],[40,45],[39,68],[39,81],
    [38,90],[35,98],[30,105],[22,111],[18,112]]);
  const { position, uv } = cloth.attributes;
  for (let i = 0; i < position.count; i++) {
    const angle = (uv.getX(i) - .5) * 2 * Math.PI;
    const y = position.getY(i);
    const dip = Math.max(0, 1 - Math.abs(angle) / .86) * Math.max(0, (y - 81) / 31);
    const r = Math.hypot(position.getX(i), position.getZ(i)) + 19 * dip;
    const hem = 1.8 * Math.sin(angle) ** 2 * (1 - T.MathUtils.smoothstep(y, 3, 20));
    position.setXYZ(i, r * Math.sin(angle), y - 30 * dip + hem, r * .79 * Math.cos(angle));
    uv.setY(i, (y - 30 * dip) / 112);
  }
  cloth.computeVertexNormals();
  mesh(body, cloth, 'white', 0, 0, 0).material.map = paint(aloha);
  const neck = mesh(body, profile([[0,75],[37,75],[35,82],[30,91],[22,104],[18,130],[0,130]]), '#dc7e38', 0, 0, 0);
  neck.scale.z = .81;
  shadeTop(neck, 93, 111);
  const band = mesh(body, profile([[15,104],[24,104],[24,107],[20,116],[18,117],[14,114]], .63), coral, 0, 0, 0);
  band.scale.z = .86;
  const print = paint(ctx => aloha(ctx, true), 2);
  const flap = new T.Shape();
  flap.moveTo(1, 81);
  flap.lineTo(15, 116);
  flap.quadraticCurveTo(27, 113, 26, 92);
  flap.lineTo(14, 96);
  flap.lineTo(17, 89);
  flap.closePath();
  const lapel = new T.ExtrudeGeometry(flap, { depth: 4, bevelSize: 1, bevelThickness: .7 });
  const points = lapel.attributes.position;
  const edge = new T.BufferAttribute(new Float32Array(points.count * 3), 3);
  lapel.setAttribute('color', edge);
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i), y = points.getY(i);
    const light = .46 + .56 * T.MathUtils.smoothstep(points.getZ(i), 3.9, 4.7);
    edge.setXYZ(i, light, light, light);
    lapel.attributes.uv.setXY(i, (x + 4) / 52, (y - 86) / 34);
    points.setZ(i, points.getZ(i) + 29 - (y - 81) * .29 - x ** 2 * .01 - Math.max(0, y - 100) * .47);
  }
  lapel.computeVertexNormals();
  for (const side of [-1, 1]) {
    const fold = mesh(body, lapel, 'white', 0, 0, 0);
    fold.scale.x = side;
    fold.material.map = print;
    fold.material.vertexColors = true;
  }
  for (const [y, z] of [[74,31],[52,32],[29,32.8],[7,33.6]]) {
    ball(body, '#ff9365', 2.5, y, z, 1.7, 1.7, 1.1);
  }
  return print;
}

export function faceGeometry() {
  const shape = new T.PlaneGeometry(1, 1, 160, 140);
  const { position, uv } = shape.attributes;
  const smile = new T.BufferAttribute(new Float32Array(position.count * 3), 3);
  const jaw = new T.CatmullRomCurve3([
    [0, 55, 0], [42, 72, 0], [54, 100, 0], [55, 120, 0], [56, 140, 0],
    [55.5, 158, 0], [51, 174, 1], [42, 186, 7], [30, 194, 12], [17, 198, 16], [0, 200, 18],
  ].map(p => new T.Vector3(...p)));
  const chin = new T.CatmullRomCurve3([
    [42, 186, 49], [42, 192, 51], [44, 198, 58], [46, 205, 60], [43, 213, 52], [24, 206, 37], [0, 200, 18],
  ].map(p => new T.Vector3(...p)));
  const ring = new T.Vector3(), tip = new T.Vector3();
  for (let i = 0; i < position.count; i++) {
    const angle = (uv.getX(i) - .5) * Math.PI * 2;
    const t = 1 - uv.getY(i);
    jaw.getPoint(t, ring);
    const beard = (1 - T.MathUtils.smoothstep(Math.abs(angle), .15, .76)) * (1 - .22 * Math.sin(7.5 * angle) ** 2);
    const v = T.MathUtils.clamp((t - .7) / .3, 0, 1);
    ring.z += ring.x;
    if (v && beard) ring.lerp(chin.getPoint(v, tip), beard);
    const x = (ring.x + 7 * beard * Math.sin(v * Math.PI) ** 2) * Math.sin(angle);
    const front = Math.max(0, Math.cos(angle));
    const nose = 12 * Math.exp(-((x / 8) ** 2 + Math.abs((ring.y - 159) / 6.9) ** 2.5)) * front;
    const lips = 8.5 * Math.exp(-((x / 13) ** 2 + Math.abs((ring.y - 174) / 8.5) ** 2.8)) * front;
    const lift = Math.exp(-(((Math.abs(x) - 34) / 17) ** 2 + ((ring.y - 161) / 13) ** 2)) * front;
    const drop = T.MathUtils.smoothstep(ring.y, 173, 195) * front * (1 - T.MathUtils.smoothstep(v, .7, 1));
    smile.setXYZ(i, Math.sign(x) * lift, 2 * lift - 4 * drop, 2 * lift - drop);
    const z = ring.z + ring.x * (Math.cos(angle) - 1) + nose + lips;
    position.setXYZ(i, x, 132 - ring.y, z);
    uv.setXY(i, .5 + angle * 58 / 256, 1 - (t > .7 ? 186 + v * 57 : ring.y) / 256);
  }
  shape.morphTargetsRelative = true;
  shape.morphAttributes.position = [smile];
  return shape;
}

export function hairGeometry() {
  const slices = 192;
  const shape = new T.PlaneGeometry(1, 1, slices, 96);
  const { position, uv } = shape.attributes;
  const rings = [
    [[38,9],[38,9],[40,10],[40,10],[41,10],[42,10],[43,10],[42,11],[42,11],[40,12]],
    [[70,29],[71,29],[73,29],[74,30],[75,31],[77,32],[78,34],[77,34],[74,34],[69,34]],
    [[86,54],[88,55],[93,56],[94,58],[94,65],[98,68],[99,72],[98,70],[93,69],[86,69]],
    [[88,73],[89,73],[93,83],[93,96],[94,100],[100,104],[103,110],[101,112],[95,113],[88,112]],
    [[80,92],[81,88],[79,101],[69,101],[72,120],[66,130],[94,137],[92,151],[86,157],[79,152]],
    [[68,90],[67,87],[67,97],[56,98],[60,126],[53,166],[57,151],[70,168],[62,188],[55,184]],
    [[46,76],[46,75],[52,86],[49,85],[48,103],[40,132],[42,148],[41,188],[30,198],[28,199]],
    [[28,79],[27,81],[25,88],[25,90],[23,100],[24,117],[25,140],[20,157],[9,163],[8,164]],
  ].map(row => new T.SplineCurve(row.map(([r,y]) => new T.Vector2(r,y))));
  const point = new T.Vector2();
  const scallop = (p: number) => .38 - (Math.acos(Math.cos(14 * p + .36 * Math.sin(5 * p))) / Math.PI) ** 2;
  for (let col = 0; col <= slices; col++) {
    const angle = (uv.getX(col) - .5) * Math.PI * 2;
    const meridian = Math.min(1, Math.abs(angle) / (.75 * Math.PI));
    const curve = new T.SplineCurve([
      new T.Vector2(-40, 10), new T.Vector2(0, 2),
      ...rings.map(ring => ring.getPoint(meridian)), new T.Vector2(0, 90),
    ]);
    for (let i = col; i < position.count; i += slices + 1) {
      curve.getPoint(1 - .9 * uv.getY(i), point);
      const x = point.x * Math.sin(angle), z = point.x * Math.cos(angle), y = 99 - point.y;
      const edge = 9 * (scallop(Math.atan2(x, y)) * Math.exp(-((z / 58) ** 2)) +
        scallop(Math.atan2(z, y)) * Math.exp(-((x / 54) ** 2))) / (1 + Math.exp(-((point.x / 50) ** 2)));
      position.setXYZ(i, x * (1.02 + edge / 100), 33 + y * (1 + edge / 100), -19 + z * (1 + edge / 95));
    }
  }
  return shape;
}

export function flowingArm(arm: T.Group) {
  const shape = new T.CapsuleGeometry(14, 74, 8, 24, 30).translate(0, -58, 0);
  shadeTop(mesh(arm, shape, skin, 0, 0, 0), -45, -37);
  const { position, normal } = shape.attributes;
  const rest = position.clone(), normals = normal.clone();
  const point = new T.Vector3(), axis = new T.Vector3(), rotation = new T.Quaternion();
  const center = new T.Vector3();
  return (out: number, forward: number) => {
    const angle = Math.hypot(out, forward);
    const start = 32, end = 84;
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
      const width = 1 + .1 * T.MathUtils.smoothstep(distance, 72, 96);
      point.set(rest.getX(i) * width, Math.min(0, end - distance), rest.getZ(i) * width);
      point.applyQuaternion(rotation).add(center);
      position.setXYZ(i, point.x, point.y, point.z);
      point.fromBufferAttribute(normals, i).applyQuaternion(rotation);
      normal.setXYZ(i, point.x, point.y, point.z);
    }
    position.needsUpdate = normal.needsUpdate = true;
    return point.fromBufferAttribute(position, 0).addScaledVector(axis.fromBufferAttribute(normal, 0), -shape.parameters.radius);
  };
}

export function character(root: T.Group) {
  root.scale.setScalar(.93);
  const body = group(root, 0, 104);
  const head = group(body, 0, 143, 20);
  const skull = group(head, 0, 48, -13);
  const fro = at(skull, new T.Mesh(hairGeometry(), new T.MeshBasicMaterial({ color: hair })));
  for (const side of [-1, 1]) {
    const ear = ball(skull, '#de8140', side * 55, -33, -15, 12, 11, 13);
    ear.rotation.set(.6, 0, -side * .55);
  }
  const express = portrait(skull);

  const sleevePrint = shirt(body);
  const sleeve = profile([[0,-38],[20,-38],[22,-37],[22,-35],[19,-16],[15,1],[11,8],[5,14],[0,16]]);
  const { position, uv } = sleeve.attributes;
  for (let i = 0; i < uv.count; i++) uv.setY(i, (position.getY(i) + 38) / 54);
  const shoePrint = paint(ctx => {
    ctx.fillStyle = '#252333';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#fff8e8';
    ctx.fillRect(0, 160, 256, 96);
    ctx.lineCap = 'round';
    ctx.lineWidth = 5.5;
    ctx.strokeStyle = '#fff8e8';
    for (const y of [66, 89]) {
      ctx.beginPath();
      ctx.moveTo(105, y);
      ctx.quadraticCurveTo(128, y - 11, 151, y);
      ctx.stroke();
    }
  }, 2);
  const sneaker = profile([[0,-12],[16,-12],[20,-11],[21,-9],[21,-6],[20,-3],[20,0],
    [19,5],[17,10],[14,13],[10,15],[5,16],[0,17]]);
  const limbs = [-1, 1].map(side => {
    const arm = group(body, side * 31, 88);
    mesh(arm, sleeve, 'white', 0, 0, 0).material.map = sleevePrint;
    const leg = group(root, side * 19, 106);
    leg.rotation.z = side * .082;
    const pants = mesh(leg, profile([[0,-85],[15,-85],[16.7,-84],[17,-82],[16.9,-80],
      [17.4,-46],[18.9,-15],[20,-11],[20,-7],[20,8],[0,8]]), gold, 0, 0, 0);
    shadeTop(pants, -8, -3);
    const shoe = mesh(leg, sneaker, 'white', 0, -94, 7);
    shoe.rotation.set(0, side * .39, -leg.rotation.z);
    shoe.scale.z = 1.5;
    shoe.material.map = shoePrint;
    return { arm, bend: flowingArm(arm), leg, side };
  });
  const rays = group(skull, -95, 88, 20);
  for (let i = 0; i < 3; i++) {
    const pivot = group(rays);
    pivot.rotation.z = .27 + i * .53;
    const mark = mesh(pivot, new T.CylinderGeometry(7, 3, i === 2 ? 26 : 34, 8), '#ff9c00', 0, 29, 0);
    mark.material.emissive.set('#ec6200');
  }
  return { head, body, fro, express, rays, limbs };
}
