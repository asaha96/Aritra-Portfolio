import * as T from "three";
import { group, kit, V, pi } from "./model";
import { islands } from "./places";
import { universe } from "./space";
import { ground, landscape } from "./land";
import { buildings } from "./buildings";
import { explorer, wildlife } from "./life";

type Events = {
  open: (index: number) => void;
  collect: (index: number) => void;
  near: (index: number) => void;
  fail: () => void;
};
export function createGame(
  canvas: HTMLCanvasElement,
  pins: HTMLElement[],
  tall: boolean,
  events: Events,
) {
  const touch = matchMedia("(pointer: coarse)").matches;
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: touch ? "default" : "high-performance",
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 140);
  const sun = new T.DirectionalLight("#ffe2ed", 2.56),
    sky = new T.HemisphereLight("#c1d6ff", "#a084fb", 1.6);
  sun.position.set(-14, 24, 8);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -20,
    right: 20,
    bottom: -19,
    top: 19,
    near: 0.5,
    far: 65,
  });
  const shadowSize = touch ? 1024 : 2048;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  sun.shadow.normalBias = 0.027;
  sun.shadow.bias = -0.00033;
  sun.shadow.radius = 3;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const rimLight = new T.DirectionalLight("#b496ff", 3.3);
  rimLight.position.set(5, 4, -12);
  scene.add(sun, sky, rimLight);
  const lands = islands(tall);
  const k = kit(scene),
    base = group(scene),
    motion = group(scene);
  const space = universe(k, scene, tall);
  landscape(k, base, lands);
  const buildingUpdates = buildings(k, base, motion, lands);
  k.batch(base);
  const player = explorer(k, motion);
  const { stars, updates } = wildlife(k, motion, lands);
  updates.push(...buildingUpdates);
  const feet = player.rig.position;
  const center = lands.map((l) => new V(l.x, ground, l.z));
  const anchors = lands.map(
    (l, i) => new V(l.x, ground + l.h + 0.38, l.z - (i === 0 ? 1.26 : 0.53)),
  );
  let reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const keys = new Set<string>(),
    pointers = new Map<number, T.Vector2>();
  const ray = new T.Raycaster(),
    floor = new T.Plane(new V(0, 1, 0), -ground);
  let w = 0,
    h = 0,
    span = 1,
    scale = 1,
    zoom = 1,
    yaw = 0,
    angle = 0,
    tilt = tall ? 0.79 : 0.626;
  let lastPaused = false,
    current = -1,
    near = -1,
    drag = false,
    pinch = 0,
    walking = false;
  let route: T.Vector3[] = [],
    time = 0,
    stride = 0,
    jump = 0,
    last = 0,
    frame = 0;
  const target = new V(),
    focus = new V();
  const ctrl = new AbortController();
  const on = (el: EventTarget, name: string, fn: EventListener) =>
    el.addEventListener(name, fn, { signal: ctrl.signal });
  const container = canvas.parentElement!;
  const header = container.querySelector("header")!;
  const identity = header.querySelector(".identity")!;
  const actions = header.querySelector(".actions")!;
  let topControls: DOMRect[] = [];
  let labels: { width: number; height: number }[] = [];
  let compact = false;
  function measureControls() {
    lastPaused = false;
    topControls = [
      identity.getBoundingClientRect(),
      actions.getBoundingClientRect(),
    ];
    labels = pins.map((pin) => ({
      width: pin.offsetWidth,
      height: pin.offsetHeight,
    }));
    // Frame the entire map between the controls on shorter phones.
    const head = header.getBoundingClientRect().bottom;
    const bottom =
      container.querySelector("footer")?.getBoundingClientRect().top ?? h - 60;
    const room = Math.max(h * 0.54, bottom - head - 54);
    span = tall
      ? Math.max(33.5, (17.9 * h) / w, (27.7 * h) / room)
      : Math.max(20.45, (29.7 * h) / w);
    const unit = h / span;
    compact = w <= 760 || h <= 510;
    const enlarge = compact ? T.MathUtils.clamp(30 / unit, 1, 1.42) : 1;
    player.rig.scale.setScalar(enlarge);
    stars.forEach((star) => star.scale.setScalar(enlarge));
  }
  function resize() {
    lastPaused = false;
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    // Cap the fragment workload on high-density screens.
    const ratio = touch ? Math.min(1.75, Math.sqrt(1150000 / (w * h))) : 1.65;
    renderer.setPixelRatio(Math.min(devicePixelRatio, Math.max(1, ratio)));
    renderer.setSize(w, h, false);
    space.uniforms.aspect.value = w / h;
    measureControls();
  }
  const sizes = new ResizeObserver(measureControls);
  [header, identity, actions, ...pins].forEach((node) => sizes.observe(node));
  function cameraStep(d: number) {
    angle += (yaw - angle) * d;
    const active = current >= 0;
    const detail = active && !compact;
    const mag = detail ? Math.max(1.7, span / 10.1) : zoom;
    scale += (mag - scale) * d;
    const follow = T.MathUtils.clamp((scale - 1) * 1.88, 0, 1);
    target.set(0, tall ? 2.18 : 2.15, 0);
    if (detail) {
      target.copy(center[current]);
      target.y += 1.02;
      const shift = (Math.min(w * 0.455, 535) * span) / (2 * h * mag);
      target.x += Math.cos(angle) * shift;
      target.z -= Math.sin(angle) * shift;
    } else {
      target.lerp(feet, follow);
      target.y += follow * 0.62;
    }
    focus.lerp(target, d);
    const height = span / scale / 2;
    camera.left = -(camera.right = (height * w) / h);
    camera.bottom = -(camera.top = height);
    camera.position
      .set(
        Math.cos(tilt) * Math.sin(angle),
        Math.sin(tilt),
        Math.cos(tilt) * Math.cos(angle),
      )
      .multiplyScalar(60)
      .add(focus);
    camera.lookAt(focus);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    space.gasGiant.update(time, angle, tilt);
    space.backdrop.quaternion.copy(camera.quaternion);
    space.backdrop.position.copy(focus);
    const parallaxX = Math.sin(angle) * 2.31 + focus.x * 0.128;
    const parallaxY = (tilt - 0.626) * 3 - focus.z * 0.12;
    space.uniforms.shift.value.set(parallaxX * 0.023, parallaxY * 0.023);
    space.backdrop.translateX(-parallaxX);
    space.backdrop.translateY(-parallaxY);
    space.backdrop.scale.setScalar(
      Math.min(1.25, span / (tall ? 37 : 20)) / Math.pow(scale, 0.78),
    );
    if (!active) {
      const occupied: number[][] = [];
      anchors.forEach((p, i) => {
        const a = p.clone().project(camera);
        let x = ((a.x + 1) * w) / 2,
          y = ((1 - a.y) * h) / 2;
        const size = labels[i].width / 2;
        const visible = x >= -15 && x <= w + 15 && y >= -80 && y < h - 26;
        x = Math.max(size + 6, Math.min(w - size - 6, x));
        const labelHeight = labels[i].height;
        // On short, wide screens the front labels would cover the stars
        // on the rear islands. Use the space alongside the front pair.
        const short = h <= 510 && w > h;
        let edge = "";
        if (short && i && y > h * 0.36 && Math.abs(x - w / 2) > w * 0.14) {
          const side = x < w / 2 ? -1 : 1;
          const offset = (h / span) * scale;
          const sideX = x + side * (size + offset * 2.05);
          if (sideX > size + 6 && sideX < w - size - 6) {
            edge = side < 0 ? "left" : "right";
            x = sideX;
            y += offset * 2.15 + labelHeight / 2;
          }
        }
        if (pins[i].dataset.edge !== edge) pins[i].dataset.edge = edge;
        if (tall && w < 380 && y < h * 0.26 && i) {
          const gap = Math.min(w / 2 - size - 6, size + 32);
          x = x < w / 2 ? Math.min(x, w / 2 - gap) : Math.max(x, w / 2 + gap);
        }
        y = Math.max(y, labelHeight + 5);
        for (const rect of topControls) {
          if (x - size >= rect.right + 6 || x + size <= rect.left - 6) continue;
          const aligned =
            x < w / 2 ? rect.right + size + 6 : rect.left - size - 6;
          if (
            short &&
            y < rect.bottom + labelHeight + 6 &&
            Math.abs(aligned - x) < size * 0.9
          )
            x = aligned;
          else y = Math.max(y, rect.bottom + labelHeight + 6);
        }
        if (visible) {
          for (let pass = 0; pass < 5; pass++) {
            if (
              !occupied.some(
                ([xx, yy, s]) =>
                  Math.abs(x - xx) < size + s + 5 && Math.abs(y - yy) < 50,
              )
            )
              break;
            y += 51;
          }
          occupied.push([x, y, size]);
        }
        pins[i].style.visibility = visible ? "visible" : "hidden";
        pins[i].style.transform =
          "translate3d(" +
          Math.round(x - size) +
          "px," +
          Math.round(y - labelHeight) +
          "px,0)";
      });
    }
  }
  // Project onto the nearest island or bridge. The bridge index also identifies
  // which spoke to follow when a player chooses a different destination.
  const buildingsAt = center.map((v, i) =>
    v.clone().add(new V(0, 0, i ? -0.531 : -1.24)),
  );
  const radii = [1.86, 1.59, 1.78, 1.47, 1.53];
  function walkable(p: T.Vector3) {
    let best = Infinity,
      spot = new V(),
      region = 0;
    function test(v: T.Vector3, id: number) {
      const dist = Math.hypot(p.x - v.x, p.z - v.z);
      if (dist < best) {
        spot = v;
        best = dist;
        region = id;
      }
    }
    center.forEach((c, i) => {
      const dir = p.clone().sub(c);
      dir.y = 0;
      test(dir.clampLength(0, lands[i].r * 0.724).add(c), i);
      if (!i) return;
      const road = c.clone().setY(0),
        len = road.length();
      road.normalize();
      const u = T.MathUtils.clamp(p.dot(road), 0, len);
      const edge = road.clone().multiplyScalar(u);
      const offset = p.clone().setY(0).sub(edge).clampLength(0, 0.44);
      const v = T.MathUtils.clamp(
        (u - lands[0].r * 0.74) / (len - lands[i].r * 0.73 - lands[0].r * 0.74),
        0,
        1,
      );
      test(edge.add(offset).setY(ground - 0.18 * Math.sin(pi * v)), i);
    });
    const hub = buildingsAt[region];
    const delta = spot.clone().sub(hub);
    if (delta.length() < radii[region])
      spot
        .copy(hub)
        .add(
          delta.lengthSq()
            ? delta.setLength(radii[region])
            : new V(0, 0, radii[region]),
        );
    return { spot, region, best };
  }
  // The explorer spawns at About. Entering a new station arms the panel
  // once, and walking back out past the bridge posts re-arms it.
  let occupied = 0;
  let destination: number | null = null;
  let starTarget = -1;
  function updateStation() {
    if (
      occupied >= 0 &&
      feet.distanceTo(center[occupied]) > lands[occupied].r * 0.93
    )
      occupied = -1;

    const idx = center.findIndex(
      (c, i) => feet.distanceTo(c) <= lands[i].r * 0.79,
    );
    if (idx !== near) {
      near = idx;
      events.near(idx);
    }
    if (idx < 0 || idx === occupied) return;
    if (idx === starTarget && stars[idx].visible && route.length) return;
    occupied = idx;
    // Keep the central hub clear when crossing between islands.
    if (idx === 0) return;
    if (
      current < 0 &&
      (destination === null || destination === idx) &&
      !document.querySelector("dialog[open]")
    ) {
      events.open(idx);
    }
  }

  // Waypoints around the landing pads keep the explorer on the visible paths.
  function travel(dest: T.Vector3, collectFirst = false) {
    const a = walkable(feet),
      b = walkable(dest);
    route = [];
    // Ignore transit through the hub and trips started by a section link.
    destination = current >= 0 ? -1 : b.region;
    starTarget = collectFirst ? b.region : -1;
    function around(i: number, to: T.Vector3) {
      const from = route.at(-1) ?? feet,
        hub = buildingsAt[i];
      const closest = new T.Line3(from, to).closestPointToPoint(
        hub,
        true,
        new V(),
      );
      if (closest.distanceTo(hub) < radii[i]) {
        const start = Math.atan2(from.z - hub.z, from.x - hub.x);
        const end = Math.atan2(to.z - hub.z, to.x - hub.x);
        const arc = Math.atan2(Math.sin(end - start), Math.cos(end - start));
        const steps = Math.ceil(Math.abs(arc) / 0.37);
        for (let j = 1; j < steps; j++) {
          const angle = start + (arc * j) / steps;
          route.push(
            hub
              .clone()
              .add(
                new V(Math.cos(angle), 0, Math.sin(angle)).multiplyScalar(
                  radii[i] + 0.062,
                ),
              ),
          );
        }
      }
      route.push(to);
    }
    function ends(i: number) {
      const u = center[i].clone().setY(0).normalize();
      return [
        center[0].clone().addScaledVector(u, lands[0].r * 0.702),
        center[i].clone().addScaledVector(u, -lands[i].r * 0.702),
      ];
    }
    if (a.region === b.region) around(a.region, b.spot);
    else {
      if (a.region) {
        const [start, end] = ends(a.region);
        if (feet.distanceTo(center[a.region]) < lands[a.region].r * 0.73)
          around(a.region, end);
        route.push(start);
      }
      if (b.region) {
        const [start, end] = ends(b.region);
        around(0, start);
        if (b.spot.distanceTo(center[b.region]) < lands[b.region].r * 0.73) {
          route.push(end);
          around(b.region, b.spot);
        } else route.push(b.spot);
      } else around(0, b.spot);
    }
    walking = true;
  }
  function enter(index: number) {
    lastPaused = false;
    if (current === index) return;
    current = index;
    keys.clear();
    pointers.clear();
    if (index >= 0) {
      yaw = Math.round(yaw / (pi * 2)) * pi * 2;
      const arrival = center[index].clone();
      arrival.z += index === 0 ? 1.18 : 1.49;
      if (reduce) {
        route = [];
        feet.copy(arrival);
        walking = true;
      } else travel(arrival);
    }
  }
  function move(dt: number) {
    const key = (a: string, b: string) => Number(keys.has(a) || keys.has(b));
    let dir = new V(
      key("KeyD", "ArrowRight") - key("KeyA", "ArrowLeft"),
      0,
      key("KeyS", "ArrowDown") - key("KeyW", "ArrowUp"),
    );
    let speed = 5.45;
    const manual = dir.lengthSq() > 0;
    if (manual) {
      destination = null;
      starTarget = -1;
      route = [];
      walking = true;
      dir.applyAxisAngle(new V(0, 1, 0), angle);
    } else if (route.length) {
      dir = route[0].clone().sub(feet).setY(0);
      speed = Math.min(current >= 0 ? 12 : 7.4, dir.length() / dt);
      if (dir.length() < 0.08) route.shift();
    }
    const moving = dir.lengthSq() > 0.001;
    if (moving) {
      const next = walkable(
        dir
          .normalize()
          .multiplyScalar(dt * speed)
          .add(feet),
      ).spot;
      const dx = next.x - feet.x,
        dz = next.z - feet.z;
      const distance = Math.hypot(dx, dz);
      if (distance > 0.0001) {
        player.doll.rotation.y = Math.atan2(dx, dz);
        stride += distance * 3.55;
      } else if (!manual) route.shift();
      feet.copy(next);
    } else if (current >= 0) player.doll.rotation.y = 0;
    if (jump > 0) jump = Math.max(0, jump - dt);
    player.doll.position.y =
      (moving
        ? Math.abs(Math.sin(stride)) * 0.104
        : Math.sin(time * 3) * 0.026) +
      Math.sin((jump * pi) / 0.58) * 0.99;
    player.shadow.visible = jump < 0.38;
    player.legs.forEach(
      (leg, i) =>
        (leg.rotation.x = moving ? Math.sin(stride + i * pi) * 0.74 : 0),
    );
    if (walking) {
      stars.forEach((s, i) => {
        if (
          s.visible &&
          Math.hypot(feet.x - s.position.x, feet.z - s.position.z) < 0.76
        ) {
          s.visible = false;
          events.collect(i);
        }
      });
      updateStation();
    }
  }

  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    if (document.hidden) return;
    const idle = !pointers.size && !keys.size && !route.length && !jump;
    if (touch && idle && last) {
      // Keep controls responsive while moving. Spend fewer frames on ambient
      // animation and stop drawing behind an opaque reading panel.
      if (compact && container.classList.contains("reading") && lastPaused)
        return;
      if (!reduce && now - last < 1000 / 30 - 1) return;
    }
    const dt = Math.max(0.001, Math.min(0.05, (now - last) * 0.001));
    last = now;
    if (!reduce) time += dt;
    if (reduce && !keys.size && !route.length && !jump && lastPaused) return;
    lastPaused =
      reduce ||
      (touch && compact && idle && container.classList.contains("reading"));
    const d = reduce ? 1 : 1 - Math.exp(-7.6 * dt);
    space.uniforms.time.value = time;
    updates.forEach((update) => update(time));
    move(dt);
    cameraStep(d);
    renderer.render(scene, camera);
  }
  function hit(e: PointerEvent) {
    const mouse = new T.Vector2(
      (e.clientX / w) * 2 - 1,
      1 - (e.clientY / h) * 2,
    );
    ray.setFromCamera(mouse, camera);
    const star = stars.findIndex((s) => {
      const pt = s.position.clone().project(camera);
      return (
        s.visible &&
        Math.hypot(((pt.x - mouse.x) * w) / 2, ((pt.y - mouse.y) * h) / 2) <
          Math.max(
            e.pointerType === "touch" ? 23 : 17,
            (h / span) * scale * s.scale.x * 0.52,
          )
      );
    });
    if (star >= 0) return { star };
    const poi = center.findIndex((c, i) => {
      const b = new T.Box3().setFromCenterAndSize(
        c.clone().add(new V(0, lands[i].h * 0.45, i ? -0.53 : -1.24)),
        new V(2.77, lands[i].h * 0.92, 2.33),
      );
      return ray.ray.intersectsBox(b);
    });
    if (poi >= 0) return { poi };
    const pos = ray.ray.intersectPlane(floor, new V());
    if (pos && walkable(pos).best < 1) return { pos };
    if (ray.intersectObject(space.gasGiant.body, false).length)
      return { planet: true };
    return {};
  }
  let spinning = false;
  const changeZoom = (factor: number) => {
    lastPaused = false;
    zoom = T.MathUtils.clamp(zoom * factor, 0.77, 2.9);
  };
  const pinchDist = () => {
    const [a, b] = [...pointers.values()];
    return a.distanceTo(b);
  };
  on(canvas, "pointerdown", (e: PointerEvent) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, new T.Vector2(e.clientX, e.clientY));
    drag = pointers.size > 1;
    spinning = !drag && !!hit(e).planet;
    if (drag) pinch = pinchDist();
  });
  on(canvas, "pointermove", (e: PointerEvent) => {
    const p = pointers.get(e.pointerId);
    if (!p) {
      const target = hit(e);
      canvas.style.cursor = target.planet
        ? "ew-resize"
        : Object.keys(target).length
          ? "pointer"
          : "grab";
      return;
    }
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y;
    if (!drag && Math.hypot(dx, dy) < (e.pointerType === "touch" ? 9 : 5))
      return;
    lastPaused = false;
    drag = true;
    p.set(e.clientX, e.clientY);
    canvas.style.cursor = "grabbing";
    if (pointers.size >= 2) {
      const d = pinchDist();
      if (pinch > 0) changeZoom(d / pinch);
      pinch = d;
    } else if (spinning) {
      const radius =
        ((space.gasGiant.size * space.backdrop.scale.x * h) / span) * scale;
      space.gasGiant.spin(dx / radius, dy / radius);
    } else {
      yaw -= dx * 0.006;
      tilt = T.MathUtils.clamp(tilt + dy * 0.003, 0.42, 1.14);
    }
  });
  on(canvas, "pointerup", (e: PointerEvent) => {
    if (!pointers.delete(e.pointerId) || drag) return;
    if (spinning) {
      lastPaused = false;
      space.gasGiant.spin(0.65, 0);
      return;
    }
    canvas.focus({ preventScroll: true });
    const { star, poi, pos } = hit(e);
    if (star != null) travel(stars[star].position, true);
    else if (poi != null) events.open(poi);
    else if (pos) travel(pos);
  });
  on(canvas, "pointercancel", () => pointers.clear());
  on(canvas, "wheel", (e: WheelEvent) => {
    e.preventDefault();
    changeZoom(Math.exp(-e.deltaY * 0.00148));
  });
  on(window, "keydown", (e: KeyboardEvent) => {
    if (
      current >= 0 ||
      e.altKey ||
      e.metaKey ||
      e.ctrlKey ||
      document.querySelector("dialog[open]")
    )
      return;
    if (e.code === "KeyE" && near !== -1) events.open(near);
    if (
      e.code === "Space" &&
      !(e.target instanceof HTMLButtonElement) &&
      jump === 0
    ) {
      jump = 0.58;
      e.preventDefault();
    }
    if (/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code)) {
      keys.add(e.code);
      e.preventDefault();
    }
  });
  on(window, "keyup", (e: KeyboardEvent) => keys.delete(e.code));
  on(window, "blur", () => keys.clear());
  on(window, "resize", resize);
  on(canvas, "webglcontextlost", events.fail);
  resize();
  cameraStep(1);
  draw(performance.now());
  return {
    enter,
    changeZoom,
    pause(value: boolean) {
      reduce = value;
      lastPaused = false;
    },
    reset() {
      lastPaused = false;
      zoom = 1;
      yaw = Math.round(yaw / (pi * 2)) * pi * 2;
      tilt = tall ? 0.79 : 0.626;
    },
    configure(mask: number) {
      lastPaused = false;
      stars.forEach((s, i) => (s.visible = !(mask & (1 << i))));
      player.crown.visible = mask === 31;
    },
    dispose() {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      ctrl.abort();
      k.dispose();
      renderer.dispose();
    },
  };
}
