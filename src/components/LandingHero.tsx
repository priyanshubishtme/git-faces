"use client";
import { ArrowRight, Github, ArrowUpRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { GitHeroScene } from "./GitHeroScene";

export function LandingHero() {
  const [user, setUser] = useState("");
  const router = useRouter();
  useEffect(() => {
    try {
      setUser(
        JSON.parse(localStorage.getItem("gitfaces_session") || "null")?.login ||
          "",
      );
    } catch {}
  }, []);
  const username = user.trim().replace(/^@/, "");
  return (
    <section className="hero">
      <div className="wrap intro">
        <div className="pitch">
          <div className="eyebrow">
            <span />
            Developer identity studio
          </div>
          <h1>
            Your GitHub,
            <br />
            reimagined<span>.</span>
          </h1>
          <p>
            Turn your GitHub profile into a custom README and a personal
            portfolio in minutes.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              router.push("/templates?u=" + encodeURIComponent(username));
            }}
          >
            <Github size={21} strokeWidth={1.8} />
            <input
              required
              aria-label="GitHub username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="GitHub username"
              value={user}
              pattern="@?[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}"
              title="Enter a GitHub username, such as octocat"
              onChange={(e) => setUser(e.target.value.trim())}
            />
            <button>
              Generate <ArrowRight size={18} />
            </button>
          </form>
          <div className="alternate">
            <a href="/templates">
              Explore templates <ArrowUpRight size={15} />
            </a>
            <i />
            <a
              href={
                "/portfolio/builder" +
                (username ? "?u=" + encodeURIComponent(username) : "")
              }
            >
              Build a portfolio <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
        <GitHeroScene user={username} />
      </div>
    </section>
  );
}
