import { Box3, Group } from "three";
import { expect, it } from "vitest";
import { flowingArm } from "@/components/island/model";

it("bends the hand and arm as one surface and returns to the same pose without drift", () => {
  const arm = new Group();
  const bend = flowingArm(arm);
  expect(arm.children).toHaveLength(1);
  const bounds = () => new Box3().setFromObject(arm, true);
  bend(0, 0.15);
  const resting = bounds();
  bend(1.73, 0.15);
  expect(bounds().max.x).toBeGreaterThan(resting.max.x + 40);
  bend(-1.73, 0.15);
  expect(bounds().min.x).toBeLessThan(resting.min.x - 40);
  bend(0, 0.15);
  expect(bounds()).toEqual(resting);
});
