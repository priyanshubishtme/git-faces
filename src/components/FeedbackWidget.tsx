"use client";

import {Rating} from "./Rating";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { MessageSquare, X } from "lucide-react";

export function FeedbackWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  if (pathname==="/builder") return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, page: pathname }),
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
      setMessage("");
      setTimeout(() => {
        setOpen(false);
        setStatus("idle");
      }, 1400);
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="feedbackDock fixed bottom-4 right-4 z-40">
      {!open ? (
        <button
          type="button"
          aria-label="Feedback" onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-[var(--hairline)] hover:border-[var(--ink)] rounded-xl text-[12px] font-mono uppercase tracking-[0.06em] text-[var(--ink-soft)] transition-colors cursor-pointer"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Feedback</span>
        </button>
      ) : (
        <div className="feedbackPanel"><form
          onSubmit={submit}
          className="w-[300px] bg-white border border-[var(--ink)] rounded-[4px] p-4 grid gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="micro-label text-[var(--ink)]">Send feedback</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-[var(--ink-mute)] hover:text-[var(--ink)] cursor-pointer"
              aria-label="Close feedback"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="What should we improve on this screen?"
            rows={3} minLength={2} maxLength={1000}
            className="w-full bg-transparent border border-[var(--hairline)] rounded-xl p-2.5 text-[13px] text-[var(--ink)] placeholder:text-[var(--ink-mute)] focus:border-[var(--ink)] focus:outline-none resize-none"
          />
          {status === "sent" && (
            <p className="text-[12px] text-[var(--git-add)] font-mono">Thanks — feedback saved.</p>
          )}
          {status === "error" && (
            <p className="text-[12px] text-[var(--git-del)] font-mono">Could not send. Try again.</p>
          )}
          <button
            type="submit"
            disabled={status === "sending" || !message.trim()}
            className="btn-primary !py-2 text-[13px] disabled:opacity-50"
          >
            {status === "sending" ? "Sending…" : "Send note"}
          </button>
        </form><Rating/></div>
      )}
    </div>
  );
}
