import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PORTFOLIO_SKINS, README_SKINS } from "@/lib/skin-catalog";

export default function CommunityPage() {
  const creators = new Map<string, { name: string; handle: string; count: number }>();
  for (const s of [...README_SKINS, ...PORTFOLIO_SKINS]) {
    if (!s.author) continue;
    const prev = creators.get(s.author.handle);
    if (prev) prev.count += 1;
    else creators.set(s.author.handle, { name: s.author.name, handle: s.author.handle, count: 1 });
  }
  const creatorList = Array.from(creators.values());

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 pt-24 pb-20 grid gap-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[var(--hairline)] pb-8">
        <div className="grid gap-2 max-w-[600px]">
          <span className="micro-label text-[var(--accent)]">Marketplace</span>
          <h1 className="text-[36px] sm:text-[46px] font-medium tracking-[-0.03em] leading-[1.05]">
            38 developers share their templates
          </h1>
          <p className="text-[16px] text-[var(--ink-soft)]">
            Every community template keeps its &ldquo;Original by @author&rdquo; credit line. Remix any skin to make your own version.
          </p>
        </div>
        <Link href="/templates" className="btn-primary shrink-0">
          Open README builder <ArrowRight className="w-4 h-4 btn-arrow" />
        </Link>
      </div>

      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {creatorList.map((c) => (
          <div key={c.handle} className="hairline-card p-5 grid gap-2">
            <span className="font-mono text-[11px] text-[var(--accent)]">@{c.handle}</span>
            <p className="text-[17px] font-medium">{c.name}</p>
            <p className="text-[12px] font-mono text-[var(--ink-mute)]">
              {c.count} featured {c.count === 1 ? "template" : "templates"}
            </p>
          </div>
        ))}
      </section>

      <section className="grid gap-4">
        <h2 className="text-[24px] font-medium tracking-[-0.02em]">Featured community skins</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {README_SKINS.slice(0, 6).map((s) => (
            <Link
              key={s.slug}
              href={`/templates?skin=${s.slug}`}
              className="hairline-card overflow-hidden hover:border-[var(--ink)] transition-colors"
            >
              <div className="aspect-[820/300] bg-[#141414] border-b border-[var(--hairline)]">
                <img
                  src={`/api/skin/${s.slug}/priyanshubishtme.svg?palette=${s.previewTheme}&accent=copper&mode=sample`}
                  alt={s.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[15px] font-medium">{s.name}</p>
                  <p className="text-[11px] font-mono text-[var(--ink-mute)]">
                    Original by @{s.author?.handle || "community"}
                  </p>
                </div>
                <span className={`badge ${s.tier === "pro" ? "badge-pro" : "badge-free"}`}>
                  {s.tier}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
