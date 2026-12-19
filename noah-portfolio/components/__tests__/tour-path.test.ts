import { expect, it } from "vitest";
import { door, entry, hatch, landing, local, travel } from "@/components/tour/path";
import { stops } from "@/components/tour/stops";

const marks = stops.map(({ exhibits }, index) => {
  const [x, z] = exhibits[0].stand;
  return local(index, x, 0, z);
});

it("walks between both door frames, rides the deck through the open floor and stays on the lab floor to the servers", () => {
  for (const t of [.31, .52]) {
    const pose = travel(t, marks);
    expect(pose.foot.distanceTo(t === .31 ? door : entry)).toBeLessThan(.01);
    expect(pose.open).toBe(1);
  }
  for (const t of [1.35, 1.5, 1.68]) {
    const { foot, level, gap } = travel(t, marks);
    expect(foot.distanceTo(landing.clone().lerp(hatch, level))).toBeLessThan(.01);
    expect(gap).toBe(1);
  }
  expect(landing.y).toBeLessThan(hatch.y - 1000);
  expect(travel(2.5, marks).foot.y).toBe(landing.y);
  for (const [index, point] of marks.entries()) {
    expect(travel(index, marks).foot.distanceTo(point)).toBeLessThan(.01);
  }
});
