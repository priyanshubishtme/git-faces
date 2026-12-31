# GitFaces

Build a GitHub profile README with live stats, add one animated card to an existing README, or turn your public projects into a portfolio website.

**Where to start**

Generate one card for a public GitHub username. Preview the image on light and dark backgrounds and add descriptive alt text before embedding it in a profile.

**[Open GitFaces](https://git-faces.onrender.com/)** · [Showcase](https://git-faces.onrender.com/showcase) · [FAQs](https://git-faces.onrender.com/#faq) · [Star on GitHub](https://github.com/priyanshubishtme/git-faces) · [Contribute](CONTRIBUTING.md) · [Report an issue](https://github.com/priyanshubishtme/git-faces/issues/new/choose)

[![Live Prism Steps banner for @priyanshubishtme](https://br-divine-shape-bihknyfp-svg.compute.c-5.ap-southeast-1.aws.neon.tech/api/skin/prism-steps/priyanshubishtme.svg?palette=jewel&accent=cyan)](https://git-faces.onrender.com/templates?u=priyanshubishtme)

The banner above uses public GitHub data for [@priyanshubishtme](https://github.com/priyanshubishtme). [Try the same embed with your username](docs/GITHUB-PROFILE.md#copy-a-live-banner).

## Choose what to build

| Start here | What you can do | What you get |
| --- | --- | --- |
| [README templates](https://git-faces.onrender.com/templates) | Pick from 200 banners, arrange sections and choose repositories | Markdown with hosted images or a repository ZIP |
| [Stats & components](https://git-faces.onrender.com/tools/stats) | Add a single widget from 23 options, including weekly trends and animations | A live embed or an independent SVG and workflow |
| [Portfolios](https://git-faces.onrender.com/portfolio) | Preview 200 themes, choose up to 12 projects and edit their descriptions | A public preview link or a downloadable static site |

GitFaces is free for life. Preview a public username without signing up. A free GitFaces account lets you edit, save drafts and download projects. All three workflows work without an AI key. Optional AI requests are billed by your provider.

## Publish a README

1. Pick **Use template** or open [Custom Studio](https://git-faces.onrender.com/builder). Import an existing README if you want to keep its text.
2. Drag sections into **Page order**. Under **Links**, customize the GitHub and portfolio buttons. Check the Markdown in **Split** view.
3. Choose **Copy live**, paste into the root `README.md` in your public `username/username` repository and check GitHub's **Preview** before committing.

**Hosted graphics refresh automatically.** Plain text and repository tables stay as pasted. To refresh generated project listings too, use the optional [GitHub Actions setup](docs/GITHUB-PROFILE.md#keep-files-in-your-repository). If you only need a card, [add one without replacing your README](docs/GITHUB-PROFILE.md#add-one-card).

## Build a portfolio

Select **Full website** to inspect a theme, then **Use template** to edit it. Check the desktop, tablet and phone previews. Choose **Review draft → Publish options → Download ZIP** to keep custom text and project settings. Open `index.html` locally and review the public data in `profile.json` before hosting. Export again after you make changes.

| [Edit a README](https://git-faces.onrender.com/learn/readme-tutorial) | [Build a portfolio](https://git-faces.onrender.com/learn/portfolio-tutorial) |
| --- | --- |
| [![Studio with editable profile buttons and draggable sections](public/guides/edit.webp)](public/guides/edit.webp) | [![Chrome Loop portfolio with a project directory and a 3D ring](public/guides/site.webp)](public/guides/site.webp) |

## Run locally

Use Node.js 24 and npm. For a fresh checkout, run

```sh
git clone https://github.com/priyanshubishtme/git-faces.git
cd git-faces
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). A clean checkout uses SQLite in `.gitfaces-cache/`. If you already have a checkout, start with `npm ci` in that folder. Check which database your environment selects first. Setting `DATABASE_URL` directs account, draft and feedback writes to Postgres, even on localhost.

## Documentation

| I want to… | Read |
| --- | --- |
| Use a GitHub profile, preview an embed or fix a broken image | [GitHub profile guide](docs/GITHUB-PROFILE.md) |
| Learn how drafts, AI, imports and downloads work | [Feature guide](docs/FEATURES.md) |
| Trace GitHub requests, caching and exports through the source | [Architecture handbook](docs/HANDBOOK.md) |
| Run tests, verify a Render release or deploy the SVG service | [Deployment guide](docs/DEPLOYMENT.md) |
| Design a new template or contribute a fix | [Design briefs](docs/DESIGN-BRIEFS.md) · [Change checklist](docs/CHECKLIST.md) · [Contribution guide](CONTRIBUTING.md) |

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

## License

The [MIT license](LICENSE) covers original source code by Priyanshu Bisht. It excludes artwork, fonts, media, datasets, model files and third-party code. Those materials retain their respective terms. See the separate notices for [stats](LICENSE-stats.txt) and [artwork](src/artwork/LICENSE).
