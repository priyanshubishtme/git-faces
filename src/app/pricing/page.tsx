import Link from "next/link";
import { ArrowRight, FileCode2, PanelsTopLeft } from "lucide-react";

const products = [
  {
    name: "Profile README",
    icon: FileCode2,
    body: "Choose a template or combine individual widgets, then download the Markdown and artwork for your profile repository.",
    href: "/templates",
    cta: "Explore templates",
  },
  {
    name: "Portfolio website",
    icon: PanelsTopLeft,
    body: "Pick a layout, edit your introduction and select the sections you want. Download your site as a ZIP to host anywhere.",
    href: "/portfolio",
    cta: "Browse portfolios",
  },
];
export default function Pricing() {
  return (
    <div className="wrap py-20">
      <div className="eyebrow">
        <span />
        Pricing
      </div>
      <h1 className="mt-5 text-5xl font-semibold tracking-tight">
        Free to build and export.
      </h1>
      <p className="mt-5 max-w-xl text-ink-mute">
        This version includes the full catalog, including templates marked Pro.
        No payment or subscription is required.
      </p>
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {products.map(({ name, icon: Icon, body, href, cta }) => (
          <article
            key={name}
            className="hairline-card p-8 flex flex-col gap-5 items-start"
          >
            <Icon size={34} color="var(--accent)" />
            <h2 className="text-3xl font-semibold tracking-tight">{name}</h2>
            <p className="text-ink-soft max-w-md mb-auto">{body}</p>
            <Link className="btn-primary" href={href}>
              {cta}
              <ArrowRight size={16} />
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
