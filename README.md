# Scout FRC

A match-scouting web app for FRC. Scouts use phones (team or their own, Android or iPhone); a tablet or Chromebook is the hub. No server, no accounts, no network needed between devices: data moves by QR code.

**Open the app:** https://dbwells2.github.io/2027ScoutApp/
- Phones: `https://dbwells2.github.io/2027ScoutApp/#scout`, then Add to Home Screen
- Hub: `https://dbwells2.github.io/2027ScoutApp/#hub` (its **Join** tab shows a QR code of the phone link)

<img src="app-qr.svg" alt="QR code that opens the scouting app on a phone" width="220">

Scan with a phone's camera to open the scouting app.

The ◐ button in the top bar switches colors: ◐ follows the device's light/dark setting, ☀ is always light, ☾ is always dark. Each device remembers its own choice.

Installs as an app (Chrome: ⋮ → Install app; Edge: ⋯ → Apps → Install this site as an app; Safari: Share → Add to Home Screen) and opens with no internet after the first visit. A browser tab works just as well; installing only gives it its own window and icon.

**Updates:** no need to reinstall. Each time the app opens with internet it loads the newest version from GitHub; close and reopen it (or reload) after a change. With no internet it opens the last version it had.

## Files
- `index.html` – the whole app
- `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png` – install as an app
- `falcon.png` (top bar), `logo.png` (Join screen) – Team 5166 branding. Colors are the logo's green `#007234` and black, set as `--green` at the top of the styles in `index.html`.
- `app-qr.svg` – the QR code above
- `brand/logo-original.webp` – the original logo the branding was cut from
- `CLAUDE.md`, `docs/` – notes for developers and AI assistants (see the end of this page)
- `sw.js` – offline support (bump `VERSION` in it when you want phones to drop old saved copies)

## How it works
0. **Before the event (Hub → Event → Team list):** load the event's team list from TBA (read key), or paste the copied TBA Teams tab / FIRST Events event page, then send it to the phones (**Send to phones → Team list**; on each phone: **Pre → Get team list from hub**). With TBA details the team list takes a few codes; **Code density → Dense** under Send to phones halves that. Pre-scouting and pick list tags work from here on.
1. **Hub → Event:** load the qualification schedule from The Blue Alliance (read key), or paste the copied TBA / FIRST Events schedule page. Loading the schedule also fills in the team list (names already in it are kept), so the team list only needs loading on its own before the schedule is out. A hub with a TBA key also re-reads TBA every 10 minutes while it's open and online (you can turn this off on the Event tab), so official scores and rankings (used for OPR, the accuracy check and Preview) keep up by themselves; before the schedule is posted it keeps checking and loads it when it appears. With cloud sync, only one hub needs the key: the others get the scores through the sheet. The hub also gets the event's name, dates, venue, city and week from TBA and shows them at the top of every hub screen (the short name also sits in the title bar on wider screens); they sync to other hubs too.
2. **Hub → Event → Send to phones:** each phone scans the schedule code and picks its station (Red 1–3, Blue 1–3). Scouts then tap their match in a list of that station's matches (ones already scouted are hidden unless they untick the box), and the team number fills in. A replay or a match not on the schedule can still be typed in. Phones that scan the whole schedule know every team's number for pre-scouting; the **Team list** codes add names and team details (school, city, rookie year).
3. **Phones:** the first time, type the team's **scout password** (from the lead scout; once per phone). Scout each match. Everything saves on the phone as you tap.
4. **Phones → Show QR code:** one code holds about 15 matches (more codes if needed).
5. **Hub → Scan:** scan each phone's code. **Teams** ranks teams (optionally dropping each team's worst match); **Data** copies CSV for a spreadsheet.

## Pre-scouting
Phones have a **Pre** mode: one page per team (drive, weight, size, auto, what it scores, endgame, comments), filled in from video, the pits or an earlier event. The top of each team's page shows its name, school, city and rookie year, from the team list the phone got from the hub (with a TBA key on the hub; a phone that only scanned the schedule shows just the number). Its QR code holds many teams and is scanned on the hub's **Scan** tab like match codes. The hub shows it on each team's page, where it can also be filled in or fixed, and in **Compare**.

