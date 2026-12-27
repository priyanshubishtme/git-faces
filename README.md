# GitFaces

Turn a public GitHub profile into a README with live graphics or a standalone portfolio website. GitFaces is free for life. Optional AI requests are billed by your provider.

[Open GitFaces](https://git-faces.onrender.com/) · [Star on GitHub](https://github.com/priyanshubishtme/git-faces) · [Contribute](CONTRIBUTING.md) · [Report an issue](https://github.com/priyanshubishtme/git-faces/issues/new/choose)

![Prism Steps live example](https://br-divine-shape-bihknyfp-svg.compute.c-5.ap-southeast-1.aws.neon.tech/api/skin/prism-steps/priyanshubishtme.svg?palette=jewel&accent=cyan)

[Showcase and design prompts](docs/DESIGN-BRIEFS.md) · [Study the architecture](docs/HANDBOOK.md) · [Deploy and verify](docs/DEPLOYMENT.md) · [Feature guide](docs/FEATURES.md) · [Change checklist](docs/CHECKLIST.md)

## Run in five minutes

Install Node.js 24 and npm. From the repository root run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Choose **Take a quick tour** or enter a GitHub username. No environment variables are required for the SQLite development path. An existing `.env.local` with DATABASE_URL selects Neon instead.

## Publish a profile README

1. Preview one of 200 banner designs. Sign in to apply it. In Studio, choose which metrics and projects to show.
2. Select **Copy live** in the Studio toolbar. Review the text and public image URLs.
3. Paste the Markdown into README.md at the root of the public repository matching your GitHub username. Check GitHub's Preview tab before committing. See [GitHub's profile instructions](https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme).
4. The 23 available widgets and other GitFaces SVGs refresh through the hosted renderer. No ZIP, key or workflow is required for live images. Plain text and project tables stay as pasted. For daily updates to supported generated text, use the optional workflow in the [feature guide](docs/FEATURES.md).

## Customize a README

Open [Studio](https://git-faces.onrender.com/builder). Choose **Links** to edit the GitHub and portfolio buttons or add another destination. Drag sections into **Page order**, then select one to edit it. **Save draft** keeps your changes under **My profile**. Use **Full preview** to see the whole document without editing controls.

For one self-updating card, visit [Stats & components](https://git-faces.onrender.com/tools/stats), pick a design and use **Download for GitHub**. The default ZIP includes an SVG, its renderer and a YAML workflow. Extract it at the repository root, keep the hidden .github folder, paste **Copy embed for ZIP** into your existing README and commit. Check [the setup guide](docs/FEATURES.md) before enabling Actions.

## Build a portfolio

Browse 200 themes. Open a full preview, select **Use template**, customize the introduction, choose repositories and check the phone layout. Save a draft before leaving. **Review draft → Publish options → Download ZIP** produces a static site with your edits. Inspect profile.json before publishing.

## Where to start reading

| Directory | Responsibility |
|---|---|
| [src/app](src/app) | Next.js pages, layouts, CSS and API routes |
| [src/components](src/components) | Interactive previews, account screens and editors |
| [src/lib](src/lib) | GitHub data, design catalogs, renderers, validation and exports |
| [src/artwork](src/artwork) | Adapted SVG sources and license |
| [svg-api](svg-api) | Independently deployed public image service |
| [db](db) | Neon Postgres schema and setup script |
| [refresh](refresh) | Optional workflow bundled into README exports |
| [tests](tests) | Unit, export and browser regression tests |

Design references include [MotionSites](https://motionsites.org/sites), [GitSkins](https://www.gitskins.com/templates), [Anurag Hazra](https://github.com/anuraghazra) and [Rahul Jain](https://github.com/rahuldkjain). See [credits and licensing](docs/FEATURES.md#design-credits).
