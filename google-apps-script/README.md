# Turkey Target Challenge 2026

A live signup, scoring, and three-division leaderboard for a disc golf Turkey Shoot.

The site is a static Next.js export hosted by GitHub Pages. Shared event data is stored in Google Sheets through a Google Apps Script web app; no Firebase project or browser database is required.

## Architecture

- **GitHub Pages:** serves the scoring desk at `/scoringdesk/turkeyshoot/` and the leaderboard at `/leaderboard/turkeyshoot/`.
- **Google Apps Script:** validates the event admin PIN, serializes writes, and exposes the event API.
- **Google Sheets:** stores the event snapshot plus readable Event, Participants, and Throws tabs.
- **Browser session storage:** remembers only the admin PIN for the current tab session. It is not an event-data store.

The API uses an event revision number to reject stale writes when two scoring devices submit at the same time.

## Create the Google Sheet backend

1. Create a blank Google Sheet.
2. Copy the spreadsheet ID from its URL (the text between `/d/` and `/edit`).
3. In the Sheet, open **Extensions → Apps Script**.
4. Replace the editor contents with [`google-apps-script/Code.gs`](Code.gs). The optional [`appsscript.json`](appsscript.json) records the project settings used by the repository.
5. In Apps Script, open **Project Settings → Script Properties** and add:
   - `SPREADSHEET_ID`: the ID copied in step 2
   - `ADMIN_PIN`: a private PIN used by event staff
6. Run `setupTurkeyShoot` once in the Apps Script editor and approve the requested spreadsheet access.
7. Choose **Deploy → New deployment → Web app**.
8. Set **Execute as** to yourself and allow access to anyone who should be able to load the public leaderboard. Deploy it.
9. Copy the deployment URL ending in `/exec`.

Do not put the admin PIN in GitHub, the Pages workflow, or any `NEXT_PUBLIC_` variable. Staff enter it in the scoring desk when they make the first change in a browser session.

See the [repository guide](../README.md) for local development and publishing.

## Preview the event demo

Open `/leaderboard/turkeyshoot/demo/` on the local site to see a fictional event using the same design as `/leaderboard/turkeyshoot/`.

1. The demo opens with 11 example players (six MPO and five FPO pros listed by the PDGA), each with one scored throw, so every division is populated immediately.
2. Every two seconds, another throw is recorded and the leaderboard recalculates rankings and divisions using the real scoring rules.
3. After all six throws per player, final results stay visible for 12 seconds. A fresh simulated event then begins automatically.
4. Use **Pause / Resume** to hold a moment, or **Restart** to return to the first event. Mobile division buttons work as on the real leaderboard.

Demo data lives only in the page's memory. It never reads or writes the Google Sheet, listens to scoring-desk updates, or persists player data. Reloading restarts the demo. The `/leaderboard/turkeyshoot/demo/` route is included in the static export; after deployment, share the site's URL with `/leaderboard/turkeyshoot/demo/` appended (including the repository prefix for GitHub Pages).

Player names were selected from https://www.pdga.com/world-rankings and https://www.pdga.com/news/18-holes-go-0. Their demo scores are invented and do not imply event registration.

The sequence and timing are in `app/demo/simulation.ts`. Both routes use `app/leaderboard-view.tsx` for consistent styling.

Both leaderboards award a maximum of three podium badges per division: 1st, 2nd, and 3rd place. Equal scores retain the existing earlier-signup ordering, so a tie does not create extra winners. Live badges say "Current"; final badges show the placement alone.

## Event behavior

- Each round has six throws. Only the best round per player counts.
- New signups appear first in the searchable queue; active rounds show by default, with filters for all or finished players and sorting by signup time, name, or score.
- Queue numbers preserve original signup order, and newly completed rounds record their finish time.
- Hits earn 100 points at 200 ft, 200 at 280 ft, 300 at 350 ft, and 600 at SN00D. Aces double those points. Misses score zero.
- The leaderboard polls the Sheet-backed API and divides active scorers into balanced thirds.
- CSV export remains a local download of the current shared state.
- Reset and all scoring writes require the Apps Script `ADMIN_PIN`.
