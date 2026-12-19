import * as T from 'three';
import { at, ball, block, character, group, mesh } from './model';

const ink = '#283246', wood = '#ad6031', leaf = '#419d49';

function shadow(parent: T.Group, x: number, z: number, size: number) {
  const shape = new T.PlaneGeometry(size, size * .66);
  const material = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 v; void main(){gl_FragColor=vec4(.09,.14,.05,.5*pow(max(0.,1.-2.*length(v-.5)),1.5));}',
  });
  at(parent, new T.Mesh(shape, material), x, 1, z).rotation.x = -Math.PI / 2;
}

function garden(root: T.Group) {
  const plants = group(root);
  const leaves: { part: T.Group; color: string }[] = [];
  function plantBall(parent: T.Group, color: string, x: number, y: number, z: number, w: number, h = w, d = w) {
    const part = group(parent, x, y, z);
    part.scale.set(w, h, d);
    leaves.push({ part, color });
  }
  const land = group(plants);
  land.scale.z = .74;
  mesh(land, new T.CylinderGeometry(206, 127, 67, 16), '#ac603a', 0, -51, 0);
  mesh(land, new T.CylinderGeometry(144, 72, 23, 16), '#83472e', 0, -93, 0);
  mesh(land, new T.CylinderGeometry(207, 200, 23, 64), '#94cf4b', 0, -12, 0);
  for (let i = 0; i < 26; i++) {
    const a = i * 2 * Math.PI / 26;
    const x = Math.sin(a), z = Math.cos(a);
    const depth = 27 + 9 * Math.cos(i * 51);
    plantBall(land, i % 2 ? '#ad643e' : '#bf7445', x * 155, -50, z * 155, 38, depth + 7, 38);
    plantBall(land, '#8cca46', x * 186, -19, z * 186, 35, depth * .6, 34);
    if (i % 3 === 0) {
      for (let j = 0; j < 5; j++) {
        plantBall(land, j % 2 ? '#58aa45' : '#6cb937', x * (217 - j * 6) + j % 2 * 7, -24 - j * 9, z * (217 - j * 6), 11 - j, 10, 11 - j);
      }
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = side * (92 + i * 23);
      const z = -66 + i * 18;
      const h = 32 + 22 * Math.sin(i * 4 + side);
      plantBall(plants, i % 2 ? '#51a54e' : '#37985a', x, 9, z, 36, h, 35);
      const plant = group(plants, x, 1, z + 25);
      for (let j = -1; j <= 1; j++) {
        const stem = group(plant);
        stem.rotation.z = j * .72 + .16;
        plantBall(stem, j ? '#64bb45' : '#a4d745', 0, 14, 0, 9, 23, 6);
      }
    }
    for (let i = 0; i < 5; i++) {
      const flower = group(plants, side * (62 + i * 29), 0, 86 - i * i * 4 + side * 6);
      flower.rotation.z = .3 * Math.sin(i * 4);
      const y = 11 + (i * 7) % 19;
      block(flower, leaf, 0, y / 2, 0, 2, y, 2);
      for (let j = 0; j < 5; j++) plantBall(flower, i % 3 === 1 ? '#ff9840' : '#fffae4', 5 * Math.cos(j*1.257), y + 5 * Math.sin(j*1.257), 0, 4.4, 4.4, 3);
      plantBall(flower, '#ffba16', 0, y, 3, 4);
      shadow(root, flower.position.x, flower.position.z, 47);
    }
  }
  plants.updateMatrixWorld();
  const foliage = new T.InstancedMesh(new T.SphereGeometry(1, 18, 14), new T.MeshStandardMaterial(), leaves.length);
  leaves.forEach(({ part, color }, i) => {
    foliage.setMatrixAt(i, part.matrixWorld);
    foliage.setColorAt(i, new T.Color(color));
    part.removeFromParent();
  });
  root.add(foliage);
  shadow(root, 0, 13, 206);
  for (const x of [-25,25]) shadow(root, x, 10, 85);
}

