# Publish a GitHub profile with GitFaces

[README templates](https://git-faces.onrender.com/templates) · [Custom Studio](https://git-faces.onrender.com/builder) · [Stats & components](https://git-faces.onrender.com/tools/stats) · [FAQs](https://git-faces.onrender.com/templates#faq)

## Choose the right repository

GitHub displays a nonempty `README.md` from the root of a public repository named after your username. For example, these two repositories serve different purposes.

| Repository | What belongs there |
| --- | --- |
| `priyanshubishtme/priyanshubishtme` | Priyanshu's personal profile README and any files it references |
| [priyanshubishtme/git-faces](https://github.com/priyanshubishtme/git-faces) | The GitFaces application, project documentation and tests |

If you need to create your profile repository, follow [GitHub's profile README guide](https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme). If you already have one, work on a branch and review the diff before merging. Keep any existing links, badges and custom sections you still want.

## Copy a live banner

Try the banner from the [project README](../README.md). Replace `priyanshubishtme` in the URL with your public GitHub username and edit the description inside the square brackets.

```md
![My GitHub profile](https://br-divine-shape-bihknyfp-svg.compute.c-5.ap-southeast-1.aws.neon.tech/api/skin/prism-steps/priyanshubishtme.svg?palette=jewel&accent=cyan)
```

Paste the line into your profile README. Use GitHub's **Preview** to check the name, artwork and stats. Once committed, the same URL can show newer data as caches refresh. There is no ZIP, API key or workflow to install for this option.

To customize the whole page, choose **Use template**, sign in to GitFaces and open **Sections**. Add or remove cards, choose repositories under **Projects** and edit your buttons under **Links**. Choose **Copy live** for the finished Markdown. Check imported image paths individually because GitFaces only rewrites its own generated image URLs.

![GitFaces export dialog with hosted and repository options](../public/guides/export.webp)

## Add one card

1. Open [Rover patrol](https://git-faces.onrender.com/tools/stats?card=rover&u=priyanshubishtme). Enter your handle and wait until the preview shows your profile.
2. Choose the colors, then **Add to README**. This copies the hosted embed. **Share live image** copies just the image address.
3. Insert the embed on a separate line in your existing README. Check the preview before committing.

To store that card in your own repository, choose **Download for GitHub → Copy embed for ZIP** instead. Use that snippet only after adding the extracted files. The component ZIP leaves the root README in your hands.

## Keep files in your repository

Choose **Download for GitHub**, leave **Daily updates with GitHub Actions** checked and select **Download ZIP for GitHub**. Extract into a temporary folder first. Compare any existing files before copying the contents to your repository root, including the hidden `.github` directory.

| Export | What to commit | What the scheduled job updates |
| --- | --- | --- |
| Full README | `README.md`, `gitfaces/` and `.github/workflows/gitfaces.yml` | Generated graphics, recognized stat lines and marked project sections at 04:17 UTC |
| Rover card | `gitfaces-components/rover/`, `.github/workflows/gitfaces-rover.yml` and your embed in the root README | Only the rover SVG at 04:27 UTC |

For the full export, keep both project marker comments intact. Place your own text outside the generated project block. For a single card, the folder and workflow name depend on the selected component. A second export of the same card type uses the same path.

### Test before committing

Run the relevant command with Node.js 24 from the extracted ZIP root. It fetches public data and writes updated files in that copy. Review the output before moving it into your repository.

**Full README**

```sh
node gitfaces/refresh.mjs
```

**Rover card**

```sh
cd gitfaces-components/rover
node gitfaces/refresh.mjs
```

Review the [full workflow](../refresh/gitfaces.yml) or [component workflow template](../refresh/component.yml). Both request permission to commit changed files. After the workflow reaches your default branch, open **Actions**, select **Refresh GitFaces** or **Refresh GitFaces rover**, then choose **Run workflow**. Check the run log and the changed files. An unchanged result produces no new commit. See [GitHub's manual run instructions](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow) and [scheduling limits](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).

For a snapshot, clear **Daily updates** before downloading. If you previously committed a workflow, disable it or remove that workflow separately to stop future updates.

### Optional pull request from Studio

For a full README, the download dialog also offers **Send files directly to GitHub as a pull request**. This sends the supplied GitHub token to the GitFaces server to create a branch and pull request in the profile repository. Review the proposed README, SVGs and optional workflow before merging. Copying a live embed or downloading files requires no GitHub token.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| The profile is unchanged | Confirm the public repository name, root filename and default branch. Saving a GitFaces draft only updates the draft in **My profile**. |
| The graphic is missing | Open its URL directly. For a hosted image, copy the HTTPS embed again. For a relative path, confirm the named SVG exists on the same branch with the same capitalization. |
| The preview and profile show different numbers | Compare the username, selected card and direct image URL. GitFaces and GitHub cache images separately. See [cache lifetimes](HANDBOOK.md#how-public-requests-stay-fast). |
| The numbers change but the project list stays the same | Hosted links refresh the graphics. Use the full Actions ZIP for generated project text or paste an updated list manually. |
| A workflow fails to push | Inspect the Actions log, repository policy and branch protection. If the repository blocks automated commits, use a hosted embed. |
| Download shows **Checking account…** | Let the initial session check finish. Signed-in users proceed automatically. Guests get a sign-in prompt. |
