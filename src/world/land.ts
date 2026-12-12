import * as T from "three";
import { group, Kit, Parent, pi, randomStream, tau } from "./model";
import { Island } from "./places";

export const ground = 1.1;
const alloy = "#3a416c",
  edge = "#818fb9";
export function landscape(k: Kit, root: Parent, lands: Island[]) {
  const { box, blob, cyl, shade, mesh } = k;
  const rand = randomStream(744);
  const pick = (a: string[]) => a[Math.floor(rand() * a.length)];
  function outline(a: number, id: number) {
    return (
      1 +
      0.056 * Math.sin(5 * a + id) +
      0.044 * Math.cos(3 * a - id) +
      0.025 * Math.cos(9 * a)
    );
  }
  function rim(
    p: Parent,
    id: number,
    r: number,
    color: string,
    y0: number,
    y1: number,
    lo: number,
    hi: number,
    cap = false,
  ) {
    const vertices: number[] = [];
    function point(i: number, y: number, s: number) {
      const a = (tau * i) / 48;
      const radius = r * s * outline(a, id);
      return [radius * Math.cos(a), y, radius * Math.sin(a)];
    }
    for (let i = 0; i < 48; i++) {
      const a = point(i, y0, lo),
        b = point(i + 1, y0, lo),
        c = point(i + 1, y1, hi),
        d = point(i, y1, hi);
      vertices.push(...a, ...d, ...b, ...b, ...d, ...c);
      if (cap) vertices.push(0, y1, 0, ...c, ...d);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    geo.computeVertexNormals();
    mesh(p, geo, color, 0, 0, 0);
  }
  function crystal(p: Parent, x: number, z: number, s: number, glow: string) {
    const g = group(p, x, 0, z, rand() * tau);
    g.scale.setScalar(s);
    shade(g, 0, 0, 0, 0.92);
    for (let j = -1; j <= 1; j++) {
      const stem = group(g, j * 0.125, 0, 0.12 * j);
      stem.rotation.z = -j * 0.39;
      stem.scale.setScalar(j === 0 ? 1.34 : 0.72);
      cyl(stem, glow, 0, 0.49, 0, 0.159, 0.99, 0.204, 5);
      cyl(stem, "#e4ffff", 0, 1.141, 0, 0.205, 0.321, 0.002, 5);
    }
  }
  const biomes = [
    ["#aaa2db", "#7469ba", "#5adeff", "#595390"],
    ["#ed8877", "#ae4c66", "#ffb143", "#8f4256"],
    ["#5ebbd6", "#5177b0", "#5bfafa", "#336498"],
    ["#cd81e4", "#9758ca", "#ff77d0", "#8444b0"],
    ["#74d6bb", "#438da5", "#80ffba", "#247888"],
  ];
  lands.forEach(({ x, z, r }, id) => {
    const p = group(root, x, ground, z);
    const [top, wall, glow, stone] = biomes[id];
    rim(p, id, r, top, -0.225, 0, 0.899, 0.824, true);
    rim(p, id, r, wall, -0.45, -0.225, 0.907, 0.899);
    rim(p, id, r, stone, -0.82, -0.45, 0.872, 0.907);
    rim(p, id, r, "#353359", -1.55, -0.82, 0.663, 0.872);
    rim(p, id, r, "#262444", -2.4, -1.55, 0.195, 0.663);
    const paths = id
      ? [Math.atan2(-z, -x)]
      : lands.slice(1).map((o) => Math.atan2(o.z, o.x));
    for (const a of paths) {
      const lane = group(p, 0, 0, 0, -a);
      for (let j = 0; j < 5; j++) {
        const u = (j + 1) * r * 0.146;
        box(lane, edge, u, 0.023, 0, 0.47, 0.053, 1.04);
        for (const sign of [-1, 1])
          box(lane, "#cdefff", u, 0.054, 0.413 * sign, 0.29, 0.016, 0.045);
      }
    }
    for (let j = 0; j < 29; j++) {
      const a = (tau * j) / 29;
      const rad = r * outline(a, id) * 0.763;
      const u = Math.cos(a) * rad,
        v = Math.sin(a) * rad;
      const size = 0.37 + rand() * 0.517;
      blob(
        p,
        pick([stone, "#454074", "#443369", "#49447b"]),
        u,
        -1.05,
        v,
        size,
        0.54 + rand() * 0.592,
        size,
      ).rotation.y = rand() * 3;
      if (j % 3 === 0)
        blob(
          p,
          pick(["#534680", "#282449", stone]),
          u * 0.578,
          -1.79,
          v * 0.578,
          size * 1.3,
          rand() + 0.45,
          size * 1.2,
        );
      if (j % 4 === 0)
        blob(p, glow, u * 1.133, -0.839, v * 1.133, 0.158, 0.21, 0.16);
      if (j % 3 === 0) {
        const d = 1.28 + rand() * 0.281;
        blob(
          p,
          pick([stone, "#625385", "#383865"]),
          d * u,
          -1.64 - rand() * 1.83,
          d * v,
          0.18 + rand() * 0.251,
          0.14 + rand() * 0.23,
          0.29,
        ).rotation.x = a;
      }
    }
    for (let j = 0; j < 66; j++) {
      const a = (tau * j) / 66,
        dist = r * (0.53 + rand() * 0.25) * outline(a, id);
      const tx = dist * Math.cos(a),
        tz = dist * Math.sin(a);
      if (
        paths.some(
          (b) => Math.cos(a - b) > 0 && Math.abs(Math.sin(a - b) * dist) < 0.87,
        )
      )
        continue;
      if (j % 8 === 0 && (tz < 0.47 || Math.abs(tx) > 1.992)) {
        crystal(p, tx, tz, 0.57 + rand() * 0.615, glow);
      } else if (j % 9 === 0) {
        const size = 0.16 + rand() * 0.24;
        cyl(p, wall, tx, 0.02, tz, size, 0.068, size * 0.9, 10);
        cyl(p, stone, tx, 0.058, tz, size * 0.739, 0.018, size * 0.739, 10);
      } else if (j % 3 === 0) {
        const s = 0.085 + rand() * 0.227;
        blob(
          p,
          pick([wall, stone, top]),
          tx,
          0.022,
          tz,
          s,
          0.825 * s,
          s * 1.12,
        ).rotation.y = a;
        shade(p, tx, 0, tz, s * 1.66);
      } else
        blob(
          p,
          pick([wall, wall, top]),
          tx,
          0.003,
          tz,
          0.048 + rand() * 0.11,
          0.007,
          0.079 + rand() * 0.06,
        );
    }
    if (!id) return;
    const a = Math.atan2(x, z),
      distance = Math.hypot(x, z),
      start = lands[0].r * 0.74,
      end = distance - r * 0.73;
    const g = group(root, 0, ground, 0, a);
    const planks = Math.ceil((end - start) / 0.48);
    for (let j = 0; j < planks; j++) {
      const t = (j + 0.5) / planks,
        zz = start + t * (end - start),
        yy = -0.18 * Math.sin(pi * t);
      box(
        g,
        alloy,
        0,
        yy - 0.119,
        zz,
        1.23,
        0.22,
        ((end - start) / planks) * 1.01,
      );
      box(
        g,
        edge,
        0,
        yy - 0.01,
        zz,
        1.039,
        0.066,
        ((end - start) / planks) * 0.84,
      );
      for (const side of [-0.55, 0.55]) {
        box(
          g,
          "#7dfcff",
          side,
          yy + 0.04,
          zz,
          0.062,
          0.047,
          ((end - start) / planks) * 1.01,
        );
        if (j % 4 === 0 || j === planks - 1) {
          box(g, alloy, side, yy + 0.163, zz, 0.151, 0.62, 0.153);
          box(g, "#8fffff", side, yy + 0.481, zz, 0.173, 0.101, 0.17);
        }
      }
    }
  });
}
