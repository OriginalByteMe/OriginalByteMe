import { expect, it } from "vitest";
import { faceGeometry, hairGeometry } from "@/components/island/model";

it("keeps the goatee on the face surface and the fringe ahead of the forehead in profile", () => {
  const { position } = faceGeometry().attributes;
  let chin = -Infinity;
  let brow = -Infinity;
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    if (y < -77) chin = Math.max(chin, position.getZ(i));
    if (Math.abs(y - 14) < 2) brow = Math.max(brow, position.getZ(i));
  }
  const hair = hairGeometry();
  hair.computeBoundingBox();
  expect(chin).toBeGreaterThan(40);
  expect(brow).toBeGreaterThan(50);
  expect(hair.boundingBox!.max.z).toBeGreaterThan(brow + 10);
});
