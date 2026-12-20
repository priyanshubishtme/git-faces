"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { ProfileData } from "@/lib/types";

function makePlateTexture(options: {
  title: string;
  subtitle?: string;
  lines: Array<{ text: string; color?: string; bold?: boolean }>;
  dark?: boolean;
  accent?: string;
}): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const bg = options.dark ? "#171715" : "#F6EFE0";
  const border = options.dark ? "#34312C" : "#D6CBB8";
  const ink = options.dark ? "#F5EFE3" : "#0A0A0A";
  const mute = options.dark ? "#9D9589" : "#6F685F";
  const accent = options.accent || "#C4572B";

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = border;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);

  // Subtle top bar
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, canvas.width, 8);

  // Header label
  ctx.fillStyle = accent;
  ctx.font = "500 18px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText(options.title.toUpperCase(), 32, 48);

  if (options.subtitle) {
    ctx.fillStyle = mute;
    ctx.font = "400 16px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(options.subtitle, 32, 76);
  }

  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(32, 96);
  ctx.lineTo(canvas.width - 32, 96);
  ctx.stroke();

  let y = 136;
  for (const line of options.lines) {
    ctx.fillStyle = line.color || ink;
    ctx.font = line.bold
      ? "600 28px system-ui, -apple-system, sans-serif"
      : "400 20px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(line.text.slice(0, 34), 32, y);
    y += line.bold ? 42 : 34;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function roundedPlateGeometry(w: number, h: number, d: number): THREE.BoxGeometry {
  return new THREE.BoxGeometry(w, h, d);
}

export function GitHeroScene({
  progress,
  profile,
}: {
  progress: number;
  profile: ProfileData;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(progress);
  progressRef.current = progress;

  const texturesRef = useRef<{
    profileMat?: THREE.MeshStandardMaterial;
    langMat?: THREE.MeshStandardMaterial;
    repoMat?: THREE.MeshStandardMaterial;
    prMat?: THREE.MeshStandardMaterial;
    mergeMat?: THREE.MeshStandardMaterial;
    heatMeshes?: THREE.InstancedMesh;
  }>({});

  // Rebuild dynamic canvas textures whenever live profile changes
  useEffect(() => {
    const mats = texturesRef.current;
    if (!mats.profileMat || !mats.langMat || !mats.repoMat || !mats.prMat || !mats.mergeMat) return;

    const topLangs = profile.languages.slice(0, 4);
    const topRepos = profile.repos.slice(0, 3);

    const pTex = makePlateTexture({
      title: "01 / Profile",
      subtitle: `@${profile.login}`,
      lines: [
        { text: profile.name, bold: true },
        { text: `repos:    ${profile.publicRepos}` },
        { text: `stars:    ${profile.totalStars}` },
        { text: `activity: ${profile.contributions.total}/yr`, color: "#2F8F4E" },
      ],
    });
    mats.profileMat.map?.dispose();
    mats.profileMat.map = pTex;
    mats.profileMat.needsUpdate = true;

    const lTex = makePlateTexture({
      title: "Languages",
      subtitle: `${profile.languages.length || 1} detected`,
      lines: topLangs.length
        ? topLangs.map((l) => ({
            text: `${l.name.padEnd(12, " ")} ${l.percent}%`,
            color: l.color,
          }))
        : [{ text: "TypeScript    44%", color: "#3178C6" }],
    });
    mats.langMat.map?.dispose();
    mats.langMat.map = lTex;
    mats.langMat.needsUpdate = true;

    const rTex = makePlateTexture({
      title: "Featured Repos",
      subtitle: `${profile.publicRepos} public`,
      dark: true,
      accent: "#2F8F4E",
      lines: topRepos.length
        ? topRepos.map((r) => ({
            text: `${r.name.slice(0, 18).padEnd(20, " ")} ★${r.stars}`,
            color: "#F5EFE3",
          }))
        : [{ text: "git-faces            ★142" }],
    });
    mats.repoMat.map?.dispose();
    mats.repoMat.map = rTex;
    mats.repoMat.needsUpdate = true;

    const prTex = makePlateTexture({
      title: "Pull Request #1",
      subtitle: `${profile.login}/${profile.login}`,
      dark: true,
      accent: "#C4572B",
      lines: [
        { text: "+ <img src=\"gitfaces.svg\" />", color: "#4AD66D" },
        { text: "+ ### About ${profile.name}".replace("${profile.name}", profile.name.slice(0, 16)), color: "#4AD66D" },
        { text: "- <!-- empty profile -->", color: "#F16A5A" },
        { text: "Status: awaiting your merge", color: "#E8DDD0" },
      ],
    });
    mats.prMat.map?.dispose();
    mats.prMat.map = prTex;
    mats.prMat.needsUpdate = true;

    const mTex = makePlateTexture({
      title: "Merged · Live",
      subtitle: `gitfaces.app/p/${profile.login}`,
      accent: "#2F8F4E",
      lines: [
        { text: "✓ README updated", color: "#2F8F4E", bold: true },
        { text: `✓ ${profile.contributions.total} stats synced`, color: "#0A0A0A" },
        { text: "✓ Portfolio live link ready", color: "#0A0A0A" },
      ],
    });
    mats.mergeMat.map?.dispose();
    mats.mergeMat.map = mTex;
    mats.mergeMat.needsUpdate = true;
  }, [profile]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(2.4, 2.2, 8.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Warm studio lighting
    const ambient = new THREE.AmbientLight(0xfff6e6, 0.92);
    scene.add(ambient);

    const key = new THREE.DirectionalLight(0xfff1d4, 1.35);
    key.position.set(5, 7, 6);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xd99e78, 0.55);
    rim.position.set(-5, 2, -4);
    scene.add(rim);

    // Root shifted right on desktop so left editorial column stays clear
    const root = new THREE.Group();
    scene.add(root);

    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0xd8cbb6,
      roughness: 0.55,
      metalness: 0.08,
    });
    const darkEdgeMat = new THREE.MeshStandardMaterial({
      color: 0x262420,
      roughness: 0.45,
      metalness: 0.25,
    });

    const profileMat = new THREE.MeshStandardMaterial({
      map: makePlateTexture({
        title: "01 / Profile",
        subtitle: `@${profile.login}`,
        lines: [
          { text: profile.name, bold: true },
          { text: `repos:    ${profile.publicRepos}` },
          { text: `stars:    ${profile.totalStars}` },
          { text: `activity: ${profile.contributions.total}/yr`, color: "#2F8F4E" },
        ],
      }),
      roughness: 0.35,
      metalness: 0.05,
    });

    const langMat = new THREE.MeshStandardMaterial({
      map: makePlateTexture({
        title: "Languages",
        subtitle: `${profile.languages.length || 1} detected`,
        lines: profile.languages.slice(0, 4).map((l) => ({
          text: `${l.name.padEnd(12, " ")} ${l.percent}%`,
          color: l.color,
        })),
      }),
      roughness: 0.35,
    });

    const repoMat = new THREE.MeshStandardMaterial({
      map: makePlateTexture({
        title: "Featured Repos",
        subtitle: `${profile.publicRepos} public`,
        dark: true,
        accent: "#2F8F4E",
        lines: profile.repos.slice(0, 3).map((r) => ({
          text: `${r.name.slice(0, 18).padEnd(20, " ")} ★${r.stars}`,
          color: "#F5EFE3",
        })),
      }),
      roughness: 0.3,
    });

    const prMat = new THREE.MeshStandardMaterial({
      map: makePlateTexture({
        title: "Pull Request #1",
        subtitle: `${profile.login}/${profile.login}`,
        dark: true,
        accent: "#C4572B",
        lines: [
          { text: "+ <img src=\"gitfaces.svg\" />", color: "#4AD66D" },
          { text: "+ ### About me", color: "#4AD66D" },
          { text: "- <!-- empty profile -->", color: "#F16A5A" },
          { text: "Status: awaiting your merge", color: "#E8DDD0" },
        ],
      }),
      roughness: 0.3,
    });

    const mergeMat = new THREE.MeshStandardMaterial({
      map: makePlateTexture({
        title: "Merged · Live",
        subtitle: `gitfaces.app/p/${profile.login}`,
        accent: "#2F8F4E",
        lines: [
          { text: "✓ README updated", color: "#2F8F4E", bold: true },
          { text: `✓ ${profile.contributions.total} stats synced`, color: "#0A0A0A" },
          { text: "✓ Portfolio live link ready", color: "#0A0A0A" },
        ],
      }),
      roughness: 0.32,
    });

    texturesRef.current = { profileMat, langMat, repoMat, prMat, mergeMat };

    const plateGeo = roundedPlateGeometry(2.8, 1.75, 0.08);
    const makePlate = (front: THREE.MeshStandardMaterial, edge: THREE.MeshStandardMaterial) => {
      const m = new THREE.Mesh(plateGeo, [edge, edge, edge, edge, front, edge]);
      return m;
    };

    const profilePlate = makePlate(profileMat, edgeMat);
    const langPlate = makePlate(langMat, edgeMat);
    const repoPlate = makePlate(repoMat, darkEdgeMat);
    const prPlate = makePlate(prMat, darkEdgeMat);
    const mergePlate = makePlate(mergeMat, edgeMat);

    root.add(profilePlate, langPlate, repoPlate, prPlate, mergePlate);

    // Heatmap cube grid (instanced)
    const cols = 12;
    const rows = 5;
    const count = cols * rows;
    const cubeGeo = new THREE.BoxGeometry(0.18, 1, 0.18);
    const cubeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.42,
      metalness: 0.05,
    });
    const heat = new THREE.InstancedMesh(cubeGeo, cubeMat, count);
    const heatGroup = new THREE.Group();
    const basePlate = new THREE.Mesh(
      new THREE.BoxGeometry(cols * 0.24 + 0.32, 0.08, rows * 0.24 + 0.32),
      edgeMat,
    );
    heatGroup.add(basePlate, heat);
    root.add(heatGroup);

    const dummy = new THREE.Object3D();
    const shades = [
      new THREE.Color("#DDD4C4"),
      new THREE.Color("#9AD1A8"),
      new THREE.Color("#52B26B"),
      new THREE.Color("#2F8F4E"),
      new THREE.Color("#1D6233"),
    ];
    const recent = profile.contributions.days.slice(-count);
    const maxC = Math.max(1, ...recent.map((d) => d.count));

    for (let i = 0; i < count; i++) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const val = recent[i]?.count ?? (i % 5);
      const h = 0.12 + (val / maxC) * 0.56;
      dummy.position.set((c - (cols - 1) / 2) * 0.23, h / 2 + 0.04, (r - (rows - 1) / 2) * 0.23);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();
      heat.setMatrixAt(i, dummy.matrix);
      const lvl = val === 0 ? 0 : val / maxC > 0.72 ? 4 : val / maxC > 0.45 ? 3 : val / maxC > 0.2 ? 2 : 1;
      heat.setColorAt(i, shades[lvl]);
    }
    heat.instanceMatrix.needsUpdate = true;
    if (heat.instanceColor) heat.instanceColor.needsUpdate = true;

    // Main git line + copper branch curve
    const mainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.1, -0.6, -0.3),
      new THREE.Vector3(-0.7, -0.45, -0.15),
      new THREE.Vector3(0.7, -0.35, -0.1),
      new THREE.Vector3(2.1, -0.25, -0.05),
    ]);
    const mainTube = new THREE.Mesh(
      new THREE.TubeGeometry(mainCurve, 32, 0.032, 8, false),
      new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.4 }),
    );
    root.add(mainTube);

    const branchCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.3, -0.5, -0.2),
      new THREE.Vector3(-0.5, 0.35, 0.45),
      new THREE.Vector3(0.65, 0.45, 0.5),
      new THREE.Vector3(1.85, -0.26, -0.05),
    ]);
    const branchMat = new THREE.MeshStandardMaterial({
      color: 0xc4572b,
      roughness: 0.35,
      emissive: 0xc4572b,
      emissiveIntensity: 0.14,
    });
    const branchTube = new THREE.Mesh(
      new THREE.TubeGeometry(branchCurve, 40, 0.036, 10, false),
      branchMat,
    );
    root.add(branchTube);

    const nodeGeo = new THREE.SphereGeometry(0.095, 16, 16);
    const nodeMainMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.3 });
    const nodeAccentMat = new THREE.MeshStandardMaterial({
      color: 0xc4572b,
      roughness: 0.3,
      emissive: 0x2f8f4e,
      emissiveIntensity: 0,
    });

    const nodePositions = [0, 0.33, 0.66, 1].map((u) => mainCurve.getPoint(u));
    const mainNodes = nodePositions.map((pos) => {
      const n = new THREE.Mesh(nodeGeo, nodeMainMat);
      n.position.copy(pos);
      root.add(n);
      return n;
    });

    const branchNodes = [0.25, 0.55, 0.85].map((u) => {
      const n = new THREE.Mesh(nodeGeo, nodeAccentMat);
      n.position.copy(branchCurve.getPoint(u));
      root.add(n);
      return n;
    });

    const handleResize = () => {
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    const smoothP = { value: progressRef.current };
    let raf = 0;
    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 },
    );
    io.observe(container);

    const clock = new THREE.Clock();
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = clock.getElapsedTime();
      smoothP.value = lerp(smoothP.value, progressRef.current, 0.09);
      const p = smoothP.value;

      const isDesktop = (container.clientWidth || 800) >= 900;
      root.position.x = isDesktop ? 1.55 : 0;
      root.position.y = Math.sin(t * 1.05) * 0.07;

      // Subtle camera orbit & dolly per step
      const angle = lerp(-0.24, 0.24, p);
      const dolly = p > 0.6 && p < 0.85 ? -0.65 : 0;
      camera.position.x = Math.sin(angle) * 7.8 + (isDesktop ? 0.6 : 0);
      camera.position.z = Math.cos(angle) * 7.8 + dolly;
      camera.position.y = lerp(2.1, 1.55, p);
      camera.lookAt(isDesktop ? 1.2 : 0, 0.1, 0);

      // Step blend weights
      const wBranch = clamp01((p - 0.14) / 0.2);
      const wCommit = clamp01((p - 0.34) / 0.2);
      const wPr = clamp01((p - 0.56) / 0.18);
      const wMerge = clamp01((p - 0.78) / 0.16);

      // 01 Fetch: Exploded vertical stack
      profilePlate.position.set(
        lerp(0, -1.1, wBranch) + lerp(0, 1.1, wMerge),
        lerp(1.45, 0.65, wCommit) - wMerge * 0.3,
        lerp(0.2, -0.45, wPr),
      );
      profilePlate.rotation.set(
        lerp(-0.28, -0.08, wMerge),
        lerp(-0.25, -0.1, wMerge),
        0,
      );

      langPlate.position.set(
        lerp(0.1, 1.4, wBranch) - wMerge * 0.9,
        lerp(0.42, 0.88, wBranch) - wPr * 0.55,
        lerp(-0.3, -0.65, wCommit),
      );
      langPlate.rotation.set(-0.12, lerp(0.18, -0.18, wPr), 0);
      langPlate.scale.setScalar(lerp(0.95, 0.76, wPr));

      repoPlate.position.set(
        lerp(-0.12, -0.35, wCommit),
        lerp(-0.62, -0.25, wCommit) - wMerge * 0.25,
        lerp(-0.25, 0.48, wCommit) - wPr * 0.4,
      );
      repoPlate.rotation.set(-0.06, lerp(-0.14, 0.08, wCommit), 0);
      repoPlate.scale.setScalar(lerp(0.92, 0.88, wMerge));

      // PR card slides in on step 04
      prPlate.position.set(
        lerp(3.8, 0.45, wPr) - wMerge * 2.2,
        lerp(0.2, 0.22, wPr),
        lerp(-0.6, 0.95, wPr) - wMerge * 1.1,
      );
      prPlate.rotation.set(-0.05, lerp(0.32, -0.06, wPr), 0);
      prPlate.scale.setScalar(clamp01(wPr * (1 - wMerge * 0.85)) * 0.96 + 0.001);

      // Merged badge plate emerges on step 05
      mergePlate.position.set(0.25, lerp(-1.2, 0.32, wMerge), lerp(-0.5, 0.95, wMerge));
      mergePlate.rotation.set(-0.04, -0.08, 0);
      mergePlate.scale.setScalar(wMerge > 0.02 ? 0.4 + wMerge * 0.62 : 0.001);

      // Heatmap sits underneath and rises on Commit
      heatGroup.position.set(0.1, lerp(-1.85, -1.22, wCommit), lerp(-0.2, 0.35, wCommit));
      heatGroup.scale.setScalar(lerp(0.85, 1.04, wCommit));

      // Git graph tubes and nodes
      const graphScale = clamp01((p - 0.1) / 0.18);
      mainTube.visible = graphScale > 0.02;
      branchTube.visible = graphScale > 0.02;
      mainTube.scale.set(graphScale, 1, 1);
      branchTube.scale.set(graphScale, 1, 1);
      for (const n of mainNodes) n.visible = graphScale > 0.05;
      for (const n of branchNodes) n.visible = graphScale > 0.08;

      // Branch glow transitions from copper to merged green
      branchMat.color.lerpColors(
        new THREE.Color("#C4572B"),
        new THREE.Color("#2F8F4E"),
        wMerge,
      );
      branchMat.emissive.copy(branchMat.color);
      nodeAccentMat.color.copy(branchMat.color);
      nodeAccentMat.emissiveIntensity = wMerge * 0.55;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      renderer.dispose();
      plateGeo.dispose();
      cubeGeo.dispose();
      nodeGeo.dispose();
      edgeMat.dispose();
      darkEdgeMat.dispose();
      profileMat.map?.dispose();
      langMat.map?.dispose();
      repoMat.map?.dispose();
      prMat.map?.dispose();
      mergeMat.map?.dispose();
      profileMat.dispose();
      langMat.dispose();
      repoMat.dispose();
      prMat.dispose();
      mergeMat.dispose();
      cubeMat.dispose();
      branchMat.dispose();
      nodeMainMat.dispose();
      nodeAccentMat.dispose();
    };
  }, []);

  return <div ref={containerRef} className="w-full h-full" aria-hidden="true" />;
}
