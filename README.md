# Trident Parktown: online booking demo

Next.js demo of an inventory and booking website for Trident Parktown, Panipat, styled after tridentrealty.co.in.
The 3D model is not connected yet; a 2D master plan stands in for it.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Flow

1. `/` : project page (hero, overview, highlights, location, gallery, FAQs) with an "Enquire Now" tab.
2. `/inventory` : 2D building view of three towers (12 floors, 4 flats a floor), filters, list view and a placeholder tab for the immersive 3D model. Select a unit to see its cost sheet.
3. `/book/[unitId]` : four steps: cost sheet and payment plan, applicant details, review, payment of the token amount.
4. `/booking/[id]` : confirmation and printable receipt.
5. `/admin` : admin panel.

## Admin panel

Open `/admin` and sign in with the password stored as `ADMIN_PASSWORD` in `.env.local` (change it there).

- **Units**: click any flat and make it available or unavailable, or set any status (on hold, booked, sold). The website updates within a few seconds.
- **Bookings**: every paid booking, with the token amount received, the name it was received from, method and transaction reference. CSV export.
- **Leads**: every enquiry, plus buyers who started a booking but did not pay. CSV export.
- **Settings**: the token amount (default ₹5,00,000).

When a buyer pays the token amount, the booking is saved and the unit turns "Booked" in the same database transaction, so the same unit cannot be booked twice.

## Local database

Everything is stored in one SQLite file, `data/parktown.db`, on this machine only (Node's built-in `node:sqlite`, Node 22.13 or newer).
Tables: `units`, `bookings`, `leads`, `settings`. The file is created and filled with sample units on first run.
To start again from scratch, stop the server and delete the `data` folder.

## What is real and what is sample

- Real (from the Trident site): project text, address, amenities, highlights, FAQs, RERA numbers, images, logo, fonts. See `THEME.md`.
- Sample: towers, flats, sizes, prices, starting availability and payment milestones (`src/lib/inventory.ts`).
- Simulated: payment. No gateway is connected and no card or bank details are collected.

## Connecting the 3D model

Replace `src/components/ModelViewerSlot.tsx`. The viewer needs to call `onSelect(unitId)` when a flat is clicked,
highlight `selectedId`, and colour flats from `statuses`. Unit ids look like `A-1203` (tower, floor, flat). The details
panel, cost sheet, booking, payment and admin controls already work from that id.
