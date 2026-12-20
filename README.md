# GitFaces

GitFaces turns a public GitHub profile into a README or a portfolio. The homepage uses Three.js to separate a profile card, Markdown and contribution graph into three layers. Type a username to personalize the card, drag to rotate, or use the controls to stack and expand it. The scene uses illustrative activity until a profile is loaded in the editor.

## Run locally

Use Node.js 22.18+ or 24+ and npm.

```sh
npm ci
npm run dev
```

The development server defaults to http://localhost:3000. For production preview, run `npm run build` followed by `npm start -- -H 127.0.0.1 -p 3150`.

## Workflows

- **Templates** offers 47 SVG designs, bookmarks, motion controls, code view and three repository layouts. Community illustrations preserve their original palettes.
- **Custom studio** lets you drag or move blocks, select featured repositories, import a public or local README, and save reusable layouts. Imported content is an editable Markdown block. Review its links, relative images and license before publishing.
- **Publish on GitHub** downloads a ZIP containing README.md and a gitfaces folder of SVG snapshots. Upload both to your profile repository and review the changes on GitHub. On the local HTTP server, copied Markdown and downloaded .md files use the same relative image paths as the ZIP. On a public HTTPS deployment they use hosted API links. External badges and imported links may still require network access.
- **Portfolio** provides twenty themes. A live link renders the public account with the selected theme, tone and goal. Download the ZIP for your custom text and visibility settings. The ZIP includes public profile data in profile.json even if some sections are hidden in index.html.
- **My profile** stores a public username in the current browser. Saved templates and portfolio preferences are local to this device. All designs are available without billing.
- **Tools** includes PNG avatars, an activity summary and a keyword-based Markdown generator.

## Stats cards and design references

Open /inspiration to search 58 references. Each of the 12 developer profile examples opens an editable GitFaces composition. External portfolios link to related GitFaces designs. The references are credited separately from the artwork. No third-party profile text is imported by those links.

Open /tools/stats to choose a username, a card and a palette. The SVG download pairs with the relative path in Copy Markdown. The ZIP uses its own folder layout. To try the API locally, request `/api/widget/overview/octocat.svg?theme=tokyonight&mode=sample`. Omit mode for public GitHub data. Use `repo` on a pin to select a repository returned in the profile or `text` for a typing card. Invalid widget names or themes return 400, a missing pin returns 404 and an unavailable profile returns 503. Stars cover up to 100 recently pushed repositories. Activity without GraphQL is illustrative and should not be used as a verified metric.

The 74 solid and transparent palettes are adapted from [GitHub Readme Stats](https://github.com/anuraghazra/github-readme-stats/blob/d650a91e4535387e8d9c67a90e8dbaa557d29ed4/themes/index.js) under its [MIT license](LICENSE-stats.txt). GitFaces generates the cards locally without sending requests to the hosted stats service.

## Data and deployment

Set GITHUB_TOKEN in .env.local for higher API limits and GraphQL contributions. Without it, contribution totals can be estimates. Sample previews are available without a token. Feedback is held in server memory and resets with the process. The app requires a Node.js server for the API routes. The exported portfolio is static.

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

The ZIP contains point-in-time data and script-free animations. Download a fresh copy to update the numbers. To embed a live widget on a deployed site, use its public /api/widget/snake/octocat.svg endpoint. GitHub and the server can cache these images.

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

Start the production preview before the browser test. Set GITFACES_URL to test a different local address. The browser suite uses sample data and downloads files without changing any GitHub repository.
