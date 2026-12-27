"use client";
import { useRef, useState, useEffect } from "react";
import { design, type Design } from "@/lib/design";
import { Sparkles, ArrowUp, RotateCcw, KeyRound, ArrowUpRight } from "lucide-react";

export function DesignChat({ apply,username }: {username:string; apply: (d: Design) => void }) {
  const last=useRef<HTMLDivElement>(null)
  const modal=useRef<HTMLDialogElement>(null)
  const [verified,verify]=useState(false)
  const [connected,connect]=useState(false)
  const key = useRef<HTMLInputElement>(null);
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<
    { prompt: string; layout: Design }[]
  >([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [applied, setApplied] = useState<Design>();
  const pending = useRef<AbortController | null>(null);
  useEffect(() => {
    const field = key.current;
    function forget() {
      pending.current?.abort();
      if (field) field.value = "";
    }
    window.addEventListener("pagehide", forget);
    return () => {
      forget();
      window.removeEventListener("pagehide", forget);
    };
  }, []);
  useEffect(()=>{last.current?.scrollIntoView({block:"nearest"})},[messages])
  function clear() {
    pending.current?.abort();
    if (key.current) key.current.value = "";
    verify(false);connect(false);setMessages([]);
    setApplied(undefined);
    setError("");
    setPrompt("");
  }
  return (
    <section className="designer">
      <h3>
        <Sparkles size={18} /> Design with AI
      </h3>

      <form
        autoComplete="off"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!window.isSecureContext) {
            setError("Use HTTPS or localhost.");
            return;
          }
          if(!connected||!key.current?.value.trim()){modal.current?.showModal();return}
          const controller = new AbortController();
          pending.current = controller;
          setBusy(true);
          setError("");
          try {
            const response = await fetch("/api/design", {
              method: "POST",
              cache: "no-store",
              redirect: "error",
              signal: controller.signal,
              headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + key.current?.value.trim(),
              },
              body: JSON.stringify({
                prompt,
                previous: messages.at(-1)?.layout,
              }),
            });
            const result = await response.json();
            if (!response.ok) {
              verify(false);setError(result.error || "Request failed.");
              return;
            }
            const layout = design.parse(result);
            if(controller.signal.aborted)return;
            verify(true);setMessages([...messages.slice(-4), { prompt, layout }]);
            setPrompt("");
          } catch {
            if (!controller.signal.aborted)
              setError("No response. Check your connection and key.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <div className="chatAccount">
          <button type="button" className="btn-secondary" onClick={()=>modal.current?.showModal()}><KeyRound size={15}/>{connected?"Manage API key":"Connect OpenAI"}</button>
          <button aria-label="Clear key and chat" title="Clear key and chat" type="button" onClick={clear}><RotateCcw size={16}/></button>
        </div>
        {connected&&<small role="status">{verified?"OpenAI responded successfully.":"Key in memory · Generate a design to check access."}</small>}
        <dialog ref={modal} className="keyDialog" aria-label="Connect OpenAI" onClose={()=>{if(!connected&&key.current)key.current.value=""}}>
        <h3>Connect OpenAI</h3>
        <label>
          OpenAI API key
          <input
            onChange={()=>verify(false)} ref={key}
            type="password"
            autoComplete="off"
            spellCheck={false}
            placeholder="sk-…"
            onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();if(key.current?.value.trim()){connect(true);modal.current?.close()}}}}
            maxLength={483}
          />
        </label>
        <p>
          Use a restricted key and a server you trust. The key stays in this tab until cleared or you leave the studio.
          GitFaces forwards it to OpenAI for each generation without saving it.
          Your brief and previous layout go to the model. Your imported README
          stays here.
        </p>
        <div className="flex gap-2"><button className="btn-primary" type="button" onClick={()=>{if(key.current?.value.trim()){connect(true);modal.current?.close()}else key.current?.focus()}}>Use key</button>
        <button type="button" className="btn-secondary" onClick={()=>modal.current?.close()}>Close</button></div>
        </dialog>
        <div className="chatLog" aria-live="polite">
        {!messages.length&&<header><Sparkles size={23}/><h4>What should stand out?</h4><p>Describe a README for @{username}. Preview the result before applying it.</p></header>}
        {messages.map(({ prompt, layout }, i) => (
          <div className="chatTurn" key={i} ref={i===messages.length-1?last:undefined}>
            <div className="briefBubble">{prompt}</div>
            <div className="proposal">
            <small>GitFaces · Proposal {i+1}</small>
            <strong>{layout.name}</strong>
            <img
              loading="lazy"
              src={
                "/api/skin/" +
                layout.hero +
                "/"+encodeURIComponent(username)+".svg?palette=" +
                layout.palette +
                "&accent=" +
                layout.accent
              }
              alt="Proposed design"
            />
            <p>{layout.role}</p>
            <div className="blockPills">{layout.blocks.map(b=><span key={b}>{b}</span>)}</div>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                apply(layout);
                setApplied(layout);
              }}
            >
              {applied === layout ? "Applied ✓" : "Apply layout"}
            </button>
          </div></div>
        ))}
        {busy&&<p role="status">Designing a new layout…</p>}
        {!!messages.length&&<div className="briefIdeas">{["Keep the banner and simplify the text","Put my projects first","Switch to a dark palette"].map(text=><button key={text} type="button" onClick={()=>setPrompt(text)}><span>{text}</span><ArrowUpRight size={16}/></button>)}</div>}
        {!messages.length&&<div className="briefIdeas">{["A minimal portfolio for hiring managers","Highlight my open source projects","A dark banner with a contribution snake"].map(text=><button key={text} type="button" onClick={()=>setPrompt(text)}><span>{text}</span><ArrowUpRight size={16}/></button>)}</div>}
        </div>
        {error && <p role="alert">{error}</p>}
        <div className="chatComposer">
        <label>
          {messages.length ? "Refine the layout" : "Describe a layout"}
          <textarea
            required
            onKeyDown={e=>{if(!busy&&(e.ctrlKey||e.metaKey)&&e.key==="Enter")e.currentTarget.form?.requestSubmit()}}
            rows={3}
            maxLength={900}
            placeholder="Ask GitFaces to design your README…"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
        </label>
        <div className="flex gap-2 flex-wrap">
          <small>OpenAI usage is billed to your key.</small>
          <button className="btn-primary" aria-label="Generate with my key" title="Generate with my key (Ctrl + Enter)" disabled={busy||!prompt.trim()}>
            {busy ? "…" : <ArrowUp size={18}/>}
          </button>
        </div>
        </div>
      </form>
    </section>
  );
}
