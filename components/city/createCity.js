import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/**
 * The home page city: a tiny Cambridge with a giant black cat in it.
 *
 * Plain three.js, kept separate from React. `City.tsx` draws the words around it
 * and passes in the elements that have to follow the map on screen.
 *
 * @param {object} options
 * @param {HTMLElement} options.host element the canvas is added to
 * @param {HTMLElement} options.foot the hint, kept right under the map
 * @param {HTMLElement} options.door the glowing link, kept above its house
 * @param {(state: "ready" | "napping" | "away") => void} options.onHint
 * @param {(door: { words: string, href: string } | null) => void} options.onDoor
 * @param {boolean} options.dark whether the page starts out dark
 * @param {(dark: boolean) => void} options.onLights the cat has pulled the lamp string
 * @returns {{ setSound: (on: boolean) => void, pullLamp: () => void, dispose: () => void }}
 */
export function createCity({ host, foot, door, onHint, onDoor, dark, onLights }) {
  const listeners = new AbortController(),
    { signal } = listeners;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const C = {
    cream: 0xfff3e4,
    blush: 0xf6cdd3,
    rose: 0xe59bb0,
    berry: 0xb8456c,
    wine: 0x7d2a47,
    sage: 0xb4c5a0,
    moss: 0x7f9669,
    grass: 0xc3d4ae,
    water: 0xbfdcd6,
    path: 0xf7e6dc,
    cat: 0x211b1f,
    coffee: 0xb98560,
  };

  // ---------- scene ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 1, 100);
  camera.position.set(7, 12, 21);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.4, 0);
  controls.enableZoom = controls.enablePan = false;
  controls.enableDamping = true;
  controls.minPolarAngle = 0.65;
  controls.maxPolarAngle = 1.3;

  const sky = new THREE.HemisphereLight(0xfffaf5, 0xf3cfd6, 1.75);
  scene.add(sky);
  const sun = new THREE.DirectionalLight(0xfff4ea, 1.9);
  sun.position.set(-7, 13, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -11,
    right: 14,
    top: 11,
    bottom: -14,
    near: 1,
    far: 40,
  });
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 5;
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0xffb3c9, 1.6);
  rim.position.set(6, 5, -9);
  scene.add(rim);

  const mats = {};
  const mat = (c) =>
    (mats[c] ??= new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 }));
  function mesh(geo, color, x = 0, y = 0, z = 0, parent = scene) {
    const m = new THREE.Mesh(geo, color.isMaterial ? color : mat(color));
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  const box = (w, h, d, r = 0.06) =>
    new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
  const ball = (r) => new THREE.SphereGeometry(r, 28, 20);
  const tube = (a, b, h, n = 28) => new THREE.CylinderGeometry(a, b, h, n);

  // ---------- the lamp: hangs over the middle of the map. The cat pulls its string to switch day and night ----------
  const LAMP = new THREE.Vector3(0.75, 5.75, -0.55), // the bottom rim of the shade
    STRING = 1.3,
    CEILING = 7; // it swings from this far above the rim
  const lamp = new THREE.Group();
  lamp.position.copy(LAMP);
  lamp.position.y += CEILING;
  scene.add(lamp);
  const inLamp = (geo, color, y) => {
    const m = mesh(geo, color, 0, y - CEILING, 0, lamp);
    m.castShadow = m.receiveShadow = false;
    return m;
  };
  const lit = (color, emissive) =>
    new THREE.MeshStandardMaterial({
      color,
      emissive,
      emissiveIntensity: 0,
      roughness: 0.6,
    });
  const lining = lit(C.cream, 0xffc873),
    bulb = lit(0xfffaf2, 0xffe3a6);
  lining.side = THREE.BackSide;

  // the shade: patchwork panels with a scalloped hem, piped along the edges and stitched at the seams
  const PANELS = 12,
    patches = [0xdb93a0, C.berry, 0xeba9bf, C.wine, 0x85875a, 0xcb4f7c].map((c) =>
      lit(c, c),
    );
  const onShade = (panel, u, v, out = 1) => {
    // u goes across one panel, v from the top (0) to the hem (1)
    const a = ((panel + u) / PANELS) * Math.PI * 2,
      r = (0.5 + 0.46 * v) * out;
    return new THREE.Vector3(
      Math.sin(a) * r,
      1 - v - 0.1 * Math.sin(u * Math.PI) * v ** 3,
      Math.cos(a) * r,
    );
  };
  for (let i = 0; i < PANELS; i++) {
    const panel = new THREE.PlaneGeometry(1, 1, 8, 8),
      { position, uv } = panel.attributes;
    for (let k = 0; k < position.count; k++)
      position.setXYZ(k, ...onShade(i, uv.getX(k), 1 - uv.getY(k)));
    panel.computeVertexNormals();
    inLamp(panel, patches[i % patches.length], 0);
    inLamp(panel.clone().scale(0.97, 0.99, 0.97), lining, 0);
    for (let k = 0; k < 9; k++) {
      const stitch = new THREE.LineCurve3(
        onShade(i, 0, (k + 0.2) / 9, 1.008),
        onShade(i, 0, (k + 0.75) / 9, 1.008),
      );
      inLamp(new THREE.TubeGeometry(stitch, 1, 0.011, 5), C.cream, 0);
    }
  }
  const hem = Array.from({ length: PANELS * 8 }, (_, k) =>
    onShade(Math.floor(k / 8), (k % 8) / 8, 1),
  );
  inLamp(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hem, true), 288, 0.026, 7, true),
    C.berry,
    0,
  );
  inLamp(new THREE.TorusGeometry(0.5, 0.04, 10, 40).rotateX(Math.PI / 2), C.berry, 1);
  inLamp(tube(0.48, 0.48, 0.02), C.wine, 1);
  inLamp(tube(0.06, 0.09, 0.12), C.wine, 1.06);
  inLamp(ball(0.2), bulb, 0.14);
  // two cords: a long one that runs off the top of the page, and a short one that fades out,
  // for small screens where the words are up there
  const twist = (length) => {
    // slanted stripes, so it looks like two strands wound together
    const c = document.createElement("canvas");
    c.width = c.height = 32;
    const g = c.getContext("2d"),
      px = g.createImageData(32, 32);
    for (let i = 0; i < 1024; i++) {
      const [r, gr, b] =
        ((i % 32) + (i >> 5)) % 32 < 16 ? [184, 69, 108] : [229, 155, 176];
      px.data.set([r, gr, b, 255], i * 4);
    }
    g.putImageData(px, 0, 0);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(1, length / 0.22);
    return map;
  };
  const longCord = inLamp(
    tube(0.035, 0.035, 40, 8),
    new THREE.MeshStandardMaterial({ map: twist(40), roughness: 0.85 }),
    21.1,
  );
  const shortCord = inLamp(
    tube(0.035, 0.035, 1.3, 8),
    new THREE.MeshBasicMaterial({
      map: twist(1.3),
      vertexColors: true,
      transparent: true,
    }),
    1.75,
  );
  {
    const at = shortCord.geometry.attributes.position,
      rgba = [];
    for (let i = 0; i < at.count; i++) rgba.push(1, 1, 1, at.getY(i) > 0 ? 0 : 1);
    shortCord.geometry.setAttribute("color", new THREE.Float32BufferAttribute(rgba, 4));
  }
  const string = inLamp(tube(0.016, 0.016, 1, 6), C.rose, 0),
    knob = inLamp(ball(0.12), C.berry, 0);
  // an invisible, roomier shape around it all, so it is easy to click
  const lampTarget = inLamp(tube(0.95, 0.95, 2.7, 12), C.rose, -0.3);
  lampTarget.visible = false;

  const beam = new THREE.SpotLight(0xffcf94, 0, 0, 1.13, 0.9, 1.1);
  beam.position.y = 0.1 - CEILING;
  beam.target.position.y = -5 - CEILING;
  beam.castShadow = true;
  beam.shadow.mapSize.set(1024, 1024);
  beam.shadow.camera.near = 0.5;
  beam.shadow.camera.far = 20;
  beam.shadow.normalBias = 0.04;
  beam.shadow.radius = 5;
  lamp.add(beam, beam.target);

  // a soft halo around the bulb
  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 5.2),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { strength: { value: 0 } },
      vertexShader:
        "varying vec2 at; void main() { at = uv * 2. - 1.; vec4 p = modelViewMatrix * vec4(0., 0., 0., 1.); p.xy += position.xy; gl_Position = projectionMatrix * p; }",
      fragmentShader:
        "varying vec2 at; uniform float strength; void main() { float k = max(0., 1. - length(at)); gl_FragColor = vec4(1., .78, .5, k * k * strength); }",
    }),
  );
  halo.position.y = -CEILING;
  lamp.add(halo);

  // light spilling past the map onto the page
  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 30),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { strength: { value: 0 } },
      vertexShader:
        "varying vec2 at; void main() { at = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader:
        "varying vec2 at; uniform float strength; void main() { float k = max(0., 1. - length(at)); gl_FragColor = vec4(1., .66, .5, k * k * strength); }",
    }),
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = -0.66;
  scene.add(pool);

  let night = dark ? 1 : 0,
    tug = 0, // how far down the string is pulled
    swing = 0,
    swingSpeed = 0,
    flicker = null, // when it started
    spark = 0; // the bulb's own light while it flickers, before the page goes dark
  // the flicker, as [how long, how bright]: on, a short dip, on, a long dip, on,
  // then two very quick dips, and on once more before the page goes dark
  const stutter = (() => {
    const steps = [
      [0.07, 0.75],
      [0.06, 0.1], // short
      [0.08, 0.7],
      [0.2, 0.1], // long
      [0.08, 0.7],
      [0.05, 0.1], // super short
      [0.06, 0.7],
      [0.05, 0.1], // super short
      [0.09, 1],
    ];
    let t = 0;
    return steps.map(([len, bright]) => [(t += len), bright]);
  })();
  function lights(dt) {
    let want = 0;
    if (flicker !== null) {
      const beat = stutter.find(([until]) => now - flicker < until);
      want = beat?.[1] ?? 1;
      if (beat) {
        // the name follows the bulb: white while it catches, pink while it dips
        document.documentElement.dataset.flicker = beat[1] > 0.5 ? "lit" : "dim";
      } else {
        flicker = null;
        document.documentElement.removeAttribute("data-flicker");
        flip();
      }
    }
    // once the page is going dark the lamp stays on, so this only fades after `night` has taken over
    spark = THREE.MathUtils.damp(spark, want, flicker !== null ? 32 : 3, dt);
    night = calm ? +dark : THREE.MathUtils.damp(night, dark ? 1 : 0, 7, dt);
    const mix = (day, dim) => day + (dim - day) * night;
    sky.intensity = mix(1.75, 0.55);
    sun.intensity = mix(1.9, 0.16);
    rim.intensity = mix(1.6, 1.5);
    beam.intensity = night * 27 + spark * (1 - night) * 9;
    beam.shadow.intensity = night;
    beam.shadow.autoUpdate = night > 0.01;
    const glow = Math.max(night, spark);
    lining.emissiveIntensity = glow * 0.9;
    bulb.emissiveIntensity = glow * 1.6;
    for (const m of patches) m.emissiveIntensity = glow * 0.5;
    halo.material.uniforms.strength.value = glow * 0.6;
    pool.material.uniforms.strength.value = night * 0.3;

    swingSpeed += (-14 * swing - 1.1 * swingSpeed) * dt;
    swing += swingSpeed * dt;
    lamp.rotation.z = swing;
    const drop = STRING + tug;
    string.scale.y = drop;
    string.position.y = -drop / 2 - CEILING;
    knob.position.y = -drop - CEILING;
  }

  // ---------- ground and river ----------
  const W = 13.4,
    D = 10.4,
    BANK = 2.6;
  mesh(box(W, 0.6, D, 0.28), C.cream, 0, -0.32, 0);
  mesh(box(W - 0.5, 0.1, 7.75, 0.05), C.grass, 0, -0.02, -1.2);
  mesh(
    box(W - 0.5, 0.06, 1.62, 0.03),
    new THREE.MeshStandardMaterial({ color: C.water, roughness: 0.35 }),
    0,
    -0.02,
    3.44,
  );
  mesh(box(W - 0.5, 0.1, 0.72, 0.05), C.grass, 0, -0.02, 4.6);
  for (const [w, d, x, z] of [
    [W - 1, 0.75, 0, -2.35],
    [0.75, 5.2, 2.05, -0.2],
    [W - 1, 0.5, 0, 2.4],
  ])
    mesh(box(w, 0.06, d, 0.03), C.path, x, 0.01, z);
  const shade = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.ShadowMaterial({ opacity: 0.1, color: 0x7d2a47 }),
  );
  shade.rotation.x = -Math.PI / 2;
  shade.position.y = -0.64;
  shade.receiveShadow = true;
  scene.add(shade);

  // bridge: one solid arch with its feet in both banks, just wide enough for the cat
  const A = 2.42,
    B = 4.5,
    X = 2.05,
    FLOOR = -0.64,
    deck = (t) => 0.05 + 0.36 * Math.sin(Math.PI * t),
    bridge = new THREE.Group();
  scene.add(bridge);
  // how high the ground is under a paw: grass, bridge, or the page itself once it is past the edge of the map
  const groundAt = (x, z) =>
    Math.abs(x) > W / 2 || z > D / 2
      ? FLOOR *
        THREE.MathUtils.smoothstep(Math.max(z - D / 2, Math.abs(x) - W / 2), 0, 0.3)
      : z > A && z < B && Math.abs(x - X) < 0.7
        ? deck((z - A) / (B - A))
        : 0;
  {
    const L = B - A,
      wide = 1.3;
    const side = new THREE.Shape();
    side.moveTo(0, -0.2);
    for (let i = 0; i <= 28; i++) side.lineTo((L * i) / 28, deck(i / 28));
    side.lineTo(L, -0.2);
    side.lineTo(L - 0.46, -0.2);
    side.absellipse(L / 2, -0.06, L / 2 - 0.46, 0.33, 0, Math.PI, false);
    side.lineTo(0.46, -0.2);
    const arch = mesh(
      new THREE.ExtrudeGeometry(side, {
        depth: wide,
        bevelEnabled: true,
        bevelSize: 0.015,
        bevelThickness: 0.015,
        bevelSegments: 2,
        curveSegments: 24,
      }),
      C.cream,
      X + wide / 2,
      0,
      A,
      bridge,
    );
    arch.rotation.y = -Math.PI / 2;
    for (const s of [-1, 1]) {
      const x = X + s * (wide / 2 - 0.03),
        up = (t) => new THREE.Vector3(x, deck(t) + 0.2, A + L * t);
      mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(
            Array.from({ length: 17 }, (_, i) => up(0.03 + (0.94 * i) / 16)),
          ),
          40,
          0.035,
          8,
        ),
        C.rose,
        0,
        0,
        0,
        bridge,
      );
      for (let i = 0; i < 7; i++) {
        const t = 0.03 + (0.94 * i) / 6;
        mesh(tube(0.028, 0.028, 0.24, 8), C.rose, x, deck(t) + 0.09, A + L * t, bridge);
      }
      for (const t of [0.03, 0.97])
        mesh(ball(0.055), C.berry, x, deck(t) + 0.22, A + L * t, bridge);
    }
    mesh(box(1.15, 0.06, 0.5, 0.03), C.path, X, 0.012, 4.7);
  }

  // the far bank: bushes in loose clumps with flowers growing around them, leaving a gap where the cat comes through
  {
    const bush = (x, z, r, c) => mesh(ball(r).scale(1.15, 0.85, 1), c, x, r * 0.6, z);
    for (const [x, z, r, c] of [
      [-6.05, 4.55, 0.17, C.sage],
      [-5.62, 4.66, 0.23, C.moss],
      [-5.24, 4.5, 0.16, C.sage],
      [-4.1, 4.42, 0.14, C.rose],
      [-3.82, 4.55, 0.2, C.moss],
      [-2.55, 4.68, 0.16, C.sage],
      [-2.28, 4.52, 0.22, C.moss],
      [-1.95, 4.66, 0.15, C.blush],
      [-0.55, 4.5, 0.19, C.rose],
      [-0.22, 4.62, 0.15, C.moss],
      [0.78, 4.45, 0.17, C.sage],
      [3.45, 4.6, 0.2, C.sage],
      [3.8, 4.7, 0.15, C.moss],
      [4.75, 4.45, 0.16, C.rose],
      [5.05, 4.58, 0.22, C.moss],
      [5.85, 4.66, 0.19, C.sage],
      [6.15, 4.5, 0.15, C.rose],
    ])
      bush(x, z, r, c);

    let seed = 11;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const flowers = [];
    for (const [x, n, w] of [
      [-5.95, 4, 0.35],
      [-4.72, 7, 0.4],
      [-3.2, 7, 0.42],
      [-1.3, 7, 0.4],
      [0.35, 6, 0.35],
      [3.12, 3, 0.12],
      [4.28, 6, 0.32],
      [5.48, 5, 0.25],
      [6.2, 2, 0.15],
    ])
      for (let i = 0, tries = 0; i < n && tries < 80; tries++) {
        const f = {
          x: x + (rand() * 2 - 1) * w,
          z: 4.36 + rand() * 0.5,
          h: 0.15 + rand() * 0.13,
          s: 0.8 + rand() * 0.4,
          turn: rand() * 6,
        };
        if (flowers.some((o) => Math.hypot(o.x - f.x, o.z - f.z) < 0.15)) continue;
        flowers.push(f);
        i++;
      }
    const many = (geo, color, n) => {
      const m = new THREE.InstancedMesh(geo, mat(color), n);
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = false;
      scene.add(m);
      return m;
    };
    const petals = many(ball(0.042).scale(1, 0.55, 1), 0xffffff, flowers.length * 5),
      hearts = many(ball(0.034), 0xf3cf7a, flowers.length),
      stems = many(tube(0.009, 0.011, 1, 6), C.moss, flowers.length);
    const o = new THREE.Object3D(),
      tint = new THREE.Color(),
      colors = [C.berry, C.rose, 0xfffaf2, C.blush, C.rose];
    flowers.forEach((f, i) => {
      o.position.set(f.x, f.h / 2, f.z);
      o.rotation.set(0, 0, 0);
      o.scale.set(1, f.h, 1);
      o.updateMatrix();
      stems.setMatrixAt(i, o.matrix);
      o.position.set(f.x, f.h + 0.02, f.z);
      o.scale.setScalar(f.s);
      o.updateMatrix();
      hearts.setMatrixAt(i, o.matrix);
      for (let k = 0; k < 5; k++) {
        const a = f.turn + k * Math.PI * 0.4;
        o.position.set(
          f.x + Math.cos(a) * 0.056 * f.s,
          f.h - Math.sin(a) * 0.015,
          f.z + Math.sin(a) * 0.056 * f.s,
        );
        o.updateMatrix();
        petals.setMatrixAt(i * 5 + k, o.matrix);
        petals.setColorAt(i * 5 + k, tint.set(colors[i % 5]));
      }
    });
  }

  // boats
  const boats = [
    [-3.6, 3.35, C.berry],
    [4.9, 3.6, C.moss],
  ].map(([x, z, c]) => {
    const g = new THREE.Group();
    g.position.set(x, 0.05, z);
    scene.add(g);
    mesh(box(0.62, 0.16, 0.28, 0.07), c, 0, 0.06, 0, g);
    mesh(tube(0.015, 0.015, 0.7, 8), C.wine, 0, 0.45, 0, g);
    const s = new THREE.Shape([
      new THREE.Vector2(0.03, 0.2),
      new THREE.Vector2(0.36, 0.2),
      new THREE.Vector2(0.03, 0.8),
    ]);
    mesh(
      new THREE.ExtrudeGeometry(s, { depth: 0.015, bevelEnabled: false }),
      0xffffff,
      0,
      0,
      0,
      g,
    );
    g.userData.x = x;
    return g;
  });

  // ---------- buildings: each one has a sound ----------
  const buildings = [];
  // boxes: [half width, half depth, bottom, top] - the solid parts the cat can bump into
  function building(x, z, boxes, [sx, sy, sz] = [1, 1, 1]) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.set(sx, sy, sz);
    boxes = boxes.map(([w, d, low, high]) => [w * sx, d * sz, low * sy, high * sy]);
    scene.add(g);
    const glass = new THREE.MeshStandardMaterial({
      color: 0x9a7f86,
      emissive: 0xffc45c,
      emissiveIntensity: 0,
      roughness: 0.5,
    });
    const b = {
      g,
      x,
      z,
      boxes,
      hx: boxes[0][0],
      hz: boxes[0][1],
      glass,
      size: [sx, sy, sz],
      glow: 0,
      evening: 0.45 + ((buildings.length * 0.37) % 1) * 0.35, // how brightly its windows are lit at night
      puff: 1,
      rush: 0,
      flat: 0,
      angle: 0,
      speed: 0,
      dir: null,
      hop: 0,
      touching: false,
    };
    g.userData.building = b;
    buildings.push(b);
    return b;
  }
  const win = (b, x, y, z, w = 0.16, h = 0.22) =>
    mesh(box(w, h, 0.05, 0.02), b.glass, x, y, z, b.g);

  function house(x, z, h, wall, roof, style) {
    const b = building(
        x,
        z,
        [
          [0.52, 0.52, 0, h + (style ? 0.1 : 0.16)],
          style ? [0.35, 0.3, h, h + 0.35] : [0.3, 0.5, h, h + 0.42],
        ],
        [1, 1, 1],
      ),
      w = 0.98;
    mesh(box(w, h, 0.95), wall, 0, h / 2, 0, b.g);
    if (style) {
      mesh(box(w + 0.1, 0.12, 1.05, 0.04), roof, 0, h + 0.03, 0, b.g);
      mesh(box(0.2, 0.3, 0.2, 0.03), roof, 0.24, h + 0.2, -0.15, b.g);
    } else {
      const s = new THREE.Shape([
        new THREE.Vector2(-0.57, 0),
        new THREE.Vector2(0.57, 0),
        new THREE.Vector2(0, 0.5),
      ]);
      const geo = new THREE.ExtrudeGeometry(s, {
        depth: 0.96,
        bevelEnabled: true,
        bevelSize: 0.03,
        bevelThickness: 0.03,
        bevelSegments: 2,
      });
      mesh(geo, roof, 0, h, -0.48, b.g);
    }
    for (const side of [1, -1])
      for (let y = 0.72; y < h - 0.1; y += 0.42)
        for (const wx of [-0.24, 0.24]) win(b, wx, y, side * 0.48);
    mesh(box(0.22, 0.4, 0.05, 0.02), roof, -0.22, 0.2, 0.48, b.g);
    win(b, 0.22, 0.3, 0.48, 0.24, 0.22);
    return b;
  }
  const looks = [
    [C.blush, C.berry],
    [C.cream, C.moss],
    [C.sage, C.wine],
    [C.rose, C.wine],
    [C.cream, C.rose],
    [C.blush, C.moss],
    [C.sage, C.berry],
    [C.cream, C.berry],
    [C.rose, C.moss],
  ];
  const heights = [1.2, 1.65, 1.1, 1.5, 1.9, 1.25, 1.6, 1.15, 1.45];
  const row = looks.map(([a, b], i) =>
    house(-5.4 + i * 1.35, -3.9, heights[i], a, b, i % 3 === 1),
  );

  // two of the houses lead to other pages: a letter floats over one, a terminal over the other
  const signs = [];
  function sign(b, words, href, build) {
    const g = new THREE.Group(),
      y = b.boxes[1][3] + 0.52;
    g.position.y = y;
    g.userData.y = y;
    b.g.add(g);
    build(g);
    b.boxes.push([0.45, 0.45, y - 0.36, y + 0.36]); // solid, so the cat squashes it along with the house
    b.door = { words, href };
    signs.push(g);
  }
  const flat = (pts, color, z, g) =>
    mesh(
      new THREE.ExtrudeGeometry(
        new THREE.Shape(pts.map((p) => new THREE.Vector2(...p))),
        { depth: 0.02, bevelEnabled: false },
      ),
      color,
      0,
      0,
      z,
      g,
    );
  sign(row[2], "contact", "/contact", (g) => {
    mesh(box(1, 0.68, 0.12, 0.05), 0xfffaf2, 0, 0, 0, g);
    flat(
      [
        [-0.46, 0.31],
        [0.46, 0.31],
        [0, -0.06],
      ],
      C.blush,
      0.055,
      g,
    ); // the flap
    for (const k of [-1, 1])
      mesh(
        box(0.6, 0.022, 0.02, 0.008),
        C.rose,
        k * 0.235,
        0.125,
        0.078,
        g,
      ).rotation.z = k * 0.381;
    mesh(box(0.25, 0.29, 0.03, 0.01), 0xffffff, 0.33, 0.15, 0.085, g); // the stamp, with its little perforations
    for (let i = 0; i < 4; i++)
      for (const k of [-1, 1]) {
        mesh(
          ball(0.022),
          0xffffff,
          0.33 + k * 0.125,
          0.15 - 0.11 + i * 0.073,
          0.085,
          g,
        );
        mesh(
          ball(0.022),
          0xffffff,
          0.33 - 0.094 + i * 0.063,
          0.15 + k * 0.145,
          0.085,
          g,
        );
      }
    mesh(box(0.19, 0.23, 0.02, 0.01), C.berry, 0.33, 0.15, 0.1, g);
    const heart = new THREE.Shape();
    heart.moveTo(0, -0.065);
    heart.bezierCurveTo(-0.115, 0.012, -0.05, 0.085, 0, 0.03);
    heart.bezierCurveTo(0.05, 0.085, 0.115, 0.012, 0, -0.065);
    mesh(
      new THREE.ExtrudeGeometry(heart, { depth: 0.012, bevelEnabled: false }),
      0xfffaf2,
      0.33,
      0.15,
      0.108,
      g,
    );
    for (const [w, y] of [
      [0.3, -0.14],
      [0.2, -0.21],
    ])
      mesh(box(w, 0.03, 0.02, 0.008), C.rose, -0.42 + w / 2, y, 0.065, g); // the address
  });
  let caret;
  sign(row[5], "projects", "/projects", (g) => {
    mesh(box(1, 0.72, 0.12, 0.06), C.cat, 0, 0, 0, g);
    mesh(box(1, 0.17, 0.13, 0.05), C.rose, 0, 0.275, 0.004, g);
    [C.berry, C.cream, C.moss].forEach((c, i) =>
      mesh(ball(0.034), c, -0.4 + i * 0.1, 0.275, 0.07, g),
    );
    const ink = new THREE.MeshStandardMaterial({
      color: 0xcfe3b4,
      emissive: 0xb9dc94,
      emissiveIntensity: 0.7,
    });
    for (const k of [-1, 1])
      mesh(
        box(0.2, 0.05, 0.03, 0.01),
        ink,
        -0.27,
        -0.04 - k * 0.058,
        0.07,
        g,
      ).rotation.z = k * 0.62;
    caret = mesh(box(0.2, 0.05, 0.03, 0.01), ink, 0, -0.13, 0.07, g);
  });

  house(-5.4, -0.95, 1.15, C.cream, C.berry, false);
  house(-4.1, -0.95, 1.5, C.sage, C.wine, true);
  house(4.1, -0.95, 1.2, C.blush, C.moss, false);
  house(5.4, -0.95, 1.6, C.cream, C.rose, true);

  {
    // the dome
    const b = building(-1.75, 1.3, [
      [1.75, 0.58, 0, 0.8],
      [0.93, 0.72, 0, 1.1],
      [0.7, 0.7, 1.05, 1.8],
    ]);
    mesh(box(3.5, 0.8, 1.15), C.cream, 0, 0.4, 0, b.g);
    mesh(box(1.7, 1.02, 1.3), C.cream, 0, 0.51, 0.03, b.g);
    mesh(box(1.85, 0.1, 1.42, 0.03), C.blush, 0, 1.05, 0.03, b.g);
    mesh(tube(0.68, 0.72, 0.2), C.cream, 0, 1.18, 0, b.g);
    mesh(
      new THREE.SphereGeometry(0.68, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2).scale(
        1,
        0.72,
        1,
      ),
      C.sage,
      0,
      1.27,
      0,
      b.g,
    );
    mesh(tube(0.13, 0.15, 0.08), C.cream, 0, 1.77, 0, b.g);
    for (let i = 0; i < 6; i++)
      mesh(tube(0.055, 0.065, 0.86, 12), 0xffffff, -0.65 + i * 0.26, 0.5, 0.73, b.g);
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) win(b, s * (1.05 + i * 0.25), 0.42, 0.58, 0.13, 0.42);
    for (let i = 0; i < 5; i++) win(b, -0.52 + i * 0.26, 0.5, 0.67, 0.12, 0.55);
    mesh(box(1.9, 0.08, 0.3, 0.03), C.cream, 0, 0.04, 0.88, b.g);
  }
  {
    // the tall one with the ball on its roof
    const b = building(3.65, 1.35, [
      [0.56, 0.41, 0, 3.07],
      [0.2, 0.2, 3, 3.68],
    ]);
    mesh(box(1.05, 2.9, 0.75), C.blush, 0, 1.55, 0, b.g);
    mesh(box(1.12, 0.1, 0.82, 0.03), C.rose, 0, 3.02, 0, b.g);
    mesh(tube(0.03, 0.03, 0.3, 8), C.wine, 0.15, 3.2, 0, b.g);
    mesh(ball(0.2), 0xffffff, 0.15, 3.48, 0, b.g);
    for (const s of [1, -1])
      for (let y = 0.55; y < 2.9; y += 0.36)
        for (let i = -1; i < 2; i++) win(b, i * 0.3, y, s * 0.38, 0.19, 0.2);
  }
  let cup,
    steam = [];
  {
    // latte café
    const b = building(5.3, 1.45, [
      [0.67, 0.57, 0, 1.03],
      [0.52, 0.52, 1, 1.6],
    ]);
    mesh(box(1.25, 0.95, 1.05), C.cream, 0, 0.48, 0, b.g);
    mesh(box(1.35, 0.1, 1.15, 0.04), C.moss, 0, 0.98, 0, b.g);
    for (let i = 0; i < 6; i++)
      mesh(
        box(0.21, 0.06, 0.36, 0.02),
        i % 2 ? 0xffffff : C.rose,
        -0.525 + i * 0.21,
        0.73,
        0.64,
        b.g,
      ).rotation.x = 0.45;
    win(b, 0.24, 0.4, 0.53, 0.55, 0.36);
    mesh(box(0.26, 0.52, 0.05, 0.02), C.moss, -0.34, 0.28, 0.53, b.g);
    cup = new THREE.Group();
    cup.position.y = 1.04;
    b.g.add(cup);
    mesh(tube(0.52, 0.52, 0.05), C.blush, 0, 0.03, 0, cup);
    mesh(tube(0.4, 0.25, 0.46), 0xffffff, 0, 0.28, 0, cup);
    mesh(tube(0.355, 0.355, 0.02), C.coffee, 0, 0.51, 0, cup);
    mesh(new THREE.TorusGeometry(0.14, 0.045, 12, 24), 0xffffff, 0.42, 0.3, 0, cup);
    const h = new THREE.Shape(); // latte art
    h.moveTo(0, -0.17);
    h.bezierCurveTo(-0.3, 0.03, -0.13, 0.22, 0, 0.08);
    h.bezierCurveTo(0.13, 0.22, 0.3, 0.03, 0, -0.17);
    const art = mesh(new THREE.ShapeGeometry(h), C.cream, 0, 0.525, 0, cup);
    art.rotation.x = -Math.PI / 2;
    for (let i = 0; i < 3; i++) {
      const s = mesh(
        ball(0.09),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.6,
        }),
        0,
        0,
        0,
        cup,
      );
      s.castShadow = false;
      steam.push(s);
    }
  }
  let disc;
  {
    // record shop
    const b = building(-5.3, 1.35, [
      [0.67, 0.57, 0, 1.13],
      [0.55, 0.2, 1.1, 2.25],
    ]);
    mesh(box(1.25, 1.05, 1.05), C.rose, 0, 0.52, 0, b.g);
    mesh(box(1.35, 0.1, 1.15, 0.04), C.wine, 0, 1.08, 0, b.g);
    win(b, 0.2, 0.45, 0.53, 0.62, 0.42);
    mesh(box(0.26, 0.56, 0.05, 0.02), C.wine, -0.38, 0.3, 0.53, b.g);
    const stand = new THREE.Group();
    stand.position.set(0, 1.68, 0);
    stand.rotation.set(Math.PI / 2 - 0.25, 0, 0);
    b.g.add(stand);
    disc = new THREE.Group();
    stand.add(disc);
    mesh(tube(0.55, 0.55, 0.05, 40), C.cat, 0, 0, 0, disc);
    mesh(tube(0.2, 0.2, 0.06), C.rose, 0, 0, 0, disc);
    mesh(tube(0.035, 0.035, 0.07, 12), C.cream, 0, 0, 0, disc);
    mesh(box(0.05, 0.062, 0.13, 0.01), C.cream, 0.1, 0, 0, disc);
    for (const r of [0.3, 0.38, 0.46])
      mesh(
        new THREE.TorusGeometry(r, 0.006, 6, 48),
        0x5b4c54,
        0,
        0.026,
        0,
        disc,
      ).rotation.x = Math.PI / 2;
  }
  buildings
    .slice()
    .sort((a, b) => a.x - b.x || a.z - b.z)
    .forEach((b, i) => {
      b.note = i;
      b.top = Math.max(...b.boxes.map((q) => q[3]));
    });
  {
    const places = [
      [-1.75, 1.3, "dome"],
      [3.65, 1.35, "tower"],
      [5.3, 1.45, "cafe"],
      [-5.3, 1.35, "records"],
    ];
    let i = 0;
    for (const b of buildings)
      b.sound =
        places.find(([x, z]) => b.x === x && b.z === z)?.[2] ??
        (i++ % 2 ? "knock" : "doorbell");
  }

  // trees
  const trees = [
    [-3.1, -0.6, 1, C.rose],
    [-2.3, -1.2, 0.8, C.moss],
    [-0.2, -1.4, 0.75, C.rose],
    [3.05, -1.35, 0.8, C.sage],
    [0.75, 1.75, 0.85, C.rose],
    [-3.95, 1.75, 0.8, C.moss],
    [2.85, 0.3, 0.7, C.moss],
    [-6, 0.35, 0.75, C.sage],
    [6, 0.3, 0.8, C.rose],
  ];
  trees.forEach(([x, z, s, c]) => {
    const b = building(x, z, [[0.05, 0.05, 0, 0.1]]);
    b.tall = s;
    b.tree = true;
    b.g.scale.setScalar(s);
    mesh(tube(0.05, 0.07, 0.5, 10), C.coffee, 0, 0.25, 0, b.g);
    mesh(ball(0.36), c, 0, 0.72, 0, b.g);
    mesh(ball(0.25), c, 0.2, 0.95, 0.05, b.g);
    mesh(ball(0.22), c, -0.2, 0.92, -0.05, b.g);
  });

  // ---------- the cat ----------
  const cat = new THREE.Group(),
    roll = new THREE.Group(),
    body = new THREE.Group(),
    head = new THREE.Group();
  scene.add(cat);
  cat.add(roll);
  roll.add(body);
  const BIG = 1.3;
  cat.scale.setScalar(BIG);
  cat.position.set(0.75, 0, -0.55);
  cat.rotation.order = "YXZ";
  cat.rotation.y = 0.35;
  const belly = mesh(ball(0.62).scale(1, 0.94, 1.42), C.cat, 0, 0.8, -0.05, body);
  const chest = mesh(ball(0.5), C.cat, 0, 0.95, 0.5, body);
  head.position.set(0, 1.42, 0.82);
  body.add(head);
  mesh(ball(0.55).scale(1.1, 0.92, 0.95), C.cat, 0, 0, 0, head);
  const ears = [-1, 1].map((s) => {
    const e = new THREE.Group();
    e.position.set(s * 0.33, 0.42, 0);
    e.rotation.z = -s * 0.24;
    head.add(e);
    mesh(new THREE.ConeGeometry(0.2, 0.42, 20).scale(1, 1, 0.65), C.cat, 0, 0.08, 0, e);
    mesh(
      new THREE.ConeGeometry(0.11, 0.26, 16).scale(1, 1, 0.4),
      C.rose,
      0,
      0.05,
      0.09,
      e,
    );
    return e;
  });
  const eyeWhite = new THREE.MeshStandardMaterial({
    color: 0xfff6d8,
    emissive: 0xffe9a8,
    emissiveIntensity: 0.25,
    roughness: 0.4,
  });
  const eyes = [-1, 1].map((s) => {
    const e = new THREE.Group();
    e.position.set(s * 0.23, 0.07, 0.455);
    e.rotation.y = s * 0.32;
    head.add(e);
    mesh(ball(0.135).scale(1, 1.05, 0.4), eyeWhite, 0, 0, 0, e);
    e.userData.pupil = mesh(ball(0.085).scale(1, 1.1, 0.35), 0x0d090b, 0, 0, 0.037, e);
    return e;
  });
  const mouth = new THREE.Group();
  mouth.position.set(0, -0.215, 0.43);
  head.add(mouth);
  mesh(ball(0.12).scale(1, 1.15, 0.62), 0x6d2540, 0, 0, 0, mouth);
  mesh(ball(0.075).scale(1, 0.7, 0.6), C.rose, 0, -0.065, 0.045, mouth);
  for (const s of [-1, 1])
    mesh(
      new THREE.ConeGeometry(0.026, 0.1, 10).rotateX(Math.PI),
      0xfffaf0,
      s * 0.062,
      0.055,
      0.066,
      mouth,
    ); // fangs
  mesh(ball(0.045).scale(1.3, 0.8, 0.7), C.rose, 0, -0.1, 0.525, head);
  for (const s of [-1, 1])
    for (const k of [0, 1]) {
      const w = mesh(
        tube(0.006, 0.006, 0.42, 5),
        0xd9c3ca,
        s * 0.46,
        -0.12 - k * 0.08,
        0.4,
        head,
      );
      w.rotation.set(0, s * -0.35, Math.PI / 2 + s * (k ? 0.16 : -0.06));
      w.castShadow = false;
    }
  const legs = [
    [-0.3, 0.55],
    [0.3, 0.55],
    [-0.33, -0.55],
    [0.33, -0.55],
  ].map(([x, z]) => {
    const l = new THREE.Group();
    l.position.set(x, 0.6, z);
    body.add(l);
    mesh(new THREE.CapsuleGeometry(0.15, 0.34, 6, 14), C.cat, 0, -0.28, 0, l);
    mesh(ball(0.17).scale(1, 0.65, 1.25), C.cat, 0, -0.49, 0.06, l);
    return l;
  });
  const tail = [];
  {
    let p = new THREE.Group();
    p.position.set(0, 0.95, -0.85);
    body.add(p);
    for (let i = 0; i < 6; i++) {
      mesh(
        new THREE.CapsuleGeometry(0.1 - i * 0.004, 0.15, 5, 12),
        C.cat,
        0,
        0.08,
        0,
        p,
      );
      tail.push(p);
      const n = new THREE.Group();
      n.position.y = 0.17;
      p.add(n);
      p = n;
    }
  }

  // ---------- sound ----------
  let audio,
    master,
    hiss,
    soundOn = true;
  function setSound(on) {
    soundOn = on;
    master?.gain.setTargetAtTime(on ? 1 : 0, audio.currentTime, 0.03);
  }
  function listen(ctx) {
    audio = ctx;
    const limit = audio.createDynamicsCompressor();
    limit.threshold.value = -8;
    limit.ratio.value = 4;
    limit.attack.value = 0.002;
    master = audio.createGain();
    master.gain.value = soundOn ? 1 : 0;
    master.connect(limit).connect(audio.destination);
    hiss = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const wake = () => {
    if (!audio) listen(new AudioContext());
    if (audio.state === "suspended") audio.resume();
  };
  // one tone: quick attack, then fades over `len` seconds. `bend` is where the pitch ends up, as a multiple.
  function tone(
    to,
    t,
    f,
    len,
    vol,
    { type = "sine", attack = 0.004, bend = 1, bendTime = len } = {},
  ) {
    const o = audio.createOscillator(),
      g = audio.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (bend !== 1) o.frequency.exponentialRampToValueAtTime(f * bend, t + bendTime);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(to);
    o.start(t);
    o.stop(t + len + 0.02);
    return o;
  }
  function noise(
    to,
    t,
    f,
    len,
    vol,
    { type = "bandpass", attack = 0.001, q = 1, sweep } = {},
  ) {
    const n = audio.createBufferSource(),
      filter = audio.createBiquadFilter(),
      g = audio.createGain();
    n.buffer = hiss;
    n.loop = true;
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(f, t);
    if (sweep) filter.frequency.exponentialRampToValueAtTime(sweep, t + len);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    n.connect(filter).connect(g).connect(to);
    n.start(t, Math.random() * 0.5);
    n.stop(t + len + 0.02);
  }

  // every building sounds like what it is
  const hz = (midi) => 440 * 2 ** ((midi - 69) / 12),
    BEAT = 60 / 80 / 4;
  const LOFI = [
    [41, 53, 57, 60, 64],
    [40, 52, 55, 59, 62],
    [38, 50, 53, 57, 60],
    [36, 48, 52, 55, 59],
  ]; // bass note, then the chord
  const sounds = {
    cafe(o, t) {
      // cup on saucer, then a breath of steam
      for (const [at, k, v] of [
        [0, 1, 1],
        [0.15, 1.06, 0.6],
      ])
        for (const [f, len, g] of [
          [1480, 0.4, 0.1],
          [2490, 0.22, 0.03],
        ])
          tone(o, t + at, f * k, len, g * v, { attack: 0.008 });
      noise(o, t + 0.36, 1500, 1.4, 0.13, { q: 0.6, attack: 0.4, sweep: 2300 });
    },
    records(o, t) {
      // four slow bars of lo-fi, fading out over the last one
      o.gain.setValueAtTime(o.gain.value, t + BEAT * 48);
      o.gain.linearRampToValueAtTime(0, t + BEAT * 66);
      LOFI.forEach(([low, ...chord], bar) => {
        const at = (i) => t + (bar * 16 + i + (i % 2 ? 0.2 : 0)) * BEAT;
        for (const i of [0, 10])
          chord.forEach((m, k) => {
            tone(o, at(i) + k * 0.016, hz(m), i ? 1.1 : 2.2, 0.075, { attack: 0.02 });
            tone(o, at(i) + k * 0.016, hz(m + 12), 0.6, 0.016, { attack: 0.02 });
          });
        for (const i of [0, 6, 10]) {
          const f = hz(low + (i === 10 ? 7 : 0));
          tone(o, at(i), f, 0.7, 0.2, { attack: 0.02 });
          tone(o, at(i), f * 2, 0.5, 0.07, { attack: 0.02 });
        }
        for (const i of [0, 7, 10])
          tone(o, at(i), 110, 0.26, 0.3, { attack: 0.006, bend: 0.42, bendTime: 0.09 });
        for (const i of [4, 12])
          noise(o, at(i), 1100, 0.17, 0.2, { attack: 0.006, q: 0.8 });
        for (let i = 0; i < 16; i += 2)
          noise(o, at(i), 3200, 0.05, i % 4 ? 0.07 : 0.04, { attack: 0.006 });
        for (const [i, m] of [
          [
            [0, 76],
            [6, 74],
            [12, 72],
          ],
          [
            [4, 71],
            [8, 74],
          ],
          [
            [0, 72],
            [6, 69],
            [12, 72],
          ],
          [
            [4, 67],
            [8, 71],
          ],
        ][bar])
          tone(o, at(i), hz(m), 1.1, 0.07, { attack: 0.02 });
      });
    },
    dome(o, t) {
      // a low, slow bell, struck with a soft mallet
      for (const [m, g, len] of [
        [0.5, 0.15, 4.2],
        [1, 0.17, 3.6],
        [1.2, 0.07, 2.4],
        [2, 0.05, 1.5],
        [2.67, 0.015, 0.8],
      ])
        tone(o, t, 164.8 * m, len, g, { attack: 0.025 });
    },
    tower(o, t) {
      // the elevator has arrived
      for (const [m, g, len] of [
        [1, 0.12, 1.7],
        [2, 0.018, 0.8],
      ])
        tone(o, t, 698.5 * m, len, g, { attack: 0.014 });
    },
    doorbell(o, t, n) {
      // ding-dong, each house a little different
      const f = [349.2, 392, 440, 466.2, 523.3][n % 5];
      for (const [at, k] of [
        [0, 1.26],
        [0.36, 1],
      ])
        for (const [m, g, len] of [
          [1, 0.1, 1.1],
          [2, 0.015, 0.5],
        ])
          tone(o, t + at, f * k * m, len, g, { attack: 0.014 });
    },
    knock(o, t, n) {
      // knuckles on a wooden door, heard from inside
      for (const at of [
        [0, 0.16, 0.32],
        [0, 0.17],
        [0, 0.13, 0.26, 0.5],
      ][n % 3]) {
        const f = 165 + (n % 4) * 20;
        tone(o, t + at, f, 0.14, 0.26, { attack: 0.007, bend: 0.8, bendTime: 0.06 });
        tone(o, t + at, f * 2.2, 0.06, 0.05, { attack: 0.007 });
        noise(o, t + at, 600, 0.05, 0.1, { attack: 0.006 });
      }
    },
  };
  // the record shop's music goes quiet soon after the building is standing again
  function hush(b, dt) {
    const s = b.song;
    if (!s) return;
    if (b.touching) {
      s.leaned = true;
      s.free = 0;
      return;
    }
    s.free += dt;
    if (s.leaned ? s.free < 0.3 : now - s.began < 4) return; // after a click, give the cat a moment to get there
    s.out.gain.setTargetAtTime(0, audio.currentTime, 0.5); // drifts off over about two seconds
    b.fading = s.out;
    b.quiet = audio.currentTime + 0.3;
    b.song = null;
  }
  let lastSound = 0;
  function speak(b, vol = 1) {
    if (!audio || !soundOn || audio.currentTime < (b.quiet ?? 0)) return;
    const t = (lastSound = Math.max(audio.currentTime, lastSound + 0.09)),
      o = audio.createGain(); // neighbours answer one after another
    b.quiet = t + (b.sound === "records" ? BEAT * 66 : 1.2); // lets a sound finish before it can repeat
    const soft = audio.createBiquadFilter();
    soft.type = "lowpass";
    soft.frequency.value = 2000;
    soft.Q.value = 0.5; // takes the edge off everything
    o.gain.value = vol;
    const out = audio.createGain();
    o.connect(soft).connect(out).connect(master);
    if (b.sound === "records") b.fading?.gain.setTargetAtTime(0, t, 0.06); // starting again: clear away what's left of the last one
    if (b.sound === "records")
      b.song = { out, began: now, leaned: b.touching, free: 0 };
    sounds[b.sound](o, t, b.note);
  }
  function click() {
    // the lamp's switch: a soft, wooden tick and tock
    if (!audio || !soundOn) return;
    const t = audio.currentTime;
    for (const [at, f] of [
      [0, 420],
      [0.09, 300],
    ]) {
      tone(master, t + at, f, 0.07, 0.045, { attack: 0.006, bend: 0.7 });
      noise(master, t + at, 700, 0.04, 0.03, { attack: 0.005 });
    }
  }
  function flutter() {
    // a warm hum that swells each time the bulb catches, with a tiny muffled tap as it does
    if (!audio || !soundOn) return;
    const t = audio.currentTime + 0.02,
      soft = audio.createBiquadFilter();
    soft.type = "lowpass";
    soft.frequency.value = 420;
    soft.Q.value = 0.5;
    soft.connect(master);
    // one swell each time the bulb catches, as long as that catch lasts
    const catches = stutter.flatMap(([until, bright], i) => {
      const at = i ? stutter[i - 1][0] : 0;
      return bright > 0.5
        ? [{ at, len: until - at, last: i === stutter.length - 1 }]
        : [];
    });
    for (const [i, { at, len: held, last }] of catches.entries()) {
      const len = last ? 0.55 : held,
        vol = [0.7, 0.55, 0.45, 0.45, 1][i];
      tone(soft, t + at, 147, len, 0.024 * vol, { attack: 0.07 });
      tone(soft, t + at, 294, len * 0.8, 0.005 * vol, { attack: 0.07 });
      noise(soft, t + at, 400, 0.07, 0.02 * vol, { attack: 0.02, q: 0.6 });
    }
  }
  function purr() {
    if (!audio || !soundOn) return;
    const t = audio.currentTime,
      len = 2.6,
      buf = audio.createBuffer(1, audio.sampleRate * len, audio.sampleRate),
      d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      const s = i / audio.sampleRate;
      d[i] =
        (Math.random() * 2 - 1) *
        (0.5 + 0.5 * Math.sin(s * 25 * Math.PI * 2)) ** 2 *
        (0.65 + 0.35 * Math.sin(s * 4.6));
    }
    const src = audio.createBufferSource(),
      lp = audio.createBiquadFilter(),
      g = audio.createGain();
    src.buffer = buf;
    lp.type = "lowpass";
    lp.frequency.value = 260;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.5, t + 0.3);
    g.gain.linearRampToValueAtTime(0, t + len);
    src.connect(lp).connect(g).connect(master);
    src.start();
  }

  // ---------- interaction ----------
  let walking = false,
    curled = false,
    curl = 0,
    curlSide = 1,
    lastAction = 0,
    now = 0,
    stride = 0,
    gait = 0,
    yawnAt = Infinity,
    yawn = 0,
    facing = null;

  // The city is a fine grid of standing spots. Spots on top of a building are closed, and every route is planned
  // through open ones, so the cat can brush past anything but can never walk into a dead end.
  const G = { x0: -6, z0: -3, s: 0.15, nx: 81, nz: 37 };
  const outside = (b, x, z) =>
    Math.hypot(
      Math.max(0, Math.abs(x - b.x) - b.hx),
      Math.max(0, Math.abs(z - b.z) - b.hz),
    );
  const free = (x, z) =>
    x >= G.x0 &&
    x <= -G.x0 &&
    z >= G.z0 &&
    z <= BANK - 0.2 &&
    buildings.every((b) => outside(b, x, z) >= (b.tree ? 0.5 : 0.48));
  const cell = (i) => [G.x0 + (i % G.nx) * G.s, G.z0 + Math.floor(i / G.nx) * G.s];
  const open = Array.from({ length: G.nx * G.nz }, (_, i) => free(...cell(i)));
  const steps = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];
  const neighbours = (i) =>
    steps.flatMap(([a, b]) => {
      const x = (i % G.nx) + a,
        z = Math.floor(i / G.nx) + b,
        j = z * G.nx + x;
      return x >= 0 && x < G.nx && z >= 0 && z < G.nz && open[j]
        ? [[j, Math.hypot(a, b)]]
        : [];
    });
  const closest = (cost) => {
    let best = -1,
      d = Infinity;
    open.forEach((o, i) => {
      if (o) {
        const c = cost(...cell(i));
        if (c < d) {
          d = c;
          best = i;
        }
      }
    });
    return best;
  };
  {
    // close any pocket that isn't connected to the main square
    const seen = new Set([closest((x, z) => Math.hypot(x - 0.75, z + 0.55))]);
    for (const i of seen) for (const [j] of neighbours(i)) seen.add(j);
    open.forEach((o, i) => {
      open[i] = o && seen.has(i);
    });
  }
  const clear = (a, b) => {
    const n = Math.ceil(a.distanceTo(b) / 0.07);
    for (let i = 0; i <= n; i++)
      if (!free(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n)) return false;
    return true;
  };
  const rounded = (line) => {
    let out = line;
    for (let k = 0; k < 3; k++)
      out = out.flatMap((p, i) =>
        i === 0 || i === out.length - 1
          ? [p]
          : [p.clone().lerp(out[i - 1], 0.25), p.clone().lerp(out[i + 1], 0.25)],
      );
    return out.filter((p, i) => !i || p.distanceTo(out[i - 1]) > 0.001);
  };
  function plan(goal, from = new THREE.Vector2(cat.position.x, cat.position.z)) {
    const first = closest((x, z) => Math.hypot(x - from.x, z - from.y));
    const [gx, gz] = cell(goal),
      cost = new Map([[first, 0]]),
      prev = new Map(),
      queue = new Set([first]);
    while (queue.size) {
      let i,
        low = Infinity;
      for (const q of queue) {
        const [x, z] = cell(q),
          c = cost.get(q) + Math.hypot(x - gx, z - gz) / G.s;
        if (c < low) {
          low = c;
          i = q;
        }
      }
      if (i === goal) break;
      queue.delete(i);
      for (const [j, d] of neighbours(i))
        if (cost.get(i) + d < (cost.get(j) ?? Infinity)) {
          cost.set(j, cost.get(i) + d);
          prev.set(j, i);
          queue.add(j);
        }
    }
    const raw = [];
    for (let i = goal; i !== undefined; i = prev.get(i))
      raw.unshift(new THREE.Vector2(...cell(i)));
    const line = [from];
    for (let i = 0; i < raw.length;) {
      // pull the route tight, like string
      let j = raw.length - 1;
      while (j > i && !clear(line.at(-1), raw[j])) j--;
      line.push(raw[j]);
      i = j + 1;
    }
    return rounded(line); // round the corners
  }
  let path = [],
    leg = 0;
  // a click anywhere else on the map ends a nap; `step` lets the cat stand up before it sets off
  function getUp() {
    if (!curled) return;
    curled = false;
    onHint("ready");
  }
  function travel(goal, look) {
    getUp();
    if (trip) {
      trip.home = [goal, look];
      return;
    }
    path = plan(goal);
    leg = 1;
    walking = path.length > 1;
    facing = look;
    lastAction = now;
    yawnAt = Infinity;
  }
  const go = (x, z) =>
    travel(
      closest((a, b) => Math.hypot(a - x, b - z)),
      null,
    ); // water and rooftops send it to the nearest open spot
  const visit = (b) =>
    travel(
      closest(
        (x, z) =>
          Math.abs(outside(b, x, z) - 0.78) * 4 +
          Math.hypot(x - cat.position.x, z - cat.position.z) * 0.3,
      ),
      b,
    );

  // ---------- going out: over the bridge, off the map, a look both ways, off the page, and back a little later ----------
  let trip = null,
    glance = 0,
    swaying = 0;
  const V = (x, z) => new THREE.Vector2(x, z),
    GATE = V(X, 1.6),
    CURB = V(X, 6.9);
  const follow = (line) => {
    path = line;
    leg = 1;
    walking = true;
    facing = null;
    lastAction = now;
    yawnAt = Infinity;
  };
  function leave() {
    if (trip) return;
    getUp();
    trip = { phase: "out", at: now, home: null };
    follow([
      ...plan(closest((x, z) => Math.hypot(x - GATE.x, z - GATE.y))),
      GATE,
      CURB,
    ]);
  }
  const spot = new THREE.Vector3(),
    edge = new THREE.Vector3(),
    right = new THREE.Vector3(),
    up = new THREE.Vector3();
  function offPage(x, z) {
    // is a cat standing here completely out of view? says which side it left by
    right.setFromMatrixColumn(camera.matrixWorld, 0);
    up.setFromMatrixColumn(camera.matrixWorld, 1);
    spot.set(x, FLOOR + 1, z);
    const dx = Math.abs(
      edge.copy(spot).addScaledVector(right, 2.1).project(camera).x -
        edge.copy(spot).project(camera).x,
    );
    const dy = Math.abs(
      edge.copy(spot).addScaledVector(up, 2.1).project(camera).y -
        edge.copy(spot).project(camera).y,
    );
    edge.copy(spot).project(camera);
    return edge.x - dx > 1
      ? "right"
      : edge.x + dx < -1
        ? "left"
        : edge.y + dy < -1
          ? "bottom"
          : null;
  }
  function wayOut() {
    // the nearest way off the page that stays clear of the map; it would rather not walk over the words
    let best = null;
    for (let a = 0; a <= 180; a += 10)
      for (let d = 2; d < 40; d += 0.4) {
        const x = CURB.x + Math.cos((a * Math.PI) / 180) * d,
          z = CURB.y + Math.sin((a * Math.PI) / 180) * d,
          side = offPage(x, z);
        if (!side) continue;
        const cost = d + (side === "right" ? 0 : side === "bottom" ? 5 : 9);
        if (!best || cost < best.cost) best = { cost, p: V(x, z) };
        break;
      }
    return best?.p ?? V(CURB.x + 30, CURB.y);
  }
  function outing() {
    lastAction = now;
    const t = now - trip.at,
      next = (phase) => {
        trip.phase = phase;
        trip.at = now;
      };
    if (trip.phase === "out" && !walking) next("look");
    else if (trip.phase === "look") {
      glance = t < 0.3 ? 0 : t < 1.5 ? 1 : t < 2.8 ? -1 : 0; // its left, then its right
      if (t > 3.2) {
        follow([V(cat.position.x, cat.position.z), wayOut()]);
        next("go");
      }
    } else if (
      trip.phase === "go" &&
      (!walking || offPage(cat.position.x, cat.position.z))
    ) {
      walking = false;
      cat.visible = false;
      onHint("away");
      next("away");
    } else if (trip.phase === "away" && t > (errand ? 1 : 5.5)) {
      const p = wayOut(),
        [goal, look] = trip.home ?? [
          closest((x, z) => Math.hypot(x - 0.75, z + 0.55)),
          null,
        ]; // found again, in case the city was turned meanwhile
      cat.position.set(p.x, FLOOR, p.y);
      cat.rotation.y = Math.atan2(CURB.x - p.x, CURB.y - p.y);
      cat.visible = true;
      trip.home = [goal, look];
      follow([...rounded([p, V(CURB.x, CURB.y + 0.3), V(X, 5.6)]), GATE]);
      onHint("ready");
      next("back");
    } else if (trip.phase === "back" && !walking) {
      const home = trip.home;
      trip = null;
      travel(...home);
    }
  }

  // ---------- pulling the lamp string: walk under it, crouch, leap, hang on for a moment, drop ----------
  let errand = null;
  const REACH = -2.45, // how far the front legs swing up,
    STRETCH = 2.3, // how much longer they get,
    PITCH = 0.6, // and how far the cat tips back
    SHOULDER = [0.48, 0.8, 0.6], // where the reaching leg starts: out to the side and up the chest,
    INWARD = -0.2; // negative: it splays out a little, so it passes beside the head instead of through it
  // where the reaching paw ends up, from the cat's feet, if it faces `yaw` and reaches with its `side` (-1 or 1) paw
  const pawAt = (side, yaw) =>
    new THREE.Vector3(0, -0.49 * STRETCH, 0.06)
      .applyEuler(new THREE.Euler(REACH, 0, -side * INWARD))
      .add(new THREE.Vector3(side * SHOULDER[0], SHOULDER[1], SHOULDER[2]))
      .multiplyScalar(BIG)
      .applyEuler(new THREE.Euler(-PITCH, yaw, 0, "YXZ"));
  const peakFor = (side, yaw) => {
    const peak = LAMP.clone().sub(pawAt(side, yaw));
    peak.y -= STRING;
    return peak;
  };
  function flip() {
    dark = !dark;
    onLights(dark);
  }
  function pulled() {
    click();
    if (dark || calm) return flip(); // back on: straight away
    flicker = now;
    document.documentElement.dataset.flicker = "lit"; // the name flickers along, see globals.css
    flutter();
  }
  function pullLamp() {
    if (errand) return;
    if (calm) return pulled();
    if (trip?.phase === "out" && cat.position.z < 1.6) trip = null; // it hadn't left yet
    // side-on to the viewer, so the leap is easy to see. `peak` puts the reaching paw on the knob
    const yaw =
        Math.atan2(camera.position.x - LAMP.x, camera.position.z - LAMP.z) + 1.15,
      peak = peakFor(Math.sin(-1.15) >= 0 ? 1 : -1, yaw); // the side facing the viewer
    errand = { phase: "walk", at: now, yaw, peak, up: 0, crouch: 0, reach: 0 };
    travel(
      closest((x, z) => Math.hypot(x - peak.x, z - peak.z)),
      null,
    );
  }
  function runErrand() {
    const e = errand,
      p = cat.position,
      t = now - e.at,
      part = (from, to) => THREE.MathUtils.clamp((t - from) / (to - from), 0, 1);
    lastAction = now;
    if (e.phase === "walk") {
      if (!walking && !trip && curl < 0.15) e.phase = "aim";
      return;
    }
    if (e.phase === "aim") {
      if (Math.abs(turnTo(e.yaw, 0.09)) > 0.04) return;
      // the paw nearer the viewer does the reaching, so the head doesn't hide it
      const near = cat.worldToLocal(camera.position.clone()).x >= 0 ? 1 : 0;
      Object.assign(e, {
        phase: "jump",
        at: now,
        from: p.clone(),
        near,
        peak: peakFor(near ? 1 : -1, e.yaw),
      });
      return;
    }
    const falling = part(1.12, 1.44);
    e.crouch =
      Math.sin(part(0, 0.42) * Math.PI) + Math.sin(part(1.4, 1.72) * Math.PI) * 0.8;
    e.up = t < 1.12 ? 1 - (1 - part(0.3, 0.7)) ** 2 : 1 - falling ** 2;
    e.reach =
      THREE.MathUtils.smoothstep(t, 0.24, 0.6) *
      (1 - THREE.MathUtils.smoothstep(t, 1.12, 1.4));
    if (t > 0.7 && t < 1.12) tug = 0.42 * THREE.MathUtils.smoothstep(t, 0.7, 0.9);
    p.x = THREE.MathUtils.lerp(e.from.x, e.peak.x, e.up);
    p.z = THREE.MathUtils.lerp(e.from.z, e.peak.z, e.up);
    if (!e.pulled && t > 0.9) {
      e.pulled = true;
      pulled();
    }
    if (!e.dropped && t > 1.12) {
      e.dropped = true;
      swingSpeed = 0.16; // letting go sets the lamp swinging
    }
    if (t > 1.75) errand = null;
  }
  const pose = () => {
    cat.updateMatrixWorld(true);
    for (const c of solidCat) c.part.localToWorld(c.p.copy(c.at));
  };
  // click the cat to curl it up; it stays there until it, or somewhere else on the map, is clicked
  function nap() {
    if (trip) return;
    curled = !curled;
    walking = false;
    facing = null;
    lastAction = now;
    yawnAt = Infinity;
    onHint(curled ? "napping" : "ready");
    if (!curled) return;
    curlSide = cat.worldToLocal(camera.position.clone()).x >= 0 ? 1 : -1; // curl towards the viewer
    purr();
  }
  function ring(b, vol) {
    b.glow = 1;
    if (!b.tree) speak(b, vol);
  }

  const ray = new THREE.Raycaster(),
    mouse = new THREE.Vector2(0.2, 0),
    ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const look = new THREE.Vector3(2, 0, 8);
  let down = null;
  const aim = (e) => {
    mouse.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
    ray.setFromCamera(mouse, camera);
  };
  addEventListener(
    "pointermove",
    (e) => {
      aim(e);
      renderer.domElement.style.cursor =
        !e.buttons && ray.intersectObject(lampTarget).length ? "pointer" : "";
      ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -1), look);
    },
    { signal },
  );
  renderer.domElement.addEventListener("pointerdown", (e) => {
    wake();
    down = [e.clientX, e.clientY];
  });
  renderer.domElement.addEventListener("pointerup", (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    aim(e);
    if (errand) return; // busy with the lamp
    if (ray.intersectObject(lampTarget).length) return pullLamp();
    if (cat.visible && ray.intersectObject(cat, true).length) return nap();
    const hit = ray.intersectObjects(
      buildings.map((b) => b.g),
      true,
    )[0];
    if (hit) {
      let o = hit.object;
      while (!o.userData.building) o = o.parent;
      const b = o.userData.building;
      b.hop = 1;
      ring(b);
      offer(b);
      return visit(b);
    }
    offer(null);
    const p = new THREE.Vector3();
    if (ray.intersectObject(bridge, true).length) return leave();
    if (
      ray.ray.intersectPlane(ground, p) &&
      p.z > 4.2 &&
      p.z < D / 2 + 2 &&
      Math.abs(p.x) < W / 2
    )
      return leave(); // the far bank, or just past it
    if (
      ray.ray.intersectPlane(ground, p) &&
      Math.abs(p.x) < W / 2 + 0.5 &&
      Math.abs(p.z) < D / 2 + 0.5
    )
      go(p.x, p.z);
  });

  // ---------- animation ----------
  const damp = THREE.MathUtils.damp,
    tmp = new THREE.Vector3();

  // the cat's solid shape, as balls that move with its actual pose: [part, x, y, z, radius]
  const solidCat = [
    [head, 0, 0, 0.02, 0.575],
    [body, 0, 0.97, 0.5, 0.52],
    [body, 0, 0.8, 0.15, 0.6],
    [body, 0, 0.8, -0.3, 0.6],
    [body, 0, 0.8, -0.6, 0.48],
    [body, 0.28, 0.22, 0.58, 0.2],
    [body, -0.28, 0.22, 0.58, 0.2],
    [body, 0.3, 0.22, -0.55, 0.2],
    [body, -0.3, 0.22, -0.55, 0.2],
    ...[1, 3, 5].map((i) => [tail[i], 0, 0.08, 0, 0.12]),
  ].map(([part, x, y, z, r]) => ({
    part,
    at: new THREE.Vector3(x, y, z),
    r: r * BIG + 0.015,
    p: new THREE.Vector3(),
  }));

  // ---------- soft buildings: the cat presses them flat, and a few seconds after it moves on they puff back up ----------
  const FLAT = 0.26,
    WAIT = 3;
  const bulge = (k) => (k < 1 ? 1 + (1 - k) * 0.22 : 1 - (k - 1) * 0.4); // squeezed out sideways when flat, a bit slimmer when stretched
  const paws = new Set([5, 6, 7, 8]);
  // would the cat be touching this building if it stood at full height?
  function hits(b, wide = 1) {
    return solidCat.some((c) =>
      b.boxes.some(([hx, hz, low, high]) => {
        const dx = Math.max(0, Math.abs(c.p.x - b.x) - hx * wide),
          dz = Math.max(0, Math.abs(c.p.z - b.z) - hz * wide),
          dy = Math.max(0, low - c.p.y, c.p.y - high);
        return dx * dx + dy * dy + dz * dz < c.r * c.r;
      }),
    );
  }
  // how tall can it be right now (1 = full height) and still fit underneath the cat?
  function room(b, wide) {
    let k = 9;
    solidCat.forEach((c, i) => {
      if (paws.has(i)) return; // paws stand on top instead
      for (const [hx, hz, , high] of b.boxes) {
        const d = Math.hypot(
          Math.max(0, Math.abs(c.p.x - b.x) - hx * wide),
          Math.max(0, Math.abs(c.p.z - b.z) - hz * wide),
        );
        if (d < c.r) {
          const under = c.p.y - Math.sqrt(c.r * c.r - d * d);
          if (under < high * k) k = under / high;
        }
      }
    });
    return k;
  }
  function squash(b, dt) {
    const near = Math.hypot(b.x - cat.position.x, b.z - cat.position.z) < 5,
      low = (curled ? 0.2 : FLAT) / b.top; // a napping cat sinks into it a little
    if (near && hits(b, b.flat ? 1.25 : 1))
      b.flat = WAIT; // stays flat for as long as the cat is on it, and a little after
    else b.flat = Math.max(0, b.flat - dt);
    if (b.flat) {
      b.puff = damp(b.puff, low, 13, dt);
      b.rush = 0;
    } else {
      b.rush += ((1 - b.puff) * 55 - b.rush * 7) * dt;
      b.puff += b.rush * dt;
    } // reinflates, overshoots, wobbles
    if (near)
      for (let i = 0; i < 4; i++) {
        const k = Math.max(low, room(b, bulge(b.puff)));
        if (b.puff > k) {
          b.puff = k;
          b.rush = Math.min(0, b.rush);
        }
      }
    if (!b.touching && b.flat) {
      b.touching = true;
      ring(b, 0.8);
    } else if (b.touching && !b.flat && b.puff > 0.8) b.touching = false;
    hush(b, dt);
  }
  // how high is the squashed building under this paw?
  const cushion = (x, z) =>
    buildings.reduce(
      (h, b) =>
        b.tree || b.puff > 0.5 || outside(b, x, z) > 0.1
          ? h
          : Math.max(h, b.puff * b.top),
      0,
    );
  function neededTree(b, dir) {
    const s = b.tall;
    for (let a = 0; a < 1.5; a += 0.04) {
      const sin = Math.sin(a),
        cos = Math.cos(a);
      if (
        solidCat.every(
          (c) =>
            Math.hypot(
              c.p.x - b.x - dir[0] * sin * 0.78 * s,
              c.p.y - cos * 0.78 * s,
              c.p.z - b.z - dir[1] * sin * 0.78 * s,
            ) >
              c.r + 0.4 * s &&
            Math.hypot(
              c.p.x - b.x - dir[0] * sin * 0.3 * s,
              c.p.y - cos * 0.3 * s,
              c.p.z - b.z - dir[1] * sin * 0.3 * s,
            ) >
              c.r + 0.05,
        )
      )
        return a;
    }
    return 1.5;
  }
  const axis = new THREE.Vector3();
  function bend(b, dt) {
    // trees are springy: they lean out of the way and swing back
    let want = 0;
    if (Math.hypot(b.x - cat.position.x, b.z - cat.position.z) < 5) {
      const c = solidCat.reduce(
        (m, c) => {
          const d = Math.hypot(c.p.x - b.x, c.p.z - b.z) - c.r;
          return d < m[0] ? [d, c] : m;
        },
        [1e9],
      )[1];
      if (!b.dir) {
        const d = Math.hypot(b.x - c.p.x, b.z - c.p.z) || 1;
        b.next = [(b.x - c.p.x) / d, (b.z - c.p.z) / d];
      }
      want = neededTree(b, b.dir ?? b.next);
      if (want > 0) b.dir ??= b.next;
    }
    b.speed += (-95 * b.angle - 5 * b.speed) * dt;
    b.angle += b.speed * dt;
    if (b.angle < want) {
      b.angle = want;
      b.speed = Math.max(0, b.speed);
    }
    if (b.angle <= 0) {
      b.speed = b.speed < -0.6 ? -b.speed * 0.32 : 0;
      b.angle = 0;
      if (!b.speed && !want) b.dir = null;
    }
    if (b.dir)
      b.g.quaternion.setFromAxisAngle(axis.set(b.dir[1], 0, -b.dir[0]), b.angle);
    else b.g.quaternion.identity();
  }
  function react(b, dt) {
    if (b.tree) return bend(b, dt);
    squash(b, dt);
    b.hop = Math.max(0, b.hop - dt * 2.4);
    const k = Math.sin(b.hop * 9) * b.hop,
      [x, y, z] = b.size,
      wide = bulge(b.puff);
    b.g.scale.set(
      x * wide * (1 + k * 0.05),
      y * b.puff * (1 - k * 0.09),
      z * wide * (1 + k * 0.05),
    );
    b.glow = b.touching ? 1 : Math.max(0, b.glow - dt / 9);
    b.glass.emissiveIntensity = Math.max(
      night * b.evening,
      Math.min(1, b.glow * 1.6) * (1.25 + night * 0.35),
    );
  }

  const turnTo = (want, rate) => {
    const t = Math.atan2(
      Math.sin(want - cat.rotation.y),
      Math.cos(want - cat.rotation.y),
    );
    cat.rotation.y += t * Math.min(1, rate);
    return t;
  };
  function step(dt) {
    now += dt;
    const p = cat.position,
      rising = !curled && curl > 0.15; // get up before going anywhere
    if (rising) lastAction = now;
    else if (walking) {
      const end = path.at(-1),
        left = Math.hypot(end.x - p.x, end.y - p.z);
      let q = path[leg],
        ahead = leg; // look a little way down the route to choose a heading
      while (
        ahead < path.length - 1 &&
        Math.hypot(path[ahead].x - p.x, path[ahead].y - p.z) < 0.35
      )
        ahead++;
      const h = path[ahead],
        turn = left > 0.1 ? turnTo(Math.atan2(h.x - p.x, h.y - p.z), dt * 6) : 0;
      let v =
        (errand ? 3.4 : 1.9) *
        Math.max(0.18, Math.cos(turn)) *
        Math.min(1, left * 1.6 + 0.25) *
        dt;
      while (v > 0 && walking) {
        // move along the route itself, so nothing can hold the cat in place
        q = path[leg];
        const d = Math.hypot(q.x - p.x, q.y - p.z);
        if (d <= v) {
          p.x = q.x;
          p.z = q.y;
          v -= d;
          if (++leg >= path.length) walking = false;
        } else {
          p.x += ((q.x - p.x) / d) * v;
          p.z += ((q.y - p.z) / d) * v;
          v = 0;
        }
      }
      stride += dt * (errand ? 14 : 9);
      lastAction = now;
    } else if (facing) {
      const t = turnTo(Math.atan2(facing.x - p.x, facing.z - p.z), dt * 4);
      if (Math.abs(t) < 0.03) facing = null;
      lastAction = now;
    }
    if (trip) outing();
    if (errand) runErrand();
    if (!errand || errand.dropped) tug = damp(tug, 0, 14, dt);
    lights(dt);
    eyeWhite.emissiveIntensity = 0.25 + night * 0.55;
    foot.toggleAttribute("data-under", cat.visible && p.z > 4.6); // the words step aside while the cat walks over them
    // paws follow the ground: up and over the bridge, and down off the edge of the map
    const fx = Math.sin(cat.rotation.y) * 0.72,
      fz = Math.cos(cat.rotation.y) * 0.72;
    const front = groundAt(p.x + fx, p.z + fz),
      back = groundAt(p.x - fx, p.z - fz),
      hump = Math.max(0, groundAt(p.x, p.z) - (front + back) / 2);
    p.y = (front + back) / 2;
    cat.rotation.x = Math.atan2(back - front, 1.44);
    const { up: air = 0, reach = 0, crouch = 0 } = errand ?? {};
    if (air) p.y += (errand.peak.y - tug - p.y) * air;
    cat.rotation.x -= reach * PITCH;
    swaying = damp(swaying, p.z > 1.9 && p.z < 5.6 ? 1 : 0, 6, dt); // tucks its feet in to fit between the rails
    curl = damp(curl, curled ? 1 : 0, 5, dt);
    const idle = now - lastAction,
      loaf = !walking && !curled && idle > 2.5,
      asleep = loaf && idle > 14;
    gait = damp(gait, walking && !rising ? 1 : 0, 9, dt);
    if (loaf && yawnAt === Infinity) yawnAt = now + 0.5; // sits down, then yawns, and again every so often
    if (!loaf) yawnAt = Infinity;
    if (now > yawnAt + 2.4) yawnAt = now + 9;
    const y = (now - yawnAt) / 2.4;
    yawn = damp(
      yawn,
      y > 0 && y < 0.8
        ? Math.min(1, Math.sin(Math.min(1, y / 0.8) * Math.PI) * 1.35)
        : 0,
      14,
      dt,
    );

    // cat pose. curl goes from 0 (standing) to 1 (a round ball with its chin on its tail)
    const mix = (a, b) => a + (b - a) * curl,
      k = curlSide;
    body.position.y = damp(
      body.position.y,
      -(curled ? 0.3 : loaf ? 0.4 : crouch * 0.45) +
        Math.abs(Math.sin(stride)) * 0.05 * gait +
        hump * 0.7,
      7,
      dt,
    );
    const breathe = calm
      ? 0
      : Math.sin(now * (asleep || curled ? 1.6 : 2.4)) * (curled ? 0.022 : 0.012);
    body.scale.set(1 + breathe, 1 + breathe, 1);
    belly.scale.set(mix(1, 1.2), mix(1, 0.9), mix(1, 0.8));
    belly.position.set(0, mix(0.8, 0.78), mix(-0.05, -0.08));
    chest.position.set(k * mix(0, 0.2), mix(0.95, 0.7), mix(0.5, 0.34));
    head.position.set(k * mix(0, 0.4), mix(1.42, 0.9), mix(0.82, 0.6));
    legs.forEach((l, i) => {
      const swing = Math.sin(stride + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.55 * gait;
      l.position.x = (i % 2 ? 1 : -1) * ((i < 2 ? 0.3 : 0.33) - swaying * 0.11);
      l.rotation.x = damp(l.rotation.x, curled ? (i < 2 ? -0.9 : 0.9) : swing, 14, dt);
      const s = Math.sin(cat.rotation.y) * BIG,
        c = Math.cos(cat.rotation.y) * BIG,
        lx = l.position.x,
        lz = l.position.z;
      const lift =
        curled || loaf
          ? 0
          : cushion(p.x + lx * c + lz * s, p.z - lx * s + lz * c) / BIG / 0.6;
      l.scale.y = damp(
        l.scale.y,
        curled ? 0.3 : loaf ? 0.38 : 1 - Math.min(0.5, lift) - crouch * 0.45,
        14,
        dt,
      );
      if (reach) {
        // one front paw stretched up to the knob, the other bent at the chest, back legs kicked out behind
        const lerp = THREE.MathUtils.lerp,
          up = i === errand.near,
          side = i ? 1 : -1;
        if (i < 2)
          l.position.x = lerp(l.position.x, side * (up ? SHOULDER[0] : 0.22), reach);
        l.position.y = lerp(0.6, up ? SHOULDER[1] : 0.6, reach);
        if (i < 2) l.position.z = lerp(0.55, up ? SHOULDER[2] : 0.55, reach);
        l.rotation.x = lerp(l.rotation.x, up ? REACH : i < 2 ? -1.25 : 0.95, reach);
        l.rotation.z = lerp(0, up ? -side * INWARD : 0, reach);
        l.scale.y = lerp(l.scale.y, up ? STRETCH : i < 2 ? 0.72 : 1.1, reach);
      }
    });
    tail[0].position.set(k * mix(0, 0.05), mix(0.95, 0.43), mix(-0.85, -0.9));
    tail.forEach((t, i) => {
      if (i) t.position.y = mix(0.17, 0.255);
      t.children[0].scale.y = mix(1, 1.45);
      t.children[0].position.y = mix(0.08, 0.13);
      const wag =
        Math.sin(now * (walking ? 3.4 : 1.7) - i * 0.5) * (calm && !walking ? 0 : 0.09);
      const wrap = -k * (i === 0 ? 1.45 : 0.335) + (i > 3 ? wag * 0.8 : 0);
      t.rotation.z = damp(t.rotation.z, curled ? wrap : wag + (loaf ? 0.2 : 0), 6, dt);
      t.rotation.x = damp(
        t.rotation.x,
        i === 0
          ? curled
            ? -1.57
            : loaf
              ? -1.5
              : -0.75
          : curled
            ? 0
            : loaf
              ? 0.02
              : i > 3
                ? -0.2
                : 0.12,
        6,
        dt,
      );
    });

    // eyes and head follow the cursor
    tmp.copy(look);
    cat.worldToLocal(tmp);
    const yaw = THREE.MathUtils.clamp(Math.atan2(tmp.x, tmp.z), -1.1, 1.1);
    const awake = !asleep && !curled;
    head.rotation.y = damp(
      head.rotation.y,
      curled
        ? k * 0.75
        : errand && errand.phase !== "walk"
          ? 0
          : trip
            ? glance * 1.05
            : awake
              ? yaw * (walking ? 0.3 : 0.7)
              : 0,
      5,
      dt,
    );
    head.rotation.z = damp(head.rotation.z, curled ? -k * 0.22 : 0, 5, dt);
    head.rotation.x = damp(
      head.rotation.x,
      errand && errand.phase !== "walk"
        ? -0.35
        : yawn > 0.05
          ? -0.42 * yawn
          : curled
            ? 0.2
            : asleep
              ? 0.28
              : 0,
      yawn > 0.05 ? 9 : 4,
      dt,
    );
    mouth.visible = yawn > 0.03;
    mouth.scale.set(0.55 + yawn * 0.45, Math.max(0.02, yawn), 0.6 + yawn * 0.4);
    const blink = !calm && now % 4.7 < 0.13,
      yawning = y > -0.1 && y < 0.95;
    eyes.forEach((e) => {
      e.scale.y = damp(
        e.scale.y,
        loaf || curled || blink || yawning ? 0.09 : 1,
        blink ? 24 : 14,
        dt,
      );
      e.userData.pupil.position.x = damp(
        e.userData.pupil.position.x,
        trip ? glance * 0.04 : awake ? yaw * 0.04 : 0,
        8,
        dt,
      );
    });
    ears.forEach((e, i) => {
      e.rotation.x = !calm && (now + i * 2.3) % 6.1 < 0.16 ? -0.3 : 0;
    });

    pose();
    for (const b of buildings) react(b, dt);

    // the signs bob gently and always face the viewer
    signs.forEach((g, i) => {
      g.position.y = g.userData.y + (calm ? 0 : Math.sin(now * 1.8 + i * 2) * 0.035);
      g.rotation.y = Math.atan2(
        camera.position.x - g.parent.position.x,
        camera.position.z - g.parent.position.z,
      );
    });
    caret.visible = calm || now % 1.1 < 0.65;

    // city life
    if (!calm) {
      disc.rotation.y -= dt * 1.6;
      boats.forEach((b, i) => {
        b.position.x = b.userData.x + Math.sin(now * 0.25 + i * 2) * 0.9;
        b.rotation.z = Math.sin(now * 1.3 + i) * 0.05;
      });
    }
    steam.forEach((m, i) => {
      const k = ((calm ? 0.4 : now * 0.32) + i / 3) % 1;
      m.position.set(Math.sin(k * 6 + i) * 0.08, 0.62 + k * 0.75, 0);
      m.scale.setScalar(0.5 + k * 0.9);
      m.material.opacity = Math.sin(k * Math.PI) * 0.6;
    });
  }

  // the words go above the city instead of beside it; the opposite of `beside` in globals.css
  const stacked = matchMedia(
    "(max-width: 767.98px), (max-width: 959.98px) and (orientation: portrait)",
  );
  function resize() {
    const w = innerWidth,
      h = innerHeight,
      narrow = stacked.matches;
    longCord.visible = !narrow;
    shortCord.visible = narrow;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    const across = narrow ? w : w * 0.63; // how much of the page the city may fill
    camera.fov = THREE.MathUtils.clamp(
      (2 * Math.atan(((9.2 / 25) * h) / across) * 180) / Math.PI,
      22,
      75,
    );
    camera.setViewOffset(
      w,
      h,
      narrow ? 0 : -w * 0.19,
      narrow ? -Math.max(h * 0.13, 150) : -h * 0.02,
      w,
      h,
    );
    camera.updateProjectionMatrix();
  }
  addEventListener("resize", resize, { signal });
  resize();

  // keep the hint right under the map, however it is turned
  const corner = new THREE.Vector3();
  let doorOf = null;
  function offer(b) {
    // light up the link for this building, or put it away
    doorOf = b?.door ? b : null;
    onDoor(doorOf?.door ?? null);
  }
  function placeDoor() {
    // over its house, clear of the tallest rooftop
    if (!doorOf) return;
    let high = innerHeight;
    for (const b of buildings)
      if (!b.tree)
        high = Math.min(
          high,
          ((1 - corner.set(b.x, b.top, b.z).project(camera).y) / 2) * innerHeight,
        );
    const onScreen = (x, y, z) => {
      corner.set(x, y, z).project(camera);
      return [((corner.x + 1) / 2) * innerWidth, ((1 - corner.y) / 2) * innerHeight];
    };
    const w = door.offsetWidth,
      h = door.offsetHeight,
      top = Math.max(70, high - h - 14);
    let left = onScreen(doorOf.x, 1, doorOf.z)[0] - w / 2;
    // step aside if the lamp is in the way
    const [lampX, lampLow] = onScreen(LAMP.x, LAMP.y - STRING, LAMP.z),
      lampHigh = onScreen(LAMP.x, LAMP.y + 1.15, LAMP.z)[1],
      half = (lampLow - lampHigh) * 0.45 + 8;
    if (top < lampLow && top + h > lampHigh)
      left =
        left + w / 2 < lampX
          ? Math.min(left, lampX - half - w)
          : Math.max(left, lampX + half);
    door.style.transform = `translate(${Math.round(THREE.MathUtils.clamp(left, 8, innerWidth - w - 8))}px, ${Math.round(top)}px)`;
  }
  function placeHint() {
    let low = 0;
    for (const x of [-W / 2, W / 2])
      for (const z of [-D / 2, D / 2])
        low = Math.max(
          low,
          ((1 - corner.set(x, -0.62, z).project(camera).y) / 2) * innerHeight,
        );
    const mid = ((corner.set(0, 0, 0).project(camera).x + 1) / 2) * innerWidth;
    foot.style.transform = `translate(${Math.round(THREE.MathUtils.clamp(mid - foot.offsetWidth / 2, 16, innerWidth - foot.offsetWidth - 16))}px, ${Math.round(Math.min(low + 14, innerHeight - foot.offsetHeight - 14))}px)`;
  }

  let last = performance.now();
  renderer.setAnimationLoop((t) => {
    const dt = Math.min(0.05, Math.max(0, (t - last) / 1000));
    last = t;
    for (let i = 0; i < 2; i++) step(dt / 2);
    controls.update();
    renderer.render(scene, camera);
    placeHint();
    placeDoor();
  });

  function dispose() {
    document.documentElement.removeAttribute("data-flicker");
    listeners.abort();
    renderer.setAnimationLoop(null);
    controls.dispose();
    audio?.close();
    scene.traverse((o) => {
      o.geometry?.dispose();
      o.material?.map?.dispose();
      o.material?.dispose();
      if (o.isInstancedMesh) o.dispose();
    });
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  }
  return { setSound, pullLamp, dispose };
}
