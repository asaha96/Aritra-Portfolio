import * as T from "three";
import { group, Kit, Parent, pi, tau } from "./model";
import { Island } from "./places";
import { ground } from "./land";

const shell = "#f4f5ff",
  navy = "#263059",
  shadow = "#484f84",
  blue = "#486de3",
  orange = "#ff5934",
  gold = "#ffac2c",
  light = "#80faff",
  pink = "#ff68ac";
export function buildings(
  k: Kit,
  base: Parent,
  motion: Parent,
  lands: Island[],
) {
  const { box, ball, cyl, round, stick, shade, mesh } = k;
  const updates: ((t: number) => void)[] = [];
  function panel(
    p: Parent,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    angle = 0,
  ) {
    const g = group(p, x, y, z, angle);
    g.rotation.x = -0.47;
    box(g, shell, 0, 0, 0, w + 0.084, h + 0.084, 0.068);
    box(g, "#363093", 0, 0, 0.04, w, h, 0.049);
    for (let j = 1; j < 6; j++)
      box(g, "#778cff", w * (j / 6 - 0.5), 0, 0.079, 0.018, h, 0.017);
    for (let j = 1; j < 4; j++)
      box(g, "#aca5ff", 0, h * (j / 4 - 0.5), 0.079, w, 0.013, 0.017);
  }
  function mast(p: Parent, x: number, z: number, h: number) {
    const g = group(p, x, 0, z);
    cyl(g, navy, 0, h / 2, 0, 0.086, h, 0.043);
    for (let j = 0; j < 3; j++)
      box(g, shell, 0, h - 0.38 - j * 0.241, 0, 0.58 + j * 0.266, 0.077, 0.084);
    ball(g, orange, 0, h, 0, 0.124);
  }
  function pad(p: Parent, r: number, c: string) {
    cyl(p, navy, 0, 0.148, 0, r, 0.293, r, 12);
    cyl(p, c, 0, 0.301, 0, r + 0.011, 0.079, r, 12);
    cyl(p, shadow, 0, 0.37, 0, r, 0.075, r * 0.93, 12);
    for (let i = 0; i < 12; i++) {
      const edge = group(p, 0, 0.212, 0, (i * tau) / 12 + pi / 12);
      box(edge, shell, 0, 0, r * 0.968, 0.38, 0.31, 0.156);
      box(edge, light, 0, 0, r * 0.968 + 0.085, 0.223, 0.069, 0.04);
    }
  }
  function hatch(p: Parent, z: number) {
    box(p, shadow, 0, 1.012, z, 1.07, 1.423, 0.488);
    box(p, shell, 0, 1.05, z + 0.172, 1.002, 1.34, 0.298);
    box(p, navy, 0, 0.977, z + 0.337, 0.788, 1.177, 0.13);
    box(p, light, 0, 1.383, z + 0.426, 0.57, 0.086, 0.041);
    for (const s of [-1, 1])
      box(p, blue, 0.174 * s, 0.861, z + 0.414, 0.302, 0.776, 0.054);
    for (let j = 0; j < 3; j++)
      box(
        p,
        shell,
        0,
        0.33 - 0.105 * j,
        z + 0.467 + 0.149 * j,
        1.111,
        0.17,
        0.23,
      );
  }
  function home(p: Parent) {
    pad(p, 1.87, light);
    cyl(p, shell, 0, 1.083, 0, 1.51, 1.41, 1.51, 24);
    for (const [y, r, h, c] of [
      [0.606, 1.532, 0.164, orange],
      [1.319, 1.537, 0.443, navy],
      [1.71, 1.605, 0.18, orange],
      [1.86, 1.674, 0.178, shell],
    ] as const)
      cyl(p, c, 0, y, 0, r, h, r, 32);
    for (let j = 0; j < 18; j++) {
      const w = group(p, 0, 1.336, 0, (j * tau) / 18);
      box(w, light, 0, 0, 1.532, 0.389, 0.251, 0.076);
      box(w, shadow, 0, -0.492, 1.51, 0.252, 0.031, 0.072);
    }
    hatch(p, 1.449);
    round(p, "#488be0", 0, 1.96, 0, 1.37, 1.192, 1.37);
    for (let j = 0; j < 6; j++) {
      const g = group(p, 0, 1.954, 0, (j * pi) / 6);
      g.scale.y = 0.884;
      mesh(g, new T.TorusGeometry(1.37, 0.044, 6, 24, pi), shell, 0, 0, 0);
    }
    cyl(p, navy, 0, 3.141, 0, 0.32, 0.134);
    cyl(p, orange, 0, 3.227, 0, 0.263, 0.083);
    const flag = group(p, -1.497, 0, 0.21);
    cyl(flag, shell, 0, 1.87, 0, 0.052, 3.74);
    ball(flag, gold, 0, 3.78, 0, 0.093);
    box(flag, orange, -0.487, 3.27, 0, 0.964, 0.647, 0.076);
    for (const side of [-1, 1])
      box(
        flag,
        shell,
        -0.489 + 0.092 * side,
        3.29,
        0.051,
        0.086,
        0.418,
        0.035,
      ).rotation.z = side * 0.45;
    box(flag, shell, -0.489, 3.224, 0.059, 0.223, 0.068, 0.044);
    mast(p, 1.45, -0.45, 3.25);
  }
  function rocket(p: Parent) {
    pad(p, 1.61, orange);
    const g = group(p, 0, 0.38, 0, -0.16);
    cyl(g, navy, 0, 0.344, 0, 0.595, 0.619, 0.389);
    cyl(g, orange, 0, 0.74, 0, 0.571, 0.422, 0.749);
    cyl(g, shell, 0, 1.91, 0, 0.749, 1.956, 0.752, 28);
    cyl(g, orange, 0, 1.272, 0, 0.76, 0.178);
    cyl(g, shell, 0, 3.103, 0, 0.752, 0.451, 0.649, 28);
    cyl(g, orange, 0, 3.605, 0, 0.65, 0.56, 0.406, 24);
    cyl(g, orange, 0, 4.151, 0, 0.406, 0.551, 0.046, 24);
    ball(g, orange, 0, 4.411, 0, 0.058);
    for (const [c, r, z] of [
      [navy, 0.451, 0.706],
      [gold, 0.37, 0.789],
      [blue, 0.301, 0.85],
    ] as const)
      cyl(g, c, 0, 2.422, z, r, 0.148, r, 24).rotation.x = pi / 2;
    round(g, light, -0.086, 2.533, 0.931, 0.118, 0.06, 0.027).rotation.z =
      0.621;
    for (const side of [-1, 1]) {
      const fin = group(g, 0, 0, 0);
      fin.rotation.z = -side * 0.446;
      box(fin, orange, side * 0.548, 1.356, 0, 0.389, 1.692, 0.43);
      cyl(g, orange, side * 1.089, 0.604, 0, 0.274, 1.067, 0.315);
      cyl(g, navy, side * 1.089, 0.158, 0, 0.338, 0.211, 0.257);
      cyl(g, shell, side * 1.089, 1.217, 0, 0.31, 0.469, 0.236);
      cyl(g, orange, side * 1.089, 1.662, 0, 0.236, 0.436, 0.006);
      box(g, navy, side * 0.263, 1.736, 0.74, 0.21, 0.072, 0.058);
    }
    const gantry = group(p, -1.426, 0, -0.479);
    for (let i = 0; i < 5; i++) {
      const y = i * 0.63;
      for (const s of [-1, 1]) {
        box(gantry, shadow, s * 0.293, y + 0.316, 0, 0.115, 0.652, 0.157);
        stick(
          gantry,
          gold,
          [-s * 0.266, y, 0],
          [s * 0.266, y + 0.621, 0],
          0.044,
        );
      }
      box(gantry, navy, 0, y + 0.63, 0, 0.826, 0.109, 0.631);
    }
    box(gantry, shadow, 0.433, 3.219, 0, 1.67, 0.16, 0.456);
    ball(gantry, orange, -0.248, 3.435, 0, 0.123);
  }
  function observatory(p: Parent) {
    pad(p, 1.772, light);
    cyl(p, shell, 0, 1, 0, 1.432, 1.52, 1.432, 24);
    for (let j = 1; j < 12; j++) {
      const section = group(p, 0, 0, 0, (j * tau) / 12);
      box(section, navy, 0, 1.111, 1.399, 0.437, 0.786, 0.09);
      box(section, light, 0, 1.157, 1.452, 0.302, 0.497, 0.039);
      box(section, blue, 0.321, 1, 1.357, 0.119, 1.45, 0.119);
    }
    hatch(p, 1.365);
    cyl(p, blue, 0, 1.704, 0, 1.548, 0.222, 1.548, 32);
    cyl(p, gold, 0, 1.83, 0, 1.58, 0.105, 1.58, 32);
    round(p, blue, 0, 1.88, 0, 1.423, 1.46, 1.423);
    for (let j = 0; j < 8; j++) {
      const g = group(p, 0, 1.884, 0, (j * pi) / 4);
      mesh(g, new T.TorusGeometry(1.43, 0.026, 6, 16, pi), "#93abff", 0, 0, 0);
    }
    const slot = group(p, 0, 1.86, 0, -0.36);
    for (let i = -2; i <= 2; i++)
      mesh(
        slot,
        new T.TorusGeometry(1.445, 0.111, 8, 24, pi),
        Math.abs(i) === 2 ? gold : navy,
        i * 0.177,
        0,
        0,
      ).rotation.y = pi / 2;
    const scope = group(slot);
    scope.rotation.x = -0.69;
    for (const [z, r, len, col] of [
      [1.76, 0.36, 1.39, shell],
      [1.89, 0.387, 0.142, gold],
      [2.4, 0.463, 0.3, navy],
      [2.57, 0.421, 0.11, gold],
      [2.64, 0.36, 0.08, blue],
      [2.69, 0.238, 0.06, light],
    ] as const) {
      cyl(scope, col, 0, 0, z, r, len, r, 24).rotation.x = pi / 2;
    }
    mast(p, 1.48, -0.32, 3.26);
  }
  function lab(p: Parent, m: Parent) {
    pad(p, 1.39, pink);
    cyl(p, navy, 0, 1.033, 0, 0.804, 1.439);
    cyl(p, shell, 0, 1.222, 0, 0.889, 1.077);
    cyl(p, pink, 0, 1.428, 0, 0.903, 0.232);
    for (const side of [-1, 1]) {
      const g = group(p, 1.685 * side, 0, 0, -side * 0.42);
      cyl(g, navy, 0, 0.655, 0, 0.097, 1.301);
      panel(g, 0, 1.342, 0, 1.327, 1.154);
    }
    const head = group(m, 0, 1.805, 0);
    box(head, navy, 0, 0, 0, 1.54, 0.148, 1.327);
    box(head, shell, 0, 0.718, 0, 2.011, 1.342, 1.518);
    box(head, "#1c1b4e", 0, 0.704, 0.773, 1.753, 1.068, 0.099);
    for (const side of [-1, 1]) {
      box(head, blue, side * 1.034, 0.691, 0, 0.218, 0.837, 0.89);
      for (const y of [-1, 1])
        box(
          head,
          light,
          side * 0.461,
          0.703 + y * 0.149,
          0.841,
          0.095,
          0.423,
          0.048,
        ).rotation.z = -side * y * 0.798;
      cyl(head, gold, side * 0.74, 1.744, -0.306, 0.049, 0.742);
      ball(head, pink, side * 0.74, 2.132, -0.306, 0.14);
    }
    box(head, pink, 0, 0.688, 0.846, 0.085, 0.798, 0.047).rotation.z = -0.309;
    k.batch(head);
    updates.push((t) => {
      head.rotation.y = Math.sin(t * 0.94) * 0.31;
      head.position.y = 1.938 + Math.sin(t * 1.79) * 0.094;
    });
  }
  function comms(p: Parent, m: Parent) {
    pad(p, 1.49, light);
    cyl(p, shell, 0, 0.984, 0, 1.156, 1.277, 0.909, 12);
    cyl(p, "#128ca3", 0, 1.467, 0, 1.155, 0.316);
    cyl(p, navy, 0, 1.776, 0, 0.48, 0.51, 0.37);
    box(p, navy, 0, 0.976, 1.095, 1.344, 0.911, 0.245);
    box(p, orange, 0, 0.986, 1.244, 1.172, 0.749, 0.064);
    box(p, shell, 0, 0.986, 1.291, 0.994, 0.572, 0.044);
    for (const side of [-1, 1])
      stick(p, orange, [0, 0.91, 1.328], [side * 0.497, 1.27, 1.328], 0.034);
    mast(p, 1.344, -0.626, 2.9);
    const dish = group(m, 0, 1.971, 0);
    const dishLayer = group(dish);
    dishLayer.rotation.x = 0.784;
    const bowl = new T.LatheGeometry(
      [
        new T.Vector2(0.001, 0),
        new T.Vector2(0.577, 0.086),
        new T.Vector2(1.033, 0.325),
        new T.Vector2(1.489, 0.818),
        new T.Vector2(1.495, 0.921),
        new T.Vector2(1.028, 0.483),
        new T.Vector2(0.55, 0.197),
        new T.Vector2(0.001, 0.14),
      ],
      36,
    );
    mesh(dishLayer, bowl, shell, 0, 0, 0);
    mesh(
      dishLayer,
      new T.TorusGeometry(1.48, 0.081, 8, 36),
      "#13bbbd",
      0,
      0.881,
      0,
    ).rotation.x = pi / 2;
    for (let j = 0; j < 3; j++) {
      const arm = group(dishLayer, 0, 0, 0, (j * tau) / 3);
      stick(arm, shadow, [1.277, 0.7, 0], [0, 1.739, 0], 0.032);
    }
    cyl(dishLayer, navy, 0, 1.677, 0, 0.148, 0.396);
    ball(dishLayer, orange, 0, 1.986, 0, 0.193);
    k.batch(dish);
    updates.push((t) => (dish.rotation.y = -0.47 + 0.38 * Math.sin(t * 0.692)));
  }
  lands.forEach(({ x, z, angle }, i) => {
    const dz = i === 0 ? -1.24 : -0.531;
    const p = group(base, x, ground, z + dz, angle),
      m = group(motion, x, ground, z + dz, angle);
    shade(p, 0, 0.016, 0, 2.8, 2.44);
    [home, rocket, observatory, lab, comms][i](p, m);
  });
  return updates;
}
