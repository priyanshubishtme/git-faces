"use client";
import { useEffect, useRef, useState } from "react";
import { Layers, Rotate3d, RotateCcw, Box } from "lucide-react";

export function GitHeroScene({ user }: { user: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const settings = useRef({ closed: false, angle: 0, user,counts:[] as number[] });
  useEffect(() => {
    const controller=new AbortController()
    settings.current.user = user
    settings.current.counts=[]
    // Typing changes the label locally. Fetch only the public homepage account before submission.
    if(!user||user.toLowerCase()==="priyanshubishtme")
      fetch("/api/github/priyanshubishtme",{signal:controller.signal}).then(r=>r.json()).then(data=>{
        if(!controller.signal.aborted&&data.contributions)settings.current.counts=data.contributions.days.slice(-147).map((d:{count:number})=>d.count)
      }).catch(()=>{})
    return ()=>controller.abort()
  }, [user]);
  const [closed, setClosed] = useState(false);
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
          aria-label="Rotating GitFaces profile, README and contribution graph. Drag to rotate."
        />
      </div>
      {ready && (
        <div className="switches">
          <button
            onClick={() => {
              settings.current.angle += Math.PI / 2;
            }}
            aria-label="Rotate model"
            title="Rotate model"
          >
            <Rotate3d size={17} />
          </button>
          <button
            onClick={() => {
              settings.current.closed = !closed;
              setClosed(!closed);
            }}
          >
            {closed ? <Layers size={15} /> : <Box size={15} />}
            {closed ? "Expand" : "Stack layers"}
          </button>
          <button
            aria-label="Reset model"
            title="Reset model"
            onClick={() => {
              Object.assign(settings.current, { angle: 0, closed: false });
              setClosed(false);
            }}
          >
            <RotateCcw size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
