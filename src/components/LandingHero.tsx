"use client";
import {useProfileName} from "./useProfileName"
import { ArrowRight, Github, ArrowUpRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { GitHeroScene } from "./GitHeroScene";

export function LandingHero() {
  const [user, setUser] = useState("");
  const guide=useRef<HTMLDialogElement>(null)
  const router = useRouter();
  const profile=useProfileName()
  useEffect(()=>{if(profile)setUser(old=>old||profile)},[profile])
  const username = user.trim().replace(/^@/, "");
  return (
    <section className="hero">
      <div className="wrap intro">
        <div className="pitch">
          <h1>
            Your GitHub,
            <br />
            reimagined<span>.</span>
          </h1>
          <p>
            Turn your projects into a portfolio and a README with daily GitHub stats.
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
              Preview <ArrowRight size={18} />
            </button>
          </form>
          <button type="button" className="tourLaunch" onClick={()=>guide.current?.showModal()}>New here? Take a quick tour →</button>
          <dialog ref={guide} className="tourSheet" aria-label="Quick tour">
            <button aria-label="Close tour" onClick={()=>guide.current?.close()}>Close ×</button>
            <h2>From GitHub to a finished design</h2>
            <ol>
              <li><b>Preview your profile</b>Enter a public GitHub username on the homepage. Browse designs before signing in.</li>
              <li><b>Make it yours</b>Sign in to use a template. In Studio, choose sections, drag them into order and save a draft.</li>
              <li><b>Share your work</b>Choose Export README → Copy live README and paste into your profile repository. For a portfolio, review your draft and download the website ZIP.</li>
            </ol>
            <a className="btn-primary" href={"/templates?u="+encodeURIComponent(username)}>Explore README designs →</a>
            <a href="/learn/portfolio-tutorial">Portfolio guide ↗</a>
          </dialog>
          <div className="alternate"><a href="#features">All tools ↓</a><i/>
            <a href="#featured">
              Explore templates <ArrowUpRight size={15} />
            </a>
            <i />
            <a
              href={
                "/portfolio" +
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
