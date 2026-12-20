"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { ProfileData } from "@/lib/types";

function makePlateTexture(options: {
  eyebrow: string;
  subtitle?: string;
  lines: Array<{ text: string; color?: string; size?: number; weight?: number }>;
  dark?: boolean;
  accent?: string;
}): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 400;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const bg = options.dark ? "#141413" : "#FAF5EA";
  const border = options.dark ? "#2E2C28" : "#D9CFC0";
  const ink = options.dark ? "#F5EFE3" : "#0A0A0A";
  const mute = options.dark ? "#9A9389" : "#71695F";
  const accent = options.accent || "#C4572B";

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 640, 400);

  // Subtle top accent bar
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 640, 7);

  // Crisp hairline frame
  ctx.strokeStyle = border;
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, 637, 397);

  // Eyebrow
  ctx.fillStyle = accent;
  ctx.font = "600 17px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText(options.eyebrow.toUpperCase(), 40, 58);

  if (options.subtitle) {
    ctx.fillStyle = mute;
    ctx.font = "400 17px ui-monospace, SFMono-Regular, Menlo, monospace";
    const subW = ctx.measureText(options.subtitle).width;
    ctx.fillText(options.subtitle, 600 - subW, 58);
  }

  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(40, 82);
  ctx.lineTo(600, 82);
  ctx.stroke();

  let y = 140;
  for (const line of options.lines) {
    ctx.fillStyle = line.color || ink;
    const sz = line.size ?? 24;
    const wt = line.weight ?? 500;
    const family =
      sz >= 32
        ? "system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
        : "ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.font = `${wt} ${sz}px ${family}`;
    ctx.fillText(line.text.slice(0, 32), 40, y);
    y += sz >= 32 ? 54 : 46;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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

  const matsRef = useRef<{
    profileMat?: THREE.MeshStandardMaterial;
    langMat?: THREE.MeshStandardMaterial;
    repoMat?: THREE.MeshStandardMaterial;
    prMat?: THREE.MeshStandardMaterial;
    mergeMat?: THREE.MeshStandardMaterial;
  }>({});

  // Live texture swap when user types a GitHub username
  useEffect(() => {
    const mats = matsRef.current;
    if (!mats.profileMat || !mats.langMat || !mats.repoMat || !mats.prMat || !mats.mergeMat) return;

    const pTex = makePlateTexture({
      eyebrow: "01 / Profile",
      subtitle: `@${profile.login}`,
      lines: [
        { text: profile.name, size: 36, weight: 700 },
        { text: `repos     ${profile.publicRepos}`, size: 22 },
        { text: `stars     ${profile.totalStars}`, size: 22 },
        { text: `activity  ${profile.contributions.total}/yr`, size: 22, color: "#2F8F4E" },
      ],
    });
    mats.profileMat.map?.dispose();
    mats.profileMat.map = pTex;
    mats.profileMat.needsUpdate = true;

    const topLangs = profile.languages.slice(0, 4);
    const lTex = makePlateTexture({
      eyebrow: "Languages",
      subtitle: `${topLangs.length} top`,
      accent: "#3178C6",
      lines: topLangs.length
        ? topLangs.map((l) => ({
            text: `${l.name.slice(0, 12).padEnd(14, " ")}${l.percent}%`,
            color: l.color,
            size: 22,
          }))
        : [{ text: "TypeScript     44%", color: "#3178C6", size: 22 }],
    });
    mats.langMat.map?.dispose();
    mats.langMat.map = lTex;
    mats.langMat.needsUpdate = true;

    const topRepos = profile.repos.slice(0, 4);
    const rTex = makePlateTexture({
      eyebrow: "Repositories",
      subtitle: `${profile.publicRepos} public`,
      dark: true,
      accent: "#2F8F4E",
      lines: topRepos.length
        ? topRepos.map((r) => ({
            text: `${r.name.slice(0, 16).padEnd(18, " ")}★ ${r.stars}`,
            color: "#F5EFE3",
            size: 21,
          }))
        : [{ text: "git-faces         ★ 142", color: "#F5EFE3", size: 21 }],
    });
    mats.repoMat.map?.dispose();
    mats.repoMat.map = rTex;
    mats.repoMat.needsUpdate = true;

    const prTex = makePlateTexture({
      eyebrow: "Pull Request #1",
      subtitle: "draft",
      dark: true,
      accent: "#C4572B",
      lines: [
        { text: "+ <img src=\"skin.svg\" />", color: "#4AD66D", size: 21 },
        { text: "+ ### About me", color: "#4AD66D", size: 21 },
        { text: "- <!-- empty profile -->", color: "#F16A5A", size: 21 },
        { text: "Ready for your review", color: "#B8AFA4", size: 20 },
      ],
    });
    mats.prMat.map?.dispose();
    mats.prMat.map = prTex;
    mats.prMat.needsUpdate = true;

    const mTex = makePlateTexture({
      eyebrow: "Merged · Live",
      subtitle: "verified",
      accent: "#2F8F4E",
      lines: [
        { text: "✓ README updated", color: "#2F8F4E", size: 32, weight: 700 },
        { text: `  @${profile.login}`, color: "#0A0A0A", size: 22 },
        { text: `  /p/${profile.login}`, color: "#C4572B", size: 22 },
        { text: "  Nothing lost on main", color: "#6F685F", size: 20 },
      ],
    });
    mats.mergeMat.map?.dispose();
    mats.mergeMat.map = mTex;
    mats.mergeMat.needsUpdate = true;
  }, [profile]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 580;

    const scene = new THREE.Scene();
    // Generous FOV and distance so plates NEVER clip viewport edges
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
    camera.position.set(0, 1.3, 12.2);
    camera.lookAt(0, 0, 0);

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

    // Calm studio lighting
    scene.add(new THREE.AmbientLight(0xfff7ea, 1.05));
    const key = new THREE.DirectionalLight(0xfff4df, 1.05);
    key.position.set(4, 7, 8);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xd8a888, 0.45);
    rim.position.set(-6, 1, -4);
    scene.add(rim);

    const root = new THREE.Group();
    scene.add(root);

    const lightEdge = new THREE.MeshStandardMaterial({ color: 0xd9cebc, roughness: 0.6 });
    const darkEdge = new THREE.MeshStandardMaterial({ color: 0x24221f, roughness: 0.5 });

    const profileMat = new THREE.MeshStandardMaterial({
      map: makePlateTexture({
        eyebrow: "01 / Profile",
        subtitle: `@${profile.login}`,
        lines: [
          { text: profile.name, size: 36, weight: 700 },
          { text: `repos     ${profile.publicRepos}`, size: 22 },
          { text: `stars     ${profile.totalStars}`, size: 22 },
          { text: `activity  ${profile.contributions.total}/yr`, size: 22, color: "#2F8F4E" },
        ],
      }),
      roughness: 0.42,
    });
    const langMat = new THREE.MeshStandardMaterial({
      map: makePlateTexture({
        eyebrow: "Languages",
        subtitle: `${Math.min(4, profile.languages.length)} top`,
        accent: "#3178C6",
        lines: profile.languages.slice(0, 4).map((l) => ({
          text: `${l.name.slice(0, 12).padEnd(14, " ")}${l.percent}%`,
          color: l.color,
          size: 22,
        })),
      }),
      roughness: 0.42,
    });
    const repoMat = new THREE.MeshStandardMaterial({
      map: makePlateTexture({
        eyebrow: "Repositories",
        subtitle: `${profile.publicRepos} public`,
        dark: true,
        accent: "#2F8F4E",
        lines: profile.repos.slice(0, 4).map((r) => ({
          text: `${r.name.slice(0, 16).padEnd(18, " ")}★ ${r.stars}`,
          color: "#F5EFE3",
          size: 21,
        })),
      }),
      roughness: 0.36,
    });
    const prMat = new THREE.MeshStandardMaterial({
      map: makePlateTexture({
        eyebrow: "Pull Request #1",
        subtitle: "draft",
        dark: true,
        accent: "#C4572B",
        lines: [
          { text: "+ <img src=\"skin.svg\" />", color: "#4AD66D", size: 21 },
          { text: "+ ### About me", color: "#4AD66D", size: 21 },
          { text: "- <!-- empty profile -->", color: "#F16A5A", size: 21 },
          { text: "Ready for your review", color: "#B8AFA4", size: 20 },
        ],
      }),
      roughness: 0.36,
    });
    const mergeMat = new THREE.MeshStandardMaterial({
      map: makePlateTexture({
        eyebrow: "Merged · Live",
        subtitle: "verified",
        accent: "#2F8F4E",
        lines: [
          { text: "✓ README updated", color: "#2F8F4E", size: 32, weight: 700 },
          { text: `  @${profile.login}`, color: "#0A0A0A", size: 22 },
          { text: `  /p/${profile.login}`, color: "#C4572B", size: 22 },
          { text: "  Nothing lost on main", color: "#6F685F", size: 20 },
        ],
      }),
      roughness: 0.4,
    });

    matsRef.current = { profileMat, langMat, repoMat, prMat, mergeMat };

    const plateGeo = new THREE.BoxGeometry(2.65, 1.66, 0.08);
    const makePlate = (front: THREE.MeshStandardMaterial, edge: THREE.MeshStandardMaterial) =>
      new THREE.Mesh(plateGeo, [edge, edge, edge, edge, front, edge]);

    const profilePlate = makePlate(profileMat, lightEdge);
    const langPlate = makePlate(langMat, lightEdge);
    const repoPlate = makePlate(repoMat, darkEdge);
    const prPlate = makePlate(prMat, darkEdge);
    const mergePlate = makePlate(mergeMat, lightEdge);

    root.add(profilePlate, langPlate, repoPlate, prPlate, mergePlate);

    // Clean heatmap base resting BELOW the plates (never collides!)
    const cols = 14;
    const rows = 4;
    const totalCubes = cols * rows;
    const cubeGeo = new THREE.BoxGeometry(0.19, 1, 0.19);
    const cubeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.46 });
    const heat = new THREE.InstancedMesh(cubeGeo, cubeMat, totalCubes);
    const heatBase = new THREE.Mesh(
      new THREE.BoxGeometry(cols * 0.25 + 0.4, 0.08, rows * 0.25 + 0.4),
      lightEdge,
    );
    const heatGroup = new THREE.Group();
    heatGroup.add(heatBase, heat);
    root.add(heatGroup);

    const dummy = new THREE.Object3D();
    const shades = [
      new THREE.Color("#E2D8C7"),
      new THREE.Color("#9AD1A8"),
      new THREE.Color("#52B26B"),
      new THREE.Color("#2F8F4E"),
      new THREE.Color("#1E6434"),
    ];
    const recent = profile.contributions.days.slice(-totalCubes);
    const maxC = Math.max(1, ...recent.map((d) => d.count));
    for (let i = 0; i < totalCubes; i++) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const val = recent[i]?.count ?? 0;
      const h = 0.09 + (val / maxC) * 0.44;
      dummy.position.set((c - (cols - 1) / 2) * 0.24, h / 2 + 0.04, (r - (rows - 1) / 2) * 0.24);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();
      heat.setMatrixAt(i, dummy.matrix);
      const lvl = val === 0 ? 0 : val / maxC > 0.7 ? 4 : val / maxC > 0.45 ? 3 : val / maxC > 0.2 ? 2 : 1;
      heat.setColorAt(i, shades[lvl]);
    }
    heat.instanceMatrix.needsUpdate = true;
    if (heat.instanceColor) heat.instanceColor.needsUpdate = true;

    // Git branch graph sits cleanly in the horizontal band BETWEEN top plates and bottom heatmap!
    const gitGroup = new THREE.Group();
    const mainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.6, 0, 0),
      new THREE.Vector3(-0.9, 0, 0),
      new THREE.Vector3(0.9, 0, 0),
      new THREE.Vector3(2.6, 0, 0),
    ]);
    const mainTube = new THREE.Mesh(
      new THREE.TubeGeometry(mainCurve, 24, 0.032, 8, false),
      new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.4 }),
    );
    const branchCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.8, 0, 0.05),
      new THREE.Vector3(-0.85, 0.42, 0.25),
      new THREE.Vector3(0.85, 0.42, 0.25),
      new THREE.Vector3(1.8, 0, 0.05),
    ]);
    const branchMat = new THREE.MeshStandardMaterial({
      color: 0xc4572b,
      roughness: 0.35,
      emissive: 0xc4572b,
      emissiveIntensity: 0.08,
    });
    const branchTube = new THREE.Mesh(
      new THREE.TubeGeometry(branchCurve, 32, 0.034, 8, false),
      branchMat,
    );
    const nodeGeo = new THREE.SphereGeometry(0.085, 16, 16);
    const mainNodeMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a });
    const branchNodeMat = new THREE.MeshStandardMaterial({
      color: 0xc4572b,
      emissive: 0x2f8f4e,
      emissiveIntensity: 0,
    });
    [0, 0.33, 0.66, 1].forEach((u) => {
      const n = new THREE.Mesh(nodeGeo, mainNodeMat);
      n.position.copy(mainCurve.getPoint(u));
      gitGroup.add(n);
    });
    [0.25, 0.5, 0.75].forEach((u) => {
      const n = new THREE.Mesh(nodeGeo, branchNodeMat);
      n.position.copy(branchCurve.getPoint(u));
      gitGroup.add(n);
    });
    gitGroup.add(mainTube, branchTube);
    root.add(gitGroup);

    const handleResize = () => {
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 580;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    const clock = new THREE.Clock();
    const smoothP = { value: progressRef.current };
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
    let raf = 0;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      smoothP.value = lerp(smoothP.value, progressRef.current, 0.08);
      const p = smoothP.value;

      // Gentle 3/4 orbit & calm floating breath
      const orbit = lerp(-0.16, 0.16, p);
      camera.position.x = Math.sin(orbit) * 11.8;
      camera.position.z = Math.cos(orbit) * 11.8;
      camera.position.y = lerp(1.5, 1.15, p);
      camera.lookAt(0, -0.05, 0);

      root.position.y = Math.sin(t * 0.9) * 0.05;

      // Non-overlapping clean vertical bands:
      // Top band: y ≈ +1.25  |  Git rail band: y ≈ -0.1  |  Bottom heatmap: y ≈ -1.65
      const wPr = clamp01((p - 0.56) / 0.16);
      const wMerge = clamp01((p - 0.78) / 0.16);
      const wBranch = clamp01((p - 0.12) / 0.2);

      // Left-top: Profile plate (never crosses x > 0!)
      profilePlate.position.set(
        lerp(-1.55, -1.65, wBranch),
        lerp(1.22, 1.18, wMerge),
        lerp(0.2, 0.35, wBranch),
      );
      profilePlate.rotation.set(-0.08, 0.14, 0);
      profilePlate.scale.setScalar(lerp(0.95, 0.9, wPr));

      // Right-top: Languages plate (clean horizontal gap of 0.65 units from profilePlate!)
      langPlate.position.set(
        lerp(1.65, 1.68, wBranch),
        lerp(1.22, 1.25, wMerge),
        lerp(-0.15, 0.1, wBranch),
      );
      langPlate.rotation.set(-0.08, -0.14, 0);
      langPlate.scale.setScalar(lerp(0.92, 0.85, wPr) * (1 - wPr * 0.85) + 0.001);
      langPlate.visible = wPr < 0.88;

      // PR plate smoothly swaps into the right-top slot on Step 04 (ZERO overlap!)
      prPlate.position.set(1.62, 1.2, 0.28);
      prPlate.rotation.set(-0.06, -0.14, 0);
      const prScale = clamp01(wPr * (1 - wMerge));
      prPlate.scale.setScalar(prScale * 0.94 + 0.001);
      prPlate.visible = prScale > 0.03;

      // Merge card swaps into the right-top slot on Step 05!
      mergePlate.position.set(1.62, 1.2, 0.35);
      mergePlate.rotation.set(-0.06, -0.12, 0);
      mergePlate.scale.setScalar(wMerge * 0.96 + 0.001);
      mergePlate.visible = wMerge > 0.03;

      // Middle band: Git main + branch tube rail (NEVER pierces any plate!)
      gitGroup.position.set(0, -0.05, 0.15);
      const railAlpha = clamp01((p + 0.1) / 0.35);
      gitGroup.scale.set(0.45 + railAlpha * 0.55, 1, 1);

      branchMat.color.lerpColors(new THREE.Color("#C4572B"), new THREE.Color("#2F8F4E"), wMerge);
      branchMat.emissive.copy(branchMat.color);
      branchNodeMat.color.copy(branchMat.color);
      branchNodeMat.emissiveIntensity = wMerge * 0.5;

      // Bottom band: Repo card (left) + Heatmap cubes (right) — strictly side by side!
      repoPlate.position.set(-1.62, -1.28, 0.12);
      repoPlate.rotation.set(-0.14, 0.12, 0);
      repoPlate.scale.setScalar(0.84);

      heatGroup.position.set(1.48, -1.42, 0.05);
      heatGroup.rotation.set(0.18, -0.22, 0);
      heatGroup.scale.setScalar(0.86);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.dispose();
      plateGeo.dispose();
      cubeGeo.dispose();
      nodeGeo.dispose();
      lightEdge.dispose();
      darkEdge.dispose();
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
      mainNodeMat.dispose();
      branchNodeMat.dispose();
    };
  }, []);

  return <div ref={containerRef} className="w-full h-full min-h-[380px]" aria-hidden="true" />;
}
