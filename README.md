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

- **Templates** offers 17 SVG designs with color controls, bookmarks, code view and optional sections.
- **Custom studio** assembles a README from blocks and widgets.
- **Publish on GitHub** downloads a ZIP containing README.md and a gitfaces folder of SVG snapshots. Upload both to your profile repository and review the changes on GitHub. Copied Markdown and plain Markdown downloads use the current server for live images. A localhost URL cannot serve images to GitHub.
- **Portfolio** provides eight themes. A live link renders the public account with the selected theme, tone and goal. Download the ZIP for your custom text and visibility settings. The ZIP includes public profile data in profile.json even if some sections are hidden in index.html.
- **My profile** stores a public username in the current browser. Saved templates and portfolio preferences are local to this device. All designs are available without billing.
- **Tools** includes PNG avatars, an activity summary and a keyword-based Markdown generator.

## Data and deployment

Set GITHUB_TOKEN in .env.local for higher API limits and GraphQL contributions. Without it, contribution totals can be estimates. Sample previews are available without a token. Feedback is held in server memory and resets with the process. The app requires a Node.js server for the API routes. The exported portfolio is static.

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
