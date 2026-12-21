# Clinic Patient Record System

Next.js 15 + Prisma + MySQL version of the Clinic Patient Record System
(Student Demography Information, SOFTNET Information Technology Center, Inc.).

## Setup

1. Make sure MySQL is running (Laragon).
2. Copy `.env.sample` to `.env` and set `DATABASE_URL`:

   ```
   DATABASE_URL="mysql://root@localhost:3306/clinic_system"
   ```

3. Create the database and table (same schema as the old `database.sql`):

   ```
   npx prisma db push
   ```

   Or run `database.sql` in MySQL.

4. Install and run:

   ```
   npm install
   npx prisma generate
   npm run dev
   ```

   Open http://localhost:3000

   The dev and start scripts listen on all network interfaces (`-H 0.0.0.0`),
   so other devices on the same network can open the app using this PC's IP:

   ```
   http://192.168.254.102:3000
   ```

   If another device cannot connect, allow Node.js through Windows Firewall
   (private network) for port 3000. For production use run `npm run build`
   first, then `npm run start`.

## What it does

- Patient records: add, edit, delete, search, pagination (10 per page), bulk
  delete, clear all.
- Weekly report: weekly breakdown, gender distribution, drill-down by week
  with health condition and section/course summaries, CSV export and print.
- Light/dark theme toggle.

## Routes

- `/` — the app (Patient Records and Weekly Report tabs)
- `/api/patients` — list / search / week details
- `/api/patients/save`, `/api/patients/update`, `/api/patients/[id]`
- `/api/patients/bulk-delete`, `/api/patients/clear-all`
- `/api/patients/export-csv`, `/api/patients/print-report`
- `/api/weekly-report`
