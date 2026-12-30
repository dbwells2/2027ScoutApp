# Design decisions

Why the app works the way it does. These were decided with the scouting lead in December 2026 while building the proof of concept. Before changing one, check it with the scouting lead.

## Background
- Our 2025 app (and a 2026 variant with different fields) used Android phones to collect data and an Android tablet to combine it. The new app keeps that shape and is built with Claude.
- Scouts may use team phones or their own (Android or iPhone). The hub can be an Android tablet or a Chromebook.

## Collecting data
- **QR codes, not Wi-Fi or Bluetooth.** Event Wi-Fi is unreliable or not allowed, and QR works on every phone with no pairing. One code carries many matches; if they don't fit, the phone shows codes 1 of N.
- **The lead scout scans every phone in person.** Even when students have internet on their own phones, we chose not to let them upload directly. Scanning ties each student to being in the scouting area and doing the work. (Decided December 22, 2026.)
- **A handheld barcode scanner** speeds this up: point and shoot at all six phones after a match; the hub's Scan tab takes scans one after another with nothing to tap. See `docs/SCANNER.md`.
- **The main hub is an Android phone with internet** (TBA key, Google Sheet link, the scanner's 2.4G receiver plugged in; Bluetooth was too slow). The scanner runs in auto-store mode so each scan reaches the hub live, with a sound per phone; the lead scout carries the hub. (Decided December 22, 2026.)
- **Lines are separated by `~`**, because some scanners drop or change the Enter key between lines. The hub waits for the scanner's final Enter before reading a code.
- **Scan sounds** on the hub confirm each code (new, already had, error) without looking at the screen.

## The schedule and teams
- **The Blue Alliance (TBA)** is the schedule source: one tap with a free read key, or paste the copied schedule page with no key. FIRST Events pages paste too.
- **The hub pushes the schedule to phones by QR**, either the whole schedule or one station's robots ("Only Red 1"). Phones then fill in team numbers by themselves.
- **The team list comes before the schedule**, for pre-scouting. Once the schedule is loaded, it fills in the team list itself, so phones that scan the whole schedule don't need the team list codes to know which teams are there.
- **Team details go in the team list, not the schedule** (decided December 25, 2026). The team list code carries each team's name, school, city and rookie year, so pre-scouters (the night before, or finding teams in the pits) see them on each team's page. That makes it about 4 codes for 40 teams instead of 1 (about 2 on Dense). The schedule stays numbers only, about 3 codes: putting details in it would double what every phone scans at the event, and someone who comes just to scout matches doesn't need them.
- **A hub with a TBA key updates scores by itself** every 10 minutes while open and online, so nobody has to remember to reload. Cloud sync carries the scores to other hubs, so only one hub needs the key, and the key itself is never put on the sheet. (Decided December 22, 2026.)
- **TBA also gives the event's name, dates and place, and each team's school and city.** They show on every hub (header and team pages) and travel by cloud sync, so a hub without a key still has them.
- **Reloading the schedule is safe**: it never deletes scouting data, and matches added by hand (replays) survive a reload.

## Pre-scouting
- **A new event clears the old one, with a question** (decided December 29, 2026). Many people set up their own phones and viewer hubs and won't know to clear last event's data, so taking in another event (a phone scanning its schedule or team list code, a hub connecting to its sheet or loading its event code from TBA) asks to clear the old event first. Codes and sheets carry the event key, so the app can tell. A schedule pasted with no event code doesn't count. A brand-new sheet has no event yet, so a hub that set up the event first and then connects keeps its data. Scanned codes carry the phone's event so a hub can refuse another event's data; backups and the sheet check it as well.
- **The hub loads many backups at once and remembers them; it can't tidy the folder** (decided December 30, 2026). On Android a web page can't choose where the file picker opens, make folders, or move or delete files, so the landing folder is cleared by hand in the Files app. To make that easy, Load backup file takes several files, skips ones already loaded (by a fingerprint of the contents) and lists what came in.
- **Send to hub shares the phone's backup through the share menu** (decided December 29, 2026). Quick Share needs no internet and no file hunting; the file goes as `.txt` because Android's share menu refuses `.json`. QR codes stay the way to send answers and matches; the shared file is for photos or a lot at once. Phones uploading to the cloud directly (answers to the sheet, photos to a Drive folder) was considered and left for later: it means phones writing to the sheet and a script with Drive access.
- **Robot photos travel in backup files, not QR codes.** One photo would take dozens of QR codes. A phone's backup file, sent to the hub by cable, Google Drive, Nearby Share or AirDrop, carries its photos. Photos can also be taken directly on the hub's team page. (Decided December 22, 2026.)

## Tabletop scouting (from TBA)
- **Tabletop scouting is its own hub tab, apart from phone pre-scouting** (decided December 25, 2026). Before the event the hub pulls each team's season from The Blue Alliance: events and results this season and last, OPR and its auto/teleop/endgame parts, awards, robot name, photo, CAD and video links. It lives on hubs only and syncs through the sheet (Tabletop tab, one row per team, newest wins). Phones get none of it: pre-scouters and match scouts don't need it, and it would mean many more codes.
- **Awards matter for judging, not just strength.** The tab flags teams that already won Impact or Engineering Inspiration this season (a team can't win them again at another regional) and Hall of Fame teams, and lists every team's awards, so we know who is competing for judged awards.
- **TBA data never fills in pre-scouting answers.** TBA has no robot specs (drive, weight, size), and what it does have (scores, OPR) is shown next to our own observations instead of mixed into them.

## Scouts and credit
- **The rotation (who scouts when) is a suggestion.** The name on the phone when a match is created is who gets credit. Subs and schedule changes happen a lot, so this has to be easy to change.
- **Each code carries the scout name per match** (`@Name` lines), so a shared phone credits each match correctly. The phone asks when the name changes and unsent matches are under another name. The hub has a **Fix scout names** tool, and a resend does not undo a fix.
- **Scout accuracy** compares each scout's counts with official alliance scores (ridge least squares), shown relative to the average scout, so a consistent over-counter shows up.

## Numbers
- **Average points from scouting** (what 2025 called MOJO) and **OPR from official scores** are both shown. They measure the same thing two ways. The app calculates OPR itself from TBA's official alliance scores, the same method TBA uses, so it works from a pasted schedule too. EPA (Statbotics) is similar to OPR and not built in.
- **No OPR from scouting data.** OPR exists to guess each robot's share from alliance totals; our scouts already watch each robot, so Avg pts is that number. The useful check is comparing OPR with Avg pts (and the Scouts tab's accuracy check does it per scout). (Decided December 22, 2026.)
- **Official numbers are tinted purple** everywhere (rank, ranking score, win-loss-tie, OPR); plain numbers come from our scouting. Students kept mixing the two up. Keep the `tba` class on any new official column. (Decided December 22, 2026.)
- The match preview predicts each alliance's score both ways.

## Backup and events
- **Every device can save a backup file** (hub and phones). On Chrome desktop or Chromebook, auto-backup rewrites a chosen file 2 seconds after every change. Android and iPhone browsers don't allow that, so the hub shows "Not backed up: N new records" until someone saves.
- **A backup file is the archive of an event.** **Start a new event** offers to save one first, then clears the event. To look at an old event, **Load backup file → Replace**.
- **Optional Google Sheet sync** lets a hub with internet share data with other hubs or people at home. One sheet per event. It is off by default and never needed at the event.
- **Several hubs, any lead scout can take over** (December 24, 2026). Two or more lead scouts' phones are hubs on mobile data. The first sets the event up and connects to the sheet; the others connect and sync it down; all keep syncing. So the sync carries everything a lead scout needs: matches, pre-scouting, schedule, team list, event, pick list, scout rotation and our team number. The pick list and rotation go whole (newest change wins), so one lead scout edits them at a time. Only photos stay behind (backup file). The TBA key and sheet password are typed on each hub, never synced.
- **Pick list sync is a first version, to revisit** (December 24, 2026). Today the pick list syncs to every hub, whole, newest change wins. Strategy people may want their own pick list kept separate and read-only to others; a hub may need an option to stop pulling pick list changes (so a bad change synced in can't land on the alliance reps' phone while they're on the spot); and at the end of quals the data needs locking down for strategy once all of it is in. See the follow-up list in `docs/KICKOFF-2027.md`.
- **Phones get the match schedule once; the scout rotation stays on the hub.** Phones that scan the whole schedule ("All stations") never need it again unless the match schedule itself changes. Rotation changes and trades are made on any hub (synced to every hub) and shared by the printout or by looking at the Scouts tab; each scout taps their station, and the phone only knows the name typed in Scout name. Showing each scout their own assignments (and maybe a sign-in on their own device, later) is on the follow-up list.
- **Three passwords: read, hub and scout** (decided December 25, 2026). The app will be shared widely, so who can change the data is enforced where it can't be bypassed. The read password (shared widely) lets a hub view everything. The hub password (lead scouts and strategy) lets it scan, edit and send; the sheet script refuses uploads without it, whatever app sends them. The scout password unlocks Scout and Pre-scout on phones; phones have no internet, so they mix it into their codes as a short signature, and hubs refuse codes without the right one.
- **The event page carries the sheet link, not the read password** (decided December 25, 2026). The hub makes an event page (print or Band post) with the join code and a viewer link that fills in the sheet link; the viewer types the read password, which is shared separately. The sheet link alone does nothing. The hub and scout passwords are never posted.
- **Hub mode is always read-only until unlocked with the hub password** (decided December 25, 2026), even on a device with no sheet. Otherwise a hub used for practice offline could later be connected and upload practice data into the real event. Practice uses a practice sheet with its own passwords. The sample event still loads on an unconnected hub, to look around, but a hub with sample data can't connect until Start a new event. A read-only hub is a pure viewer: the sheet's copy always wins on it.
- **Scout team hubs have the TBA key; client users don't.** The lead scouts' hubs carry the key (several may; they fetch the same data, so syncing copies are identical and nothing bounces back and forth). Client users (strategy, drive team, pit) connect to cloud sync without a key and get scores, rankings and team details through the sheet, connected with the read password.
- **Everyone gets the whole schedule.** Most scouts will use their own devices, so the "All stations" schedule code is the normal one. Station-only codes stay for team-owned phones dedicated to one station.
- **Scout and hub stay separate on one device**, so a lead scout who also scouts never mixes their own matches into the hub by accident. Buttons copy the hub's schedule to the scout side, and add the device's own scouting to its hub.

## Look
- **Team 5166 branding**: logo green `#007234` and black, falcon head in the top bar and icons, full logo on the Join card.
- **Light and dark mode** follow the device by default; the ◐ / ☀ / ☾ button in the top bar overrides it.
- **Phones lock to the app**: the back button doesn't leave it, and full screen keeps the screen awake.
