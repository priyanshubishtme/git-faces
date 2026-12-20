import Link from "next/link";
import { Check } from "lucide-react";

const PLANS = [
  {
    name: "Free",
    price: "$0",
    cadence: "forever",
    desc: "Everything you need to preview and ship a clean GitHub profile.",
    features: [
      "Preview any public GitHub username with no sign-in",
      "All Free README skins with SVG + Markdown export",
      "Safe Pull Request publishing to username/username",
      "1 portfolio draft per month + static ZIP export",
      "GitHub Wrapped & README Agent tools",
    ],
    cta: "Start free",
    href: "/templates",
    highlight: false,
  },
  {
    name: "Pro",
    price: "$9",
    cadence: "per month",
    desc: "For developers who want every animated skin, portfolio system, and unlimited drafts.",
    features: [
      "All Free + Pro README skins (Holo Card, Neon Skyline, Signal Run…)",
      "All Pro 3D & Collector portfolio templates",
      "Unlimited portfolio drafts & hosted /p/<username> links",
      "AI writing tone rewrites & remix history",
      "Priority GitHub API caching & analytics",
    ],
    cta: "Upgrade to Pro",
    href: "/signin",
    highlight: true,
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-[1040px] px-5 sm:px-8 pt-24 pb-20 grid gap-12">
      <div className="grid gap-3 text-center max-w-[600px] mx-auto">
        <span className="micro-label text-[var(--accent)]">Pricing</span>
        <h1 className="text-[36px] sm:text-[48px] font-medium tracking-[-0.03em] leading-[1.05]">
          Simple pricing. Ship free first.
        </h1>
        <p className="text-[16px] text-[var(--ink-soft)]">
          Preview every template before you pay a cent. Or export any single Pro template for <strong>$1.99</strong>, one time.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 items-stretch">
        {PLANS.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-[4px] p-8 flex flex-col justify-between gap-8 border ${
              plan.highlight
                ? "bg-[#0A0A0A] text-[#FBF6EC] border-[#0A0A0A]"
                : "hairline-card text-[var(--ink)]"
            }`}
          >
            <div className="grid gap-5">
              <div className="flex items-center justify-between">
                <span className="micro-label opacity-75">{plan.name}</span>
                {plan.highlight && (
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em] px-2 py-0.5 rounded-[2px] border border-[#C4572B] text-[#F08F67]">
                    Most popular
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-[48px] font-semibold tracking-[-0.04em] leading-none">
                  {plan.price}
                </span>
                <span className="font-mono text-[12px] opacity-65">{plan.cadence}</span>
              </div>
              <p className="text-[15px] opacity-80">{plan.desc}</p>
              <ul className="grid gap-2.5 pt-2 border-t border-current/15 text-[14px]">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 shrink-0 mt-0.5 text-[#2F8F4E]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={plan.href}
              className={`inline-flex items-center justify-center py-2.5 px-5 rounded-[3px] text-[14px] font-medium transition-opacity hover:opacity-90 ${
                plan.highlight
                  ? "bg-[#FBF6EC] text-[#0A0A0A]"
                  : "bg-[var(--ink)] text-white"
              }`}
            >
              {plan.cta} →
            </Link>
          </div>
        ))}
      </div>

      <div className="hairline-card p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="text-[16px] font-medium">Just want one Pro template?</p>
          <p className="text-[14px] text-[var(--ink-soft)]">
            Export any Pro README or portfolio template for <strong>$1.99</strong>, one time. No subscription required.
          </p>
        </div>
        <Link href="/templates" className="btn-secondary shrink-0">
          Pick a template →
        </Link>
      </div>
    </div>
  );
}
