# Valentine’s Day Best Shot Doubles • February 14, 2027

The existing GitHub Pages workflow includes public/scoringdesk/valentines/ and public/leaderboard/valentines/ alongside the Turkey Shoot routes. All links are relative. A fresh localhost preview uses ten example teams and browser storage. Public builds without an endpoint show setup pending and disable saving.

## Connect live scoring

1. Create a separate blank spreadsheet. Name a tab Valentines2027. A2 stores the score snapshot.
2. Open Extensions → Apps Script in that spreadsheet. Use this folder’s Code.gs in a new project. Set script properties SPREADSHEET_ID to the new spreadsheet ID and ADMIN_PIN to a private event PIN.
3. Deploy as a web app running as the owner with access for public leaderboard viewers. Only team names and scores should be entered. Writes require the PIN.
4. Add the new /exec URL to the repository’s GitHub Actions variable VALENTINES_API_URL. Leave SHEETS_API_URL intact. Deploy via the main branch Pages workflow.
5. Open /scoringdesk/valentines/ and /leaderboard/valentines/ under the project URL. Enter one positive integer stroke total per team. A blank total is pending. Lower totals lead. The first division takes the extra team for odd counts. Ties share rank within a division. At the cut line, alphabetical team order decides membership. Resolve prize ties separately.

## Preview

Run python -m http.server 3027 --bind 127.0.0.1 --directory public and open http://127.0.0.1:3027/scoringdesk/valentines/. Use the same browser for both pages. Run node --test tests/valentines.test.mjs to check ranking and the Apps Script save flow with mock storage.
