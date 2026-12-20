import * as T from "three";

import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

function surface(size: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  draw(canvas.getContext("2d")!);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function mountStack(
  canvas: HTMLCanvasElement,
  control: { closed: boolean; angle: number; user: string; counts:number[] },
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.4));
  const scene = new T.Scene();
  const room = new RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  const env = pmrem.fromScene(room, 0.025);
  room.dispose();
  pmrem.dispose();
  scene.environment = env.texture;
  scene.environmentIntensity = 0.78;
  const camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 100);
  camera.position.set(0, 10, 13);
  camera.lookAt(0, 0, 0);
  const light = new T.DirectionalLight(0xfff9ee, 1.4);
  light.position.set(-4, 7, 3);
  scene.add(light);
  const root = new T.Group();
  scene.add(root);
  const layers = Array.from({ length: 3 }, () => {
    const group = new T.Group();
    root.add(group);
    return group;
  });

  const [activity, readme, profile] = layers;
  const material = (color: number, metalness = 0.12, roughness = 0.58) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const paper = material(0xece9e1);
  const ink = material(0x181819);
  const pumpkin = material(0xff4900, 0.03);
  const textures: T.Texture[] = [];
  const batches = new Map<T.Group, Map<T.Material, T.BufferGeometry[]>>();
  function add(
    layer: T.Group,
    geo: T.BufferGeometry,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    if (!batches.has(layer)) batches.set(layer, new Map());
    const list = batches.get(layer)!;
    if (!list.has(mat)) list.set(mat, []);
    const shape = geo.index ? geo.toNonIndexed() : geo;
    if (shape !== geo) geo.dispose();
    list.get(mat)!.push(shape.translate(x, y, z));
  }
  function box(
    g: T.Group,
    m: T.Material,
    w: number,
    h: number,
    d: number,
    x = 0,
    y = 0,
    z = 0,
    r = 0,
  ) {
    // Keep the edge radius independent of the thickness of each card.
    const a = w / 2,
      b = d / 2;
    const edge = Math.min(h * 0.22, r * 0.42);
    const corner = w > 1 ? r * 2 : r;
    const outline = new T.Shape();
    outline.moveTo(-a + corner, -b);
    outline.lineTo(a - corner, -b);
    outline.quadraticCurveTo(a, -b, a, -b + corner);
    outline.lineTo(a, b - corner);
    outline.quadraticCurveTo(a, b, a - corner, b);
    outline.lineTo(-a + corner, b);
    outline.quadraticCurveTo(-a, b, -a, b - corner);
    outline.lineTo(-a, -b + corner);
    outline.quadraticCurveTo(-a, -b, -a + corner, -b);
    const geometry = new T.ExtrudeGeometry(outline, {
      depth: h - 2 * edge,
      bevelSegments: 2,
      curveSegments: w > 1 ? 6 : 2,
      bevelSize: edge,
      bevelThickness: edge,
    });
    add(g, geometry.rotateX(-Math.PI / 2), m, x, y - h / 2 + edge, z);
  }
  function disc(
    g: T.Group,
    m: T.Material,
    r: number,
    h: number,
    x: number,
    y: number,
    z: number,
  ) {
    add(g, new T.CylinderGeometry(r, r, h, 28), m, x, y, z);
  }

  function sheet(
    group: T.Group,
    background: T.Material,
    draw: (ctx: CanvasRenderingContext2D) => void,
  ) {
    box(group, background, 5.36, 0.19, 3.12, 0, 0, 0, 0.094);
    const map = surface(1536, (c) => {
      c.scale(1.5, 1.5 * 1.75);
      draw(c);
    });
    textures.push(map);
    const plane = new T.PlaneGeometry(5.14, 2.9).rotateX(-Math.PI / 2);
    add(
      group,
      plane,
      new T.MeshBasicMaterial({ map, transparent: true }),
      0,
      0.097,
      0,
    );
    return map;
  }
  function rectangle(
    c: CanvasRenderingContext2D,
    color: string,
    x: number,
    y: number,
    w: number,
    h: number,
    r = 8,
  ) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  function label(
    c: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    size: number,
    color: string,
    mono = false,
  ) {
    c.font = "bold " + size + "px " + (mono ? "monospace" : "Arial");
    c.fillStyle = color;
    c.fillText(text, x, y);
  }
  sheet(activity, paper, (c) =>
    label(c, "Contributions", 30, 68, 42, "#23221e"),
  );
  const greens = [0xc0c8bd, 0x8ad998, 0x30ba68, 0x01964a, 0x006139].map(
    (color) => material(color),
  );
  // Reuse one cube per calendar cell instead of building individual extrusions.
  const cells=new T.InstancedMesh(new T.BoxGeometry(.194,1,.246),material(0xffffff),147)
  const transform=new T.Matrix4()
  activity.add(cells)
  cells.frustumCulled=false
  let drawn:number[]|null=null
  function updateCalendar(counts:number[]){
    const max=Math.max(1,...counts)
    cells.count=counts.length
    counts.forEach((n,i)=>{
      const level=n?Math.ceil(4*Math.sqrt(n/max)):0
      const height=.032+level*.093
      transform.makeScale(1,height,1).setPosition((Math.floor(i/7)-10)*.238,.097+height/2,.24+(i%7-3)*.31)
      cells.setMatrixAt(i,transform)
      cells.setColorAt(i,greens[level].color)
    })
    cells.instanceMatrix.needsUpdate=true
    if(cells.instanceColor)cells.instanceColor.needsUpdate=true
    drawn=counts
  }
  sheet(readme, ink, (c) => {
    label(c, "README.md", 52, 95, 54, "#ffffff", true);
    rectangle(c, "#464542", 50, 140, 910, 3);
    const lines = [
      ["#", " Hello, world!"],
      ["##", " About me"],
      ["+", " I build for the web."],
      ["+", " TypeScript · React · CSS"],
    ];
    lines.forEach(([prefix, text], i) => {
      label(
        c,
        prefix,
        54,
        231 + i * 92,
        47,
        i < 2 ? "#ff733b" : "#78dd93",
        true,
      );
      label(
        c,
        text,
        117,
        231 + i * 92,
        47,
        i === 0 ? "#ffffff" : "#dddcd9",
        true,
      );
    });
  });
  function drawProfile(c: CanvasRenderingContext2D, user: string) {
    c.clearRect(0, 0, 1024, 586);
    rectangle(c, "#d0cec6", 0, 98, 1024, 3);
    label(c, "github.com", 431, 63, 32, "#6b6962", true);
    label(
      c,
      "@" + (user.length > 17 ? user.slice(0, 16) + "…" : user),
      433,
      283,
      Math.min(82, 910 / (user.length + 1)),
      "#191916",
    );
    rectangle(c, "#bdbcb6", 436, 338, 477, 24, 12);
    rectangle(c, "#dbdad4", 436, 393, 308, 24, 12);
    rectangle(c, "#181817", 436, 470, 187, 69, 34);
    label(c, "main", 480, 518, 40, "white", true);
  }
  let current = "";
  const identity = sheet(profile, paper, (c) => drawProfile(c, "priyanshubishtme"));
  [pumpkin, material(0xffb534), greens[2]].forEach((color, i) =>
    disc(profile, color, 0.075, 0.027, -2.32 + i * 0.24, 0.111, -1.24),
  );
  box(profile, pumpkin, 1.78, 0.24, 1.78, -1.36, 0.22, 0.28, 0.12);
  for (const sign of [-1, 1]) {
    box(
      profile,
      ink,
      0.206,
      0.068,
      0.385,
      -1.36 + sign * 0.34,
      0.344,
      0.006,
      0.016,
    );
    box(
      profile,
      ink,
      0.21,
      0.068,
      0.207,
      -1.36 + sign * 0.46,
      0.344,
      0.538,
      0.016,
    );
  }
  box(profile, ink, 0.81, 0.068, 0.2, -1.36, 0.344, 0.72, 0.016);
  for (const [layer, materials] of batches) {
    for (const [mat, parts] of materials) {
      layer.add(new T.Mesh(mergeGeometries(parts), mat));
      parts.forEach((p) => p.dispose());
    }
  }
  batches.clear();
  const resize = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const half = Math.max(3.77, (3.32 * h) / w);
    camera.top = half;
    camera.bottom = -half;
    camera.right = (half * w) / h;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    dirty = true;
  });
  resize.observe(canvas);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = true,
    dirty = true;
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  observer.observe(canvas);
  let drag: number | undefined;
  let tilt = 0;
  canvas.onpointerdown = (e) => {
    drag = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onlostpointercapture = () => {
    drag = undefined;
  };
  canvas.onpointermove = (e) => {
    if (drag !== undefined) {
      control.angle += (e.clientX - drag) * 0.012;
      drag = e.clientX;
    } else if (!reduced.matches)
      tilt = (e.offsetX / canvas.clientWidth - 0.5) * 0.26;
  };
  canvas.onpointerleave = () => {
    tilt = 0;
  };
  let spread = reduced.matches ? 1 : 0,
    theta = -0.46,
    last = 0;
  renderer.setAnimationLoop((ms) => {
    if (!visible || ms - last < 30) return;
    last = ms;
    if(drawn!==control.counts){updateCalendar(control.counts);dirty=true}
    const goal = control.closed ? 0 : 1;
    const angle = control.angle - 0.46 + tilt;
    if (
      reduced.matches &&
      !dirty &&
      current === (control.user || "priyanshubishtme") &&
      spread === goal &&
      theta === angle
    )
      return;
    const speed = reduced.matches ? 1 : 0.132;
    spread += (goal - spread) * speed;
    theta += (angle - theta) * speed;
    const time = reduced.matches ? 0 : ms * 0.001;
    root.rotation.y = theta + 0.076 * Math.sin(time * 0.79);
    root.position.y = 0.062 * Math.sin(time * 1.66);

    const user = control.user || "priyanshubishtme";
    if (user !== current) {
      current = user;
      drawProfile(identity.image.getContext("2d"), user);
      identity.needsUpdate = true;
    }
    const closed = [-0.69, 0.01, 0.24];
    const open = [-2.19, -0.12, 1.94];
    layers.forEach((g, i) => {
      g.position.y =
        closed[i] +
        spread * (open[i] - closed[i] + 0.054 * Math.sin(time * 2 + i));
    });
    renderer.render(scene, camera);
    dirty = false;
  });
  return () => {
    renderer.setAnimationLoop(null);
    resize.disconnect();
    observer.disconnect();
    canvas.onpointerdown =
      canvas.onpointermove =
      canvas.onpointerleave =
      canvas.onlostpointercapture =
        null;
    scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        o.material.dispose();
      }
    });
    [...textures, env].forEach((t) => t.dispose());
    cells.dispose();greens.forEach(g=>g.dispose());renderer.dispose();
  };
}