**Robot photos:** up to 4 per team, with **Take photo** (camera) or **Choose picture** (a saved photo or screenshot), on the phone's pre-scouting page or on the hub's team page (handy with a tablet in the pits). Tap a photo to see it full size. Photos are much too big for QR codes, so a phone's photos reach the hub in its backup file: on the phone, **Send to hub** (bottom of the Pre screen, or the link under a team's photos) opens the share menu with the backup attached; pick **Quick Share** to the hub tablet (no internet needed), Google Drive, Gmail or Messages. iPhones can't Quick Share to most Android tablets, so use Drive or Messages there. On the hub, **Data → Load backup file**. The shared file ends in `.txt` (Android won't share `.json`); the hub loads either. On the hub, **Load backup file** takes several files at once: select every scout's file (Quick Share puts them in Downloads, on Samsung in **Downloads → Quick Share**) and add them all with one tap. Files the hub already loaded, hub backups and other events' backups are skipped and marked. The hub remembers each file it loaded ("Already loaded" if picked again) and lists them under **Backups loaded** on the Backup card. A web app can't move or delete the files, so clear the folder in the Files app afterwards. Where a browser can't share files, the button saves the file instead. Loading the same file twice doesn't duplicate anything. Hub backups include photos too. Photos are shrunk to about 60–120 KB each. Cloud sync does not carry photos.

## Hub tabs
- **Where numbers come from:** columns and boxes tinted purple are official, from TBA (rank, ranking score, win-loss-tie, and OPR, which the app calculates from official alliance scores). Plain ones come from our scouting. The same tint is used on the team page, Preview and Compare.
- **Teams:** rankings with avg pts, OPR, official rank, ranking score and win-loss-tie (with a TBA key), driver and defense ratings, pick list tags and Picked marks. Tap a team for its page: with a TBA key, the top shows its name, school, city, rookie year and website (loaded with the team list, or automatically once the schedule is in; cloud sync carries them to other hubs), plus a link to its TBA page. If those are missing on a hub with a key, the team page has a **Get school and city from TBA** button.
- **Tabletop (pre-event tabletop scouting):** each team's season so far from The Blue Alliance, loaded with **Load from The Blue Alliance** once the team list is in (needs the read key; other hubs get it by cloud sync, and a hub with the key updates it once a day). The table shows events played this season (and upcoming), best rank, best and average OPR, the auto, teleop and endgame parts of OPR, best playoff result, awards this season and last season's best OPR; tap a column to sort, **Download CSV** for a spreadsheet. **Out for Impact or EI** is a table of teams that can't win those this season: an Impact column (won it this season, or Hall of Fame) and an EI column (won it this season). Each team's page gets a **Tabletop (from TBA)** card: its events this season and last, all its awards, its robot's name, and its TBA robot pictures (shown when online), CAD and video links. TBA has no robot specs (drive, weight, size), so pre-scouting answers aren't filled in from it. Phones get none of this.
- **Preview:** a match's six robots side by side with predicted scores; set **Our team** to jump between your matches. **Compare** puts any teams side by side.
- **Matches:** the **Scouting check** compares each alliance's scouted points with the official score and flags big gaps, with a per-scout summary.
- **Scouts:**
  - **Who scouts when:** type everyone's name and the matches per shift, and the hub builds the rotation from the match schedule. Shifts are shared evenly, people move between stations, and with 12 or more scouts nobody works two shifts in a row. Tap a name to swap someone, and **Print** a sheet for the scouting area. Remaking it after matches start can keep the shifts already under way.
  - **Scout names:** each match keeps the name that was on the phone when it was scouted, so a phone shared by a sub or the next shift credits each person correctly. When the name on a phone changes and it has unsent matches under another name, the phone asks whether the new scout did them. **Fix scout names** on the hub moves matches to the right name, optionally only for a range of matches, and a phone sending the same matches again won't undo it.
  - **Coverage:** every robot in every match: green when scanned, blue when scanned from someone other than the planned scout, red when missing. The **Scan** tab also lists what is still missing, with the scout's name, after each sweep.
  - **Most accurate scouts:** splits each alliance's gap from the official score among its three scouts, the way OPR splits a score among robots, and ranks scouts by it. It also flags scouts who count high or low.
