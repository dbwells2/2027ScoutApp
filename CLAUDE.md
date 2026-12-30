# CLAUDE.md: working on the 5166 Scout app

Read this first if you are an AI assistant (or a new developer) picking up this project. Claude Code reads this file automatically; in any other chat, paste this file and the README in, or point the assistant at the repo.

Also read:
- `README.md`: what the app does and how scouts and the lead scout use it.
- `docs/DECISIONS.md`: why things are the way they are. Read it before changing a workflow.
- `docs/KICKOFF-2027.md`: the plan for turning this into the 2027 app.
- `docs/SCANNER.md`: the barcode scanner we chose and how to set it up.

## What this is
A scouting app for FRC Team 5166, Freeland Fabricators (Freeland, MI). Scouts record each robot's match on phones (team-owned or their own, Android or iPhone). The lead scout collects data by scanning QR codes from the phones onto a **hub** (an Android tablet or a Chromebook). No internet is needed at the event. The hub ranks teams, previews matches, builds the pick list and exports CSV.

The 2025 game fields are placeholders until the 2027 game is announced (kickoff is January 9, 2027).

## Hosting and deploy
- GitHub repo `dbwells2/2027ScoutApp`, served by GitHub Pages at https://dbwells2.github.io/2027ScoutApp/ from the `main` branch root. Pushing to `main` deploys it within a minute or two. (The proof of concept was built in `dbwells2/2026ScoutApp` in December 2026; this repo replaced it.)
- `APP_URL` in `index.html` must match the Pages address. The hub's Join QR and `app-qr.svg` point there (`#scout` opens phone mode).
- When the app shell changes in a way old phones must not keep (new files, renamed files), bump `VERSION` in `sw.js` and add any new file to `SHELL`. The service worker is network-first for the app itself, so ordinary `index.html` edits arrive on the next load with internet.

## Files
| File | What it is |
|---|---|
| `index.html` | The whole app: HTML, CSS and plain JavaScript in one file. No build step, no framework, no npm. |
| `sw.js` | Service worker for offline use. |
| `manifest.webmanifest` | Install info (name "5166 Scout", icons, black theme). |
| `sheet-sync.gs` | Google Apps Script for optional cloud sync to a Google Sheet (one sheet per event; tabs Matches, Pre-scouting, Event, Tabletop, Photos, Claims; photo files in a Drive folder next to the sheet). Pasted into the sheet's script editor, not served. When it changes, every team sheet needs the new version deployed (README, Cloud sync). |
| `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | App icons (falcon head with a green ring). |
| `falcon.png`, `logo.png` | Falcon head for the top bar; full Freeland Fabricators logo for the Join card. |
| `brand/logo-original.webp` | The original logo image all branding was cut from. |
| `docs/scanner-practice.html` | Standalone scanner training page (not part of the app). Its hub sounds copy `scanSound` in `index.html`: if those change, change it too. |
| `docs/help-sheet.html` | One-page printable help sheet (scouts, lead scout, hub sounds, checklist, fixes). Not part of the app. When a button name, sound or workflow it mentions changes, update it. |
| `docs/scanner-codes.html` | One-page printable sheet of the scanner's setup barcodes (2.4G USB receiver), drawn from the NT-1228BL manual. A different scanner needs its own codes. |
| `docs/scanner-switch.html` | One-page printable sheet for switching the scanner between Bluetooth (backup only, too slow) and the receiver. |
| `docs/beta-guide-slides.html` | The beta tester setup slides, with speaker notes, copied from a Claude slide deck (current as of December 24, 2026). Built from the deck's slide files; to change it, edit the deck (or this file directly once the deck is gone). The other docs win where they differ. |
| `app-qr.svg` | QR code that opens the app on a phone (shown in the README). |

The only outside dependency is jsQR 1.4.0 from jsDelivr (camera QR reading), cached by the service worker after first load.

## How to run and test locally
Any static file server works, since the app is plain files:

```
python -m http.server 8000
```

Then open http://localhost:8000/ (hub: `#hub`, phone: `#scout`, pre-scouting: `#pre`). The camera needs `localhost` or HTTPS. Useful built-in test data:
- Hub, Event tab: **Load sample schedule** (made-up event `sample`, 60 matches with scores).
- Phone: **Add 12 sample matches**.
- Hub, Data tab: **Load sample event** (18 teams, 10 matches each).

To test TBA features, enter a real read key and a past event code (any 2025 event, copied from its TBA page address) on the hub's Event tab; everything TBA-related (schedule, scores, rankings, team details, event header) loads as it would at an event.

