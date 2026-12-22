# GitFaces

GitFaces turns a public GitHub profile into a README or a portfolio. The Three.js homepage follows your pointer and honors reduced motion. Your selected account supplies the last 147 days of activity. Before selection the grid is neutral and gallery artwork uses @octocat.

## Run locally

Use Node.js 24+ with node:sqlite and npm.

```sh
npm ci
npm run dev
```

The development server defaults to http://localhost:3000. For production preview, run `npm run build` followed by `npm start -- -H 127.0.0.1 -p 3150`.

## Workflows

- **Templates** offers 60 SVG designs, bookmarks, motion controls, code view and three repository layouts. Community illustrations preserve their original palettes.
- **Custom studio** lets you drag or move blocks, select featured repositories, import a public or local README, and save reusable layouts. Imported content is an editable Markdown block. Review its links, relative images and license before publishing.
- **Export README** downloads README.md and its gitfaces folder. Daily refresh is enabled by default and adds a .github/workflows folder. The action refreshes SVGs and the marked repository section daily. It keeps hand-picked repositories in order or selects the top six automatically. Keep both gitfaces:projects comments intact. Review all three before using them. On the local HTTP server, copied Markdown and downloaded .md files use the same relative image paths as the ZIP. On a public HTTPS deployment they use hosted API links. External badges and imported links may still require network access.
- **Portfolio** provides 32 themes. You can choose up to 12 projects, override descriptions, change the project layout and add a contact address. A live link renders the public account with the selected theme, tone and goal. Download the ZIP for your custom text and visibility settings. The ZIP includes public profile data in profile.json even if some sections are hidden in index.html.
- **My profile** stores a public username in the current browser. Saved templates and portfolio preferences are local to this device. All designs are available without billing.
- **Tools** includes PNG avatars, an activity summary and a keyword-based Markdown generator.

## Stats cards and design references

Open /inspiration to search 58 references. Each of the 12 developer profile examples opens an editable GitFaces composition. External portfolios link to related GitFaces designs. The references are credited separately from the artwork. No third-party profile text is imported by those links.

Open /tools/stats to choose a username, a card and a palette. Copied Markdown uses the public GitFaces SVG service. The same template and widget renderers power the preview and live artwork. GitHub may cache images. Markdown text stays as copied. For the exact artwork and daily updates, extract the ZIP and commit README.md, gitfaces/ and .github/workflows/ together. To try the API locally, request `/api/widget/overview/priyanshubishtme.svg?theme=tokyonight`. Use `repo` on a pin to select a repository returned in the profile or `text` for a typing card. Invalid widget names or themes return 400, a missing pin returns 404 and an unavailable profile returns 503. Stars sum all public repositories. Language share counts repositories with a primary language, including forks. It does not measure bytes of code. Cards show up to six languages.