- **Data:** CSV exports (matches, teams, pre-scouting) and **Backup**.

## Lead scout who also scouts
Scout and Hub keep their data apart, even on one device. On a device that is a hub, the Scout tab offers **Use this device's hub schedule** and Pre-scout offers **Use this device's hub team list**. On the hub's Scan tab, **Scouted on this device → Add to this hub** adds the matches, pre-scouting and photos scouted on that device, as if scanned.

## Cloud sync (Google Sheet)
Hubs with internet can share data through a Google Sheet the team owns: a phone collecting codes in the stands uploads, and the hub in the pits (and anyone else running Hub) gets the same data. Shared through the sheet: matches, pre-scouting answers, the schedule (with official scores, rankings and replays), the team list (with school and city), the event's name, dates and place, tabletop scouting (each team's season from TBA), the pick list (tags, Picked marks, notes), the scout rotation with our team number, and robot photos (kept as picture files in a Drive folder next to the sheet, "<sheet name> photos", and listed on its Photos tab). Stays on each hub: settings, backups, and the TBA key and sheet link/password. The pick list and rotation go as a whole and the newest change wins, so edit them on one hub at a time.

**Three passwords**, all set in the sheet's script:
- **Read password** (share it widely: strategy, drive team, pit). A hub connected with it shows everything and changes nothing.
- **Hub password** (lead scouts and strategy leads). A hub connected with it can scan, edit, load from TBA and send changes. The sheet refuses changes from anyone without it, whatever app they use.
- **Scout password** (every scout). Scout and Pre-scout on a phone stay locked until it's typed, once per phone (not case-sensitive). The phone mixes it into its codes (the password itself is never in a code), and hubs refuse codes made without it or with a wrong one, with a message saying so. Hubs connected with the hub password get it from the sheet, and so does that device's own Scout side.

**Hub mode is read-only until it connects with the hub password.** That includes a device with no sheet at all: it can look, and load the sample event to try things, but it can't scan or edit, so practice data can never end up in the team's data. A hub with sample data on it can't connect until **Start a new event** clears it. Once unlocked (with internet, the first time), a hub stays unlocked offline until it disconnects or starts a new event. For practice, make a practice sheet with its own passwords.

**Event page for viewers:** on a connected hub, **Data → Cloud sync → Event page for viewers** makes a one-page sheet to print or save as PDF, plus **Copy text for Band** for a post. It has the event, the app's join code, and a **viewer link** (code and link) that opens the app in Hub mode with the sheet link filled in; the viewer types the **read password** and taps Connect. No password is on the page or in the link: share the read password separately. iPhone home screen apps keep their own storage, so there: open the app, Hub → Data → Cloud sync, paste the viewer link as the Script link, type the read password, Connect. Scouts type the scout password; lead scouts connect with the hub password and add their own TBA key.

**Setting up another hub:** open the app in Hub mode, **Data → Cloud sync**, paste the link and the hub password (or the read password for a viewer), **Connect**. A read-only hub can unlock later by typing the hub password on the same card. Everything shared arrives on the first sync, so any lead scout's hub phone can take over: the first lead scout sets the event up, the others connect and sync down, and all keep syncing on mobile data. A hub's first sync takes the sheet's pick list and rotation rather than sending its own. Photos sync too: a hub with the hub password sends its photos (taken on its team pages or loaded from scouts' backups), and every hub downloads the ones it lacks, about 100 KB each, once (untick **Download robot photos** on the Cloud sync card to save data). A photo deleted on a hub with the hub password is deleted on every hub. Only one hub needs the TBA key; it keeps scores and rankings coming for all of them. Where two hubs have the same record, the newer one wins. Scouts' phones still send by QR and need no internet.

