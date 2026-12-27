# GitFaces design briefs

## Research and design choices

I reviewed the public galleries and individual examples below. Each brief translates a visual or interaction idea into an original design with public GitHub data. No design service accounts, private databases, paid files or third-party template code are required.

| Reference | What to carry into GitFaces |
| --- | --- |
| [MotionSites portfolios](https://www.motionsites.ai/templates/portfolio), [Print Ring](https://www.motionsites.ai/design/print-ring), [Card Tunnel](https://www.motionsites.ai/design/card-tunnel), [Container Portfolio](https://www.motionsites.ai/design/container-portfolio) | Use the work itself as a navigable object. Offer an ordinary list of links alongside spatial navigation. |
| [Superdesign animation library](https://superdesign.dev/library?category=animation) | Try the stacking cards pattern on long case studies. Check previews at different device widths before applying a theme. |
| [GetLayers Kova](https://www.getlayers.ai/layer/kova), [Fathom](https://www.getlayers.ai/layer/fathom), [Lumière](https://www.getlayers.ai/layer/lumi-re) | Give the hero one recognizable silhouette. Carry its visual language through the work index, palette and typography. |
| [GitSkins recruiter profile](https://www.gitskins.com/templates/recruiter) and [gallery](https://www.gitskins.com/templates) | Make the order of evidence specific to the reader. Show real profile data, a section list and a preview before export. |
| [Framer portfolios](https://www.framer.com/marketplace/templates/categories/portfolio/) and [profile README examples](https://github.com/abhisheknaiidu/awesome-github-profile-readme) | Keep the introduction short and make selected projects easy to reach. |

## Portfolio prompts

Build self-contained responsive HTML. Respect reduced motion. Keep project links usable with a keyboard. Escape all profile text.

| Design | Prompt |
| --- | --- |
| Print Ring | Rotate portrait covers around a lilac stage. Let the visitor pause and open a repository. |
| Stacking Cards | Pin successive case studies over a black and acid-green page as the reader scrolls. |
| Long Hall | Position paired project covers along a perspective corridor with a vanishing point and linked index. |
| Dockyard | Draw a ship from above. Turn cargo containers into links to projects. |
| Redline Supply | Wrap the handle around a rotating can and follow with a product catalogue. |
| Blue Hour | Layer distant ridges at dusk and arrange work beneath a panoramic horizon. |
| Runout Records | Slide a spinning disc from its sleeve. Typeset the repositories as tracks. |
| Sunday Compiler | Compose a newspaper front page with a masthead, statistics strip and project columns. |
| Cube Vault | Rotate a translucent cube with six faces. Use a luminous accent on charcoal. |
| Cobalt Desktop | Place file windows and project folders on a blue operating system desktop. |
| Shelf Life | Letter each project down a book spine and lift it on hover. |
| Departure Board | Combine an analogue station clock with a departures table showing stars and languages. |
| Orchid House | Unfold petals around a central axis and continue the botanical shapes on project tiles. |
| Press Pass | Suspend a personalized badge above a compact CV and skill tags. |
| Match Point | Animate a ball across a court and use score tiles to lead into the project ladder. |
| Frame Advance | Move framed work through a film strip and finish with credits. |

## README prompts

Use SVG compatible with GitHub image embeds. Pair each visual with its own Markdown section order and project presentation. Use actual profile data. Distinguish missing contributions from a day with zero contributions.

| Design | Prompt |
| --- | --- |
| Hiring Brief | Pair a monogram with a concise identity panel. Follow with stats, projects, skills and contact. |
| Winter Lights | Hang daily contribution lights on a fir tree. Highlight the busiest day. |
| Market Close | Plot thirteen weeks of activity and set repository stars as a market ticker. |
| Star System | Map language shares to orbital dots around developer initials. |
| Firefly Grove | Illuminate the active days of twelve weeks against a dark woodland. |
| Release Radar | Sweep a radar line across starred repositories, then emphasize the pinned project. |
| Patchwork | Stitch sixteen weeks of daily contributions into a warm quilt. |
| Wave Tape | Convert ninety days into an audio waveform and pair with weekly rhythm. |
| Repo Transit | Connect named repositories to their languages on a rail map. |
| Night Window | Light apartment windows on active days above a pixel skyline. |
| Lab Log | Plot a month on engineering graph paper. Follow with pace and project data. |
| Parcel Label | Stamp public counts onto a shipping slip. Pack projects into cards below. |
| Tidal Pool | Size underwater bubbles by language share. Add a language breakdown. |
| Bit Garden | Grow fourteen flowers according to daily activity. |
| Branch Badge | Label the branches of a tree with public repository names. |
| Lunar Log | Use moon phases to encode relative contribution levels and include a streak panel. |

## Implementation and release

- `src/lib/exhibitions.ts` defines portfolio metadata, scenes and styles. `portfolio-generator.ts` handles profile edits, selection and static export. `src/lib/data-stories.ts` contains the README artwork and section recipes. Shared renderers are included in the refresh ZIP.
- `/showcase` is a separate experimental homepage. Preview by username, switch collections and bookmark designs. The original homepage remains at `/`. The showcase shortlist is separate from existing browser-local favorites.
- `/api/account?view=shortlist` reads the signed-in owner's saved entries. The POST action `shortlist` accepts a catalog slug, kind and save flag. SQLite initializes locally. For Neon run `node --env-file=.env.local db/setup.mjs` once with a server-only DATABASE_URL before rollout. Only owner IDs, kinds, slugs and modification times go into this table. Deleting a bookmark leaves drafts alone.
- Deploy the hosted SVG function before shipping new slugs. Copying a README references the public renderer. Refresh timing depends on the profile and GitHub image caches. Text in a pasted README stays fixed. For a repository-owned refresh use the ZIP and enable its scheduled GitHub Actions workflow.
- Run `npm test`, `npm run typecheck`, `npm run lint` and `npm run build`. Start locally, set GITFACES_URL to the local origin, then run `npm run test:browser`. Verify hosted images and exported portfolio widths with `npm run test:release -- priyanshubishtme`. Check opening a saved design, removing it and switching accounts.

## Expanded collections

The first 16 designs in each showcase remain available. The next 84 use separate artwork and content structures for each format. The older 100 catalog entries per format remain outside the showcase count.

- For portfolios, study the [MotionSites portfolio gallery](https://www.motionsites.ai/templates/portfolio), [Superdesign animation library](https://superdesign.dev/library?category=animation) and [GetLayers Leeward](https://www.getlayers.ai/layer/leeward). Use depth, perspective and movement to direct attention toward projects. The new designs in rooms.ts include 21 models built from individually positioned surfaces in spatial.ts. They remain script-free in exported sites.
- For profiles, study [GitSkins Repo Galaxy](https://www.gitskins.com/templates/repo-galaxy), [Rahul Jha's skills and project groups](https://github.com/rahul-jha98/rahul-jha98), [Anurag Hazra's pinned repositories](https://github.com/anuraghazra/anuraghazra), [snk](https://github.com/Platane/snk) and [Metrics](https://github.com/lowlighter/metrics). Give each design a visual focus and a useful order for its sections. Keep data labels legible with motion disabled. The art and renderers here are original.
- atlas.ts supplies the new banner illustrations. live-panels.ts draws the shared metrics strip and eight selectable cards. GitHub calendar counts include several kinds of contribution. Use GraphQL commit contributions when available, otherwise a complete public search over the last 30 UTC dates or the labeled active-day fallback.
- A profile refresh occurs on demand after one hour. The image response is cacheable for 30 minutes. GitHub may cache it further. A failed fetch can return the last successful profile. A GIF is a local snapshot. ZIP users can run gitfaces/refresh.mjs in Actions without relying on the hosted image service.
