# GitFaces feature guide

[Set up a GitHub profile](GITHUB-PROFILE.md) · [Edit in Studio](#editing-in-custom-studio) · [Daily updates](#daily-updates) · [Live FAQs](https://git-faces.onrender.com/#faq)

## Workflows

- **Showcase** has 100 curated designs for each format, including 27 portfolios tagged 3D. The full galleries also retain the earlier collections.
- **Sections** in Studio lets you filter by purpose. Select **Components** to browse stat cards and animations. On phones, find Components inside Sections. Select an active card to edit it. The trash button in Page order removes the current section. See [the developer guide](https://git-faces.onrender.com/learn/readme-tutorial) for example embeds, cache behavior and the optional workflow.

- **Templates** offers 200 SVG designs, bookmarks, motion controls, code view and three repository layouts. Community illustrations preserve their original palettes.
- **Custom studio** lets you drag or move blocks, select featured repositories, import a public or local README, and save reusable layouts. Imported content is an editable Markdown block. Review its links, relative images and license before publishing.
- **Download for GitHub** in Studio packages README.md and its gitfaces folder. Daily refresh is enabled by default and adds a .github/workflows folder. The action refreshes SVGs and the marked repository section daily. It keeps hand-picked repositories in order or selects the top six automatically. Keep both gitfaces:projects comments intact. Review the files before using them. Copy live points to the public renderer even in local development. The ZIP uses relative paths. Download GIF saves a snapshot with fixed data. External badges and imported links may still require network access.
- **Portfolio** provides 200 themes. You can choose up to 12 projects, override descriptions, change the project layout and add a contact address. A live link renders the public account with the selected theme, tone and goal. Download the ZIP for your custom text and visibility settings. The ZIP includes public profile data in profile.json even if some sections are hidden in index.html.
- **My profile** lets you resume account drafts. Bookmarks and named layouts stay in the current browser. All designs are free.
- **Tools** includes PNG avatars, [GitHub Wrapped](https://git-faces.onrender.com/tools/github-wrapped) and the [README Agent](https://git-faces.onrender.com/tools/readme-agent). Wrapped creates a 1200 × 740 PNG in your browser using the displayed profile. It captures a snapshot of the contribution calendar, streak, stars and languages. In README Agent, pick a banner to override keyword matching or leave **Match my description** selected.

Both galleries let you load another batch below the current designs or jump directly to a numbered page. Portfolio search matches tags as well as names, styles and descriptions. Sort alphabetically or bring liked and saved designs to the top.

## Stats cards and design references

Open /inspiration to search 58 references. Each of the 12 developer profile examples opens an editable GitFaces composition. External portfolios link to related GitFaces designs. The references are credited separately from the artwork. No third-party profile text is imported by those links.

Open /tools/stats to choose a username, a card and a palette. Copied Markdown uses the public GitFaces SVG service. The same template and widget renderers power the preview and live artwork. GitHub may cache images. Markdown text stays as copied. To keep the artwork in your repository, use the component ZIP instructions below. To try the API locally, request `/api/widget/overview/priyanshubishtme.svg?theme=tokyonight`. Use `repo` on a pin to select a repository returned in the profile or `text` for a typing card. Invalid widget names or themes return 400, a missing pin returns 404 and an unavailable profile returns 503. Stars sum all public repositories. Language share counts repositories with a primary language, including forks. It does not measure bytes of code. Cards show up to six languages.

The 74 solid and transparent palettes are adapted from [GitHub Readme Stats](https://github.com/anuraghazra/github-readme-stats/blob/d650a91e4535387e8d9c67a90e8dbaa557d29ed4/themes/index.js) under its [MIT license](../LICENSE-stats.txt). GitFaces generates the cards locally without sending requests to the hosted stats service.

## Data and deployment

Set GITHUB_TOKEN in .env.local for higher API limits and GraphQL contributions. Without it, GitFaces reads counts from the public GitHub contribution calendar and omits unavailable breakdowns. Incomplete calendars fail the request. The public calendar HTML may change over time. Profiles are cached for one hour. Accounts, sessions, drafts and feedback use Postgres when DATABASE_URL is configured. Otherwise they use local SQLite. Switching stores does not migrate existing data. Bookmarks and saved layout presets stay in the browser. The app requires a Node.js server for the API routes. The exported portfolio is static.

## Preview and sign in

| Action | Where the change goes |
| --- | --- |
| Preview a username | Reads public data. The browser can remember the selection. |
| Bookmark a design or save a layout | Current browser on this site |
| Save a draft | GitFaces account on this server, under the GitHub handle and editor type |
| Copy live or download a ZIP | Clipboard or local files. You choose when to publish. |
| Open a pull request from Studio | A new branch and proposed changes in your GitHub profile repository, using the token you provide |

Browse the demo or preview a public handle without signing up. Sign in to apply a design, open Studio, use AI or download a complete project. The browser remembers the last profile, goal, theme, bookmarks and locally saved layouts. Sign out clears the username and goal. Shared browsers can still see local bookmarks and layouts. The handle selects public data and does not prove GitHub ownership.

A free GitFaces account uses a separate account name and password. Sign up from My profile. **Save draft** explicitly saves one README and one portfolio draft per GitHub username. It overwrites that draft. Open My profile to resume on another browser using the same server. Drafts include imported text, selected sections and contact fields. Keep secrets out of draft content. AI keys and chat history are excluded. There is no email recovery or GitHub OAuth.

Without DATABASE_URL the Node server stores feedback, ratings, accounts, hashed session tokens and drafts in `.gitfaces-cache/workspace.sqlite`. Override the directory with GITFACES_DATA_DIR. Use a private persistent volume with backups, TLS and access controls. A temporary or read-only serverless filesystem cannot provide durable accounts. Drafts and feedback are stored as plain text. Passwords use salted scrypt. HttpOnly sessions expire in seven days. Deploy behind a trusted proxy with request limits. Review storage and retention requirements before offering public signups.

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

### Single component ZIP

In **Stats & components**, select a component, colors and any project or text options. **Add to README** copies the hosted version. To run your own updates instead, choose **Download for GitHub**, keep **Daily updates** checked, select **Copy embed for ZIP** and download the ZIP.

For a rover card the archive includes the following files.

- `gitfaces-components/rover/gitfaces/card-1.svg` contains the initial image.
- `gitfaces-components/rover/INSTALL.md` contains the embed and setup steps.
- `gitfaces-components/rover/README.md` previews the card within its own folder.
- `gitfaces-components/rover/gitfaces/` contains the settings and Node 24 renderer when updates are enabled.
- `.github/workflows/gitfaces-rover.yml` runs manually or daily at 04:27 UTC. It commits only this component's image.

Extract the folders at the root of your public profile repository, then paste the copied embed into your existing root README. For example, `![GitFaces rover](./gitfaces-components/rover/gitfaces/card-1.svg)`. Include the hidden workflow when you commit. Review the YAML before enabling Actions. In Actions, run **Refresh GitFaces rover**. Check the log and image path. To test locally run `node gitfaces/refresh.mjs` from inside `gitfaces-components/rover`.

Each component type uses its own folder. Exporting the same type again replaces its configuration. If you later switch to a static snapshot, remove any prior matching workflow to stop scheduled updates. An SVG or GIF alone is a snapshot. Use the hosted link when you want updates without Actions.

### Whole README ZIP

Keep the hidden .github/workflows/gitfaces.yml file and the entire gitfaces directory. The included Node 24 script uses public GitHub data and the bundled renderers. To verify it without publishing, run `node gitfaces/refresh.mjs` inside the extracted folder. No package installation or personal access token is needed.

Once the files reach the default branch, GitHub Actions can run at 04:17 UTC each day or on manual dispatch. Allow Actions and contents write permission. Branch protection can prevent pushes. GitHub can delay runs or disable schedules in inactive public repositories. Review [GitHub scheduling](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).

The job refreshes GitFaces SVGs and recognized generated stat lines. Keep their formatting intact. It does not rewrite your personal copy or automatically select a new layout. Review any imported Markdown that uses those same stat labels. Standalone SVG downloads are snapshots. Hosted image links refresh on request. The portfolio ZIP is static.

## Design credits

Thirty SVG templates are adapted from [Awesome GitHub Profile](https://github.com/beydemirfurkan/awesome-github-profile) under the [MIT license](../src/artwork/LICENSE). The SVG renderer includes the notice in exported artwork. Other references included [GitSkins](https://www.gitskins.com/), [MotionSites](https://motionsites.org/motion), [Superdesign](https://superdesign.dev/), [Motion examples](https://motion.dev/examples) and [Platane's snake](https://github.com/Platane/snk). The GitFaces snake uses its own calendar sweep and requires no scheduled workflow.

## Motion and print collections

The 38 new README presets pair 19 original illustrations with Folio and Monitor compositions. Folio opens with profile text. Monitor includes a public metrics row. Each preset sets a project arrangement, two metric cards and an activity panel. Users can change those defaults. The live service and refresh ZIP both use the same geometric primitives in `src/lib/kinetic-art.ts`.

The 66 motion portfolios combine 11 illustrations with six layouts. Search for Atelier for an editorial index, Observatory for a featured project, Terminal for a compact console, Exhibit for a poster gallery, Studio for layered cards or Journal for a résumé. The artwork and motion are inline SVG and CSS. They work without a third-party runtime. The motion switch and reduced-motion preference disable animations.

The design references were [MotionSites](https://www.motionsites.ai/templates/3d), [Framer](https://www.framer.com/marketplace/templates/categories/portfolio/) and the [GitHub profile README collection](https://github.com/abhisheknaiidu/awesome-github-profile-readme). The new templates use original code and artwork.

## Editing in Custom Studio

- Choose a template and open **Sections**. Drag a card onto the bottom strip or tap it to add it. Select an existing section and use the arrow controls to reorder it without dragging. The trash icon removes the selected section. Undo and Redo preserve the most recent edits in the open workspace.
- Choose a section in **Page order** to edit its title, caption and alignment. Reduce the image width to see how a smaller graphic sits inside the page. **Check alignment** takes you to the section. **Split** shows the generated markup. **Reset style** clears the presentation settings for that section. To keep these changes across devices, choose **Save draft**. Check the final result in GitHub Preview since lists, tables, code and imported HTML can apply their own alignment.
- On desktop, hover a preview section and use its pencil to open the matching tool. **Full preview** renders the combined Markdown without controls. On phones, switch between editing and preview with the tool rail.
- **Links** supports ten buttons. Edit the destination, title, label, color, shape and icon. For GitHub enter a username. For a portfolio use a public URL. The eye icon hides a button. Use drag or the up and down arrows to reorder. Invalid destinations stay out of the export. Badge text and styling are sent to Shields.io for rendering, so use public information only.
- **Save draft** stores buttons and other edits with your account. **Save layout** stores a reusable preset on the current device without personal links. Existing drafts using the older website and social fields load into the new editor.
- Desktop Studio starts in charcoal when you have no theme preference. The theme switch sets your preference site-wide. On wide desktops the AI panel opens alongside your preview. Using it is optional. Connect your own key and choose a prompt. Review any proposal before applying it. Connecting alone does not start a generation.