There are no automated tests. Test by using the app in a browser at phone width (375 px) and desktop width, in light and dark mode. After a change, at least: create a match on a phone, show its QR, paste the code text into the hub's Scan tab paste box, and check the hub's Teams and Preview tabs.

## Code map (`index.html`)
Search for these section markers (`/* ---------- name ---------- */`):
- **THE GAME** (near the top of the script): `GAME.fields` (match fields), `GAME.pre.fields` (pre-scouting), `GAME.periods`, `GAME.id`, `GAME.prev`. The only part that changes each season. Field types: `counter`, `check`, `choice`, `rating`, `faces` (pre-scouting also `multi`, `number`, `text`). `pts` drives the point estimate.
- **helpers**: `load`/`save` (localStorage JSON; `save` triggers auto-backup and cloud sync), `score(r)`.
- **compact text format for QR**: `encodeRow`, `decode`, `packCodes` (splits rows across several codes at a size limit).
- **views**, **scout home**, **pre-scouting**, **robot photos**, **scouting sheet** (built from `GAME`), **QR view**.
- **HUB**: tabs Join, Event (schedule, team list, send to phones; those codes have their own density choice, `settings.pushSize` via `pushSize()`, apart from the Scout screen's `qrSize`), Scan, Teams (averages, OPR), Tabletop (section **tabletop**: `ttLoad` pulls from TBA, `renderTT`, team page card `renderTeamTT`), Preview, Matches, Scouts, Data.
- **scouts**: rotation planner, coverage grid, scout accuracy (ridge regression against official scores).
- **match preview and compare**.
- **backup**: save/load backup files, **Send to hub** (`sendToHub`: `phoneUpload` to the team sheet when `settings.upUrl` is set, or `shareBackup`, the share menu, sent as `.txt`), auto-backup (File System Access API, Chrome desktop/Chromebook only), Start a new event (`newEvent`, `clearEvent`). `confirmSwitch(kind, newEv, how)` asks to clear the old event when a phone scans another event's code (`phoneSched`) or a hub connects to another event's sheet or loads another event code from TBA; any new way of taking in an event should call it.
- `tbaTeams` / `tbaFillTeamInfo` (team details), `tbaEventInfo` / `renderHubEvent` (event header).
- `tbaRead` / `tbaTick` (near the TBA button, Event tab): reading TBA, and the automatic score updates every `TBA_EVERY` minutes on a hub with a key.
- On the Scan tab, each scanner import logs a **Speed** line (characters a second) in Imports (`scanT0`/`scanT1`, `addPasted`); a scan that fails its check is cleared from the box so it doesn't buzz again on later scans.
- **mode switch & boot**.
- **cloud sync (Google Sheet)**.

Shared helpers worth knowing: `ask(msg, yes, then, alt, altThen)` (confirm dialog), `toast(msg)`, `esc` (HTML escape, use it on every user string you put in HTML), `clean` (strips `| ~` and line breaks from text that goes in a code), `$` (getElementById).

## Data
Everything lives in the browser's localStorage. Keys:
- `scout.<GAME.id>.phone` and `scout.<GAME.id>.hub`: match records keyed `match-team`. Each record: `{match, team, color, v:{field values}, ts, comment, scout, sent?, renamed?}`.
- `scout.<GAME.id>.prePhone` and `scout.<GAME.id>.preHub` (capital H): pre-scouting, keyed by team.
- Robot photos: IndexedDB database `scout-photos`, store `p`, keys `hub|<team>.<id>` or `phone|<team>.<id>`, values `{team, id, ts, by, data (JPEG data URL), got?}`. Kept in IndexedDB because localStorage holds only about 5 MB. The `PH` object in the **robot photos** section loads them all into memory at startup so backup files can include them. They travel in backup files (`photos` array) and cloud sync (`photoSync`: the script stores each as a JPEG in a Drive folder next to the sheet and lists it on the Photos tab, key `team.id`, data `{team, id, ts, by, f: file id}` or `{team, id, del: 1}` once deleted; ops `photoPut` and `photoDel` need the hub password, `photoGet` returns up to 20). Never in QR codes. A deletion wins: a deleted photo is never sent again. `cloud.phDel` queues deletions from this hub; `cloud.noPh` turns off downloads.
- `scout.teams.hub.info`: team details from TBA keyed by team number, `{school, city, state, country, rookie, web}` (`tbaTeams` / `tbaFillTeamInfo`). Part of the team list, so backups and cloud sync carry it. Phones get the same details (no website) in `scout.teams.phone.info` from the team list code; the pre-scouting page shows them at the top (`preHeadHtml`).
- `scout.bakLog` (hub): backup files loaded, newest first, `[{h (hsh of the file's text), file, scout, kind, saved, at, m, p, ph (what was new)}]`. "Already loaded" and the Backups loaded list come from it; Start a new event clears it.
- `scout.claims`: pre-scouting claims `{ev, m:{team:{team, by, at (ms), rel}}}`, from the sheet's Claims tab (read by this device's hub side in `cloudSync`) and this phone's own (`claimTeam`, script op `scoutClaim`, signed like an upload). A claim lapses after `CLAIM_HOURS` (3). The Pre screen checklist (`preChecklist`, `preStatus`, `preView`) combines it with `preP` (this phone) and `preHub` (the sheet, through the hub side). One pre-scouting record per team everywhere: `openPre` starts a team someone else did from their answers (`copy: 1`, `from`: their name; not sent or uploaded while unchanged), and the first edit credits both (`mergeNames`). `recBody` leaves `copy` and `from` out.
- `scout.eventinfo`: the event from TBA `{key, name, short, start, end, venue, city, state, country, week, type, web, at, got}` (`tbaEventInfo`, shown by `renderHubEvent`). Synced through the sheet's Event tab as a third item next to the schedule and team list (`META` in the cloud sync section), and kept in hub backups.
- `scout.tabletop` (hub only): pre-event tabletop scouting from TBA, `{ev, y, at, teams: {team: {t, at, y, ev:[events this season], ly:[last season], aw:[[year, event key, award type, name]], robot, md:[photo/CAD/video links]}}}`. Event rows are `{k, n, w (TBA week, 0-based), ty, d, r (rank), of, rec:[w,l,t], pl (playoff text), opr, cp:{a,t,e} (OPR parts), aw:[award names]}`. Built by `ttLoad` (section **tabletop**), refreshed daily by `tbaTick`, in hub backups, cleared by Start a new event. Synced one row per team on the sheet's Tabletop tab (`c.t` in `cloudItems`), newest `at` wins. OPR parts come from TBA's COPRs by name pattern (`ttCoprPick`: auto/teleop/endgame points), so they need no change each season. Award types used: 0 Impact, 1 event winner, 9 Engineering Inspiration; Hall of Fame = Impact at an event key starting `<year>cmp`.
- `scout.schedule.hub.ranks`: from TBA rankings, `{team: [rank, ranking score, wins, losses, ties]}`. Numbers from TBA get the CSS class `tba` (purple tint, `--tba`) everywhere they are shown; keep that when adding columns.
- `scout.schedule` `{hub, phone}`, `scout.teams` `{hub, phone}`, `scout.picks`, `scout.roster`, `scout.settings`, `scout.cloud` (hub only: sheet link and password; `role` is what the sheet said that password is, `'hub'` or `'read'`; `scoutPw` the scout password the sheet gives hub-password hubs; `lastUrl` prefills the link after Disconnect; `metaAt` holds when the pick list and rotation last changed, for sync).
- Scout and hub sides are separate even on one device. A device that is both copies the hub's schedule and team list to its scout side with **Use this device's hub schedule** (Scout) / **Use this device's hub team list** (Pre-scout), and adds its own unsent scouting to its hub from the Scan tab card **Scouted on this device** (`renderOwn`), as if scanned.
- Cloud sync shares matches, pre-scouting, tabletop scouting, schedule, team list, event, pick list (this event's) and scout rotation with our team number (`WRAP` in the cloud sync section; whole items, newest wins), so several lead scouts' hub phones stay alike and any one can take over. Robot photos sync separately, after the tables (`photoSync`). A hub's first sync after connecting takes the sheet's pick list and rotation without sending its own.

Uninstalling the app does not clear this data; the browser keeps it per site. The **Start a new event** button does.

## QR code formats
All are plain text. Lines are separated by `~` (not line breaks; some scanners mangle Enter). Readers also accept line breaks.
- Phone to hub: `SCOUT1|<GAME.id>|<scout name>|<k>/<n>|<event>` then one row per match: `match,team,color,<fields in GAME order>,<timestamp base36>,<comment>`. A line `@Name` switches the scout credited for the rows after it. Zeros in number fields are left blank (`1,,,28`); the hub reads blank as 0. That keeps codes short for barcode scanners.
- Pre-scouting: `PRE1|<GAME.id>|<scout name>|<k>/<n>|<event>` then `team,<timestamp base36>,<pre fields in GAME.pre order>`.
- `<event>` is the phone's event (from the schedule or team list code it scanned; `phoneEv`), left off when it has none. The hub refuses a code for another event (`evCheck`); older hubs ignore the field. Backups are checked the same way: another event's backup can't be merged or added, only used to Replace.
- With a scout password on the phone (`settings.scoutPw`), the line before the check line is `!<sig>`: the first 8 hex digits of SHA-256 of `<password, trimmed and lowercased>~<the code's lines before it, joined with ~>` (`sign` / `unsign`, `sha256` written out in plain JS). Hubs connected with the hub password refuse codes without the right sig. The password itself never goes in a code.
- Both phone-to-hub codes end with a check line `#<CRC-32 of the lines before it, joined with ~, in base 36>` (`seal` / `unseal`). A barcode scanner types codes like a keyboard and can drop a character; the hub then refuses the code with the error sound instead of saving a wrong number, and a rescan fixes it. Codes without the check (a phone on an older version) are refused too, with a message to update that phone.
- Join link: `<app URL>#scout`, plus `&up=<base64url of the sheet link>` when the hub is on the team sheet (`joinLink`). A phone opening it, or scanning it with Get schedule from hub, saves the link as `settings.upUrl` (`upSet`).
- Phone upload (`phoneUpload`, script op `scoutPut`): `{op, data, sig}` where `data` is JSON `{event, scout, game, at, head, pre:[{key, ts, row, data}], photos:[...]}` and `sig` is the SHA-256 hex of `<scout password, trimmed and lowercased>~<data>`. Pre-scouting and photos only, split at about 900,000 characters a request. `scout.up` `{u, pre:{team: hash}, ph:{key:1}}` remembers what went, so only changes go again. Columns come from `preHead`/`preRow`, shared with the hub's sync; the script refuses a header that doesn't match its Pre-scouting tab.
- Viewer link: `<app URL>#view=<base64url of {"u": sheet link}>`. Opening it puts the app in Hub mode with the sheet link filled in on the Cloud sync card (pasting it as the Script link works too); the viewer types the read password. A hub already connected to a sheet ignores it.
- Hub to phones: `SCHED1|event|k/n|ALL` then `match,R1,R2,R3,B1,B2,B3`; or `|S<station>` then `match,team` for one station. `TEAMS1|event|k/n` then `team,name,school,city,state,country,rookie year` (TBA details, texts shortened, country blank for USA; a team without details is just `team,name`). Older phones read only the first two fields.

## Rules for changing the game fields
1. The order of `GAME.fields` is the order inside the QR code. Phones and the hub must run the same version.
2. When the list changes, change `GAME.id` (e.g. `R27A`) and put the old id in `GAME.prev`, so saved data carries over with new fields blank. Hubs reject codes with a different `GAME.id`.
3. The screens, codes, reports, CSV and Google Sheet columns all follow the list. No other code should need changing for a normal season update.
4. Keep the "every season" fields (no show, driver and defense ratings, was defended, fouls, card).
5. Line point values up with The Blue Alliance's score breakdown where possible, so the accuracy check and OPR comparisons make sense.

## Constraints (keep these)
- Works offline at the event after one visit with internet. No server of our own.
- **Three passwords, set in `sheet-sync.gs`:** read (view only), hub (scan, edit, send; the script refuses `put` without it) and scout (phones, checked by hubs at scanning). Hub mode is read-only (section **hub lock**: `hubLocked`, `RO_SEL`, `applyLock`) unless connected with the hub password; a new hub control that changes data must be added to `RO_SEL`. A read-only hub never sends and takes the sheet's copy of everything.
- The TBA read key, the hub password and the scout password never go into phone codes, the Join QR, posts or the repo (the scout password reaches codes only as its hash). The sheet link (no password) goes into the viewer link on the event page (section **event page for viewers**: `viewerLink`, `viewerParse`, `viewerJoin`, `evpRender`); the read password is shared separately and typed by each viewer. The repo's `sheet-sync.gs` keeps `change-me`.
- Phones don't need accounts or sign-in. Scouts may use their own phones.
- The lead scout scans phones in person on purpose: match data reaches the sheet only through a hub after a QR scan. Phones may upload pre-scouting and photos (signed with the scout password). See `docs/DECISIONS.md`.
- Keep it one plain HTML file unless there is a strong reason; students with little experience need to be able to read and edit it.
- Text in the app is plain, short, and written for students in the stands.

## Working with the repo without git
Until the team has a dev environment, changes have been made by editing files locally and uploading them on github.com (repo page, **Add file → Upload files**, commit to `main`). That works fine; with git, a normal clone/commit/push does the same thing.
