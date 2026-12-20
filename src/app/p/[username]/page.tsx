import { buildSampleProfile } from "@/lib/sample-profile";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getGithubProfile } from "@/lib/github";
import { buildStaticPortfolioHtml } from "@/lib/portfolio-generator";
import { getPortfolioSkin } from "@/lib/skin-catalog";
import type { Goal, Tone } from "@/lib/types";

export default async function LivePortfolioPage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{
    template?: string;
    tone?: string;
    sample?: string;
    goal?: string;
  }>;
}) {
  const { username } = await params;
  const sp = await searchParams;
  const profile =
    sp.sample === "1"
      ? buildSampleProfile(username)
      : await getGithubProfile(username).catch(() => null);
  if (!profile) notFound();
  const skin = getPortfolioSkin(sp.template || "kinetic-editorial");
  if (!skin) notFound();
  const tone = (
    ["premium", "technical", "minimal", "playful", "founder"].includes(
      sp.tone || "",
    )
      ? sp.tone
      : "premium"
  ) as Tone;
  const goal = (
    ["get-hired", "win-clients", "open-source"].includes(sp.goal || "")
      ? sp.goal
      : "get-hired"
  ) as Goal;

  const html = buildStaticPortfolioHtml({
    profile,
    slug: skin.slug,
    tone,
    goal,
  });
  return (
    <>
      <div className="wrap py-3 flex justify-between gap-4 text-sm">
        <span>
          {profile.source === "sample" ? "Sample · " : ""}@{profile.login}
        </span>
        <Link
          href={`/portfolio/builder?u=${encodeURIComponent(profile.login)}&template=${skin.slug}`}
        >
          Customize ↗
        </Link>
      </div>
      <iframe
        title={skin.name + " portfolio"}
        className="w-full h-[calc(100dvh-128px)] border-none"
        sandbox="allow-popups allow-popups-to-escape-sandbox"
        srcDoc={html}
      />
    </>
  );
}