**At events, use cellular data, never a phone's Wi-Fi hotspot: FIRST doesn't allow hotspots.** With no signal nothing is lost; changes wait and go at the next try.

One-time setup, per event:
1. Make a new Google Sheet in the team's Google account (one sheet per event).
2. In the sheet: **Extensions → Apps Script**. Delete what's there and paste all of [sheet-sync.gs](sheet-sync.gs).
3. Near the top, replace each `change-me` with your own passwords: `READ_PASSWORD`, `HUB_PASSWORD` and `SCOUT_PASSWORD`, all different. Click **Save**.
4. **Deploy → New deployment**, gear icon → **Web app**. Execute as: **Me**. Who has access: **Anyone**. Click **Deploy**, and allow access when Google asks (on "Google hasn't verified this app", choose Advanced → Go to project). It asks for the spreadsheet and for Google Drive: Drive is for the robot photos folder. The folder stays private like the sheet; hubs get the photos through the script.
5. Copy the **Web app URL** (ends in `/exec`).
6. On each hub: **Data → Cloud sync**, paste the link and the hub password (lead scouts) or read password (everyone else), **Connect**. Give scouts the scout password.

**Updating the script:** when [sheet-sync.gs](sheet-sync.gs) changes (it gained the Tabletop tab and the three passwords in December 2026, and photo sync on December 30, 2026; that version asks again for access, now including Google Drive), paste the new version over the old one, set its passwords again and use **Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy**, so the link stays the same. Until then, hubs stay read-only and say the sheet's script needs updating (with an older script that has the passwords, only photos don't sync: the Cloud sync card says "Photos not shared").

"Anyone" means anyone with the link can reach the script, but it does nothing without a password, and changes nothing without the hub password. The hub and scout passwords stay with the people who need them and are never put in a code or a post. The read password is shared separately (it only views). The sheet link goes on the event page; it does nothing without a password.

With **Keep in sync by itself** on (the default), a hub sends changes a few seconds after they happen and checks for other hubs' data every 2 minutes while the app is open. The chip next to the record count shows **Synced**, or how many records are waiting. The sheet's Matches and Pre-scouting tabs are readable tables; sort or filter a copy, but don't edit rows there (hubs would put them back). Records deleted on a hub are not deleted from the sheet.

If you change the script later, use **Deploy → Manage deployments → edit → Version: New version** so the link stays the same.

