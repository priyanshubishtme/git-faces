"use client"
import type { PortfolioSkinMeta } from "@/lib/types";
import {LiveProfile} from "./LiveProfile"
import { buildStaticPortfolioHtml } from "@/lib/portfolio-generator";

export function PortfolioMiniPreview({
  skin,
  username = "priyanshubishtme",
}: {
  skin: PortfolioSkinMeta;
  username?: string;
}) {
  return <LiveProfile username={username} mini>{profile=>(
    <iframe
      title={skin.name + " preview"}
      aria-hidden="true"
      tabIndex={-1}
      sandbox=""
      loading="lazy"
      scrolling="no"
      style={{
        width: "250%",
        height: "250%",
        transform: "scale(.4)",
        transformOrigin: "top left",
        pointerEvents: "none",
        border: 0,
      }}
      srcDoc={buildStaticPortfolioHtml({profile,slug:skin.slug}).replace("</style>","*{animation:none!important}</style>")}
    />
  )}</LiveProfile>
}
