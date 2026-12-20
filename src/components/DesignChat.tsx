"use client";
import { useRef, useState, useEffect } from "react";
import { design, type Design } from "@/lib/design";
import { Sparkles } from "lucide-react";

export function DesignChat({ apply }: { apply: (d: Design) => void }) {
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
  function clear() {
    pending.current?.abort();
    if (key.current) key.current.value = "";
    setMessages([]);
    setApplied(undefined);
    setError("");
    setPrompt("");
  }
  return (
    <section className="designer">
      <h3>
        <Sparkles size={18} /> Design with AI
      </h3>
      <p>
        Optional · OpenAI bills your API account for each request. Choose a
        restricted project key. Only use a GitFaces server you trust.
      </p>
      <form
        autoComplete="off"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!window.isSecureContext) {
            setError("Use HTTPS or localhost.");
            return;
          }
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
              setError(result.error || "Request failed.");
              return;
            }
            const layout = design.parse(result);
            setMessages([...messages.slice(-4), { prompt, layout }]);
            setPrompt("");
          } catch {
            if (!controller.signal.aborted)
              setError("No response. Check your connection and key.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          OpenAI API key
          <input
            ref={key}
            type="password"
            autoComplete="off"
            spellCheck={false}
            placeholder="sk-…"
            required
            maxLength={483}
          />
        </label>
        <p>
          The key stays in this tab until cleared or you leave the studio.
          GitFaces forwards it to OpenAI for each generation without saving it.
          Your brief and previous layout go to the model. Your imported README
          stays here.
        </p>
        {messages.map(({ prompt, layout }, i) => (
          <div className="proposal" key={i}>
            <p>{prompt}</p>
            <strong>{layout.name}</strong>
            <img
              loading="lazy"
              src={
                "/api/skin/" +
                layout.hero +
                "/octocat.svg?mode=sample&palette=" +
                layout.palette +
                "&accent=" +
                layout.accent
              }
              alt="Sample design"
            />
            <p>{layout.blocks.join(" → ")}</p>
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
          </div>
        ))}
        <label>
          {messages.length ? "Refine the layout" : "Describe a layout"}
          <textarea
            required
            rows={3}
            maxLength={900}
            placeholder="A quiet terminal, a green snake and a row of projects"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
        </label>
        <div className="flex gap-2 flex-wrap">
          <button className="btn-primary" disabled={busy}>
            {busy ? "Designing…" : "Generate with my key"}
          </button>
          <button className="btn-secondary" type="button" onClick={clear}>
            Clear key & chat
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
      </form>
    </section>
  );
}
