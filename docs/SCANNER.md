# Barcode scanner

The hub can read phone QR codes with its own camera, but a handheld 2D scanner is much faster: the lead scout walks the row and scans all six phones after each match.

**Practice first:** [scanner practice](https://dbwells2.github.io/2027ScoutApp/docs/scanner-practice.html) (file `docs/scanner-practice.html`) lets you scan six pretend phones and hear the hub's real sounds, with the scanner modes, going out of range and a locked hub screen. Good for training whoever runs the scanner.

## What we chose (December 2026)
- **NETUM NT-1228BL** (2.4G USB receiver, Bluetooth and USB cable, 2D). It uses NETUM's L8BL firmware family, which has the settings we want:
  - **Auto-store of failed sends**: if a scan can't reach the hub (out of range), the scanner keeps it and sends it later, so nothing is lost when walking away from the hub.
  - **CR (Enter) terminator** after each code, which tells the hub a code is complete.
  - **Clear memory after upload**, so stored scans aren't sent twice.
- The **NETUM L8BL Pro** was the first choice but isn't sold on Amazon here. Its quick start guide shows an older command set with only a plain Store mode (scan everything, upload by hand), which is less convenient.
- **We use the 2.4G USB receiver, not Bluetooth** (decided December 24, 2026). Measured on the hub tablet: receiver about 220 characters a second, Bluetooth 12 to 55. The receiver is USB-A, so the hub needs a small USB-C adapter; keep the adapter on the receiver so they stay together.
- The NT-1228BL memory is listed as "64 KB to 2 MB" depending on the listing. Our codes are text and a full code is about 1 KB, so even 64 KB holds dozens of codes. It only matters when scanning far from the hub.

Settings are made by scanning setup barcodes. The ones we use are on one printable page, [scanner codes](https://dbwells2.github.io/2027ScoutApp/docs/scanner-codes.html) (file `docs/scanner-codes.html`), taken from the NT-1228BL manual (v1.0.0, June 2026): setup steps 1 to 10 in order for the receiver, plus codes for when something goes wrong (upload, modes, pairing the receiver again, a slower typing speed). A second page, [Bluetooth or receiver](https://dbwells2.github.io/2027ScoutApp/docs/scanner-switch.html) (file `docs/scanner-switch.html`), has the codes to switch between Bluetooth and the receiver, for when the receiver is lost. None are needed at a normal event: auto-store sends stored scans by itself. Keep a printout and the manual PDF with the scanner kit. Note that sending Enter after each code is off by default on this scanner; setup step 7 turns it on.

## Live scanning or storage mode
**Use auto-store (live), not plain storage mode.** Each scan goes to the hub at once; only scans that can't reach it are stored and sent later. (Decided December 22, 2026.)
- The hub's sound for each phone (new / already had / error) tells you right away if a code was bad or on the wrong screen, while the scout is still there. In storage mode the scanner beeps on every read, so a bad code only shows up at the dump.
- The Scan tab's "still missing" list updates as you walk the row.
- When the hub is a phone, carry it (pocket or lanyard) so it stays in range of the receiver. Out of range, auto-store keeps the scans and sends them when you're back.

Storage mode also works: the Scan tab takes a whole batch at once. Use it only if the hub stays in one place (the pits); scan the manual's upload barcode at the hub, with clear-after-upload on. Either way nothing is lost: phones keep every match, and the hub ignores duplicates.

## Setting up (Android phone as the hub)
The plan for 2027: an Android phone with internet is the main hub. It has the TBA key and the Google Sheet link, and the scanner's receiver plugs into it.

1. **Plug the receiver into the hub** (with the USB-C adapter).
2. **Scanner settings:** scan setup steps 1 to 10 on the [scanner codes](https://dbwells2.github.io/2027ScoutApp/docs/scanner-codes.html) sheet, in order: factory reset; **2.4G receiver** mode; **pair with the receiver**; **receiver as keyboard** at high speed; **scanner at top speed** to match; keyboard language **US English**; **Enter** after each code; **auto-store** of failed sends with **clear after upload**; sleep after 30 minutes. Then on the hub, **Settings → System → Keyboard (Languages & input) → Physical keyboard**: layout **English (US)**. Android may hide the on-screen keyboard while the scanner is connected; turn on **Use on-screen keyboard** there to get it back for typing.
3. **In the app** (Hub mode):
   - Tap **Full screen**: it keeps the screen awake. If the phone locks, scans are lost: the receiver usually still takes them, so the scanner thinks they arrived and doesn't store them. No hub sound after a scan means trouble; unlock and scan that phone again (phones keep their matches, so nothing is lost for good). Also set the phone's screen timeout long.
   - Turn media volume up for the scan sounds.
   - Stay on the **Scan** tab while scanning. With another tab open and a text box selected, the scanner types into that box instead.
   - TBA updates and cloud sync keep running and don't disturb the Scan tab.
   - **Typing on the hub with the receiver plugged in** (Samsung tablet: **Show on-screen keyboard** fixed it, December 25, 2026): the receiver counts as a physical keyboard, so Android hides the on-screen keyboard. Tapping a text box then brings up only Chrome's fill-in bar (passwords, payment, location) and no keys. To get the keyboard, turn on **Use on-screen keyboard** (Samsung: **Show on-screen keyboard**) under **Settings → … → Physical keyboard**; searching Settings for "on-screen keyboard" finds it. On a Chromebook: **Settings → Accessibility → Keyboard and text input → On-screen keyboard**. With it on, don't tap the Scan tab's paste box before scanning (see "Why the receiver" below: the keyboard app slows scans). Unplugging the receiver also brings the keyboard back.
4. **Test before the event:** the hub must be connected with the hub password (a practice sheet is fine), and the scout phone needs the scout password.
   1. On a scout phone, **Add 12 sample matches**, then **Show QR code**.
   2. Scan it: chirp, and the hub's record count goes up.
   3. Scan it again: one short flat beep (the hub already had it).
   4. A phone with several codes (1 of N): scan, tap **Next**, scan again.
   5. Walk out of range, scan a phone, come back: the stored scan should arrive by itself.
   6. Clear the test data: **Data → Start a new event**.

Not yet tried with the real scanner or a phone hub (December 2026). Record what works, or what had to change, here.

## If the hub is an iPhone
An Android phone is the easier hub, but an iPhone works. Camera scanning, TBA, cloud sync and the scan sounds work the same. The differences (not yet tried, December 2026):
- **The silent switch (or Silent mode) mutes the hub's sounds.** Web pages' sounds follow it. Turn Silent off before scanning.
- **No vibration** on a scan; iPhones don't let web pages vibrate.
- **Keep the screen on:** Full screen only keeps the screen awake on iPhone (there's no full screen for web pages). Also set **Settings → Display & Brightness → Auto-Lock** to Never during the event.
- **The receiver needs a USB-C iPhone** (iPhone 15 or later) or a Lightning adapter. Not tried. Over Bluetooth instead, pair in **Settings → Bluetooth**; the on-screen keyboard then hides; the manual's code `%%0S` (section 6.6) shows or hides it.
- **The Home Screen app keeps its own data, separate from Safari.** Set up the hub (cloud sync, TBA key) in the installed app, not a Safari tab. Safari may also clear a site's data after about a week without use unless it's added to the Home Screen.
- **No auto-backup** (same as Android): save backup files by hand.

## Typing speed over Bluetooth (backup only)

Over Bluetooth, the scanner types each code into the hub like a keyboard, waiting 10 ms after each character by default. (This setting is for Bluetooth only. The receiver has its own, already at top speed: see the next section.) A full phone code is up to about 900 characters, so it can take 9 seconds or more to arrive. The manual's section 6.8 (Bluetooth keyboard transmission speed) has faster settings; [scanner-speed-codes.png](scanner-speed-codes.png) has three of them:
- `AT+HIDDLY=6`: 6 ms. Try this first.
- `AT+HIDDLY=2`: 2 ms, the fastest, about 2 seconds for a full code.
- `AT+HIDDLY=10`: back to the default.

Some phones miss characters at high speed. Phone codes end with a check value, so a code that arrives damaged is refused with the error sound and the reason "The code came in damaged (check failed)". Rescan it. If that happens often, go one speed slower. To test a speed, scan the same full code five or six times and watch for errors.

## Why the receiver, not Bluetooth

Over Bluetooth the scanner is a keyboard, and Android takes keyboard messages at a fixed pace (each character is a key-down and a key-up, plus Shift for capitals and symbols). That caps Bluetooth at very roughly 30 to 60 characters a second, whatever the speed setting. A one-match code (about 100 characters) is fine; a phone with many unsent matches is slow.

The scanner's 2.4G USB receiver is about ten times faster: about 220 characters a second, so a phone's 12 unsent matches arrive in under 4 seconds. Its setup (manual sections 5.2 to 5.4) is setup steps 2 to 4 on the scanner codes sheet. The switch sheet goes back and forth.

The receiver has its own typing speed, separate from Bluetooth's (the 10 ms default and the 2 ms code below are Bluetooth only and do nothing with the receiver). The manual (section 4.2, and "Receiver keyboard transmission speed" after 5.4) has two settings that must match, or long codes break:
- **The receiver's speed:** `$USB#KEY` is high (setup step 4, which also makes the receiver a keyboard), `$USB#KEY4` medium, `$USB#KEY9` low.
- **The scanner's own speed:** `%KB#SP1` is top speed and the factory default (setup step 5 sets it anyway); `%KB#SP4`, `%KB#SP7` and `%KB#SP9` are slower.

The manual's example "KB SP=2,4" (scanner 2 ms, receiver 4 ms) suggests the numbers are milliseconds per key, so medium (`%KB#SP4` with `$USB#KEY4`) would be about half our measured 220 characters a second. That pairing is our reading of the manual, not tested. Use it only if many codes buzz as damaged with the receiver: it is codes G and H on the scanner codes sheet, and setup steps 4 and 5 go back to fast. The manual's "Read keyboard speed" code (`%KB#SP`) types the current setting, such as "KB SP=2,4", into whatever has focus (scan it into a notes app, not the hub).

The hub's Imports list shows each scan's speed ("752 characters in 4.0 s"), for comparing setups.

Also: on the Scan tab, don't tap the paste box before scanning. With it selected, the tablet's on-screen keyboard app (predictive text) handles every key, which is slow and can change characters. With nothing selected the hub reads the keys itself.

The scanner's "BLE" mode (manual 6.3) is a BLE serial port, not a keyboard: nothing types in that mode. A web app could in principle read it with Web Bluetooth (Chrome on Android and Chromebooks, not iPhone), but that is not built.

## Battery

- The battery is 2600 mAh. NETUM's listing claims 30 working days at 2000 scans a day, and over 60 days on standby; an event day is a few hundred scans. Charge it the night before each event day anyway. It keeps scanning on its USB cable or a power bank.
- **Check the charge:** scan code I (**Battery level**, `%BAT_VOL#`) on the [scanner codes](https://dbwells2.github.io/2027ScoutApp/docs/scanner-codes.html) sheet with the receiver plugged in. It types a line like `BAT_VOL=3.90V 76%` wherever the cursor is. Use a plain text box, not the hub's Scan tab (the line has no check line, so the hub buzzes and clears it). On its cable it types "charging" instead.
- If the line comes out garbled (`765` for `76%`, `()` for `90`), scan it again. In December 2026 Windows Notepad garbled most lines at top speed while a plain browser text box got them clean, so test the hub's real error rate on its Scan tab, not in a notes app.
- **Sounds (manual section 3.3):** two same-pitch beeps while scanning = low battery, charge soon; five same-pitch beeps when turned on = too low to start; three same-pitch beeps = storage error or storage full; the 30-second run of short beeps is the scanner waiting to pair with the receiver, not a battery warning.
- Battery life on an event day is not measured yet, but going by the listing it is not a concern. Check the level at the start and end of the first full day to confirm.

## How it works with the app
1. Plug the scanner's receiver into the hub (or the scanner itself, by cable). The scanner types what it scans, like a keyboard.
2. On the hub, open the **Scan** tab. The paste box takes the scanner's typing directly: no need to tap into it or press anything.
3. Scan each phone's QR code. The hub waits for the Enter at the end, reads the code, plays a sound, and is ready for the next one:
   - **Rising two-note chirp:** something new was added.
   - **One short flat beep:** the hub already had everything in that code. That phone has nothing new: did the scout save the match?
   - **Low double buzz:** the code couldn't be read (cut off or garbled). Scan it again; the reason is under Imports.
   - **No hub sound at all:** the scan never arrived (hub screen locked, or out of range with auto-store off). Scan again.
4. Phones that have several codes (1 of N) show **Next**; scan each one.

Tips:
- Set the scanner's keyboard language to US English to match the hub.
- If codes come in broken, use **Easy scan** density on the phones (bigger squares, more codes).
- Lines inside a code are separated by `~` rather than Enter, because some scanners change or drop the Enter key between lines.
