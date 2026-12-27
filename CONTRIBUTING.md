# Contributing to GitFaces

Thanks for helping developers share their work. You can improve a guide, report a bug, design a component or submit code.

## Start small

1. [Search open issues](https://github.com/priyanshubishtme/git-faces/issues) or [describe a bug or idea](https://github.com/priyanshubishtme/git-faces/issues/new/choose). Include a reproducible example with public data.
2. Fork the repository, clone your fork and create a short branch from main.
3. Use Node 24 and run `npm ci` followed by `npm run dev`. A clean checkout uses local SQLite. You do not need production credentials.
4. Keep the change focused. Add a test for behavior that could break and update relevant documentation.
5. Push your branch and open a pull request against `main`. Describe how you verified it.

## Checks before a pull request

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

With the local server running, open another terminal. In PowerShell run `$env:GITFACES_URL="http://localhost:3000"` then `npm run test:browser`. Install Chromium with `npx playwright install chromium` if needed. The browser test creates a temporary test account. Use a development database.

- For UI changes, check a narrow phone, desktop, keyboard navigation and both color themes. Include screenshots.
- For components, check the Studio preview, copied Markdown and extracted ZIP. Run the exported refresh script before submitting. Refer to the [feature guide](docs/FEATURES.md).
- Use public GitHub data. Show a meaningful empty state when a metric is missing. Avoid fabricated numbers.
- Submit original artwork or include the source and license of any reusable assets.

Keep environment files, API keys, authentication cookies and database URLs out of commits, screenshots and public issues. Contact the maintainer privately for security reports.
