import {roomCopy,roomPage} from "./rooms.ts";
import {exhibitionPage} from "./exhibitions.ts";
import {motionArt} from "./motion-collection.ts";
import {editionArt} from "./editions.ts";
import { portfolioStyles } from "./portfolio-styles.ts";
import { getPortfolioSkin } from "./skin-catalog.ts";
import type { Goal, ProfileData, Tone } from "./types.ts";
import { escapeXml } from "./utils.ts";

export function rewriteCopyByToneAndGoal(
  profile: ProfileData,
  tone: Tone,
  goal: Goal,
  slug = "",
): { headline: string; intro: string; ctaLabel: string; projectsTitle:string } {
  const words = profile.name.trim().split(/\s+/).filter(Boolean);
  const firstName =
    words.length > 1 && words[0].toLowerCase() === "the"
      ? profile.name.trim()
      : words[0] || profile.login;
  const topLang = profile.languages[0]?.name || "modern software";

  const goalPhrase: Record<Goal, { label: string; cta: string }> = {
    "get-hired": {
      label: "open to engineering roles where craft and speed matter",
      cta: "View GitHub",
    },
    "win-clients": {
      label: "helping teams ship reliable products from idea to launch",
      cta: "Find me on GitHub",
    },
    "open-source": {
      label: "maintaining open-source tools built in public",
      cta: "Explore repositories",
    },
  };

  const toneMap: Record<Tone, { headline: string; intro: string }> = {
    premium: {
      headline: `${profile.name} builds with ${topLang}.`,
      intro: `${profile.bio || `${firstName} turns complex ideas into calm, dependable tools.`} Currently ${goalPhrase[goal].label}.`,
    },
    technical: {
      headline: `${topLang} engineer. ${profile.publicRepos} repos. ${profile.contributions.total} annual contributions.`,
      intro: `${profile.bio || `Focused on systems, maintainability, and fast feedback loops.`} Currently ${goalPhrase[goal].label}.`,
    },
    minimal: {
      headline: `${profile.name} — software & interfaces.`,
      intro: `${profile.bio || `${firstName} builds tools with ${topLang}.`} ${profile.totalStars} stars across ${profile.publicRepos} public repos.`,
    },
    playful: {
      headline: `Hi, I'm ${firstName}. I push commits and ship fun things.`,
      intro: `${profile.bio || `Fueled by curiosity and ${topLang}.`} Best streak: ${profile.contributions.bestStreak} days. Currently ${goalPhrase[goal].label}.`,
    },
    founder: {
      headline: `Shipping products people actually use.`,
      intro: `${profile.bio || `${firstName} designs, builds, and launches end-to-end with ${topLang}.`} Currently ${goalPhrase[goal].label}.`,
    },
  };

  const name=profile.name || profile.login;
  const editions:Record<string,[string,string]>={
    "print-ring":[name+" / Selected projects","Exhibition index"],
    "stacking-cards":["What I build with "+topLang+".","Case studies"],
    "long-hall":["Inside "+name+"’s archive","Project directory"],
    dockyard:["Shipped by "+name,"Cargo manifest"],
    redline:[name+" Supply Co.","Project catalogue"],
    "blue-hour":[name,"Along the ridgeline"],
    runout:["The "+name+" sessions","Track listing"],
    tabloid:[name+" in focus","From the project desk"],
    "cube-vault":["Inside the vault.","Project index"],
    "cobalt-desk":["Hello, I’m "+name+".","~/projects"],
    "folio-spines":["Collected work by "+name,"Volumes"],
    railway:[name+" Central","Departures"],
    orchid:["Growing with "+topLang,"Project garden"],
    "press-pass":[name+" / CV","Selected experience"],
    scoreboard:[name+" on court","Project ladder"],
    storyboard:["A reel by "+name,"Frame index"],
  };
  const edition=Object.hasOwn(editions,slug)?editions[slug]:roomCopy(slug,name);
  const useEdition=edition && tone==="premium";
  return {
    projectsTitle:edition?.[1]||"Selected work",
    headline: useEdition?edition[0]:toneMap[tone].headline,
    intro: useEdition?[edition[0].includes(name)?"":name,profile.bio||topLang,goalPhrase[goal].label].filter(Boolean).join(" · "):toneMap[tone].intro,
    ctaLabel: goalPhrase[goal].cta,
  };
}