function exhibits(root: T.Group) {
  const sign = group(root, -144, 0, -14);
  sign.rotation.set(0, .32, .13);
  block(sign, wood, 0, 47, 0, 15, 108, 14);
  block(sign, '#df9250', 0, 82, 0, 83, 43, 17, 6);
  for (const side of [-1,1]) {
    for (const y of [-1,1]) block(sign, '#743d27', 20 * side, 82 + 5*y, 9, 5, 17, 3).rotation.z = side * y * .87;
  }
  block(sign, '#743d27', 0, 82, 9, 5, 28, 3).rotation.z = -.32;
  const desk = group(root, -43, -4, 73);
  desk.rotation.y = -.56;
  block(desk, '#dd975b', 0, 103, 0, 192, 11, 71);
  for (const x of [-76,76]) block(desk, wood, x, 50, 0, 12, 100, 48);
  block(desk, ink, 0, 111, -6, 100, 5, 56);
  block(desk, '#515973', 0, 139, 22, 100, 60, 6).rotation.x = .13;
  ball(desk, '#ffca39', 0, 143, 26, 10, 10, 2);
  const mug = mesh(desk, new T.CylinderGeometry(12, 10, 24), '#ff7546', 74, 120, 0);
  mesh(mug, new T.TorusGeometry(8, 2.8), '#ff7546', 11, 1, 0);
  const printer = group(root, 129, 0, 18);
  block(printer, ink, 0, 14, 0, 103, 26, 86);
  for (const x of [-45,45]) block(printer, ink, x, 72, 0, 12, 125, 14);
  block(printer, ink, 0, 135, 0, 103, 14, 17);
  block(printer, '#99aec7', 0, 109, 0, 96, 7, 10);
  const nozzle = block(printer, '#ff6635', 0, 104, 4, 26, 31, 19);
  block(printer, '#219fa1', 0, 52, 0, 49, 50, 49, 5);
  const post = group(root, 144, 0, -14);
  block(post, wood, 0, 60, 0, 18, 120, 18);
  block(post, '#ff533c', 0, 113, 0, 78, 70, 60, 16);
  block(post, ink, 0, 126, 30, 53, 7, 4);
  const letter = block(root, '#fff7df', -101, 164, 63, 79, 50, 6);
  for (const side of [-1,1]) block(letter, '#f99349', side * 19, 9, 3, 3, 48, 2).rotation.z = -side * .98;
  return { sign, desk, printer, nozzle, post, letter };
}

