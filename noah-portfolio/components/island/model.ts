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
    ctx.fillStyle = '#312520';
    ctx.fill(new Path2D('M96 222C92 209 93 190 102 196Q122 201 122 196Q122 193 125 193H131Q134 193 134 196Q134 201 154 196C163 190 164 209 160 222Q128 253 96 222Z'));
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
      path('M22 34 Q43 40 59 34', ink, 13.5);
      if (expression === 'happy') path('M23 -4 Q38 23 55 -4', ink, 8);
      else if (expression === 'wink' && side === 1) path('M53 10L26 1L50 -10', ink, 9);
      else if (expression === 'blink') path('M23 1Q40 -6 54 1', ink, 6);
      else {
        path('M19 -1C20 22 55 21 59 -1C57 -21 20 -21 19 -1', '#fffaf1');
        ctx.beginPath();
        ctx.ellipse(34, 0, 12, 14, 0, 0, 7);
        ctx.fillStyle = '#20110b';
        ctx.fill();
        path('M19 1C22 22 54 23 59 1', '#201515', 5);
      }
      ctx.restore();
    }
    path('M0 11Q-7 24 2 24', '#301507', 3.8);
    path('M-33 33Q0 37 33 33C28 63-28 63-33 33', '#311518');
    path('M-20 48Q-3 41 20 48Q0 61-20 48', '#af161b');
    path('M-23 35Q0 38 23 35Q20 45 0 44Q-20 45-23 35', '#fff');
    path('M-31 33L-5 34M5 34L31 33', '#211813', 8);
  });
}

const coral = '#ff5838', skin = '#ee8d45', hair = '#3e271e', gold = '#ffbb26';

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

export function faceGeometry() {
  const shape = new T.PlaneGeometry(1, 1, 160, 140);
  const { position, uv } = shape.attributes;
  const jaw = new T.CatmullRomCurve3([
    [0, 55, 0], [42, 72, 0], [54, 100, 0], [55, 120, 0], [55, 140, 0],
    [54, 160, 0], [51, 175, 1], [44, 188, 5], [33, 196, 11], [19, 201, 16], [0, 202, 18],
  ].map(p => new T.Vector3(...p)));
  const chin = new T.CatmullRomCurve3([
    [44,188,49], [40,194,49], [43,201,53], [45,210,51], [44,216,41], [27,211,30], [0,202,18],
  ].map(p => new T.Vector3(...p)));
  const ring = new T.Vector3(), tip = new T.Vector3();
  for (let i = 0; i < position.count; i++) {
    const angle = (uv.getX(i) - .5) * Math.PI * 2;
    const t = 1 - uv.getY(i);
    jaw.getPoint(t, ring);
    const beard = (1 - T.MathUtils.smoothstep(Math.abs(angle), .15, .76)) * (1 - .23 * Math.sin(7.5 * angle) ** 2);
    const v = T.MathUtils.clamp((t - .7) / .3, 0, 1);
    ring.z += ring.x;
    if (v && beard) ring.lerp(chin.getPoint(v, tip), beard);
    const x = (ring.x + 7 * beard * Math.sin(v * Math.PI) ** 2) * Math.sin(angle);
    const front = Math.max(0, Math.cos(angle));
    const nose = 12 * Math.exp(-((x / 8) ** 2 + Math.abs((ring.y - 159) / 6.9) ** 2.5)) * front;
    const smile = 8 * Math.exp(-((x / 12) ** 2 + Math.abs((ring.y - 174) / 8) ** 2.65)) * front;
    const z = ring.z + ring.x * (Math.cos(angle) - 1) + nose + smile;
    position.setXYZ(i, x, 132 - ring.y, z);
    uv.setXY(i, .5 + angle * 58 / 256, 1 - (t > .7 ? 188 + v * 55 : ring.y) / 256);
  }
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
  const head = group(body, 0, 121, 20);
  const skull = group(head, 0, 48, -13);
  const fro = at(skull, new T.Mesh(hairGeometry(), new T.MeshBasicMaterial({ color: hair })));
  for (const side of [-1, 1]) {
    const ear = ball(skull, '#de8140', side * 55, -33, -15, 12, 11, 13);
    ear.rotation.set(.6, 0, -side * .55);
  }
  const expressions = ['smile', 'wink', 'happy', 'blink'].map(face);
  const features = at(skull, new T.Mesh(faceGeometry(), new T.MeshBasicMaterial({ map: expressions[0] })));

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
  const rays = group(skull, -95, 88, 20);
  for (let i = 0; i < 3; i++) {
    const pivot = group(rays);
    pivot.rotation.z = .27 + i * .53;
    const mark = mesh(pivot, new T.CylinderGeometry(7, 3, i === 2 ? 26 : 34, 8), '#ff9c00', 0, 29, 0);
    mark.material.emissive.set('#ec6200');
  }
  return { head, body, fro, expressions, features, rays, limbs };
}
