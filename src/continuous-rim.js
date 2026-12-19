// Evaluate both the hairline and the original Glisse light on one distance
// field. A single grid covers the entire border, including during resize.
export function continuousRim(
  { width, height, radius, exponent = 2, outline = [0, 0, 0, 0] },
  shine, density, edgeOf, lightWidth, stroke, glow, falloff, reach,
) {
  const columns = Math.max(1, Math.round(width * density));
  const rows = Math.max(1, Math.round(height * density));
  const data = new Uint8ClampedArray(columns * rows * 4);
  if (!shine && !outline[3]) return { columns, rows, data };

  const hw = width / 2, hh = height / 2;
  const r = Math.min(hw, hh, Math.max(0, radius));
  const half = 0.5 / density;
  const normal = { distance: 0, x: 0, y: 0 };
  const band = reach + 2 / density;
  for (let row = 0; row < rows; row++) {
    const y = ((row + 0.5) / rows) * height - hh;
    const down = hh - Math.abs(y);
    // Only skip the fully transparent interior. Even the middle row can
    // cross curved edges, so never discard an entire scanline.
    const span = down <= band ? hw : down < r ? r : band;
    const end = Math.ceil((span / width) * columns);
    for (let col = 0; col < columns; col++) {
      if (col === end && columns - end > end) col = columns - end;
      const x = ((col + 0.5) / columns) * width - hw;
      edgeOf(x, y, hw, hh, r, exponent, normal);
      const depth = -normal.distance;
      if (depth <= -half || depth > reach) continue;

      const inside = Math.max(0, depth);
      const line = Math.max(0, 1 - (inside / lightWidth) ** 1.5);
      const halo = glow * Math.exp(-inside / falloff) * (1 - inside / reach);
      const cover = Math.min(1, (depth + half) * density);
      const light = shine * normal.y ** 3 * Math.max(line, halo) * cover;
      const overlap = Math.min(stroke, depth + half) - Math.max(0, depth - half);
      const base = outline[3] * Math.min(1, Math.max(0, overlap * density)) * (1 - light);
      const alpha = light + base;
      if (alpha <= 0) continue;

      const i = (row * columns + col) * 4;
      for (let c = 0; c < 3; c++) {
        data[i + c] = (255 * light + outline[c] * base) / alpha;
      }
      data[i + 3] = Math.round(255 * alpha);
    }
  }
  return { columns, rows, data };
}
