"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { ProfileData } from "@/lib/types";
import { formatCompact } from "@/lib/utils";

function makeSlabTexture(opts: {
  eyebrow: string;
  tag?: string;
  variant: "profile" | "repos" | "languages" | "terminal";
  profile: ProfileData;
}): THREE.CanvasTexture {
  const { eyebrow, tag, variant, profile } = opts;
  const canvas = document.createElement("canvas");
  canvas.width = variant === "terminal" ? 560 : 680;
  canvas.height = variant === "terminal" ? 280 : 420;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const w = canvas.width;
  const h = canvas.height;
  const isIvory = variant === "profile";

  const bg = isIvory ? "#F3F0E8" : "#1C1F18";
  const border = isIvory ? "rgba(23,25,20,0.18)" : "rgba(243,240,232,0.16)";
  const ink = isIvory ? "#171914" : "#F3F0E8";
  const mute = isIvory ? "#5D6056" : "#8E9284";
  const accent = "#E36C42";
  const lime = "#D7FF62";
  const sage = "#78966D";

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle top accent hairline
  ctx.fillStyle = variant === "profile" ? accent : variant === "terminal" ? lime : sage;
  ctx.fillRect(0, 0, w, 6);

  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, w - 2, h - 2);

  // Header row
  ctx.fillStyle = variant === "terminal" ? lime : accent;
  ctx.font = "500 17px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText(eyebrow.toUpperCase(), 36, 48);

  if (tag) {
    ctx.fillStyle = mute;
    ctx.font = "400 16px ui-monospace, SFMono-Regular, Menlo, monospace";
    const tw = ctx.measureText(tag).width;
    ctx.fillText(tag, w - 36 - tw, 48);
  }

  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(36, 70);
  ctx.lineTo(w - 36, 70);
  ctx.stroke();

  if (variant === "profile") {
    // Monogram badge
    ctx.fillStyle = "#171914";
    ctx.fillRect(36, 102, 74, 74);
    ctx.fillStyle = lime;
    ctx.font = "700 30px system-ui, sans-serif";
    ctx.fillText(profile.login.slice(0, 2).toUpperCase(), 51, 149);

    ctx.fillStyle = ink;
    ctx.font = "700 38px system-ui, sans-serif";
    ctx.fillText(profile.name.slice(0, 22), 130, 136);

    ctx.fillStyle = mute;
    ctx.font = "400 20px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(`@${profile.login}`, 130, 168);

    // Hairline before metrics
    ctx.strokeStyle = border;
    ctx.beginPath();
    ctx.moveTo(36, 224);
    ctx.lineTo(w - 36, 224);
    ctx.stroke();

    const stats = [
      { k: "REPOS", v: formatCompact(profile.publicRepos) },
      { k: "STARS", v: formatCompact(profile.totalStars) },
      { k: "ACTIVITY", v: formatCompact(profile.contributions.total) },
    ];
    stats.forEach((s, i) => {
      const x = 36 + i * 206;
      ctx.fillStyle = mute;
      ctx.font = "400 15px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText(s.k, x, 266);
      ctx.fillStyle = i === 2 ? "#4F7D45" : ink;
      ctx.font = "700 42px system-ui, sans-serif";
      ctx.fillText(s.v, x, 322);
    });

    ctx.fillStyle = mute;
    ctx.font = "400 16px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(`STREAK · ${profile.contributions.bestStreak} DAYS BEST`, 36, 376);
  } else if (variant === "repos") {
    const list = profile.repos.slice(0, 4);
    let y = 122;
    for (const r of list) {
      ctx.fillStyle = ink;
      ctx.font = "600 22px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText(r.name.slice(0, 22), 36, y);

      ctx.fillStyle = lime;
      const starStr = `★ ${formatCompact(r.stars)}`;
      const sw = ctx.measureText(starStr).width;
      ctx.fillText(starStr, w - 36 - sw, y);

      ctx.fillStyle = mute;
      ctx.font = "400 16px system-ui, sans-serif";
      ctx.fillText((r.language || "Code") + " · " + (r.description || "Shipped on GitHub").slice(0, 34), 36, y + 28);

      ctx.strokeStyle = border;
      ctx.beginPath();
      ctx.moveTo(36, y + 48);
      ctx.lineTo(w - 36, y + 48);
      ctx.stroke();
      y += 76;
    }
  } else if (variant === "languages") {
    const langs = profile.languages.slice(0, 5);
    let y = 120;
    for (const l of langs) {
      ctx.fillStyle = ink;
      ctx.font = "500 20px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText(l.name.slice(0, 14), 36, y);

      const pctText = `${l.percent}%`;
      ctx.fillStyle = lime;
      const pw = ctx.measureText(pctText).width;
      ctx.fillText(pctText, w - 36 - pw, y);

      // Bar track
      ctx.fillStyle = "rgba(243,240,232,0.1)";
      ctx.fillRect(36, y + 14, w - 72, 10);
      ctx.fillStyle = l.color || accent;
      ctx.fillRect(36, y + 14, Math.max(18, ((w - 72) * l.percent) / 100), 10);
      y += 58;
    }
  } else {
    ctx.fillStyle = sage;
    ctx.font = "400 18px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(`$ git identity --user ${profile.login}`, 36, 122);
    ctx.fillStyle = lime;
    ctx.fillText(`→ fetched ${profile.publicRepos} repos, ${formatCompact(profile.totalStars)} stars`, 36, 166);
    ctx.fillStyle = ink;
    ctx.fillText(`→ landscape: ${profile.contributions.activeDays} active days`, 36, 206);
    ctx.fillStyle = accent;
    ctx.fillText(`● ready to publish_`, 36, 246);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function GitHeroScene({
  profile,
  scrollProgress = 0,
}: {
  profile: ProfileData;
  scrollProgress?: number;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef(scrollProgress);
  scrollRef.current = scrollProgress;

  const dynamicRefs = useRef<{
    profileMat?: THREE.MeshStandardMaterial;
    reposMat?: THREE.MeshStandardMaterial;
    langsMat?: THREE.MeshStandardMaterial;
    termMat?: THREE.MeshStandardMaterial;
  }>({});

  // Live update textures when username changes
  useEffect(() => {
    const refs = dynamicRefs.current;
    if (!refs.profileMat || !refs.reposMat || !refs.langsMat || !refs.termMat) return;

    const swap = (mat: THREE.MeshStandardMaterial, tex: THREE.CanvasTexture) => {
      mat.map?.dispose();
      mat.map = tex;
      mat.needsUpdate = true;
    };

    swap(refs.profileMat, makeSlabTexture({ eyebrow: "Developer Identity", tag: "LIVE", variant: "profile", profile }));
    swap(refs.reposMat, makeSlabTexture({ eyebrow: "Repositories", tag: `${profile.publicRepos}`, variant: "repos", profile }));
    swap(refs.langsMat, makeSlabTexture({ eyebrow: "Languages", tag: "STACK", variant: "languages", profile }));
    swap(refs.termMat, makeSlabTexture({ eyebrow: "Terminal", tag: "TTY0", variant: "terminal", profile }));
  }, [profile]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const w = host.clientWidth || 1200;
    const h = host.clientHeight || 800;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x171914, 0.036);

    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 100);
    camera.position.set(0.4, 1.35, 11.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.innerHTML = "";
    host.appendChild(renderer.domElement);

    // Multi-source art-directed lighting
    scene.add(new THREE.AmbientLight(0xf3f0e8, 0.65));

    const key = new THREE.DirectionalLight(0xfff7e6, 1.45);
    key.position.set(5, 8, 7);
    scene.add(key);

    const rimOrange = new THREE.DirectionalLight(0xe36c42, 0.85);
    rimOrange.position.set(-7, 2, -3);
    scene.add(rimOrange);

    const fillLime = new THREE.PointLight(0xd7ff62, 1.8, 14);
    fillLime.position.set(1.5, -1.2, 2.5);
    scene.add(fillLime);

    const world = new THREE.Group();
    scene.add(world);

    // Shift composition slightly right on wide desktops so editorial title breathes on left
    const desktopShift = () => ((host.clientWidth || 1200) >= 1024 ? 1.85 : 0);

    const darkEdge = new THREE.MeshStandardMaterial({ color: 0x252820, roughness: 0.55, metalness: 0.2 });
    const ivoryEdge = new THREE.MeshStandardMaterial({ color: 0xd9d4c7, roughness: 0.5, metalness: 0.08 });

    const profileMat = new THREE.MeshStandardMaterial({
      map: makeSlabTexture({ eyebrow: "Developer Identity", tag: "LIVE", variant: "profile", profile }),
      roughness: 0.35,
      metalness: 0.06,
    });
    const reposMat = new THREE.MeshStandardMaterial({
      map: makeSlabTexture({ eyebrow: "Repositories", tag: `${profile.publicRepos}`, variant: "repos", profile }),
      roughness: 0.4,
      metalness: 0.14,
    });
    const langsMat = new THREE.MeshStandardMaterial({
      map: makeSlabTexture({ eyebrow: "Languages", tag: "STACK", variant: "languages", profile }),
      roughness: 0.4,
      metalness: 0.14,
    });
    const termMat = new THREE.MeshStandardMaterial({
      map: makeSlabTexture({ eyebrow: "Terminal", tag: "TTY0", variant: "terminal", profile }),
      roughness: 0.35,
      metalness: 0.18,
    });

    dynamicRefs.current = { profileMat, reposMat, langsMat, termMat };

    const slabGeo = new THREE.BoxGeometry(3.2, 1.98, 0.1);
    const smallGeo = new THREE.BoxGeometry(2.6, 1.6, 0.08);
    const termGeo = new THREE.BoxGeometry(2.5, 1.25, 0.08);

    const profileSlab = new THREE.Mesh(slabGeo, [ivoryEdge, ivoryEdge, ivoryEdge, ivoryEdge, profileMat, ivoryEdge]);
    const reposSlab = new THREE.Mesh(smallGeo, [darkEdge, darkEdge, darkEdge, darkEdge, reposMat, darkEdge]);
    const langsSlab = new THREE.Mesh(smallGeo, [darkEdge, darkEdge, darkEdge, darkEdge, langsMat, darkEdge]);
    const termSlab = new THREE.Mesh(termGeo, [darkEdge, darkEdge, darkEdge, darkEdge, termMat, darkEdge]);

    world.add(profileSlab, reposSlab, langsSlab, termSlab);

    // Subtle orbital ring framing the central profile slab
    const ringGeo = new THREE.TorusGeometry(2.45, 0.012, 8, 96);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xd7ff62, transparent: true, opacity: 0.32 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI * 0.42;
    ring.rotation.y = 0.22;
    world.add(ring);

    // Burnt-orange connecting filaments linking identity core to panels
    const filamentMat = new THREE.MeshBasicMaterial({ color: 0xe36c42, transparent: true, opacity: 0.65 });
    const makeFilament = (a: THREE.Vector3, mid: THREE.Vector3, b: THREE.Vector3) =>
      new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, mid, b]), 28, 0.014, 6, false),
        filamentMat,
      );
    const fil1 = makeFilament(new THREE.Vector3(-1.1, 0.55, 0.2), new THREE.Vector3(-2.1, 1.1, -0.5), new THREE.Vector3(-2.9, 1.35, -1.55));
    const fil2 = makeFilament(new THREE.Vector3(1.1, 0.55, 0.2), new THREE.Vector3(2.2, 0.9, -0.5), new THREE.Vector3(2.95, 1.1, -1.45));
    const fil3 = makeFilament(new THREE.Vector3(-0.9, 0.1, 0.25), new THREE.Vector3(-1.5, -0.35, 0.8), new THREE.Vector3(-1.85, -0.65, 1.3));
    world.add(fil1, fil2, fil3);

    // Glowing node pins
    const nodeGeo = new THREE.SphereGeometry(0.06, 12, 12);
    const nodeMat = new THREE.MeshBasicMaterial({ color: 0xe36c42 });
    [
      [-1.1, 0.55, 0.26],
      [1.1, 0.55, 0.26],
      [-0.9, 0.1, 0.3],
    ].forEach(([x, y, z]) => {
      const n = new THREE.Mesh(nodeGeo, nodeMat);
      n.position.set(x, y, z);
      world.add(n);
    });

    // 3D Contribution Landscape Terrain (26 × 7 sculptural bars)
    const cols = 26;
    const rows = 7;
    const count = cols * rows;
    const barGeo = new THREE.BoxGeometry(0.24, 1, 0.24);
    const barMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.48, metalness: 0.15 });
    const terrain = new THREE.InstancedMesh(barGeo, barMat, count);
    const terrainGroup = new THREE.Group();
    terrainGroup.add(terrain);

    const floorGeo = new THREE.BoxGeometry(cols * 0.34 + 0.6, 0.06, rows * 0.34 + 0.6);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x20231c, roughness: 0.8 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = -0.04;
    terrainGroup.add(floor);
    world.add(terrainGroup);

    const dummy = new THREE.Object3D();
    const colorScale = [
      new THREE.Color("#252920"),
      new THREE.Color("#3D4E38"),
      new THREE.Color("#5F7E55"),
      new THREE.Color("#78966D"),
      new THREE.Color("#D7FF62"),
    ];
    const recent = profile.contributions.days.slice(-count);
    const maxC = Math.max(1, ...recent.map((d) => d.count));

    for (let i = 0; i < count; i++) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const val = recent[i]?.count ?? ((i * 7) % 5);
      const hVal = 0.08 + (val / maxC) * 0.92;
      dummy.position.set((c - (cols - 1) / 2) * 0.33, hVal / 2, (r - (rows - 1) / 2) * 0.33);
      dummy.scale.set(1, hVal, 1);
      dummy.updateMatrix();
      terrain.setMatrixAt(i, dummy.matrix);
      const lvl = val === 0 ? 0 : val / maxC > 0.72 ? 4 : val / maxC > 0.45 ? 3 : val / maxC > 0.2 ? 2 : 1;
      terrain.setColorAt(i, colorScale[lvl]);
    }
    terrain.instanceMatrix.needsUpdate = true;
    if (terrain.instanceColor) terrain.instanceColor.needsUpdate = true;

    // Mouse parallax tracking
    const mouse = { tx: 0, ty: 0, x: 0, y: 0 };
    const onMove = (e: MouseEvent) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    const ro = new ResizeObserver(() => {
      const nw = host.clientWidth || 1200;
      const nh = host.clientHeight || 800;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(host);

    const clock = new THREE.Clock();
    const easeOut = (t: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
    let raf = 0;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const s = scrollRef.current;

      // Damped mouse smoothing
      mouse.x += (mouse.tx - mouse.x) * 0.045;
      mouse.y += (mouse.ty - mouse.y) * 0.045;

      // Choreographed staggered entrance
      const eCore = easeOut(elapsed / 1.0);
      const eSat = easeOut((elapsed - 0.2) / 1.1);
      const eTerm = easeOut((elapsed - 0.35) / 1.0);
      const eLand = easeOut((elapsed - 0.1) / 1.2);

      const shiftX = desktopShift();
      world.position.x = shiftX;
      world.position.y = Math.sin(elapsed * 0.55) * 0.06 - s * 0.4;

      // Subtle camera parallax + calm scroll lift
      camera.position.x = mouse.x * 0.65;
      camera.position.y = 1.35 - mouse.y * 0.35 + s * 1.1;
      camera.position.z = 11.4 + s * 1.6;
      camera.lookAt(shiftX * 0.72, -0.05, -0.2);

      // Central Profile Slab
      profileSlab.position.set(
        mouse.x * 0.16,
        0.55 + (1 - eCore) * -0.8 + s * 0.35,
        0.25,
      );
      profileSlab.rotation.set(
        -0.06 + mouse.y * 0.07,
        -0.16 + mouse.x * 0.12 + s * 0.18,
        0,
      );

      // Rear-left Repositories Slab
      reposSlab.position.set(
        -2.95 - s * 0.6 + mouse.x * 0.08,
        1.42 + (1 - eSat) * 0.6,
        -1.65,
      );
      reposSlab.rotation.set(-0.04, 0.34 + mouse.x * 0.08, 0.02);
      reposSlab.scale.setScalar(0.86 + eSat * 0.14);

      // Rear-right Languages Slab
      langsSlab.position.set(
        3.05 + s * 0.65 + mouse.x * 0.08,
        1.15 + (1 - eSat) * 0.5,
        -1.55,
      );
      langsSlab.rotation.set(-0.06, -0.32 + mouse.x * 0.08, -0.02);
      langsSlab.scale.setScalar(0.86 + eSat * 0.14);

      // Foreground-left Terminal Window (stronger parallax!)
      termSlab.position.set(
        -1.95 + mouse.x * 0.28,
        -0.78 + (1 - eTerm) * -0.5 + Math.sin(elapsed * 0.8 + 1.2) * 0.04,
        1.35,
      );
      termSlab.rotation.set(-0.14 + mouse.y * 0.08, 0.24 + mouse.x * 0.1, -0.02);
      termSlab.scale.setScalar(0.75 + eTerm * 0.22);

      // Orbital ring gentle spin
      ring.position.set(0, 0.35, -0.15);
      ring.rotation.z = elapsed * 0.08;

      // Contribution Landscape rises smoothly underneath
      terrainGroup.position.set(0.35, -1.85 - (1 - eLand) * 0.8, -0.45);
      terrainGroup.rotation.set(0.06, -0.18 + mouse.x * 0.06 + s * 0.12, 0);
      terrainGroup.scale.set(1, 0.01 + eLand * 0.99, 1);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      ro.disconnect();
      renderer.dispose();
      slabGeo.dispose();
      smallGeo.dispose();
      termGeo.dispose();
      ringGeo.dispose();
      barGeo.dispose();
      floorGeo.dispose();
      nodeGeo.dispose();
      darkEdge.dispose();
      ivoryEdge.dispose();
      profileMat.map?.dispose();
      reposMat.map?.dispose();
      langsMat.map?.dispose();
      termMat.map?.dispose();
      profileMat.dispose();
      reposMat.dispose();
      langsMat.dispose();
      termMat.dispose();
      ringMat.dispose();
      filamentMat.dispose();
      nodeMat.dispose();
      barMat.dispose();
      floorMat.dispose();
    };
  }, []);

  return <div ref={hostRef} className="w-full h-full" aria-hidden="true" />;
}
