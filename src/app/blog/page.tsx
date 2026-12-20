import Link from "next/link";

const POSTS = [
  {
    date: "DEC 2026",
    tag: "Craft",
    title: "Preview animated README templates",
    excerpt: "Select Animated to see which designs use motion, then try different palettes with your profile.",
    href: "/templates",
  },
  {
    date: "NOV 2026",
    tag: "Hiring",
    title: "Write a README for your next job search",
    excerpt: "Start with your role and a project you’re proud of. Link directly to the code and describe what changed for the people who use it.",
    href: "/learn/readme-tutorial",
  },
  {
    date: "OCT 2026",
    tag: "Architecture",
    title: "Turn your repositories into a portfolio",
    excerpt: "Choose a goal and writing style, then export a static site you can host anywhere.",
    href: "/learn/portfolio-tutorial",
  },
];

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-[1040px] px-5 sm:px-8 pt-24 pb-20">
      <div className="grid gap-3 border-b border-[var(--hairline)] pb-8 mb-10">
        <span className="micro-label text-[var(--accent)]">Journal</span>
        <h1 className="text-[36px] sm:text-[46px] font-medium tracking-[-0.03em] leading-[1.06]">
          Field notes
        </h1>
        <p className="text-[16px] text-[var(--ink-soft)] max-w-[48ch]">
          Short guides to presenting your work on GitHub.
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