## Backup
Hub and phones each have a **Backup** card (hub: Data tab; phones: bottom of the Scout and Pre screens).
- **Save backup file:** one file with everything on that device. On a phone, **Send to hub** shares the same file through the share menu. **Load backup file** merges it (newer copy of each record wins) or replaces. A phone's backup can be loaded on the hub to rescue matches a broken phone never sent.
- **Auto-backup:** in Chrome on Chromebooks and computers, pick a file once and the app rewrites it 2 seconds after every change. After the app restarts, tap **Resume auto-backup** once if the browser asks. Other browsers (Android, iPhone) don't allow it, so save a file by hand; the hub shows **Not backed up: N new records** until you do.
- **Start a new event:** clears the event's schedule, team list, event details, tabletop scouting, matches, pre-scouting, photos, tags and shifts on that device. Scout names, station, our team number, the TBA key and settings stay. It asks first, and offers **Save backup, then start new**: that file is the old event's archive (named after the event and date). To look back at an old event, **Load backup file** and choose **Replace**. Save a backup of the current event first if you need it. Starting a new event also turns off auto-backup, so the old file keeps the old event, and disconnects the hub from its Google Sheet, since each sheet holds one event.
- **Moving to a new event clears the old one first.** A phone that scans a schedule or team list code for a different event, or a hub that connects to a different event's sheet or loads a different event code from TBA, asks to clear the old event before taking the new one, so the two never mix: **Clear old event**, **Save backup, then clear**, or Cancel. A phone with matches not yet sent says so. A hub with the sample event on it always asks before connecting to a sheet. Data is checked too: each phone code carries the phone's event, and the hub refuses codes from another event (the error sound, with a note to scan this event's schedule on that phone); a phone with no schedule or team list yet has no event and is let through. A backup from another event can't be merged or added, only used to **Replace**. The sheet refuses a hub whose event doesn't match its own. A hub that clears while connected to the old sheet disconnects from it; connect the new event's sheet with the hub password, then load the schedule.
- Uninstalling the app does **not** delete its data: the browser keeps it for the site. Use **Start a new event** to clear it.

## Changing the game each season
All scouting fields live in `GAME.fields` near the top of the script in `index.html`, and the pre-scouting page in `GAME.pre.fields`. Edit those lists (name, type, period, points) and the screens, QR format, reports and CSV all follow. Change `GAME.id` when a list changes, and put the old id in `GAME.prev` so data already saved carries over.

Currently set up with 2025 game fields as placeholders.

See `docs/KICKOFF-2027.md` for the 2027 plan.

## For whoever works on this next
Start with these, in the repo:
- [`CLAUDE.md`](CLAUDE.md): how the code is laid out, data and QR formats, how to run and test it, and the rules to keep. Claude Code reads it automatically; with any other AI chat, attach it.
- [`docs/DECISIONS.md`](docs/DECISIONS.md): why the app works the way it does.
- [`docs/KICKOFF-2027.md`](docs/KICKOFF-2027.md): what to bring and the steps for the 2027 game.
- [`docs/SCANNER.md`](docs/SCANNER.md): the barcode scanner we chose and how to set it up.
- Printable pages: [help sheet](https://dbwells2.github.io/2027ScoutApp/docs/help-sheet.html) (one page to carry at events), [scanner codes](https://dbwells2.github.io/2027ScoutApp/docs/scanner-codes.html) (setup barcodes, 2.4G receiver), [Bluetooth or receiver](https://dbwells2.github.io/2027ScoutApp/docs/scanner-switch.html) (switching the scanner), [beta tester slides](https://dbwells2.github.io/2027ScoutApp/docs/beta-guide-slides.html) (setup walkthrough with speaker notes) and [scanner practice](https://dbwells2.github.io/2027ScoutApp/docs/scanner-practice.html).

## Handing the project to someone else
Everything about the app (code, docs, decisions, follow-up ideas, printable pages) is in this repo; nothing lives only in one person's chat history. What belongs to a person's accounts, and needs handing over:
- **This GitHub repo** (owner `dbwells2`). Either add the new person as a collaborator (Settings → Collaborators; nothing else changes), or transfer the repo. **A transfer changes the app's address** (`https://<new owner>.github.io/2027ScoutApp/`): GitHub redirects the repo page but not the Pages site, so installed phones and printed QR codes would stop working. After a transfer, update `APP_URL` in `index.html`, the links in this README, `CLAUDE.md`, `docs/SCANNER.md` and `docs/help-sheet.html`, and make new QR images (`app-qr.svg`, and the practice-page QR in the help sheet). Collaborator access avoids all that.
- **The Google Sheet and its Apps Script** for cloud sync run under the account that deployed them. Share the sheet with the new person, or have them make their own (README steps above) and give hubs the new link and passwords.
- **The TBA read key** is personal: each lead scout's hub uses its own, from their TBA account.
- **The scanner** keeps its settings; the printed scanner codes sheet redoes them. Keep the NT-1228BL manual PDF with the scanner kit (it is NETUM's, so it isn't in this public repo).
- **Claude artifacts** (private pages in the original author's Claude account) can't be opened by anyone else. Everything in them is saved here: the printable pages in `docs/`, and the beta tester setup slides as `docs/beta-guide-slides.html`.

