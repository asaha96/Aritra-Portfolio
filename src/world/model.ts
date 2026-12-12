import * as T from "three";

export const pi = Math.PI,
  tau = pi * 2;
export const V = T.Vector3;
export type Parent = T.Object3D;
export function group(parent: Parent, x = 0, y = 0, z = 0, ry = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  parent.add(g);
  return g;
}
export function randomStream(seed: number) {
  return () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}

// Static pieces are combined by geometry after modeling. Keep moving parts separate.
export function kit(scene: T.Scene) {
  const cube = new T.BoxGeometry(),
    pebble = new T.DodecahedronGeometry(1),
    sphere = new T.IcosahedronGeometry(1, 1),
    smooth = new T.SphereGeometry(1, 24, 16);
  const cylinders = new Map<string, T.CylinderGeometry>();
  const paint = new Map<string, T.MeshStandardMaterial>();
  function mesh(
    parent: Parent,
    geo: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
    w = 1,
    h = 1,
    d = 1,
  ) {
    if (!paint.has(color))
      paint.set(color, new T.MeshStandardMaterial({ color, roughness: 0.88 }));
    const m = new T.Mesh(geo, paint.get(color));
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  const box = (
    p: Parent,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) => mesh(p, cube, c, x, y, z, w, h, d);
  const ball = (
    p: Parent,
    c: string,
    x: number,
    y: number,
    z: number,
    r: number,
    h = r,
    d = r,
  ) => mesh(p, sphere, c, x, y, z, r, h, d);
  const blob = (
    p: Parent,
    c: string,
    x: number,
    y: number,
    z: number,
    r: number,
    h = r,
    d = r,
  ) => mesh(p, pebble, c, x, y, z, r, h, d);
  const round = (
    p: Parent,
    c: string,
    x: number,
    y: number,
    z: number,
    r: number,
    h = r,
    d = r,
  ) => mesh(p, smooth, c, x, y, z, r, h, d);
  function cyl(
    p: Parent,
    c: string,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    top = r,
    n = 16,
  ) {
    const ratio = top / r,
      key = n + "-" + ratio;
    if (!cylinders.has(key))
      cylinders.set(key, new T.CylinderGeometry(ratio, 1, 1, n));
    return mesh(p, cylinders.get(key), c, x, y, z, r, h, r);
  }
  function stick(
    p: Parent,
    c: string,
    a: number[],
    b: number[],
    r: number,
    n = 8,
  ) {
    const u = new V(...a),
      v = new V(...b),
      center = u.clone().lerp(v, 0.5);
    const m = cyl(p, c, center.x, center.y, center.z, r, u.distanceTo(v), r, n);
    m.quaternion.setFromUnitVectors(new V(0, 1, 0), v.sub(u).normalize());
    return m;
  }
  const tile = new T.PlaneGeometry(2, 2);
  const shadeMat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 v; void main(){v=uv;
      vec4 pos=vec4(position,1.);
      #ifdef USE_INSTANCING
        pos=instanceMatrix*pos;
      #endif
      gl_Position=projectionMatrix*modelViewMatrix*pos;}`,
    fragmentShader: `varying vec2 v;void main(){float k=max(0.,1.-length(v*2.-1.));gl_FragColor=vec4(.09,.17,.16,.6*k*k);}`,
  });
  function shade(p: Parent, x: number, y: number, z: number, r: number, d = r) {
    const m = new T.Mesh(tile, shadeMat);
    m.rotation.x = -pi / 2;
    m.position.set(x, y + 0.012, z);
    m.scale.set(r, d, 1);
    p.add(m);
    return m;
  }
  function batch(root: Parent) {
    root.updateWorldMatrix(true, true);
    const inv = root.matrixWorld.clone().invert();
    const sets = new Map<T.BufferGeometry, T.Mesh[]>();
    root.traverse((m) => {
      if (!(m instanceof T.Mesh)) return;
      if (!sets.has(m.geometry)) sets.set(m.geometry, []);
      sets.get(m.geometry)!.push(m);
    });
    const mat = new T.MeshStandardMaterial({ roughness: 0.87 });

    root.clear();
    sets.forEach((items, geo) => {
      const shadow = geo === tile;
      const m = new T.InstancedMesh(geo, shadow ? shadeMat : mat, items.length);
      items.forEach((piece, i) => {
        m.setMatrixAt(
          i,
          new T.Matrix4().multiplyMatrices(inv, piece.matrixWorld),
        );
        if (!shadow) {
          const c = (piece.material as T.MeshStandardMaterial).color.clone();
          if (
            ["80faff", "8fffff", "7dfcff", "ff68ac"].includes(c.getHexString())
          )
            c.multiplyScalar(2.92);
          m.setColorAt(i, c);
        }
      });
      m.castShadow = m.receiveShadow = !shadow;
      root.add(m);
    });
  }
  function dispose() {
    const resources = new Set<{ dispose: () => void }>([
      ...paint.values(),
      shadeMat,
      cube,
      pebble,
      sphere,
      smooth,
      tile,
      ...cylinders.values(),
    ]);
    scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        resources.add(o.geometry);
        resources.add(o.material);
      }
      if (o instanceof T.InstancedMesh) resources.add(o);
      if (o instanceof T.DirectionalLight) resources.add(o.shadow);
    });
    resources.forEach((r) => r.dispose());
  }
  return { box, ball, blob, cyl, round, mesh, shade, stick, batch, dispose };
}
export type Kit = ReturnType<typeof kit>;