export function createIsland(host: HTMLDivElement, lost: () => void) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-300, 300, 300, -300, 1, 2000);
  camera.position.set(0, 380, 1000);
  camera.lookAt(0, 155, 0);
  const sun = at(scene, new T.DirectionalLight(0xfff5de), -4, 7, 5);
  const sky = at(scene, new T.HemisphereLight(0xfffbef, 0xffdbc9));
  at(scene, new T.DirectionalLight(0xffeccd, 1.6), 3, 3, -5);
  const root = group(scene);
  garden(root);
  const { sign, desk, printer, nozzle, post, letter } = exhibits(root);
  const figure = group(root);
  const { head, body, fro, curls, expressions, features, rays, limbs } = character(figure);
  let frame = 0, last = 0, t = 0, beat = .32, turn = 1;
  let wave = 1, typing = 0, cheer = 0, mailing = 0;
  let stop = 0, clay = false, paused = false, visible = false;
  let pointer = 0, look = 0;
  const smooth = T.MathUtils.smoothstep;

  function render(now: number) {
    cancelAnimationFrame(frame);
    if (!visible) return;
    const dt = last && !paused ? Math.min(.08, (now - last) / 1000) : 0;
    last = now;
    t += dt * (clay ? .55 : 1);
    beat += dt;
    turn += dt;
    const hello = beat % 8;
    const ease = (from: number, to: number) => paused || !t ? to : T.MathUtils.damp(from, to, 10, dt);
    const greeting = stop === 0 || beat < 2.6;
    const swing = clay ? .15 : 1;
    wave = ease(wave, greeting && !clay ? 1 - smooth(hello, 2.1, 2.6) : 0);
    typing = ease(typing, stop === 1 && !greeting ? 1 : 0);
    cheer = ease(cheer, stop === 2 && !clay && !greeting ? 1 : 0);
    mailing = ease(mailing, stop === 3 ? 1 : 0);
    const wink = greeting && !clay && hello > .52 && hello < 1.18;
    const bounce = Math.sin(Math.PI * Math.min(1, turn * 1.45)) ** 2;
    const lift = smooth(turn, 0, .4);
    desk.scale.y = printer.scale.y = post.scale.y = .02 + .98 * lift;
    const flight = clay ? 0 : smooth(beat % 5, 1.1, 2.25);
    const arc = Math.sin(flight * Math.PI);
    letter.position.set(-101 + 245 * flight, 128 + 287 * arc + 3 * Math.sin(t * 2), 70 - 67 * flight);
    letter.rotation.z = .23 - flight * .23 - .35 * Math.sin(flight * 6.28);
    const appear = clay ? 1 : smooth(beat % 5, 0, .32);
    letter.scale.setScalar(.01 + appear * (1 - smooth(flight, .82, 1)));
    letter.visible = stop === 3 && flight < 1;
    look = ease(look, pointer);
    root.rotation.y = look * .12;
    figure.rotation.y = -.12 + cheer * .28 - typing * .5 + bounce * .22;
    figure.position.y = bounce * 15;
    body.rotation.z = wave * -.07 + .012 * Math.sin(t * 2.6);
    body.position.y = 94 + Math.sin(t * 2.6) * (clay ? .7 : 2);
    head.rotation.set(
      -.19 + typing * .34 + .04 * Math.sin(t * 3) - mailing * arc * .24,
      .05 + look * .18 + mailing * (flight - .45) * .58,
      -.04 - wave * .12 + .035 * Math.sin(t * 2),
    );
    fro.rotation.z = .018 * Math.sin(t * 3 - .6);
    features.material.map = expressions[wink ? 1 : cheer > .5 ? 2 : t % 3.7 > 3.55 ? 3 : 0];
    rays.visible = !clay && ((stop === 0 && hello < 2.7) || cheer > .5 || wink);
    rays.children.forEach((ray, i) => {
      const cue = cheer > .5 ? 1 : smooth(hello - i * .065, 0, .24) * (1 - smooth(hello, 2.24, 2.7));
      const pop = wink ? .29 * Math.sin((hello - .52) * 4.7 - i * .35) : 0;
      ray.scale.setScalar(.01 + cue * (1 + .06 * Math.sin(t * 4 - i) + pop));
    });
    for (const { arm, hand, elbow, side, leg } of limbs) {
      const up = cheer * .95 + (side === 1 ? wave : mailing * arc * .65);
      const tap = Math.sin(t * 13 + side * 1.6) * swing;
      arm.rotation.set(-.16 - typing * .42, 0, side * (.31 + up - typing * .48 + (side === -1 ? mailing * .61 : 0)));
      elbow.rotation.set(-.15 + typing * (-.62 + .12 * tap), 0, side * up * (1.24 + .26 * Math.sin(t * 10)));
      hand.rotation.z = up * .34 * Math.sin(t * 10 - .7);
      leg.rotation.x = side * bounce * .55;
    }
    nozzle.position.x = Math.sin(t * 3) * 18;

    renderer.render(scene, camera);
    if (!paused) frame = requestAnimationFrame(render);
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = 0;
    render(performance.now());
  });
  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    const scale = Math.max(525 / w, 568 / h) / 2;
    camera.left = -(camera.right = w * scale);
    camera.bottom = -(camera.top = h * scale);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    render(performance.now());
  });
  const follow = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') pointer = 2 * e.clientX / window.innerWidth - 1;
  };
  const canvas = renderer.domElement;
  canvas.addEventListener('webglcontextlost', lost);
  window.addEventListener('pointermove', follow);
  host.append(canvas);
  resize.observe(host);
  observer.observe(host);
  return {
    pose(index: number, quiet: boolean, still: boolean) {
      if (stop !== index) {
        turn = 0;
        beat = index === 0 ? 0 : 5;
      }
      stop = index;
      clay = quiet;
      paused = still;
      sign.visible = stop < 2;
      desk.visible = stop === 1;
      printer.visible = stop === 2;
      post.visible = stop === 3;
      sun.intensity = clay ? 2.5 : 1.35;
      sky.intensity = clay ? 1.55 : 2.45;
      curls[0].visible = !clay;
      curls[1].visible = clay;
      if (still || quiet) turn = 1;
      if (still) beat = stop === 0 ? .84 : 5.5;
      if (quiet) wave = 0;
      render(performance.now());
    },
    wave() { beat = .12; },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener('pointermove', follow);
      canvas.removeEventListener('webglcontextlost', lost);
      scene.traverse(item => {
        if (item instanceof T.Mesh) {
          if (item instanceof T.InstancedMesh) item.dispose();
          item.geometry.dispose();
          item.material.map?.dispose();
          item.material.dispose();
        }
      });
      expressions.forEach(texture => texture.dispose());
      renderer.dispose();
      canvas.remove();
    },
  };
}

export type Island = ReturnType<typeof createIsland>;
