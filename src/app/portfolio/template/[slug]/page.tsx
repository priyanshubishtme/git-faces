import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { PortfolioMiniPreview } from "@/components/PortfolioMiniPreview";
import { getPortfolioSkin } from "@/lib/skin-catalog";

export default async function PortfolioTemplateDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ u?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const template = getPortfolioSkin(slug);
  if (!template) notFound();

  const prefill = sp.u || "";

  return (
    <div className="mx-auto max-w-[1200px] px-6 lg:px-10 pt-28 pb-24">
      <Link
        href="/portfolio"
        className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[var(--ink-mute)] hover:text-[var(--ink)] mb-10"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to portfolio gallery
      </Link>

      <div className="grid lg:grid-cols-[1fr_1.2fr] gap-12 items-start">
        <div className="grid gap-6">
          <div className="flex items-center gap-2">
            <span className="badge">{template.style}</span>
            <span className={`badge ${template.tier === "pro" ? "badge-pro" : "badge-free"}`}>
              {template.tier}
            </span>
          </div>

          <h1 className="text-[38px] sm:text-[48px] font-medium tracking-[-0.03em] leading-[1.04]">
            {template.name}
          </h1>

          <p className="text-[16px] text-[var(--ink-soft)] leading-[1.6]">
            {template.description}
          </p>

          <ul className="grid gap-2 text-[14px] text-[var(--ink-soft)]">
            {[
              "Populated with your real repositories, languages, and stars",
              "Editable headline, bio, status badge, and section toggles",
              "Exports as a self-contained offline ZIP (index.html + profile.json)",
            ].map((f) => (
              <li key={f} className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[var(--git-add)] mt-0.5 shrink-0" />
                <span>{f}</span>
              </li>
            ))}
          </ul>

          <form
            action="/portfolio/builder"
            method="GET"
            className="hairline-card p-6 grid gap-3 mt-2"
          >
            <input type="hidden" name="template" value={template.slug} />
            <label htmlFor="tpl-username" className="micro-label text-[var(--ink-mute)]">
              Preview with your GitHub username
            </label>
            <div className="flex items-stretch border border-[var(--ink)] rounded-[4px] overflow-hidden bg-white">
              <span className="inline-flex items-center pl-3.5 pr-1 font-mono text-[13px] text-[var(--ink-mute)]">
                @
              </span>
              <input
                id="tpl-username"
                name="u"
                type="text"
                defaultValue={prefill}
                placeholder="octocat"
                className="flex-1 min-w-0 py-2.5 pr-2 font-mono text-[13px] bg-transparent focus:outline-none"
              />
              <button
                type="submit"
                className="bg-[var(--ink)] text-white px-5 text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#1E1B18]"
              >
                Customize <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[12px] text-[var(--ink-mute)]">
              No account required to preview.
            </p>
          </form>
        </div>

        <div className="rounded-[6px] border border-[var(--ink)] overflow-hidden aspect-[16/12]">
          <PortfolioMiniPreview skin={template} username={prefill || "priyanshubishtme"} />
        </div>
      </div>
    </div>
  );
}
