import * as T from 'three';
import { at, character, group } from './model';
import { mailbox, office, shadow, spanner } from './rooms';
import { workshop } from './workshop';
import { work } from './district';
import { connections } from './connections';
import { door, entry, hatch, inlet, landing, local, travel } from './path';
import { stops } from './stops';

export function createStudio(host: HTMLDivElement, lost: () => void, enter: (room:number) => void) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-500, 500, 440, -440, 1, 4000);
  const cut = new T.Plane(local(2,1,0,0).sub(local(2,0,0,0)));
  renderer.clippingPlanes = [cut];
  const sun = at(scene, new T.DirectionalLight(0xfff2d9, 2.05), 350, 980, 480);
  at(scene, new T.HemisphereLight(0xfffbf7, 0xffdccd, 1.88));
  at(scene, new T.DirectionalLight(0xfff4eb, 1.3), -4, 4, -5);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {left:-1180,right:1180,top:1080,bottom:-820,near:50,far:3700});
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.normalBias = 1.8;
  sun.shadow.radius = 3;
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  function space(i: number, build: typeof work, size: number) {
    const root = group(scene);
    root.position.copy(local(i,0,0,0));
    root.rotation.y = stops[i].angle;
    const shade = shadow(root,i===2 ? 180 : 0,-75,0,size,i===0 || i===4 ? 965 : 1440);
    let animate: ReturnType<typeof work>;
    function show(active:boolean) {
      root.visible = active;
      if (!active) return;
      if (!animate) {
        animate = build(root, () => { if (visible) render(performance.now()); });
        root.traverse(part => {
          if (part instanceof T.Mesh && !part.material.transparent) part.receiveShadow = part.castShadow = true;
        });
      }
      animate(t,room===i ? topic : 0);
    }
    return {show,shade};
  }
  const desk = space(0,office,1620);
  const gallery = space(1,work,2270);
  const lab = space(2,workshop,3230);
  const garden = space(4,mailbox,1375);
  const move = connections(scene);
  const marks = stops.map(({ exhibits },i) => {
    const [x,z] = exhibits[i===1 ? 1 : 0].stand;
    return local(i,x,i===0 ? 9 : 0,z);
  });
  const target = new T.Vector3();
  let route = travel(0,marks);
  const shadowOffset = new T.Vector3(630,1600,860);
  scene.add(sun.target);
  const repair = spanner(scene);
  const actor = group(scene);
  const figure = group(actor);
  const { head, body, fro, express, rays, limbs } = character(figure);
  shadow(actor,0,12,6,231,158);
  for (const x of [-24,24]) shadow(actor,x,12,10,95,80);
  const smooth = T.MathUtils.smoothstep;
  const point = new T.Vector3();
  const up = new T.Vector3(0,1,0);

  let frame = 0, last = 0, t = 0, beat = .32;
  let wave = 1, typing = 0, pointing = 0, stride = 0, step = 0;
  let room = -1, shown = -1, cursor = 0, speed = 1, topic = 0, paused = false, visible = false, manual = false;
  let pointer = 0, look = 0;
  const bubble = host.querySelector<HTMLElement>('.tour-speech')!;
  const pins = host.querySelector<HTMLElement>('.tour-pins')!;
  const passages = [door.clone().setY(260),hatch,local(2,853,90,141),inlet];
  const returns = [null,entry.clone().setY(204),landing.clone().add(new T.Vector3(12,235,-88))];
  let waveButton: HTMLElement | null = null;

  let width = 0, height = 0, layout = true;
  function project(element: HTMLElement, position: T.Vector3, speech = false) {
    point.copy(position).project(camera);
    const x = (1+point.x)*width/2;
    const y = (1-point.y)*height/2;
    const padding = speech ? element.offsetWidth/2 + 6 : 22;
    const ceiling = height * (.5 - [351,506,520,376,232][room]/camera.top / 2);
    const left = T.MathUtils.clamp(x,padding,width-padding);
    if (speech) element.style.setProperty('--tail', (x-left)+'px');
    element.style.left = left+'px';
    element.style.top = (speech ? Math.max(element.offsetHeight+8, Math.min(y, ceiling)) : y)+'px';
  }

  function render(now: number) {
    cancelAnimationFrame(frame);
    if (!visible || room < 0 || !width) return;
    const dt = last && !paused ? T.MathUtils.clamp((now-last)/1000,0,.14) : 0;
    last = now;
    t += dt;
    const previous = cursor;
    if (cursor !== room) {
      const section = room > cursor ? Math.floor(cursor) : Math.ceil(cursor)-1;
      const tick = dt*speed/[2.35,3.28,1.65,2.53][section];
      cursor = paused || tick >= Math.abs(room-cursor) ? room : cursor+Math.sign(room-cursor)*tick;
    }
    const moving = cursor !== room;
    if (layout || previous !== cursor) {
      route = travel(cursor,marks);
      move(route,cursor);
      if (moving) host.dataset.travel = ['door','lift','aisle','tube'][route.section];
      else host.removeAttribute('data-travel');
    }
    const { span, focus, u, scale } = route;
    const foot = !paused && (moving || previous !== cursor) ? route.foot : target;
    if (shown !== room && Math.round(cursor) === room) {
      shown = room;
      enter(room);
    }
    if (!moving) beat += dt;
    desk.show(cursor < .76);
    gallery.show(cursor > .09 && cursor < 1.7);
    lab.show(cursor > 1.38 && cursor < 3.63);
    garden.show(cursor > 3.35);
    if (layout || previous !== cursor) {
      const overhead = smooth(cursor,.54,1)*(1-smooth(cursor,1,1.35));
      camera.position.set(0,815+216*overhead,2000).add(focus);
      camera.lookAt(focus);
      const slice = smooth(cursor,2.53,3);
      const edge = cursor < 2 ? -4100 : T.MathUtils.lerp(-900,559,slice);
      cut.setFromNormalAndCoplanarPoint(cut.normal,local(2,edge,0,0));
      lab.shade.position.x = 180 + 700*slice;
      lab.shade.scale.x = 1-.63*slice;
      const clearance = T.MathUtils.clamp(327-height,0,44)*overhead;
      const unit = Math.max(span / width, (span*.58+230+134*overhead) / (height-clearance)) / 2;
      camera.left = -(camera.right = width*unit);
      camera.bottom = -(height-clearance)*unit;
      camera.top = (height+clearance)*unit;
      camera.updateProjectionMatrix();
      sun.shadow.intensity = moving ? 0 : 1;
      if (!moving) {
        sun.target.position.copy(focus);
        sun.position.copy(focus).add(shadowOffset);
        renderer.shadowMap.needsUpdate = true;
      }
    }
    const stop = stops[room];
    const {stand: [x], pin} = stop.exhibits[topic];
    const ease = (a:number,b:number) => paused || !t ? b : T.MathUtils.damp(a,b,10,dt);
    const distance = foot.distanceTo(actor.position);
    const direction = Math.sign(foot.x-actor.position.x);
    const movingLift = route.section === 1 && u >= .18 && u <= .74;
    const flying = route.section === 3 && u >= .23;
    const ride = flying ? smooth(u,.23,.4)*(1-smooth(u,.8,1)) : route.airborne;
    const walking = !paused && !movingLift && !flying && distance > .35;
    if (moving || paused || !t || previous !== cursor || distance < 1) actor.position.copy(foot);
    else actor.position.lerp(foot,Math.min(1,(manual ? 634 : 224)*dt/distance));
    actor.scale.setScalar(scale);
    const seated = room === 0 && !topic && !moving && !walking;
    const greeting = beat < 2.45 && !moving;
    wave = ease(wave, greeting && !walking ? 1 - smooth(beat, 2, 2.45) : 0);
    typing = ease(typing, seated && !greeting ? 1 : 0);
    pointing = ease(pointing, (room !== 0 || topic !== 0) && !walking && !greeting && !moving ? 1 : 0);
    const wink = wave > .5 && beat > .52 && beat < 1.18;
    stride = ease(stride, walking ? 1 : 0);
    step += dt*(manual || moving ? 14 : 8)*stride;
    const bounce = Math.sin(step);
    look = ease(look, pointer);
    const sideFacing = Math.sign(pin[0] - x);
    const repairing = room === 2 && topic === 1 && !moving && !walking && !greeting;
    const turn = walking ? direction * 1.06 : repairing ? 1.1 : -.36*typing + sideFacing * pointing * .37;
    figure.rotation.y = ease(figure.rotation.y, turn);
    figure.position.y = stride*10*bounce*bounce + ride*17;
    body.rotation.z = wave * -.07 + .012 * Math.sin(t * 2.6) + stride*.052*bounce;
    body.position.y = 104 + Math.sin(t * 2.6) * 2;
    head.rotation.set(
      -.28 + typing * .52 + .04 * Math.sin(t * 3) - ride*.23,
      look * .16 + pointing * .19 * Math.sin(t*1.6) - typing*.18,
      -.04 - wave * .12 + .035 * Math.sin(t * 2),
    );
    fro.rotation.z = .018 * Math.sin(t * 3 - .6);
    const grin = smooth(beat, .32, .68) * (1 - smooth(beat, 1.06, 1.5));
    const eyes = wink ? 'wink' : ride>.64 ? 'happy' : t % 3.7 > 3.55 ? 'blink' : 'open';
    express(eyes, Math.max(wave * (.74 + .26 * grin), ride, pointing*(.53+.21*Math.sin(t*4))));
    rays.visible = wave > .12 || ride>.7;
    rays.children.forEach((ray, i) => {
      const cue = smooth(beat - i * .065, 0, .24) * (1 - smooth(beat, 2, 2.45));
      const pop = wink ? .29 * Math.sin((beat - .52) * 4.7 - i * .35) : 0;
      ray.scale.setScalar(.01 + Math.max(ride,cue) * (1 + .06 * Math.sin(t * 4 - i) + pop));
    });
    for (const { arm, bend, side, leg } of limbs) {
      const reach = sideFacing === side ? pointing : 0;
      const twist = repairing ? .24*Math.sin(t*7) : 0;
      const waving = side === 1 ? wave : 0;
      const tap = Math.sin(t * 13 + side * 1.6);
      const swing = bounce*stride*side;
      arm.rotation.set(-.16 - typing * .55 + swing*.66, 0,
        side * (.36 + waving*(1.19 + .1*Math.sin(t*9)) + reach*(.74+twist) + ride*.75 - typing*.34));
      const hand = bend(side * (waving*(1.33 + .4*Math.sin(t*9-.6)) + reach*(.82 + .18*Math.sin(t*4))), .15 + typing*(.62-.12*tap) + stride*.32);
      if (side === 1) repair(repairing ? arm.localToWorld(hand) : null, t);
      leg.rotation.x = ease(leg.rotation.x, seated ? -1.14 : swing*.67);
    }
    renderer.render(scene, camera);
    if (!moving && (layout || previous !== cursor || distance > 0)) {
      const height = scale * 392;
      project(bubble,point.copy(actor.position).addScaledVector(up,height+29),true);
      if (waveButton) {
        project(waveButton,point.copy(actor.position).addScaledVector(up,height*.72));
        const diameter = width*height*.48/camera.right/2;
        waveButton.style.width = waveButton.style.height = diameter+'px';
      }
      if (layout || previous !== cursor) {
        const passage = host.querySelector<HTMLElement>('.tour-link');
        if (passage && passages[room]) project(passage,passages[room]);
        const back = host.querySelector<HTMLElement>('.tour-back');
        const exit = returns[room];
        if (back && exit) project(back,exit);
        stop.exhibits.forEach(({pin},i) => {
          project(pins.children[i] as HTMLElement,local(room,...pin));
        });
        layout = false;
      }
    }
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
    layout = true;
    width = w;
    height = h;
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
    pose(index: number, exhibit: number, still: boolean, chosen: boolean) {
      layout = true;
      paused = still;
      topic = exhibit;
      manual = chosen;
      waveButton = host.querySelector('.tour-wave');
      if (room !== index) {
        if (room < 0 || still) cursor = index;
        if (Number.isInteger(cursor) && room === cursor) marks[cursor].copy(actor.position);
        speed = Math.max(1,Math.abs(cursor-index)*.88);
        room = index;
        beat = room === 0 || room === 4 ? .35 : 3;
      } else if (chosen) beat = Math.max(beat,3);
      const [x,z] = stops[room].exhibits[topic].stand;
      target.copy(local(room,x,room === 0 ? 9 : 0,z));
      render(performance.now());
    },
    wave() { beat = .12; },
    dispose() {
      visible = false;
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
      sun.shadow.dispose();
      renderer.dispose();
      host.removeAttribute('data-travel');
      canvas.remove();
    },
  };
}

export type Studio = ReturnType<typeof createStudio>;
