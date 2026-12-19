import { expect, it } from "vitest";
import { faceGeometry, hairGeometry } from "@/components/island/model";

it("projects the goatee and fringe past the forehead while the jaw opens", () => {
  const face = faceGeometry();
  const { position } = face.attributes;
  let tip = 0;
  let brow = -Infinity;
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    if (y < -73 && position.getZ(i) > position.getZ(tip)) tip = i;
    if (Math.abs(y - 14) < 2) brow = Math.max(brow, position.getZ(i));
  }
  const hair = hairGeometry();
  hair.computeBoundingBox();
  expect(brow).toBeGreaterThan(50);
  expect(hair.boundingBox!.max.z).toBeGreaterThan(brow + 10);
  expect(position.getZ(tip)).toBeGreaterThan(brow + 3);
  const [smile] = face.morphAttributes.position!;
  expect(smile.getY(tip)).toBeLessThan(-2);
  expect(position.getZ(tip) + smile.getZ(tip)).toBeGreaterThan(brow);
});
