# Barcode scanner

The hub can read phone QR codes with its own camera, but a handheld 2D scanner is much faster: the lead scout walks the row and scans all six phones after each match.

## What we chose (December 2026)
- **NETUM NT-1228BL** (Bluetooth and USB, 2D). It uses NETUM's L8BL firmware family, which has the settings we want:
  - **Auto-store of failed sends**: if a scan can't reach the hub (out of range), the scanner keeps it and sends it later, so nothing is lost when walking away from the hub.
  - **CR (Enter) terminator** after each code, which tells the hub a code is complete.
  - **Clear memory after upload**, so stored scans aren't sent twice.
- The **NETUM L8BL Pro** was the first choice but isn't sold on Amazon here. Its quick start guide shows an older command set with only a plain Store mode (scan everything, upload by hand), which is less convenient.
- The NT-1228BL memory is listed as "64 KB to 2 MB" depending on the listing. Our codes are text and a full code is about 1 KB, so even 64 KB holds dozens of codes. It only matters when scanning far from the hub.

Settings are made by scanning setup barcodes in the scanner's manual. Keep the manual PDF with the scanner kit.

## Live scanning or storage mode
**Use auto-store (live), not plain storage mode.** Each scan goes to the hub at once; only scans that can't reach it are stored and sent later. (Decided December 22, 2026.)
- The hub's sound for each phone (new / already had / error) tells you right away if a code was bad or on the wrong screen, while the scout is still there. In storage mode the scanner beeps on every read, so a bad code only shows up at the dump.
- The Scan tab's "still missing" list updates as you walk the row.
- When the hub is a phone, carry it (pocket or lanyard) so it stays in Bluetooth range (about 10 m). Out of range, auto-store keeps the scans and sends them when you're back.

Storage mode also works: the Scan tab takes a whole batch at once. Use it only if the hub stays in one place (the pits); scan the manual's upload barcode at the hub, with clear-after-upload on. Either way nothing is lost: phones keep every match, and the hub ignores duplicates.

## Setting up (Android phone as the hub)
The plan for 2027: an Android phone with internet is the main hub. It has the TBA key and the Google Sheet link, and the scanner pairs with it.

1. **Scanner settings**, by scanning setup barcodes from the manual, in this order: factory reset; **Bluetooth HID** (keyboard) mode; keyboard language **US English**; terminator **CR / Enter**; **auto-store** of failed sends with **clear after upload**.
2. **Pair it:** Android **Settings → Connected devices → Pair new device**, pick the scanner (it joins as a keyboard). Then **Settings → System → Keyboard (Languages & input) → Physical keyboard**: layout **English (US)**. Android may hide the on-screen keyboard while the scanner is connected; turn on **Use on-screen keyboard** there to get it back for typing.
3. **In the app** (Hub mode):
   - Tap **Full screen**: it keeps the screen awake. If the phone locks, the scanner's typing goes nowhere (auto-store catches it).
   - Turn media volume up for the scan sounds.
   - Stay on the **Scan** tab while scanning. With another tab open and a text box selected, the scanner types into that box instead.
   - TBA updates and cloud sync keep running and don't disturb the Scan tab.
4. **Test before the event:**
   1. On a scout phone, **Add 12 sample matches**, then **Show QR code**.
   2. Scan it: chirp, and the hub's record count goes up.
   3. Scan it again: the "already had it" sound.
   4. A phone with several codes (1 of N): scan, tap **Next**, scan again.
   5. Walk out of range, scan a phone, come back: the stored scan should arrive by itself.
   6. Clear the test data: **Data → Start a new event**.

Not yet tried with the real scanner or a phone hub (December 2026). Record what works, or what had to change, here.

## How it works with the app
1. Pair the scanner with the hub as a **Bluetooth keyboard** (HID mode), or plug it in by USB. It types what it scans.
2. On the hub, open the **Scan** tab. The paste box takes the scanner's typing directly: no need to tap into it or press anything.
3. Scan each phone's QR code. The hub waits for the Enter at the end, reads the code, plays a sound (new / already had / error), and is ready for the next one.
4. Phones that have several codes (1 of N) show **Next**; scan each one.

Tips:
- Set the scanner's keyboard language to US English to match the hub.
- If codes come in broken, use **Easy scan** density on the phones (bigger squares, more codes).
- Lines inside a code are separated by `~` rather than Enter, because some scanners change or drop the Enter key between lines.
