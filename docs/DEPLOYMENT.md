# Local development and deployment

GitFaces has two independently released services. The Next.js application serves the editors and private API routes. The public Neon function serves images embedded by GitHub. The Render website can deploy from main when auto-deploy is enabled. The Neon function is released separately.

| Setting | Development | Deployed application |
|---|---|---|
| Runtime | Node 24, npm, Next dev server | Node 24 with a [Next.js server deployment](https://nextjs.org/docs/app/getting-started/deploying) |
| Database | SQLite by default, or Neon when `DATABASE_URL` is set | Pooled Neon Postgres connection |
| Account data | SQLite file or database selected by DATABASE_URL | Shared Postgres users, sessions, drafts, limits and feedback |
| Preview images | Studio uses the public renderer with a local fallback. Picker thumbnails use local routes | Studio uses the public renderer with a same-origin fallback |
| Caching | Short-lived browser and local process caches | Browser and process caches plus shared Neon snapshots for the hosted renderer |
| Copied images | Public renderer even from localhost | Public renderer configured at build time |
| Transport | HTTP on localhost or 127.0.0.1 | HTTPS with original host forwarded |
| Secrets | Ignored .env.local | Hosting provider's server-side environment |
| Publishing | Manual preview or ZIP | Users decide what to commit or host |

The caches require no additional service or credentials. See the [cache lifetimes](HANDBOOK.md#how-public-requests-stay-fast). Keep private account and export-kit responses out of shared caches. To verify an update, request different card IDs for the same public username and check both cold and warm response times.

## Verify a push from the Desktop checkout

Open the existing project folder in VS Code. Run these read-only checks in PowerShell from the repository root after pushing `main`.

```powershell
git status --short --branch
git remote get-url origin
$local = git rev-parse HEAD
$remote = (git ls-remote origin refs/heads/main).Split()[0]
$live = Invoke-RestMethod "https://git-faces.onrender.com/api/health"
[pscustomobject]@{
  LocalCommit = $local
  GitHubMain = $remote
  Pushed = $local -eq $remote
  RenderRevision = $live.revision
  Deployed = $live.revision -eq $remote.Substring(0, 8)
  DatabaseReady = $live.ok -and $live.storage -eq "postgres"
}
```

- **Pushed** compares commits. Check the status output separately for uncommitted edits. If commits differ, inspect the branch and remote before syncing.
- **Deployed** compares the first eight characters of GitHub's commit with Render's running revision. A pending build can still serve the previous revision. Check Render Events for skipped builds or failures. A documentation-only commit can leave the application code identical.
- **DatabaseReady** confirms that the deployed app can query the Postgres users table. The [health route](../src/app/api/health/route.ts) does not reveal the connection string. Test the image service separately using the examples below.

To check a local server on port 3000, use `Invoke-RestMethod http://localhost:3000/api/health`. Inspect `storage` before running account tests. A local server can connect to a shared database through its environment. A local response can omit `revision`.

## Existing Render service

Use [git-faces.onrender.com](https://git-faces.onrender.com/) for the website. Keep this service connected to the main branch of priyanshubishtme/git-faces. Do not create a duplicate service for routine releases.

1. Before redeploying, download any drafts stored only on an ephemeral SQLite instance. A new database connection does not transfer local data.
2. In the [Render dashboard](https://dashboard.render.com/), select **git-faces → Environment**. Set DATABASE_URL to the pooled GitFaces connection from Neon. Copy only the value, including the complete query string. Do not put it in a public variable, Git commit, build command, issue or chat.
3. Use a Node web service with Node 24, build command `npm ci && npm run build` and start command `npm start`. Next reads Render's PORT. Keep the default public SVG origin unless you have deployed a different renderer.
4. Save and deploy. Follow Events until the latest revision is Live. Check [service health](https://git-faces.onrender.com/api/health). Look for ok true, storage postgres and the matching short revision. SQLite indicates missing configuration. A 503 indicates that storage could not be queried.
5. Verify that a draft is still present after a fresh sign-in. Use a dedicated test account. The status route only confirms database access. It does not test writes, GitHub or AI.
6. If GitHub rate-limits the Render host, profile loaders retry through the public renderer cache. Missing users are never replaced with demo data. When GitHub throttles README imports, the app tries common README filenames at the root of the requested branch through raw.githubusercontent.com. Local file import remains available.

## Configuration reference

- **DATABASE_URL** selects the Neon driver. Use the pooled connection for web traffic. Without this variable the application opens SQLite under .gitfaces-cache/workspace.sqlite. Avoid that fallback on ephemeral or multi-instance servers. Changing this variable selects a different store. It does not copy old data.
- **GITFACES_DATA_DIR** changes the SQLite directory only. The process needs write permission.
- **GITHUB_TOKEN** is optional for server GitHub requests and GraphQL. Keep it scoped to the minimum access needed. The public function runs separately and does not inherit the Next server's environment.
- **NEXT_PUBLIC_SVG_ORIGIN** overrides the default origin in [portable.ts](../src/lib/portable.ts). Use an HTTPS origin without a trailing slash or /api. This setting is visible to visitors. Rebuild the app after changing it. Existing README links keep their original host.
- **GITFACES_URL** points the Playwright suite at a local test server. The default is http://127.0.0.1:3150. Do not run account tests against production.

## Provision the data store

1. Create a separate Neon project for each environment. The current GitFaces service uses Singapore. Use a test project or branch for destructive testing.
2. Put a Neon connection string in the ignored .env.local. Never paste credentials into source files, screenshots or a public issue.
3. From the repository root run the following commands.

```sh
npm ci
node --env-file=.env.local db/setup.mjs
```

The setup script runs [schema.sql](../db/schema.sql) in a transaction. It creates missing tables for users, sessions, drafts, feedback, request limits and cached profiles. It does not alter existing columns. Back up the database and plan explicit migrations before changing existing tables. Check that the server and image function point to the intended database. Avoid moving private accounts between environments.

## Release the public renderer

Use an authenticated Neon CLI and a project with Functions enabled. The current service is already deployed. Run these commands when changing a renderer or provisioning a new environment. Replace PROJECT_ID with the intended project ID.

```sh
node svg-api/build.mjs
neon functions deploy svg --project-id PROJECT_ID --src .gitfaces-cache/svg --no-bundle
neon functions get svg --project-id PROJECT_ID
```

The build bundles TypeScript and artwork into index.mjs. Deploy only that output directory. Neon supplies the function database connection. Test both paths on the returned invocation origin before releasing the app.

- [Live Prism Steps banner](https://br-divine-shape-bihknyfp-svg.compute.c-5.ap-southeast-1.aws.neon.tech/api/skin/prism-steps/priyanshubishtme.svg?palette=jewel&accent=cyan)
- [Live Four-week pace card](https://br-divine-shape-bihknyfp-svg.compute.c-5.ap-southeast-1.aws.neon.tech/api/widget/cadence/priyanshubishtme.svg?palette=jewel&accent=cyan)

Expect HTTP 200 and image/svg+xml. The service shares one cached profile across cards for an hour. It currently budgets 22 fresh profile loads per hour across users, with a short refresh lease per username. A failed refresh can reuse previous data. GitHub's image proxy can cache results independently. Monitor errors and [Neon plan usage](https://neon.com/docs/introduction/plans) before scaling. This is a small deployment with finite capacity.

## Release the Next.js application

1. Configure the production secrets and public image origin before building. Keep the production environment independent of the developer's .env.local.
2. Run the checks below. Start the server in one terminal and run the browser suite in another. Use an isolated database. Tests create a temporary account and remove it afterward.
3. Deploy the repository root to a Node-capable host with npm ci, npm run build and npm start. For a managed Next.js host use its Next.js preset. A static file host works only for downloaded portfolio sites.
4. Preserve the incoming host and HTTPS origin. Account and feedback routes check same-origin JSON requests. Include artwork, refresh scripts and license files in the server package. See [Next configuration](../next.config.ts).
5. Sign in on the deployed domain, save and reopen both draft types, submit a test feedback entry, export both ZIP types and check a copied README in GitHub Preview. Test a phone viewport and keyboard navigation. Do not commit a test README to a personal profile.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium --only-shell
npm start -- -H 127.0.0.1 -p 3150
```

In the second terminal run `npm run test:browser`. Both terminals must use the same development database settings. The browser suite creates a temporary account and deletes it from the configured store during cleanup. The suite checks that an export clicked during a slow identity lookup resumes once the session is known.

## Troubleshooting and rollback

| Symptom | First check |
|---|---|
| Broken banners after pasting | Inspect the image URL. A localhost URL or gitfaces/card-1.svg needs replacement with Copy live README. |
| Old metrics | Compare the direct SVG, GitHub image proxy and preview after cache expiry. Check GitHub rate limits. |
| 400 or 404 on new artwork | Confirm the slug and palette. Check that the function bundle includes the current catalog. |
| 503 on an image | Check the public profile, quota, cache table and function database connection. |
| Missing accounts or drafts | Verify database selection, session expiry and the exact profile handle. Browser bookmarks are separate. |
| 403 on sign-in | Check the external HTTPS host, forwarded host and request origin. |
| **Checking account…** stays visible | Inspect the status of `GET /api/account?view=identity` and service health. Keep cookies and response data private. A resolved session should continue the original download or show sign-in. |
| ZIP export fails | Verify the signed-in session, refresh-kit endpoint, traced artwork and file permissions. |

For rollback, redeploy the last verified app revision. If the renderer changed, rebuild its bundle from the matching revision and redeploy to the same function URL. Preserve existing slugs so published READMEs keep working. Database changes require a separate migration or restore plan.

## Repeat the release checks

With the application server running and Chromium installed, run `npm run test:release -- priyanshubishtme`. Substitute another public handle to check a different profile. The script reads the public profile, fetches one image for each banner, panel and widget, and decodes each image in Chromium. It renders portfolio HTML at 320, 768 and 1440 pixels and checks the heading, project count and horizontal overflow. It makes real requests to the SVG host, so use this for release checks rather than on every edit. It does not create accounts or write to GitHub.

Set GITFACES_URL to change the app under test. Set NEXT_PUBLIC_SVG_ORIGIN in the shell if the renderer differs from the repository default. The release test uses the source code in the checkout for portfolio generation. Also inspect the downloaded site and GitHub's Markdown preview before releasing. The separate browser suite uses a simulated AI provider and checks the signed-in flows against a local server.