The 74 solid and transparent palettes are adapted from [GitHub Readme Stats](https://github.com/anuraghazra/github-readme-stats/blob/d650a91e4535387e8d9c67a90e8dbaa557d29ed4/themes/index.js) under its [MIT license](LICENSE-stats.txt). GitFaces generates the cards locally without sending requests to the hosted stats service.

## Data and deployment

Set GITHUB_TOKEN in .env.local for higher API limits and GraphQL contributions. Without it, GitFaces reads counts from the public GitHub contribution calendar and omits unavailable breakdowns. Incomplete calendars fail the request. The public calendar HTML may change over time. Profiles are cached for one hour. Accounts, sessions, drafts and feedback use Postgres when DATABASE_URL is configured. Otherwise they use local SQLite. Switching stores does not migrate existing data. Bookmarks and saved layout presets stay in the browser. The app requires a Node.js server for the API routes. The exported portfolio is static.

## Preview and sign in

Browse the demo or preview a public handle without signing up. Sign in to apply a design, open Studio, use AI or download a complete project. The browser remembers the last profile, goal, theme, bookmarks and locally saved layouts. Sign out clears the username and goal. Shared browsers can still see local bookmarks and layouts. The handle selects public data and does not prove GitHub ownership.

A free GitFaces account uses a separate account name and password. Sign up from My profile. **Save draft** explicitly saves one README and one portfolio draft per GitHub username. It overwrites that draft. Open My profile to resume on another browser using the same server. Drafts include imported text, selected sections and contact fields. Keep secrets out of draft content. AI keys and chat history are excluded. There is no email recovery or GitHub OAuth.

The Node server stores feedback, ratings, accounts, hashed session tokens and drafts in `.gitfaces-cache/workspace.sqlite`. Override the directory with GITFACES_DATA_DIR. Use a private persistent volume with backups, TLS and access controls. A temporary or read-only serverless filesystem cannot provide durable accounts. Drafts and feedback are stored as plain text. Passwords use salted scrypt. HttpOnly sessions expire in seven days. Deploy behind a trusted proxy with request limits. Review storage and retention requirements before offering public signups.

## Using the editors

Templates contains README designs and Inspiration. Portfolio has a separate gallery. Load a username once, then open Custom Studio to edit the banner, choose skills, import a README from a public branch, or reorder sections. The AI tool toggles the design panel. The moon and sun buttons change the workspace theme. The README preview follows the workspace theme. Banner colors are controlled separately. A standalone image embed requires the corresponding SVG, while the Actions ZIP contains its own renderer.

## Optional AI design

In Custom studio, choose **Design with AI**. A user can supply a restricted OpenAI key for a request to the Responses API. OpenAI usage charges apply. Regular editing and all exports work without a key.

The password field holds the key until cleared or the studio unmounts. The same-origin server forwards the bearer header only to the fixed OpenAI endpoint. It sends the design brief and previous layout with store disabled. Imported Markdown, repository details and profile data are excluded unless users type them into their own prompt. Provider retention policies still apply. Do not put secrets in prompts. The application does not persist keys. On a public deployment, use HTTPS and ensure that proxies and telemetry redact Authorization and never log request bodies.

The model proposes a named combination of approved blocks, artwork, colors, headline and typing text. The server validates its structure and the user chooses whether to apply it. Saved layouts are browser-local and exclude the key, chat, imported file and personal links. See the [Responses API](https://developers.openai.com/api/reference/resources/responses/methods/create) and [API key safety guidance](https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety).

## Publishing layout

For an account named octocat, upload the extracted contents at the root of the public octocat/octocat repository. Keep all generated SVG filenames intact.

    README.md
    gitfaces/
      card-1.svg
      card-2.svg

## Daily updates

Keep the hidden .github/workflows/gitfaces.yml file and the entire gitfaces directory. The included Node 24 script uses public GitHub data and the bundled renderers. To verify it without publishing, run `node gitfaces/refresh.mjs` inside the extracted folder. No package installation or personal access token is needed.

Once the files reach the default branch, GitHub Actions can run at 04:17 UTC each day or on manual dispatch. Allow Actions and contents write permission. Branch protection can prevent pushes. GitHub can delay runs or disable schedules in inactive public repositories. Review [GitHub scheduling](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).

The job refreshes GitFaces SVGs and recognized generated stat lines. Keep their formatting intact. It does not rewrite your personal copy or automatically select a new layout. Review any imported Markdown that uses those same stat labels. Individual Markdown or SVG downloads have no scheduled updates. The portfolio ZIP is static.

## Design credits

Thirty SVG templates are adapted from [Awesome GitHub Profile](https://github.com/beydemirfurkan/awesome-github-profile) under the [MIT license](src/artwork/LICENSE). The SVG renderer includes the notice in exported artwork. Other references included [GitSkins](https://www.gitskins.com/), [MotionSites](https://motionsites.org/motion), [Superdesign](https://superdesign.dev/), [Motion examples](https://motion.dev/examples) and [Platane's snake](https://github.com/Platane/snk). The GitFaces snake uses its own calendar sweep and requires no scheduled workflow.

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium --only-shell
npm run test:browser
```

Start the production preview before the browser test. Set GITFACES_URL to test a different local address. The browser suite reads public GitHub data and mocks the paid AI call and downloads files without changing any GitHub repository.

## Live images and database setup

Set a pooled Neon connection string as DATABASE_URL in .env.local and run `node --env-file=.env.local db/setup.mjs` once. Keep credentials out of client variables. The app uses its own account authentication.

Build with `node svg-api/build.mjs`, then deploy the public image function with `neon functions deploy svg --project-id YOUR_PROJECT_ID --src .gitfaces-cache/svg --no-bundle` on a project with the schema installed. Set NEXT_PUBLIC_SVG_ORIGIN before building Next.js to change the renderer host. Copied URLs include the public username, design choices and any custom typing text. No account credentials are needed to view images. The service caches profiles for an hour and can reuse the last successful snapshot on a GitHub outage. Free-tier quotas apply.
