# Good Bird Tournament Leaderboards

Good Bird hosts live disc golf tournament leaderboards and scoring desks here. Spectators can follow standings on a phone or shared display. Tournament staff use a separate scoring desk for each event to register players or teams, enter scores, and make corrections.

## Tournament directory

Share the **leaderboard** with players and spectators. Staff need the event admin PIN to save changes at the **scoring desk**.

| Tournament | Public leaderboard | Staff scoring desk |
| --- | --- | --- |
| Valentine’s Day Best Shot Doubles 2027 | [View doubles standings](https://sharibenko.github.io/GoodBird/leaderboard/valentines/) | [Enter team scores](https://sharibenko.github.io/GoodBird/scoringdesk/valentines/) |
| Turkey Target Challenge 2026 (Turkey Shoot) | [View Turkey Shoot standings](https://sharibenko.github.io/GoodBird/leaderboard/turkeyshoot/) | [Score player rounds](https://sharibenko.github.io/GoodBird/scoringdesk/turkeyshoot/) |

[Watch the Turkey Shoot demo](https://sharibenko.github.io/GoodBird/leaderboard/turkeyshoot/demo/) to see the leaderboard change as players throw. The demo repeats automatically and never reads or changes live scores.

## Scoring formats and setup

Each tournament has its own rules, Google Sheet, and Apps Script deployment.

- **[Valentine’s Day Doubles setup](valentines/README.md)** — Enter one stroke total per team. Lower scores lead, and teams split into two divisions. Teams without a score remain pending.
- **[Turkey Shoot setup](google-apps-script/README.md)** — Record six throws per round. Each player’s best round counts toward the standings. Higher scores lead, and players split into three divisions.

## Run locally

Use Node.js 22.13 or newer. From the repository root, run `npm ci` and then `npm run dev`. Open the paths below on the local server, which defaults to `http://localhost:3000`.

| Event | Scoring desk | Leaderboard |
| --- | --- | --- |
| Valentine’s Day Doubles | `/scoringdesk/valentines/` | `/leaderboard/valentines/` |
| Turkey Shoot | `/scoringdesk/turkeyshoot/` | `/leaderboard/turkeyshoot/` |

For practice, use `/leaderboard/turkeyshoot/demo/` or the Valentine’s pages on localhost. With no endpoint configured, the Valentine’s preview starts with ten sample teams and saves changes in that browser.

For Turkey Shoot scoring, copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SHEETS_API_URL` before starting the server. **Use a separate test spreadsheet for practice.** A desk connected to a production endpoint can change live scores even when opened locally.

Run `npm test` to build the static site and run the test suite.

## Publish on GitHub Pages

The [Pages workflow](.github/workflows/pages.yml) builds the site into `out/` and publishes it under `https://sharibenko.github.io/GoodBird/` on pushes to `main`. You can also run **Deploy to GitHub Pages** manually from the Actions tab.

Choose **GitHub Actions** as the Pages source. Under **Settings → Secrets and variables → Actions → Variables**, set each variable to its own Apps Script web app URL ending in `/exec`.

| Repository variable | Tournament |
| --- | --- |
| `VALENTINES_API_URL` | Valentine’s Day Doubles |
| `SHEETS_API_URL` | Turkey Shoot |

Keep each `ADMIN_PIN` in that event’s Apps Script properties. Never commit a PIN or include it in the public site configuration.

## Add a tournament

1. Choose a short, unique event name for the URL. Include the year if past results should stay available at their original links.
2. Create `/scoringdesk/<event>/` and `/leaderboard/<event>/`. Link the scoring desk to its matching leaderboard.
3. Set up a separate spreadsheet, Apps Script project, and deployment variable. Connect the new endpoint in the Pages workflow without changing existing event settings.
4. Test scoring, corrections, ranking, and ties with sample data. Check the leaderboard on both mobile and desktop.
5. Add the event setup guide and both public URLs to this README. After deployment, verify that each page loads the correct event.
