# GitFaces

**Your GitHub, beautifully told.**

GitFaces turns any public GitHub profile into:
1. A styled **profile README** (hosted XSS-safe SVG skins + clean Markdown).
2. A **portfolio website** (live at `/p/[username]` or exported offline as a static `.zip`).
3. A **living profile summary** (including GitHub Wrapped, Developer Avatars, and README Agent).

## Stack

- **Framework:** Next.js 15 (App Router) + TypeScript
- **Styling:** Tailwind CSS v4 + "Warm Studio" CSS variables + Instrument Sans & JetBrains Mono
- **3D Hero:** Procedural Three.js scroll-scrubbed Git workflow (`Fetch → Branch → Commit → Pull Request → Merge`)
- **GitHub Data:** Server-side REST + optional GraphQL (`/api/github/[username]`) with 1-hour caching
- **README Skins:** Hand-authored static & animated SVGs (`/api/skin/[slug]/[username].svg`) with strict XML escaping and zero `<script>` tags
- **Portfolio Export:** Static HTML/CSS generator + offline ZIP via `jszip`
- **Database Schema:** Prisma (`prisma/schema.prisma`) for Postgres (Supabase / Neon)

## Local Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:3000`.

### Optional environment variables

- `GITHUB_TOKEN`: Raises GitHub API limits (60/hr → 5,000/hr) and enables exact GraphQL contribution heatmaps and byte-level language stats.
- `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, `AUTH_SECRET`: Enables GitHub OAuth sign-in and one-click Pull Request publishing.
- `DATABASE_URL`: Connects Postgres via Prisma.
- `STRIPE_SECRET_KEY`: Enables Pro subscriptions and $1.99 one-time template exports.

## Scripts

```bash
npm run dev        # Start local dev server
npm run typecheck  # Run TypeScript compiler check
npm test           # Run unit tests (Node native test runner)
npm run build      # Create production build
```

## Safety & Design Principles

- **No sign-in to preview:** Any public GitHub username previews immediately.
- **Safe publishing:** README publishing always creates a branch and opens a Pull Request — it never pushes straight to `main`.
- **XSS-safe SVGs:** All user-supplied text is XML-escaped and contains zero script tags.
- **Accessible & calm UI:** High-contrast Warm Studio palette, visible focus rings, `⌘K` search palette, and `prefers-reduced-motion` fallback.
- **Creator credit:** Community templates preserve their `Original by @author` credit line.
