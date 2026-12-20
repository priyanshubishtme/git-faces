import Link from "next/link";
import { Check } from "lucide-react";

const PLANS = [
  {
    name: "Free",
    price: "$0",
    cadence: "forever",
    desc: "Everything you need to preview, customize, and publish a clean GitHub profile.",
    features: [
      "Preview any public GitHub username with no sign-in",
      "Free README skins + all 6 modular SVG widgets",
      "Full Custom Studio with 14 reorderable blocks",
      "Safe Pull Request publishing to username/username",
      "Static portfolio ZIP export + GitHub Wrapped",
    ],
    cta: "Start free",
    href: "/templates",
    dark: false,
  },
  {
    name: "Pro",
    price: "$9",
    cadence: "per month",
    desc: "Unlock every premium animated skin, 3D portfolio system, and unlimited drafts.",
    features: [
      "All 17 README skins (Pixel Studio, Signature, City…)",
      "All 8 portfolio systems including 3D & Collector",
      "Unlimited portfolio drafts and live /p/<username> links",
      "Custom dark/light <picture> exports",
      "Priority GitHub API caching",
    ],
    cta: "Get Pro access",
    href: "/signin",
    dark: true,
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-[1040px] px-6 lg:px-10 pt-28 pb-24 grid gap-14">
      <div className="grid gap-4 text-center max-w-[600px] mx-auto">
        <span className="micro-label text-[var(--accent)]">Pricing</span>
        <h1 className="text-[38px] sm:text-[50px] font-medium tracking-[-0.03em] leading-[1.05]">
          Simple pricing. Preview free first.
        </h1>
        <p className="text-[16px] text-[var(--ink-soft)] leading-[1.55]">
          Every template renders with your real GitHub data before you pay. Prefer no subscription? Export any single Pro template for <strong>$1.99</strong>, one time.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 items-stretch">
        {PLANS.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-[6px] p-9 flex flex-col justify-between gap-10 border ${
              plan.dark
                ? "bg-[#0A0A0A] text-[#FBF6EC] border-[#0A0A0A]"
                : "hairline-card text-[var(--ink)]"
            }`}
          >
            <div className="grid gap-6">
              <div className="flex items-center justify-between">
                <span className="micro-label opacity-75">{plan.name}</span>
                {plan.dark && (
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em] px-2.5 py-1 rounded-[2px] border border-[#C4572B] text-[#F08F67]">
                    Most popular
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-2.5">
                <span className="text-[52px] font-semibold tracking-[-0.04em] leading-none">
                  {plan.price}
                </span>
                <span className="font-mono text-[12px] opacity-65">{plan.cadence}</span>
              </div>
              <p className="text-[15px] opacity-80 leading-[1.5]">{plan.desc}</p>
              <ul className="grid gap-3 pt-4 border-t border-current/15 text-[14px]">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-3">
                    <Check className="w-4 h-4 shrink-0 mt-0.5 text-[#2F8F4E]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={plan.href}
              className={`inline-flex items-center justify-center py-3 px-6 rounded-[4px] text-[14px] font-medium transition-opacity hover:opacity-90 ${
                plan.dark ? "bg-[#FBF6EC] text-[#0A0A0A]" : "bg-[var(--ink)] text-white"
              }`}
            >
              {plan.cta} →
            </Link>
          </div>
        ))}
      </div>

      <div className="hairline-card p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="grid gap-1">
          <p className="text-[18px] font-medium">Need just one Pro template?</p>
          <p className="text-[14px] text-[var(--ink-soft)]">
            Export any single Pro README or portfolio template for <strong>$1.99</strong>, one time. No recurring plan.
          </p>
        </div>
        <Link href="/templates" className="btn-secondary shrink-0">
          Pick a template →
        </Link>
      </div>
    </div>
  );
}
