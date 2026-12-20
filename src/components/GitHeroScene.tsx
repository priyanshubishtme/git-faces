"use client";
import { useEffect, useRef, useState } from "react";
import { remembered } from "./session";
export function GitHeroScene({ user }: { user: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const settings = useRef({ user,counts:[] as number[] });
  useEffect(() => {
    const controller=new AbortController()
    settings.current.user = user
    settings.current.counts=[]
    if(user && user===remembered())
      fetch("/api/github/"+encodeURIComponent(user),{signal:controller.signal}).then(r=>r.json()).then(data=>{
        if(!controller.signal.aborted&&data.contributions)settings.current.counts=data.contributions.days.slice(-147).map((d:{count:number})=>d.count)
      }).catch(()=>{})
    return ()=>controller.abort()
  }, [user]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let cancelled = false;
    let dispose: (() => void) | undefined;
    import("./profileStack")
      .then(({ mountStack }) => {
        if (cancelled || !canvas.current) return;
        dispose = mountStack(canvas.current, settings.current);
        setReady(true);
      })
      .catch(() => setReady(false));
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);
  return (
    <div className="machine">
      <div className="rig">
        <div className="ground" />
        {!ready && (
          <div className="standin">
            <img src="/face.svg" alt="GitFaces pixel display" />
          </div>
        )}
        <canvas
          ref={canvas}
          aria-label="Rotating GitFaces profile, README and contribution graph."
        />
      </div>
    </div>
  );
}
