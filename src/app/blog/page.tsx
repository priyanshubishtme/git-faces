import Link from "next/link";

const POSTS = [
  {
    date: "DEC 2026",
    tag: "Craft",
    title: "Why animated SVGs beat bloated README widgets",
    excerpt: "GitHub strips scripts and external CSS. Here is how pure inline CSS animations stay fast, crisp, and safe.",
    href: "/templates",
  },
  {
    date: "NOV 2026",
    tag: "Hiring",
    title: "What hiring managers actually scan in the first 12 seconds",
    excerpt: "Clear role positioning, real project outcomes, and fast repo links beat wall-of-badge profiles every time.",
    href: "/learn/readme-tutorial",
  },
  {
    date: "OCT 2026",
    tag: "Architecture",
    title: "Building safe one-click publishing with pull requests",
    excerpt: "Never push straight to a user's main branch. Branch, commit, open a PR, and let the owner approve the diff.",
    href: "/portfolio/builder",
  },
];

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-[1040px] px-5 sm:px-8 pt-24 pb-20">
      <div className="grid gap-3 border-b border-[var(--hairline)] pb-8 mb-10">
        <span className="micro-label text-[var(--accent)]">Journal</span>
        <h1 className="text-[36px] sm:text-[46px] font-medium tracking-[-0.03em] leading-[1.06]">
          Blog
        </h1>
        <p className="text-[16px] text-[var(--ink-soft)] max-w-[48ch]">
          Notes on developer identity, calm interfaces, and shipping in public.
        </p>
      </div>

      <div className="grid gap-4">
        {POSTS.map((post) => (
          <Link
            key={post.title}
            href={post.href}
            className="hairline-card p-6 grid gap-2 hover:border-[var(--ink)] transition-colors"
          >
            <div className="flex items-center gap-3 font-mono text-[11px] text-[var(--ink-mute)]">
              <span>{post.date}</span>
              <span className="badge">{post.tag}</span>
            </div>
            <h2 className="text-[22px] font-medium tracking-[-0.02em]">{post.title}</h2>
            <p className="text-[14px] text-[var(--ink-soft)] max-w-[66ch]">{post.excerpt}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
