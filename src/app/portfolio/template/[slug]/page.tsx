import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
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
    <div className="mx-auto max-w-[1160px] px-5 sm:px-8 pt-24 pb-20">
      <Link
        href="/portfolio"
        className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[var(--ink-mute)] hover:text-[var(--ink)] mb-8"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to portfolio gallery
      </Link>

      <div className="grid lg:grid-cols-[1fr_1.15fr] gap-10 items-start">
        <div className="grid gap-6">
          <div className="flex items-center gap-2">
            <span className="badge">{template.style}</span>
            <span className={`badge ${template.tier === "pro" ? "badge-pro" : "badge-free"}`}>
              {template.tier}
            </span>
            {template.animated && <span className="badge">Animated</span>}
          </div>

          <h1 className="text-[36px] sm:text-[46px] font-medium tracking-[-0.03em] leading-[1.04]">
            {template.name}
          </h1>

          <p className="text-[16px] text-[var(--ink-soft)] leading-[1.55]">
            {template.description}
          </p>

          <p className="font-mono text-[12px] text-[var(--ink-mute)]">
            Original by{" "}
            <a
              href={template.author.url}
              target="_blank"
              rel="noreferrer"
              className="text-[var(--ink)] underline underline-offset-4"
            >
              @{template.author.handle}
            </a>{" "}
            ({template.author.name})
          </p>

          <form
            action="/portfolio/builder"
            method="GET"
            className="hairline-card p-5 grid gap-3"
          >
            <input type="hidden" name="template" value={template.slug} />
            <label htmlFor="tpl-username" className="micro-label text-[var(--ink-mute)]">
              Preview with your GitHub username
            </label>
            <div className="flex items-stretch border border-[var(--ink)] rounded-[3px] overflow-hidden bg-white/85">
              <span className="inline-flex items-center pl-3 pr-1 font-mono text-[13px] text-[var(--ink-mute)]">
                @
              </span>
              <input
                id="tpl-username"
                name="u"
                type="text"
                defaultValue={prefill}
                placeholder="priyanshubishtme"
                className="flex-1 min-w-0 py-2.5 pr-2 font-mono text-[13px] bg-transparent focus:outline-none"
              />
              <button
                type="submit"
                className="bg-[var(--ink)] text-white px-5 text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#1E1B18]"
              >
                Continue <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[12px] text-[var(--ink-mute)]">
              No account needed yet. Nothing is saved until you create a draft.
            </p>
          </form>
        </div>

        {/* Visual mock frame */}
        <div
          className="rounded-[4px] border border-[var(--ink)] overflow-hidden p-8 sm:p-10 min-h-[380px] flex flex-col justify-between"
          style={{ backgroundColor: template.bgHex, color: template.fgHex }}
        >
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.08em] opacity-75">
            <span>{prefill ? `@${prefill}` : "@developer"}</span>
            <span>{template.style} System</span>
          </div>
          <div className="grid gap-3">
            <div className="w-12 h-[3px]" style={{ backgroundColor: template.accentHex }} />
            <h2 className="text-[32px] sm:text-[40px] font-semibold tracking-[-0.03em] leading-[1.06]">
              Selected work, shipped in public.
            </h2>
            <p className="text-[15px] opacity-80 max-w-[44ch]">
              Live repositories, languages, stars, and contribution highlights flow straight into this layout.
            </p>
          </div>
          <div className="flex items-center justify-between pt-4 border-t border-current/20 font-mono text-[11px] opacity-75">
            <span>{template.likes} likes · {template.saves} saves</span>
            <span>Export ZIP or live link</span>
          </div>
        </div>
      </div>
    </div>
  );
}