export function buildStaticPortfolioHtml(params: {
  profile: ProfileData;
  slug: string;
  tone?: Tone;
  goal?: Goal;
  font?: "original"|"serif"|"mono"|"sans";
  accentColor?: string;
  motion?:boolean;
  projects?:string[];
  projectLayout?:"original"|"grid"|"rows"|"spotlight";
  contact?:string;
  descriptions?:Record<string,string>;
  displayName?: string;
  buttonText?: string;
  projectTitle?: string;
  centered?: boolean;
  hideArt?: boolean;
  customHeadline?: string;
  customIntro?: string;
  availability?: string;
  showStats?: boolean;
  showLanguages?: boolean;
  showRepos?: boolean;
}): string {
  const { profile, slug, tone = "premium", goal = "get-hired" } = params;
  const skin = getPortfolioSkin(slug);
  const bg = skin?.bgHex ?? "#FBF6EC";
  const fg = skin?.fgHex ?? "#0A0A0A";
  const accent = params.accentColor&&/^#[0-9a-f]{6}$/i.test(params.accentColor)?params.accentColor:skin?.accentHex ?? "#C4572B";
  const isDark = bg.startsWith("#0") || bg.startsWith("#1");
  const mute = isDark ? "#A19A90" : "#5F584F";
  const line = isDark ? "#2A2622" : "#E4DBD2";
  const copy = rewriteCopyByToneAndGoal(profile, tone, goal,slug);

  const chosen=params.projects?.length?params.projects.flatMap(name=>profile.repos.filter(r=>r.name===name)):profile.repos
  const repoCards = chosen
    .slice(0, 12)
    .map(
      (r) => `
      <a class="repo-card" href="${escapeXml(r.url)}" target="_blank" rel="noreferrer">
        <div class="repo-head">
          <strong>${escapeXml(r.name)}</strong>
          <span class="mono">★ ${r.stars}</span>
        </div>
        <p>${escapeXml((params.descriptions && Object.hasOwn(params.descriptions,r.name) && params.descriptions[r.name]?.trim()) || r.description || "A project in progress.")}</p>
        <div class="repo-meta mono">
          <span>${escapeXml(r.language || "Code")}</span>
          <span>${r.forks} forks</span>
        </div>
      </a>`,
    )
    .join("\n");

  const langsHtml = profile.languages
    .slice(0, 5)
    .map(
      (l) => `
      <div class="lang-row">
        <span class="lang-dot" style="background:${escapeXml(l.color)}"></span>
        <span>${escapeXml(l.name)}</span>
        <span class="mono mute">${l.percent}%</span>
      </div>`,
    )
    .join("\n");

  const intro = `<span class="mono" style="color:var(--accent)">${escapeXml(params.availability ?? profile.location ?? "Developer Portfolio")}</span>
      <h1>${escapeXml(params.customHeadline || copy.headline)}</h1>
      <p class="lead">${escapeXml(params.customIntro || copy.intro)}</p>
      <a class="cta" href="https://github.com/${escapeXml(profile.login)}" target="_blank" rel="noreferrer">${escapeXml(params.buttonText?.trim() || copy.ctaLabel)} →</a>
      ${params.contact&&/^[a-z0-9._%+-]+@[a-z0-9.-]+[.][a-z]{2,}$/i.test(params.contact.trim())?`<a class="contactLink" href="mailto:${escapeXml(params.contact.trim())}">Email me ↗</a>`:""}`;
  const stats = params.showStats === false
          ? ""
          : `<section class="stats">
        <div><span class="stat-num">${profile.publicRepos}</span><span class="mono mute">Repositories</span></div>
        <div><span class="stat-num">${profile.totalStars}</span><span class="mono mute">Stars earned</span></div>
        <div><span class="stat-num">${profile.contributions.total}</span><span class="mono mute">Contributions</span></div>
        <div><span class="stat-num">${profile.contributions.bestStreak}d</span><span class="mono mute">Best streak</span></div>
      </section>`;
  const work = params.showRepos === false
          ? ""
          : `<section>
        <div class="mono mute">${escapeXml(params.projectTitle?.trim() || copy.projectsTitle)}</div>
        <div class="grid${params.projectLayout&&["rows","grid","spotlight"].includes(params.projectLayout)?" custom "+params.projectLayout:""}">
          ${repoCards}
        </div>
      </section>`;
  const languages = params.showLanguages === false
          ? ""
          : `<section style="margin-top:48px">
        <div class="mono mute">Languages</div>
        <div class="langs">
          ${langsHtml}
        </div>
      </section>`;
  const selected={...profile,repos:params.showRepos===false?[]:chosen};
  const exhibition=roomPage(slug,selected,intro,stats,work,languages,!!params.hideArt)??exhibitionPage(slug,selected,`<div class="intro">${intro}</div>`,stats,work,languages,!!params.hideArt);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeXml(profile.name)} — Portfolio</title>
  <style>
    :root {
      --bg: ${bg};
      --fg: ${fg};
      --mute: ${mute};
      --line: ${line};
      --accent: ${accent};
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--fg);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      line-height: 1.5;
    }
    .wrap { max-width: 980px; margin: 0 auto; padding: 48px 24px 80px; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; letter-spacing: 0.06em; text-transform: uppercase; }
    .mute { color: var(--mute); }
    header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--line); padding-bottom: 18px; margin-bottom: 56px; }
    h1 { font-size: clamp(32px, 6vw, 56px); line-height: 1.05; letter-spacing: -0.03em; margin: 12px 0 18px; max-width: 18ch; }
    .lead { font-size: 18px; color: var(--mute); max-width: 58ch; margin-bottom: 28px; }
    .cta { display: inline-block; background: var(--fg); color: var(--bg); text-decoration: none; padding: 12px 20px; border-radius: 3px; font-weight: 500; font-size: 14px; }
    .cta:hover { opacity: 0.88; }
    .stats { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 16px; font-variant-numeric:tabular-nums; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); padding: 24px 0; margin: 48px 0; }
    @media(max-width:680px){.stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
    .stat-num { font-size: 28px; font-weight: 600; display: block; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; margin-top: 20px; }
    .repo-card { display: block; text-decoration: none; color: inherit; border: 1px solid var(--line); border-radius: 4px; padding: 20px; transition: border-color 150ms ease; }
    .repo-card:hover { border-color: var(--accent); }
    .repo-head { display: flex; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
    .repo-card p { margin: 0 0 14px; font-size: 14px; color: var(--mute); }
    .repo-meta { display: flex; justify-content: space-between; color: var(--mute); }
    .langs { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 16px; }
    .lang-row { display: inline-flex; align-items: center; gap: 8px; border: 1px solid var(--line); padding: 6px 12px; border-radius: 3px; font-size: 13px; }
    .lang-dot { width: 8px; height: 8px; border-radius: 99px; }
    footer { margin-top: 64px; padding-top: 18px; border-top: 1px solid var(--line); display: flex; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
    body {overflow-wrap:anywhere}
    header,.repo-head{gap:12px;flex-wrap:wrap}
    .grid {grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr))}
    .cta + section{margin-top:42px}
    ${portfolioStyles(slug)}
    .grid .repo-card{min-width:0;overflow-wrap:anywhere}
    .grid .repo-head strong{min-width:0;overflow-wrap:anywhere}
    .contactLink{color:var(--fg);display:inline-block;padding:12px 16px;text-underline-offset:4px}
    .grid.custom{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,285px),1fr));gap:16px}
    .grid.custom .repo-card{display:flex;flex-direction:column;gap:14px;grid-column:auto;padding:22px;border:1px solid var(--line);border-radius:14px}
    .grid.custom .repo-card:before{display:none}
    .grid.custom .repo-card p{margin:0}
    .grid.custom .repo-meta{margin-top:auto}
    .grid.custom.rows{grid-template-columns:1fr;gap:0}
    .grid.custom.rows .repo-card{border-width:1px 0 0;border-radius:0;padding-inline:0}
    .grid.custom.spotlight .repo-card:first-child{grid-column:1/-1;background:linear-gradient(120deg,color-mix(in srgb,var(--accent) 18%,transparent),transparent);border-color:var(--accent);padding:clamp(24px,5vw,56px)}
    .grid.custom.spotlight .repo-card:first-child strong{font-size:clamp(26px,4vw,44px)}
    @media(min-width:800px){.grid.custom.rows .repo-card{display:grid;grid-template-columns:1fr 1.25fr .7fr;align-items:center;gap:26px}.grid.custom.rows .repo-meta{margin:0}}
    ${params.font==="serif"?"h1{font-family:Georgia,serif}":params.font==="mono"?"h1{font-family:monospace}":params.font==="sans"?"h1{font-family:system-ui,sans-serif}":""}
    ${params.motion===false?"*,*::before,*::after{animation:none!important;transition:none!important}":""}
    @media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
    ${params.centered?"main{text-align:center}main h1,main .lead{margin-inline:auto}main section{text-align:left}":""}
    header .mono,.cta{overflow-wrap:anywhere;max-width:100%}
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <span class="mono">${escapeXml(params.displayName?.trim() || profile.login)}</span>
      <span class="mono mute">${escapeXml(skin?.name || "Portfolio")}</span>
    </header>
    <main>
      ${exhibition??((params.hideArt?"":motionArt(slug)||editionArt(slug,selected))+intro+stats+work+languages)}
    </main>
    <footer>
      <span class="mono mute">© ${new Date().getFullYear()} ${escapeXml(profile.name)}</span>
      <span class="mono mute">Built with GitFaces${skin?.author ? ` · Original by @${escapeXml(skin.author.handle)}` : ""}</span>
    </footer>
  </div>
</body>
</html>`;
}
