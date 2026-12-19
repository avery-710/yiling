import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { continuousRim } from "../src/continuous-rim.js";
import { patchGlisse } from "./glisse-rim.mjs";

const original = readFileSync(new URL("../node_modules/glisse/dist/index.js", import.meta.url), "utf8");
const patched = patchGlisse(original);
assert(!patched.includes("slicedRim"));
assert(patched.includes("const url = rimPicture(shape, shine, edge, density);"));
assert(patched.includes("const shape = shapeOf(element, style, true);"));
assert(patched.includes('edge ?? "along", shape.outline,'));

// Run the actual locked package's numeric functions, without a browser or GPU.
function getPainter(source) {
  const geometry = source.slice(source.indexOf("function squarer("), source.indexOf("const measured$1 ="));
  const rim = source.slice(source.indexOf("const clamp$4 ="), source.indexOf("const rims ="));
  return runInNewContext(geometry + rim + "\nalongRimMap", { continuousRim });
}
const before = getPainter(original), after = getPainter(patched);
const shapes = [
  [44, 44, 22], [257, 50, 25], [333, 106, 23], [351, 60, 15],
  [351, 168, 15], [337.5, 69.5, 15], [618, 375, 22],
];
let checked = 0, restored = 0;
for (const [width, height, radius] of shapes) {
  for (const density of [1, 2, 3]) {
    const shape = { width, height, radius };
    const old = before(shape, 0.87, density).data;
    const light = after(shape, 0.87, density).data;
    const { columns, rows, data } = after({ ...shape, outline: [255, 253, 242, 0.42] }, 0.87, density);
    let recovered = 0;
    for (let row = 0; row < rows; row++) {
      const dy = Math.min(row + 0.5, rows - row - 0.5) * height / rows;
      for (let col = 0; col < columns; col++) {
        const dx = Math.min(col + 0.5, columns - col - 0.5) * width / columns;
        const i = (row * columns + col) * 4 + 3;
        const depth = dx < radius && dy < radius
          ? radius - Math.hypot(radius - dx, radius - dy) : Math.min(dx, dy);
        if (depth >= 0 && depth <= 0.5) {
          assert(data[i] > 0, "Gap in the continuous hairline");
          checked++;
        }
        if (depth > 7.001 || depth < -0.51 / density) assert.equal(data[i], 0);
        if (old[i]) assert.equal(light[i], old[i], "Original highlight changed");
        if (light[i] > old[i]) recovered++;
      }
    }
    assert(recovered > 0, "Unlit band on the curved edge");
    restored += recovered;
  }
}
const clear = after({ width: 64, height: 40, radius: 0 }, 0, 2);
assert(clear.data.every(x => !x), "Nested controls must have no second rim");
console.log(shapes.length * 3, "rim tests passed.", checked, "edge pixels checked,", restored, "highlight samples restored.");
