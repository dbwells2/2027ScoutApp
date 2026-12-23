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

## How it works with the app
1. Pair the scanner with the hub as a **Bluetooth keyboard** (HID mode), or plug it in by USB. It types what it scans.
2. On the hub, open the **Scan** tab. The paste box takes the scanner's typing directly: no need to tap into it or press anything.
3. Scan each phone's QR code. The hub waits for the Enter at the end, reads the code, plays a sound (new / already had / error), and is ready for the next one.
4. Phones that have several codes (1 of N) show **Next**; scan each one.

Tips:
- Set the scanner's keyboard language to US English to match the hub.
- If codes come in broken, use **Easy scan** density on the phones (bigger squares, more codes).
- Lines inside a code are separated by `~` rather than Enter, because some scanners change or drop the Enter key between lines.
