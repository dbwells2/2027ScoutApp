# Turning this into the 2027 app

Kickoff is **January 9, 2027**. The app works now with 2025's game fields as placeholders. This is the plan for swapping in the 2027 game.

## Bring to the work session
1. **The 2027 game manual**, or at least: game overview, scoring table, match timing (auto, teleop, endgame), game pieces and field elements, endgame rules, fouls.
2. **What strategy wants to decide.** Ask the drive coach and pick list leads: "What three or four things about a robot would make us pick it or fear it?" Record what helps win matches and build a pick list, not everything that happens.
3. **Last season's lessons.** Fields scouts skipped, got wrong or argued about; fields nobody looked at; things we wished we'd tracked.
4. **People and devices.** How many scouts, shift length, any old or small phones (decides how much fits on a screen and button size).
5. **Pit and pre-scouting questions** from the pit crew: drivetrain, mechanisms, auto routines, what it can score.
6. **How the data is used.** Who reads it and where (hub screens, Google Sheet, another tool). If someone builds pick list charts in a spreadsheet, bring a sample of the columns.
7. **Field drawings**, if position matters (where a robot starts or scores). The app can have a tap-the-field input like 2025's reef faces.
8. **Season calendar**: first event date, Week 0 events, and when we want to test with match video.

## Steps
1. Draft the match fields, pre-scouting questions and point values from the manual and the strategy list.
2. The scouting team marks up the draft.
3. Edit `GAME` at the top of the script in `index.html`: `GAME.fields`, `GAME.pre.fields`, `GAME.periods`, and `GAME.name`. Set `GAME.id` to a new id (for example `R27A`) and `GAME.prev` to `[]` (2025 data shouldn't carry into 2027). See the rules in `CLAUDE.md`.
4. Check The Blue Alliance's score breakdown for the 2027 game once matches are posted, and line point values up with its auto / teleop / endgame parts.
5. Test TBA features with a real read key and a past event code (for example a 2025 Michigan event): schedule, scores, rankings, team details and the event header all load the same way.
6. Test with Week 0 and early event match video: several scouts scout the same matches, then check the hub's Scouts tab (accuracy) and Preview.
7. Update the README where the game is mentioned. (The repo was moved to `2027ScoutApp` in December 2026. If it is ever renamed again, update `APP_URL` in `index.html`, `app-qr.svg`, the addresses in `README.md` and `CLAUDE.md`, and turn on GitHub Pages for the new repo.)

## Ideas to decide (not built yet)
Raised in December 2026. Decide each with the scouting team once the game is known. This is also the follow-up list.
- **Pick list for strategy (revisit the sync).** Today the pick list (tags, Picked marks, notes) syncs to every hub as one item; the newest change wins. To decide:
  - Separate pick lists per strategy person, read-only to everyone else (for example a list per name, each hub showing whose it is).
  - A hub setting to stop pulling pick list changes, so a bad change synced in can't reach the alliance reps' phone at selection time.
  - **Lock the data down** for strategy at the end of quals, once all the data is in: a hub stops taking synced (and scanned) changes, or saves a frozen copy, so the numbers don't move during selection.
- **Scouts see their own assignments.** Today the rotation (shifts and trades, managed on any hub and synced between hubs) reaches scouts by printout or by looking at the hub, and the phone only knows the name typed in **Scout name**.
  - First step: the scout picks their name in the app and it shows the matches and stations they're scheduled for, with the station set by itself; they can still scout any other match (trades, replays). This needs the rotation on the phone: a small "rotation" QR code rescanned after trades (a few times a day), since phones already have the whole match schedule.
  - Where it could go: a scout logs in on their own device and checks what they're supposed to scout, kept up to date without scanning. That needs phones online and some kind of sign-in, which today's rules avoid on purpose (phones work offline, with no accounts). Decide with the scout team whether that trade is worth it.
- **Station-only schedule codes ("Only Red 1").** Likely unused: most scouts will use their own devices, and the whole schedule is more versatile (a scout who changes station just taps the new one). Kept for team-owned phones dedicated to one station. Scout team to decide whether to keep or hide them.
- **Pick list editors.** Done in December 2026: read-only hubs (read password) can't change anything. Still open: whether everyone with the hub password should be able to edit the pick list, or only strategy.
- **Replays typed on one hub vs. TBA updates on another.** The schedule syncs whole. A replay typed on one hub can be lost if a hub with the TBA key updates the schedule before the replay has synced (within about 2 minutes). Rare; for now, type replays on the hub with the key, and check they're still there. A fix would merge hand-added matches instead of replacing the schedule whole.
- **Photos in cloud sync.** Today cloud sync carries matches, pre-scouting answers, the schedule and team list, but not photos: a Google Sheet cell holds at most 50,000 characters and one photo is about 80,000–160,000 as text. The fix would be for `sheet-sync.gs` to save photos into a Google Drive folder beside the sheet, with other hubs downloading them from there. Mostly Apps Script work; needs testing with the team's Google account, and syncs over a phone hotspot get slower. Until then, share photos by putting a hub backup file in Google Drive and loading it on another hub with **Load backup file → Merge**.
- **Field position heatmaps.** Scouts tap a field drawing to record *where* things happen (auto start, scoring spots, pickup spots, defense), shown as colored spots per team. Helps plan autos that don't collide with partners and spot robots that only score from one place. Costs scout effort, so limit it to one or two key moments. Only worth it if position matters in the 2027 game. The 2025 reef-faces input (`faces` field type) is a starting point.
- **Drag-to-order pick list.** Today the hub has pick list tags; some teams want a ranked list they can reorder during alliance selection.
- **Accuracy check by period.** Today the accuracy check and Most accurate scouts compare totals only. TBA's score breakdown for the 2027 game would let them compare auto with auto and endgame with endgame, which shows *where* scouts miss points. Needs the 2027 breakdown field names.
- **EPA from Statbotics.** The hub shows scouting averages and OPR (and, on the Tabletop tab, each team's OPR at its earlier events); Statbotics' EPA, a better season-long strength number with auto/teleop/endgame parts, could be pulled in when there's internet.
- **More from TBA for tabletop scouting.** Per-robot fields in TBA's score breakdowns (for example whether each robot left in auto or climbed) could show each team's rate at earlier events, once the 2027 breakdown is known. TBA robot pictures show only online; they could be saved into the hub's robot photos for offline use, where the photo site allows it.

## Starting an AI session for this
Open the repo in Claude Code (it reads `CLAUDE.md` by itself), or in a chat attach `CLAUDE.md`, `README.md`, `docs/DECISIONS.md`, this file, `index.html`, and the game manual. Then ask for step 1.
