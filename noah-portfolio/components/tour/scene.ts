import * as T from 'three';
import { at, block, character, group, mesh } from './model';
import { builders, outlet, shadow, spanner } from './rooms';
import { stops } from './stops';

function transport(scene: T.Scene) {
  const lift = group(scene);
  const tube = group(scene);
  const arrow = group(lift,0,416,12);
  block(lift,'#263953',0,184,-96,283,402,21,14);
  block(lift,'#497cb1',0,185,-83,249,374,13,9);
  block(lift,'#1a334e',0,1,0,285,22,207,11);
  block(lift,'#ffb421',0,0,103,264,8,5);
  for (const s of [-1,1]) {
    block(lift,'#88eee3',s*107,184,-71,7,337,8);
    block(lift,'#374867',s*132,199,-12,13,410,14);
    block(arrow,'#ffb421',s*16,0,0,11,50,10).rotation.z = s*.83;
  }
  const glass = mesh(tube,new T.CylinderGeometry(133,133,1490,40,1,true),'#6bcbff',0,158,0);
  glass.material.transparent = true;
  glass.material.opacity = .18;
  glass.material.depthWrite = false;
  for (const s of [-1,1]) {
    block(tube,'#89d8ed',s*133,158,0,6,1490,6);
    block(tube,'#e4ffff',s*119,158,62,5,1490,5);
  }
  for (let i=-2; i<=4; i++) {
    const y = i*211;
    mesh(tube,new T.TorusGeometry(136,9,8,32,Math.PI),'#30799e',0,y,0).rotation.x = -Math.PI/2;
    for (const s of [-1,1]) block(tube,'#f7ffff',s*97,y+s*54,101,4,53,5);
  }
  return { lift, arrow, tube };
}

