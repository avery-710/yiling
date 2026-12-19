import { createHash } from "node:crypto";

// Only transform the pinned upstream ESM. Never change files in node_modules.
const expected = "ae5333b33858508fdfd008041da834fe42210357b1fdc79506d59ad574f6bc8f";

export function patchGlisse(source) {
  if (createHash("sha256").update(source).digest("hex") !== expected) {
    throw new Error("Glisse has changed. Review scripts/glisse-rim.mjs against glisse@1.0.2.");
  }

  const result = source
    .replace(/function alongRimMap\([\s\S]*?(?=const rims =)/, `function alongRimMap(shape, shine, density) {
  return continuousRim(shape, shine, density, edgeOf, RIM_WIDTH, EDGE_WIDTH, GLOW, GLOW_FALL, GLOW_REACH);
}
`)
    .replace(/const PAST = 3;[\s\S]*?(?=const loaded =)/, "")
    .replace('edge ?? "along",', 'edge ?? "along", shape.outline,')
    .replace("rims.set(key, url);", `rims.set(key, url);
    if (rims.size > 64) rims.delete(rims.keys().next().value);`)
    // Only measure the rim in fractional CSS pixels. Avoid feeding scaled
    // bounding boxes or changed dimensions to Glisse's refraction engine.
    .replace("function shapeOf(glass, style = getComputedStyle(glass)) {",
      "function shapeOf(glass, style = getComputedStyle(glass), precise = false) {")
    .replace("const width = glass.offsetWidth;", `const subpixel = precise && style.boxSizing === "border-box";
  const width = (subpixel && parseFloat(style.width)) || glass.offsetWidth;`)
    .replace("const height = glass.offsetHeight;", "const height = (subpixel && parseFloat(style.height)) || glass.offsetHeight;")
    .replace(/(function paintRim\([\s\S]*?const shape = )shapeOf\(element, style\);/, "$1shapeOf(element, style, true);")
    .replace(/const url = \(moving \? slicedRim : rimPicture\).*?;/, `if (!edge) shape.outline = parseColour(palette, style.getPropertyValue("--lg-field-outline").trim() || "transparent");
  const density = Math.min(devicePixelRatio || 1, 3);
  const url = rimPicture(shape, shine, edge, density);`);

  return 'import { continuousRim } from "/src/continuous-rim.js";\n' + result;
}

export default function glisseRim() {
  return {
    name: "yi-ling-continuous-rim",
    enforce: "pre",
    transform(code, id) {
      if (!id.split("?")[0].replaceAll("\\", "/").endsWith("/glisse/dist/index.js")) return;
      return { code: patchGlisse(code), map: null };
    },
  };
}
