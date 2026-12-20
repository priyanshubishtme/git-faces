import type { PortfolioSkinMeta } from "@/lib/types";
import { buildSampleProfile } from "@/lib/sample-profile";
import { buildStaticPortfolioHtml } from "@/lib/portfolio-generator";

export function PortfolioMiniPreview({
  skin,
  username = "octocat",
}: {
  skin: PortfolioSkinMeta;
  username?: string;
}) {
  const html = buildStaticPortfolioHtml({
    profile: buildSampleProfile(username),
    slug: skin.slug,
  });
  return (
    <iframe
      title={skin.name + " sample"}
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
      srcDoc={html}
    />
  );
}
