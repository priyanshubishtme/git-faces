"use client";

import {useProfileName} from "@/components/useProfileName";
import { useState } from "react";
import { sanitizeUsername } from "@/lib/utils";

const THEMES = [
  { id: "warm", name: "Warm Studio", bg: "#FBF6EC", ring: "#C4572B", fg: "#0A0A0A", tag: "EDITORIAL" },
  { id: "terminal", name: "CRT Terminal", bg: "#090D0A", ring: "#39FF6F", fg: "#D9FFE1", tag: "TTY0" },
  { id: "midnight", name: "Midnight", bg: "#0D1117", ring: "#58A6FF", fg: "#F0F6FC", tag: "GITHUB" },
  { id: "jewel", name: "Jewel Holo", bg: "#100D1B", ring: "#A78BFA", fg: "#F8F5FF", tag: "COLLECTOR" },
  { id: "bauhaus", name: "Bauhaus Red", bg: "#F4EFE6", ring: "#D14B3B", fg: "#111111", tag: "POSTER" },
  { id: "forest", name: "Emerald Add", bg: "#102117", ring: "#2F8F4E", fg: "#E7FAEE", tag: "MERGED" },
];

export default function AvatarsToolPage() {
  const [value, setUsername] = useState<string>();
  const login=useProfileName();const username=value??login;
  const clean = sanitizeUsername(username) || "GF";
  const initial = clean.slice(0, 2).toUpperCase();

  function download(theme:typeof THEMES[number]){
    const canvas=document.createElement("canvas")
    canvas.width=canvas.height=800
    const ctx=canvas.getContext("2d")!
    ctx.fillStyle=theme.bg
    ctx.fillRect(0,0,800,800)
    ctx.strokeStyle=theme.ring
    ctx.lineWidth=16
    ctx.beginPath()
    ctx.roundRect(128,128,544,544,52)
    ctx.stroke()
    ctx.fillStyle=theme.fg
    ctx.font="bold 220px Arial"
    ctx.textAlign="center"
    ctx.textBaseline="middle"
    ctx.fillText(initial,400,412)
    const link=document.createElement("a")
    link.download=clean+"-"+theme.id+".png"
    link.href=canvas.toDataURL()
    link.click()
  }
  return (
    <div className="mx-auto max-w-[1160px] px-5 sm:px-8 pt-24 pb-20 grid gap-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[var(--hairline)] pb-8">
        <div className="grid gap-2">
          <span className="micro-label text-[var(--accent)]">Tool · Identity</span>
          <h1 className="text-[36px] sm:text-[46px] font-medium tracking-[-0.03em] leading-[1.05]">
            Developer Avatars
          </h1>
          <p className="text-[16px] text-[var(--ink-soft)]">
            Developer profile pictures in every theme.
          </p>
        </div>

        <div className="flex border border-[var(--ink)] rounded-[3px] overflow-hidden bg-white/85 w-full md:w-[300px]">
          <span className="inline-flex items-center pl-3 pr-1 font-mono text-[13px] text-[var(--ink-mute)]">@</span>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="github-username"
            className="flex-1 min-w-0 py-2 pr-3 font-mono text-[13px] bg-transparent focus:outline-none"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {THEMES.map((theme) => (
          <div key={theme.id} className="hairline-card overflow-hidden">
            <div
              className="aspect-square flex flex-col items-center justify-center relative p-6 border-b border-[var(--hairline)]"
              style={{ backgroundColor: theme.bg, color: theme.fg }}
            >
              <span
                className="font-mono text-[10px] tracking-[0.14em] uppercase opacity-75 absolute top-4 left-4"
              >
                {theme.tag}
              </span>
              <div
                className="w-36 h-36 rounded-[6px] flex items-center justify-center text-[48px] font-semibold tracking-[-0.04em] border-[3px]"
                style={{ borderColor: theme.ring }}
              >
                {initial}
              </div>
              <span className="font-mono text-[12px] mt-4 opacity-80">@{clean}</span>
            </div>
            <div className="p-4 flex items-center justify-between">
              <span className="text-[15px] font-medium">{theme.name}</span>
              <button disabled={!sanitizeUsername(username)} onClick={()=>download(theme)} className="btn-secondary">Save PNG ↓</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
