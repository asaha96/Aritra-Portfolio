import * as T from "three";
import { Kit, Parent, group, pi, tau } from "./model";
import { ground } from "./land";
import { Island } from "./places";

const orange = "#ff5628",
  blue = "#1859b3",
  white = "#fffce4",
  gold = "#ffbb19",
  ink = "#222b42",
  brown = "#454070";

export function explorer(k: Kit, root: Parent) {
  const { ball, round, box, shade } = k;
  const rig = group(root, 0, ground, 1.79);
  const doll = group(rig);
  const shadow = shade(rig, 0, 0.015, 0, 0.64, 0.426);
  const legs = [-1, 1].map((side) => {
    const leg = group(doll, 0.118 * side, 0.31, 0);
    box(leg, blue, 0, -0.09, 0, 0.196, 0.239, 0.22);
    round(leg, brown, 0, -0.222, 0.043, 0.124, 0.09, 0.168);
    return leg;
  });
  round(doll, white, 0, 0.525, 0, 0.313, 0.334, 0.235);
  round(doll, orange, 0, 0.733, 0, 0.348, 0.119, 0.285);
  round(doll, brown, 0, 0.51, -0.232, 0.292, 0.311, 0.145);
  box(doll, orange, 0, 0.48, -0.329, 0.337, 0.279, 0.098);
  const head = group(doll, 0, 1.025, 0);
  round(head, white, 0, 0.038, 0, 0.529, 0.474, 0.496);
  round(head, ink, 0, 0.019, 0.217, 0.48, 0.394, 0.379);
  round(head, "#ffa323", 0, 0.027, 0.269, 0.446, 0.353, 0.375);
  round(head, "#50284a", 0, 0.075, 0.344, 0.418, 0.275, 0.32);
  round(head, "#fff5c4", -0.154, 0.192, 0.627, 0.093, 0.038, 0.022).rotation.z =
    0.516;
  for (const s of [-1, 1]) {
    ball(doll, white, s * 0.318, 0.531, 0, 0.109, 0.176, 0.139);
    ball(doll, orange, s * 0.337, 0.396, 0.049, 0.114);
    round(head, orange, s * 0.491, 0.041, 0, 0.073, 0.177, 0.18);
    round(head, white, s * 0.541, 0.041, 0, 0.046, 0.115, 0.121);
  }
  box(doll, ink, 0, 0.54, 0.227, 0.267, 0.169, 0.057);
  box(doll, blue, 0, 0.55, 0.266, 0.131, 0.062, 0.024);
  head.rotation.x = -0.33;
  const crown = group(head, 0, 0.526, 0);
  for (let j = 0; j < 7; j++) {
    const tip = group(crown, 0, 0, 0, (j * tau) / 7);
    k.cyl(tip, gold, 0, 0.085, 0.193, 0.115, 0.29, 0.011, 5);
    ball(tip, white, 0, 0.238, 0.193, 0.029);
  }
  k.cyl(crown, gold, 0, 0, 0, 0.251, 0.08);
  return { rig, doll, shadow, legs, crown };
}

export function wildlife(k: Kit, root: Parent, lands: Island[]) {
  const { ball, mesh } = k;
  const updates: ((t: number) => void)[] = [];

  const star = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.203 : 0.384;
    star[i ? "lineTo" : "moveTo"](
      Math.sin((i * pi) / 5) * r,
      Math.cos((i * pi) / 5) * r,
    );
  }
  star.closePath();
  const starGeo = new T.ExtrudeGeometry(star, {
    depth: 0.093,
    bevelSize: 0.045,
    bevelThickness: 0.053,
    bevelSegments: 2,
  });
  const stars = lands.map(({ x, z }, i) => {
    const offset = [
      [1.95, 0.92],
      [-1.36, 1.48],
      [1.64, 1.08],
      [-1.48, 1.39],
      [0.56, 1.78],
    ][i];
    const g = group(root, x + offset[0], ground + 0.72, z + offset[1]);
    const starMesh = mesh(g, starGeo, "#ffbe00", 0, 0, 0);
    starMesh.material.emissive.set("#ff9c04");
    g.rotation.x = -0.28;
    const halo = new T.Mesh(
      new T.PlaneGeometry(1.7, 1.7),
      new T.ShaderMaterial({
        blending: T.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        vertexShader: `varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 v;void main(){gl_FragColor=vec4(1.,.58,.03,.85*exp(-dot(v,v)*16.));}`,
      }),
    );
    g.add(halo);
    for (const side of [-0.072, 0.072])
      ball(g, ink, side, 0.012, 0.159, 0.023, 0.047, 0.022);
    updates.push((t) => {
      g.position.y = ground + 0.79 + 0.115 * Math.sin(t * 2.44 + i);
      g.rotation.y = Math.sin(t * 1.55 + i) * 0.66;
    });
    return g;
  });
  return { updates, stars };
}
