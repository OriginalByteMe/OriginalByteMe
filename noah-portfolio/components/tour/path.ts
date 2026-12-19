import { MathUtils, Vector3 } from 'three';
import { stops } from './stops';

const up = new Vector3(0, 1, 0);
const origins = stops.map(() => new Vector3());

export function local(room: number, x: number, y: number, z: number) {
  return new Vector3(x, y, z).applyAxisAngle(up, stops[room].angle).add(origins[room]);
}

export const door = local(0, 552, 0, 0);
export const entry = door.clone().add(new Vector3(440, 0, 100));
origins[1].subVectors(entry, local(1, -650, 0, 330));
export const hatch = local(1, 418, 0, 350);
export const landing = hatch.clone().add(new Vector3(0, -1500, 0));
origins[2].subVectors(landing, local(2, -672, 0, 185));
origins[3].copy(origins[2]);
export const inlet = local(2, 1115, 0, 289);
export const outlet = inlet.clone().add(new Vector3(0, 1632, 0));
origins[4].subVectors(outlet, local(4, -197, 132, 58));

const views = [
  local(0, 92, 219, 0), local(1, 36, 319, 0), local(2, 208, 344, 0),
  local(3, 869, 221, -20), local(4, 0, 207, 0),
];
const spans = [1180, 1640, 2310, 1180, 1020];
const mix = (a: Vector3, b: Vector3, k: number) => a.clone().lerp(b, k);
const smooth = MathUtils.smoothstep;

export function travel(position: number, marks: Vector3[]) {
  const section = Math.min(Math.floor(position), 3);
  const u = position - section;
  const open = smooth(position, .08, .29) * (1 - smooth(position, .56, .8));
  const gap = smooth(position, 1.04, 1.21) * (1 - smooth(position, 1.77, 1.94));
  const level = 1 - smooth(position, 1.35, 1.71);
  const start = marks[section], end = marks[section + 1];
  const pan = smooth(u, 0, 1);
  const focus = mix(views[section], views[section + 1], pan);
  let span = MathUtils.lerp(spans[section], spans[section + 1], pan);
  let foot: Vector3;
  let airborne = 0;
  if (section === 0) {
    if (u < .31) foot = mix(start, door, u / .31);
    else if (u < .52) foot = mix(door, entry, (u - .31) / .21);
    else foot = mix(entry, end, smooth(u, .52, 1));
    const follow = smooth(u, 0, .3) * (1 - smooth(u, .58, 1));
    focus.lerp(foot, follow).y += follow * 196;
    span = MathUtils.lerp(span, 930, follow);
  } else if (section === 1) {
    const edge = local(1, 223, 0, 350);
    const jump = smooth(u, .18, .34);
    airborne = Math.sin(jump * Math.PI);
    if (u < .18) foot = mix(start, edge, smooth(u, 0, .18));
    else if (u < .35) {
      foot = mix(edge, hatch, jump);
      foot.y += airborne * 114;
    } else if (u < .71) foot = mix(landing, hatch, level);
    else foot = mix(landing, end, smooth(u, .74, 1));
    const follow = smooth(u, 0, .33) * (1 - smooth(u, .72, 1));
    focus.lerp(mix(landing, hatch, level), follow).y += follow * 193;
    span = MathUtils.lerp(span, 1310, follow);
  } else if (section === 2) {
    const turn = local(2, 855, 0, 254);
    foot = u < .76 ? mix(start, turn, smooth(u, 0, .76)) : mix(turn, end, smooth(u, .76, 1));
  } else {
    const rise = smooth(u, .23, .77);
    if (u < .23) foot = mix(start, inlet, smooth(u, 0, .23));
    else if (u < .77) foot = mix(inlet, outlet, rise);
    else {
      const hop = smooth(u, .77, 1);
      airborne = Math.sin(hop * Math.PI);
      foot = mix(outlet, end, hop);
      foot.y += airborne * 124;
    }
    const follow = smooth(u, 0, .26) * (1 - smooth(u, .76, 1));
    focus.lerp(mix(inlet, outlet, rise), follow).y += follow * 178;
  }
  const scale = MathUtils.lerp(stops[section].scale, stops[section+1].scale, pan);
  return { foot, focus, span, scale, open, level, gap, airborne, section, u };
}
