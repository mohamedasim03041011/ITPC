# Integrated Team Pest Control (ITPC) — Dynamic Next.js CMS

Full-stack Next.js 15 application backed by local SQLite (`website.db`) so every heading, paragraph, link, image, and repeatable list across **Home**, **About Us**, **Service**, **Contact**, **Header**, and **Footer** is editable live via `/admin` without touching code.

## Quick Start

> **Note for Windows PowerShell:** Use `npm.cmd` (or Command Prompt `npm`) when PowerShell script execution policy blocks `npm.ps1`.

1. **Install dependencies** (already pre-installed if `node_modules/` exists):
   ```powershell
   npm.cmd install
   ```

2. **Build for production:**
   ```powershell
   npm.cmd run build
   ```

3. **Start the server:**
   ```powershell
   npm.cmd run start
   ```
   Or start in development mode:
   ```powershell
   npm.cmd run dev
   ```

4. **Open the live website:**
   - Main site: `http://localhost:3000/`
   - Admin CMS Dashboard: `http://localhost:3000/admin`

## Admin Dashboard Login (`/admin`)

Default administrator credentials are configured in `.env`:

- **URL:** `http://localhost:3000/admin`
- **Username:** `admin`
- **Password:** `ITPC 2026`

Change `ADMIN_USERNAME`, `ADMIN_PASSWORD`, or `SESSION_SECRET` in `.env` at any time and restart the server to update login credentials.

## Database & Uploads

- **SQLite Database (`website.db`):** Automatically initialized and seeded on first startup using Node's built-in `node:sqlite` (`lib/db.js`). Existing records from `data/itpc.db` are migrated automatically on creation.
- **Image Uploads (`public/uploads/`):** Images uploaded through `/admin` are stored locally inside `public/uploads/` and served at `/uploads/<filename>`.

## Admin Capabilities

- **Home / About Us / Service / Contact / Header & Footer Tabs:** Edit any text, link, badge, or image URL and click **Save Section** to update the live site immediately.
- **Repeatable Lists Tab:** Add, edit inline, reorder (`↑` / `↓`), or delete **Services**, **Sector Solutions**, **Company Values**, **Trust Badges**, and **Client Logos**.
- **Contact Inquiries Tab:** View, update status (`New`, `Contacted`, `Resolved`), or delete customer requests submitted from the Home callback banner and Contact page.

## Deploying Live to Netlify

This project supports **both** local SQLite (`website.db`) and Netlify serverless cloud infrastructure (`@netlify/database` Postgres + `@netlify/blobs`):

1. **Netlify Environment Variables** (Site Configuration → Environment variables, scoped to **Builds** and **Functions**):
   - `ADMIN_USERNAME` = `admin`
   - `ADMIN_PASSWORD` = `ITPC 2026`
   - `SESSION_SECRET` = any random secret string
2. **Database & Storage:**
   - Because `@netlify/database` is in `package.json` and `netlify/database/migrations/20261210163000_init_schema.sql` is present, Netlify automatically provisions a managed Postgres database (`NETLIFY_DB_URL`), applies tables on deploy, and auto-seeds default ITPC content on first load.
   - Image uploads through `/admin` use **Netlify Blobs** (`@netlify/blobs`) on Netlify and `public/uploads/` on localhost.
3. **Deploy Command (recommended over drag-and-drop):**
   ```powershell
   npx netlify-cli login
   npx netlify-cli link
   npx netlify-cli deploy --build --prod
   ```
   Or push to GitHub and connect the repository in Netlify Continuous Deployment (`netlify.toml` is preconfigured with `npm run build` and Node `22`).