export function createStudio(host: HTMLDivElement, lost: () => void) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-500, 500, 440, -440, 1, 4000);
  camera.position.set(0, 1022, 2000);
  camera.lookAt(0, 207, 0);
  const sun = at(scene, new T.DirectionalLight(0xfff2d9, 2.05), 350, 980, 480);
  at(scene, new T.HemisphereLight(0xfffbf7, 0xffdccd, 1.88));
  at(scene, new T.DirectionalLight(0xfff4eb, 1.3), -4, 4, -5);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {left:-620,right:620,top:670,bottom:-570,near:50,far:2100});
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.normalBias = 1.8;
  sun.shadow.radius = 3;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const rooms = builders.map(() => group(scene));
  const animate: ((t: number, topic: number) => void)[] = [];
  const { lift, arrow, tube } = transport(scene);
  const repair = spanner(scene);
  const actor = group(scene);
  const figure = group(actor);
  const { head, body, fro, express, rays, limbs } = character(figure);
  shadow(actor,0,12,6,231,158);
  for (const x of [-24,24]) shadow(actor,x,12,10,95,80);
  const smooth = T.MathUtils.smoothstep;
  const point = new T.Vector3(), target = new T.Vector3(), start = new T.Vector3();
  const up = new T.Vector3(0,1,0);
  const exit = outlet.clone().applyAxisAngle(up,stops[4].angle);
  let frame = 0, last = 0, t = 0, beat = .32;
  let wave = 1, typing = 0, pointing = 0, stride = 0, step = 0;
  let room = -1, from = -1, topic = 0, paused = false, visible = false, manual = false;
  let progress = 1, pointer = 0, look = 0;
  const bubble = host.querySelector<HTMLElement>('.tour-speech')!;
  const pins = host.querySelector<HTMLElement>('.tour-pins')!;
  let waveButton: HTMLElement | null = null;

  let width = 0, height = 0, layout = true;
  function project(element: HTMLElement, position: T.Vector3, speech = false) {
    point.copy(position).project(camera);
    const x = (1+point.x)*width/2;
    const y = (1-point.y)*height/2;
    const padding = speech ? element.offsetWidth/2 + 6 : 22;
    const ceiling = height * (.5 - 351/camera.top / 2);
    const left = T.MathUtils.clamp(x,padding,width-padding);
    if (speech) element.style.setProperty('--tail', (x-left)+'px');
    element.style.left = left+'px';
    element.style.top = (speech ? Math.max(element.offsetHeight+8, Math.min(y, ceiling)) : y)+'px';
  }

  function render(now: number) {
    cancelAnimationFrame(frame);
    if (!visible || room < 0 || !width) return;
    const dt = last && !paused ? Math.min(.1, (now - last) / 1000) : 0;
    last = now;
    t += dt;
    if (progress === 1) beat += dt;
    const underground = (room === 2 || room === 3) !== (from === 2 || from === 3);
    const launch = underground && (room === 4 || from === 4);
    const travel = progress < 1;
    if (travel) {
      progress = paused ? 1 : Math.min(1, progress + dt / (underground ? 1.6 : 1.12));
      const slide = launch && room === 4 ? smooth(progress,.04,.78) : smooth(progress,.07,.94);
      sun.shadow.intensity = 1 - smooth(progress,0,.23);
      const direction = room > from ? 1 : -1;
      const dx = underground ? 0 : direction*1040;
      const dy = underground ? (room === 2 || room === 3 ? -1060 : 1060) : 0;
      rooms[from].position.set(-dx*slide,-dy*slide,0);
      rooms[room].position.set(dx*(1-slide),dy*(1-slide),0);
      if (progress === 1) {
        rooms[from].visible = false;
        renderer.shadowMap.needsUpdate = true;
        host.removeAttribute('data-travel');
      }
    }
    const ride = smooth(progress,0,.32)*(1-smooth(progress,.66,launch ? .8 : 1));
    const popOut = launch && room === 4 && travel;
    const hop = smooth(progress,.78,1);
    lift.visible = underground && !launch && ride > .01;
    tube.visible = launch && ride > .01;
    if (progress === 1) sun.shadow.intensity = 1;
    const stop = stops[room];
    const {stand: [x,z], pin} = stop.exhibits[topic];
    target.set(x,room === 0 ? 10 : 2,z).applyAxisAngle(up,stop.angle);
    const ease = (a: number, b: number) => paused || !t ? b : T.MathUtils.damp(a, b, 10, dt);
    const pace = manual ? 427 : 141;
    const distance = target.distanceTo(actor.position);
    const walking = progress < 1 ? !underground : distance > 1 && !paused;
    if (travel) {
      if (popOut) actor.position.lerpVectors(start,exit,smooth(progress,0,.78)).lerp(target,hop);
      else actor.position.lerpVectors(start,target,smooth(progress,0,1));
      actor.position.lerp(point.set(0,193,485),ride);
      if (popOut) actor.position.y += Math.sin(hop*Math.PI)*122;
      arrow.scale.y = room < from ? 1 : -1;
      lift.position.copy(actor.position);
      tube.position.copy(actor.position);
      tube.position.y -= 211*(progress*5%1)*(room === 4 ? 1 : -1);
      lift.scale.setScalar(ride);
      tube.scale.set(ride,1,ride);
    } else if (paused || !t || distance < 1) actor.position.copy(target);
    else actor.position.lerp(target,Math.min(1, pace*dt/distance));
    const scale = stop.scale;
    const seated = room === 0 && !topic && !walking && progress === 1;
    actor.scale.setScalar(scale + (.82-scale)*ride);
    const greeting = beat < 2.45 && progress === 1;
    wave = ease(wave, greeting && !walking ? 1 - smooth(beat, 2, 2.45) : 0);
    typing = ease(typing, seated && !greeting ? 1 : 0);
    pointing = ease(pointing, (room !== 0 || topic !== 0) && !walking && !greeting ? 1 : 0);
    const wink = wave > .5 && beat > .52 && beat < 1.18;
    stride = ease(stride, walking ? 1 : 0);
    step += dt*(manual || travel ? 14 : 8)*stride;
    const bounce = Math.sin(step);
    look = ease(look, pointer);
    const sideFacing = Math.sign(pin[0] - x);
    const direction = travel ? Math.sign(room-from) : Math.sign(target.x - actor.position.x);
    const repairing = room === 2 && topic === 1 && !travel && !walking && !greeting;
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
    animate[room](t,topic);
    renderer.render(scene, camera);
    if (progress === 1 && (layout || travel || distance > 0)) {
      const height = scale * 392;
      project(bubble,point.copy(actor.position).addScaledVector(up,height+29),true);
      if (waveButton) {
        project(waveButton,point.copy(actor.position).addScaledVector(up,height*.72));
        const diameter = width*height*.48/camera.right/2;
        waveButton.style.width = waveButton.style.height = diameter+'px';
      }
      if (layout || travel) {
        stop.exhibits.forEach(({pin},i) => {
          project(pins.children[i] as HTMLElement,point.fromArray(pin).applyAxisAngle(up,stop.angle));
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
    const scale = Math.max(1020 / w, 889 / h) / 2;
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
    pose(index: number, exhibit: number, still: boolean, chosen: boolean) {
      layout = true;
      paused = still;
      topic = exhibit;
      manual = chosen;
      waveButton = host.querySelector('.tour-wave');
      if (room !== index) {
        from = room;
        room = index;
        const root = rooms[room];
        if (!animate[room]) {
          root.rotation.y = stops[room].angle;
          animate[room] = builders[room](root);
          shadow(root,0,-67,0,1375,965);
          root.traverse(part => {
            if (part instanceof T.Mesh && !part.material.transparent) {
              part.receiveShadow = true;
              part.castShadow = true;
            }
          });
        }
        rooms.forEach((r,i) => { r.visible = i === room; });
        root.position.set(0,0,0);
        progress = from < 0 || paused ? 1 : 0;
        if (!progress) {
          rooms[from].visible = true;
          host.setAttribute('data-travel','');
          start.copy(actor.position);
        } else {
          host.removeAttribute('data-travel');
          renderer.shadowMap.needsUpdate = true;
        }
        beat = room === 0 || room === 4 ? .35 : 3;
      } else if (chosen) {
        beat = Math.max(beat, 3);
      }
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
