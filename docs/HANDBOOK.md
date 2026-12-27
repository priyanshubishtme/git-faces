# How GitFaces works

Start with [the homepage](../src/app/page.tsx), then follow one public username through the system. A GitFaces account owns editing preferences and drafts. A GitHub username identifies the source of public data. Entering a username does not prove ownership or authorize writes to GitHub.

## Follow one request

```mermaid
flowchart LR
  Browser --> Next[Next.js app]
  Next --> GH[Public GitHub data]
  Next --> DB[(SQLite or Postgres)]
  Browser -->|Live preview| SVG[Neon SVG function]
  Next --> Preview[Local fallback and thumbnails]
  Browser -->|Copy live| MD[Markdown]
  MD -->|User commits| GitHub[GitHub README]
  GitHub -->|Image proxy| SVG
  SVG --> Cache[(Postgres profile cache)]
  SVG -->|Cache miss| GH
  Browser -->|Portfolio export| ZIP[Static website ZIP]
```

### 1. Load real data

[github.ts](../src/lib/github.ts) collects public account and repository information, follows repository pagination and computes stars. [calendar.ts](../src/lib/calendar.ts) parses the public contribution grid when GraphQL data is unavailable. [profile-metrics.ts](../src/lib/profile-metrics.ts) derives activity and streaks. The application refuses incomplete calendars. Language percentages use primary repository languages, not lines of code. An upstream rate limit can leave a last-known snapshot visible.

### 2. Assemble and customize a design

[TemplatesBuilder](../src/components/TemplatesBuilder.tsx) manages search, sorting, design pages, bookmarks, section selection and repository layout. [skin-catalog.ts](../src/lib/skin-catalog.ts) combines collections. A banner count is not a count of unique page structures. The recipe in [collections.ts](../src/lib/collections.ts) determines section order, a matching activity panel and complementary metrics. Try Prism Steps and Coral Press with the same handle to see the difference.

[CustomReadmeStudio](../src/components/CustomReadmeStudio.tsx) assembles enabled blocks in order. Banners affect the header, Skills controls icons and Projects changes the repository selection. Reorder sections in the bottom strip. Both editors keep up to 30 undo steps in memory. A short burst of typing counts as one step. Editing after Undo clears the redo branch. Switching profiles or reloading clears history. Use Save draft to keep your changes across visits. Split view compares the rendered result with generated code. Imported Markdown can contain external images, so inspect those before sharing. The AI option proposes structured edits for review. It requires a user-supplied key and may incur provider charges. The keyword-based README Agent is separate.

### 3. Understand what updates

Try the [profile publishing guide](GITHUB-PROFILE.md) to compare the same design as a hosted embed and as repository files.

[readme-markdown.ts](../src/lib/readme-markdown.ts) generates Markdown and image tags. [portable.ts](../src/lib/portable.ts) rewrites generated src and srcset URLs for the public service. The optional ZIP takes a different path and maps URLs to relative files instead.

| Output | Update behavior |
|---|---|
| Hosted banner, heatmap, streak or language wheel | Reads public metrics on demand through the image cache |
| Custom typing line, theme, palette and pinned repository selection | Encoded in the URL. Copy again to change settings |
| Intro, links, skill choices and ordinary Markdown | Remain in the committed file |
| Generated project text in an Actions ZIP | Updated by the included workflow where markers are intact |
| Portfolio ZIP | Static snapshot. Re-export after edits |

To study a card, follow its ID through [chart-cards.ts](../src/lib/chart-cards.ts), [svg-widgets.ts](../src/lib/svg-widgets.ts), [StatsLab](../src/components/StatsLab.tsx) and [the public handler](../svg-api/index.ts). Preview and public rendering use shared code but independent caches. Different fetch times can yield different counts.

### 4. Understand accounts and privacy

[Access](../src/components/Access.tsx) presents sign-in. The [account API](../src/app/api/account/route.ts) verifies credentials, hashes passwords with scrypt and stores a digest of the session token. The browser gets an HTTP-only cookie. Account sessions expire after seven days. Studio and portfolio drafts are keyed by account, editor kind and GitHub login. Saving again replaces that draft. Settings include username and portfolio goal. Bookmarks and named layout presets remain browser-local. Clearing browser storage removes those local items. Feedback stores a message, page and timestamp separately from drafts.

The public renderer does not require a session. Anyone with an image URL can read it. Never put secrets in a typing line, public contact field or imported Markdown. The database connection and GitHub token stay on the server. GitFaces authentication is separate from GitHub, Neon console login and Neon Auth.

### 5. Trace portfolio output

[PortfolioBuilderWizard](../src/components/PortfolioBuilderWizard.tsx) sends customization settings to [portfolio-generator.ts](../src/lib/portfolio-generator.ts) for preview and to the [export API](../src/app/api/portfolio/export/route.ts) for download. The generated page is shown in a sandboxed frame. Each new setting needs a control, draft validation, restoration, export validation, HTML generation and a regression test. The public profile URL renders a profile from URL options. Use the downloaded site for all private draft edits.

## Practice exercises

- Change the repository layout from list to cards. Inspect the generated table markup and the markers used by refresh.mjs.
- Toggle a skill and remove About. Confirm that both the code and preview change.
- Save a portfolio draft, sign out, sign back in and reopen it from My Profile. Compare that behavior to browser bookmarks.
- Add a widget using Four-week pace as a reference. Test a profile with zero activity and another with a long username. Deploy the renderer before exposing new image URLs.

## How public requests stay fast

The common request path is a gallery of cards for one login. [public-cache.ts](../src/lib/public-cache.ts) shares simultaneous reads by normalized username and retains successful results only. Hits move to the end of the map. A full cache evicts the least recently used entry. The cache is limited to public profiles. It is never used for session, draft, key, or publishing requests.

| Layer | What it keeps | Duration or capacity |
| --- | --- | --- |
| LiveProfile | Completed public JSON requests within the browser tab | 8 profiles, 60 seconds |
| Profile HTTP response | Browser cache for successful profiles | 120 seconds |
| GitHub client | Public GitHub results per warm process | 64 profiles, one hour |
| SVG function memory | Shared in-flight reads and recently served public profiles | 48 profiles, 120 seconds |
| Neon Postgres | Shared SVG snapshots across function instances | Refresh on request after one hour, with a lease and stale fallback |
| Hosted image | Public response metadata | 30 minutes with stale revalidation, plus downstream caches |

The memory layers disappear on restart. A cold start, upstream throttling or a slow network can still cause a delay. GitFaces does not require Redis or an extra cache credential. Run `node --experimental-strip-types --test tests/public-cache.test.ts` to verify expiry, eviction, concurrent requests and recovery after errors. For laptop-to-service timings compare the same public card URLs, separate the first request from warm requests and record the median. Avoid testing account data in a shared cache.
