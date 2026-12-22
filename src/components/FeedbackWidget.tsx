"use client";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { MessageSquare, Star, X, CheckCircle2 } from "lucide-react";

export function FeedbackWidget() {
  const path = usePathname();
  const modal = useRef<HTMLDialogElement>(null);
  const [stars, rate] = useState(0);
  const [message, edit] = useState("");
  const [state, set] = useState("idle");
  if (path === "/builder" || path === "/portfolio/builder") return null;
  async function send(e: React.FormEvent) {
    e.preventDefault();
    set("sending");
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          page: path,
          message: [stars ? stars + "/5" : "", message.trim()]
            .filter(Boolean)
            .join(" · "),
        }),
      });
      if (!response.ok) throw Error();
      set("sent");
      edit("");
      rate(0);
    } catch {
      set("error");
    }
  }
  return (
    <div className="feedbackDock fixed bottom-4 right-4 z-40">
      <button
        className="feedbackTrigger"
        aria-label="Feedback"
        onClick={() => {
          set("idle");
          modal.current?.showModal();
        }}
      >
        <MessageSquare size={16} />
        <span>Feedback</span>
      </button>
      <dialog
        ref={modal}
        className="authSheet feedbackSheet"
        aria-label="Feedback"
      >
        <header>
          <b>Feedback</b>
          <button
            aria-label="Close feedback"
            onClick={() => modal.current?.close()}
          >
            <X size={19} />
          </button>
        </header>
        {state === "sent" ? (
          <div role="status">
            <CheckCircle2 />
            <h2>Thanks for helping us improve.</h2>
          </div>
        ) : (
          <form onSubmit={send}>
            <fieldset>
              <legend>How was your experience?</legend>
              <div className="starRow">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    aria-label={n + " out of 5"}
                    aria-pressed={stars === n}
                    type="button"
                    onClick={() => rate(n === stars ? 0 : n)}
                  >
                    <Star
                      fill={n <= stars ? "currentColor" : "none"}
                      size={25}
                    />
                  </button>
                ))}
              </div>
            </fieldset>
            <label>
              Comments
              <textarea
                value={message}
                onChange={(e) => edit(e.target.value)}
                maxLength={980}
                rows={4}
                placeholder="What worked well? What could be better?"
              />
            </label>
            {state === "error" && (
              <p role="alert">Couldn’t send feedback. Please try again.</p>
            )}
            <button
              className="btn-primary"
              disabled={
                state === "sending" || (!stars && message.trim().length < 2)
              }
            >
              {state === "sending" ? "Sending…" : "Send feedback"}
            </button>
          </form>
        )}
      </dialog>
    </div>
  );
}
