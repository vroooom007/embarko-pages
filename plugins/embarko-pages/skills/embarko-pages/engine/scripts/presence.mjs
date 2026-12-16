// Measure how much of a page is picture and how strong its color is.
// Takes a full-page screenshot buffer. Runs in a blank browser page.
// 1 means the same arrangement of light and dark, 0 means unrelated.
export function likeness(a, b) {
  const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
  const [ma, mb] = [mean(a), mean(b)];
  let ab = 0, aa = 0, bb = 0;
  for (let i = 0; i < a.length; i++) {
    ab += (a[i] - ma) * (b[i] - mb);
    aa += (a[i] - ma) ** 2;
    bb += (b[i] - mb) ** 2;
  }
  return ab / Math.sqrt(aa * bb || 1);
}
export async function presence(browser, jpeg, { endAt, scale = 1 } = {}) {
  const p = await browser.newPage();
  try {
    return await p.evaluate(
      async ({ src, endAt, scale }) => {
        const img = new Image();
        img.src = src;
        await img.decode();
        const k = 360 / img.width;
        const h = Math.round(Math.min(img.height, (endAt ?? img.height / scale) * scale) * k);
        const c = new OffscreenCanvas(360, h);
        const g = c.getContext("2d");
        g.drawImage(img, 0, 0, 360, img.height * k);
        const d = g.getImageData(0, 0, 360, h).data;
        const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
        let painted = 0, vivid = 0, deep = 0, n = 0;
        const hues = new Array(24).fill(0);
        for (let i = 0; i < d.length; i += 4) {
          const [r, gg, b] = [lin(d[i]), lin(d[i + 1]), lin(d[i + 2])];
          const l = Math.cbrt(0.4122 * r + 0.5363 * gg + 0.0815 * b),
            m = Math.cbrt(0.2119 * r + 0.6807 * gg + 0.1074 * b),
            s = Math.cbrt(0.0883 * r + 0.2817 * gg + 0.63 * b);
          const L = 0.2105 * l + 0.7936 * m - 0.0041 * s,
            A = 1.978 * l - 2.4286 * m + 0.4506 * s,
            B = 0.0259 * l + 0.7828 * m - 0.8087 * s;
          const C = Math.hypot(A, B);
          n++;
          if (L < 0.975 || C > 0.012) painted++;
          if (C > 0.055) {
            vivid++;
            hues[Math.floor((((Math.atan2(B, A) * 180) / Math.PI + 360) % 360) / 15)]++;
          }
          if (L < 0.42) deep++;
        }
        const pct = (x) => Math.round((x / n) * 100);
        // A coarse light-and-color map of the first two screens. Same map, same layout.
        const gx = 12, gy = 16, map = [];
        for (let y = 0; y < gy; y++)
          for (let x = 0; x < gx; x++) {
            let sum = 0, m2 = 0;
            for (let j = Math.floor((y * h) / gy); j < Math.floor(((y + 1) * h) / gy); j += 2)
              for (let i = Math.floor((x * 360) / gx); i < ((x + 1) * 360) / gx; i += 2) {
                const o = (j * 360 + i) * 4;
                sum += (d[o] * 0.3 + d[o + 1] * 0.59 + d[o + 2] * 0.11) / 255;
                m2++;
              }
            map.push(+(sum / m2).toFixed(3));
          }
        return {
          map,
          painted: pct(painted),
          vivid: pct(vivid),
          deep: pct(deep),
          hues: hues.map((v, i) => [i * 15, pct(v)]).filter(([, v]) => v >= 3).sort((a, b) => b[1] - a[1]),
        };
      },
      { src: "data:image/jpeg;base64," + jpeg.toString("base64"), endAt, scale },
    );
  } finally {
    await p.close();
  }
}
