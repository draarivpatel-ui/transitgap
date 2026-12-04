# TransitGap Devpost submission

This file is the single source of truth for the TransitGap Devpost page. Every number here was produced by the command printed beside it on 2026-12-03. Re-run the commands before posting if the code changes.

The live demo is at <https://aariv.xyz/transitgap/>.

## Tagline

TransitGap compares a city's peak-corridor bus plan with the best use of the same buses and shelters, and shows which neighborhoods are still left waiting.

## The problem

A transit agency has a fixed budget of bus hours and a small number of shelters to place. Spending it on the peak corridor raises the citywide average while leaving some neighborhoods far from a hospital, a grocery store, a high school or a job center. A citywide average hides that gap. TransitGap puts the baseline and the best alternative side by side, measures who gains and who does not, and keeps every assumption visible.

## Four capabilities

- **A 30 second judge proof.** The **Run 30s Judge Demo** button replays the real routing and optimizer model across all three synthetic cities. The live proof card reports computed 30-minute access, mean trip time, access Gini and an equity verdict from each exact replay rather than a canned demo result.
- **Exact allocation under a fixed budget.** The optimizer enumerates every feasible fleet allocation, places each shelter where it cuts the most modeled heat exposure, and reports the plan against the baseline on 30-minute access, mean trip time, the access Gini and heat-exposed waiting. It also states when one measure gets worse while the combined score improves.
- **Equity measures a judge can recompute.** A neighborhood inspector shows resident shares, trip times to each service and the best hospital time that any plan within the budget can reach. The policy lab compares six named scenarios and a custom package on weighted access, the Gini, the Atkinson index, the top-to-bottom quintile ratio, the Palma ratio, dependent coverage and cost.
- **Exports that verify themselves.** The page exports GeoJSON, an equity CSV and an audit JSON that carries a SHA-256 digest. Importing a file rechecks the digest and replays the model before accepting it. A council brief prints in English and Spanish, and a volunteer shuttle co-op planner finds the loop that reaches the most transit-dependent and senior residents.

## Built with

Plain HTML, CSS and JavaScript with zero runtime dependencies and no build step. Maps and reach-time bands are SVG. A service worker caches the application shell for offline use. The tests use the Node.js built-in test runner, which is a development tool only.

## Verified numbers

| Claim | Value | Command that reproduces it |
| --- | --- | --- |
| Unit tests passing | 622 of 622, 0 failing | `npm test` |
| Headless browser checks passing | 27 of 27 | `npm run test:browser` |
| Synthetic cities | 3 | `npm run benchmark` prints one line per city |

`npm test` uses the dot reporter, so read the counts with the default reporter.

```sh
node --test test/*.test.mjs
```

The benchmark at the default settings (heat advisory, expected waiting), baseline to plan, comes from `npm run benchmark`.

| Scenario | 30-minute coverage | Mean trip in minutes | Access Gini | Exposed waiting in minutes |
| --- | --- | --- | --- | --- |
| Sunbelt suburb | 35.4% to 41.5% | 32.11 to 31.76 | 0.0749 to 0.0794 | 6.23 to 4.12 |
| Rail and feeders | 42.4% to 54.3% | 29.97 to 27.58 | 0.0929 to 0.0760 | 4.93 to 4.80 |
| Rural county | 32.7% to 34.8% | 51.04 to 47.28 | 0.2219 to 0.1882 | 14.58 to 16.71 |

Each city has 8 neighborhoods and 4 services.

```sh
node --input-type=module -e "import('./src/cities.js').then(m => console.log(m.CITIES.map(c => c.label + ' has ' + c.neighborhoods.length + ' neighborhoods and ' + c.services.length + ' services').join('; ')))"
```

The first screen requests 16 files that total 170,893 bytes on disk before compression, made up of 19,029 bytes of HTML, 27,491 bytes of CSS, 122,988 bytes of JavaScript in 12 modules and 385 bytes of SVG.

```sh
wc -c index.html style.css mark.svg src/*.js
```

## Screenshots

| File | Shows |
| --- | --- |
| `docs/desktop.png` | The first screen on the Sunbelt suburb, with the problem statement, the four measures and the map |
| `docs/equity.png` | The rural county in the change layer, with Far Mesa still 132.4 minutes from a hospital |
| `docs/coop.png` | The volunteer shuttle co-op planner |
| `docs/og-image.png` | The 1200 by 630 link preview |

## What this is not

- Every city, population and service is synthetic. Nothing here predicts the effect of a service change in a real city.
- Costs are planning-model unit rates, not real-agency figures.
- A digest is tamper evidence, not a signature or proof of authorship.
- No pilot, partner or user testing is claimed.

## Demo video

`video/narration.txt` and `video/steps.json` hold the narration and the timed click script. No video has been rendered or published yet, so do not link one on the Devpost page until it exists.

The click script replays at 1920 by 1080 with every target hit and no console error (87 of 87 steps in the station step verifier, checked 2026-12-03), and it reads no file from the recording machine. Its click times were measured against an earlier narration recording, so measure them again after the narration audio is synthesized.

## AI tool assistance disclosure

This project was built with AI coding assistant tools for software engineering, test generation and documentation. Every number on this page comes from a command printed beside it.
