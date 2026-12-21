# Clinic System

A simple patient records system for a school clinic, built with plain PHP and MySQL (MVC style) and styled with Tailwind CSS.

## What it does

- **Patients list** - paginated table of all patients, live search, sortable columns
- **Add / edit patient** - form for student number, name, age, gender, contact number, address, guardian, section/course, health condition and remarks
- **Selection** - tick patients to print them or pull them into a report
- **Report** - pick which fields to include, preview, and print a summary of the selected patients
- **Print** - clean printable patient record sheet
- **Dark / light theme** - toggle in the top bar, remembered by the browser

## Requirements

- XAMPP, Laragon, WAMP or any PHP 8+ / MySQL setup
- PHP 8.0 or newer with the `mysqli` extension

## Setup

1. Put this folder inside your web root (for Laragon: `C:\laragon\www\clinic_system`).
2. Start Apache and MySQL.
3. Import the database: open phpMyAdmin, go to **Import**, and load `database.sql`.
   (Or run `mysql -u root < database.sql`.)
4. Check the database login in `config/config.php` - the defaults are `root` with an empty password, which is what Laragon and XAMPP use.
5. Open the app in your browser: `http://localhost/clinic_system/public/`

## Project structure

```
app/
  core/         App router, base Controller, Database connection
  controllers/  PatientController - list, save, update, delete, report
  models/       Patient - all SQL for the patients table
  views/        Layouts and pages (index, form, table, report, print)
bin/            tailwind.exe - Tailwind CSS command line tool (not in git)
config/         config.php - database credentials and base URL
public/         Web root: index.php, .htaccess, assets (css, js)
database.sql    Database and table definition
db.php          Small standalone mysqli connection helper
```

## Styling

The CSS is built with Tailwind. Source file: `public/assets/css/tailwind-input.css`,
compiled output: `public/assets/css/tailwind-output.css`.

To rebuild the CSS after changing classes, download the Tailwind CSS command line
tool into `bin/tailwind.exe` and run:

```
bin\tailwind.exe -i public/assets/css/tailwind-input.css -o public/assets/css/tailwind-output.css --minify
```

## Notes

- `config/config.php` holds local database credentials only. If you change them for a
  live server, keep that copy out of the repository.
- The `bin/` folder is ignored by git because the Tailwind binary is about 130 MB.
