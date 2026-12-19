# BhuJagat (भूजगत)

A mobile-first, Hindi-first real estate and land-records guidance marketplace built for **Uttar Pradesh** and **Bihar**, India.

## Key Design Principles (Strict Honesty & Rural Accessibility)
- **Hindi-first UI** with instant **हिन्दी / Hinglish / English** switcher, `Noto Sans Devanagari` typography, large tap targets (`≥46px`), mobile bottom navigation, **Voice Search (Web Speech API)**, and **Low-Bandwidth Lite Mode**.
- **No fabricated government integrations**: The Land Records Centre guides users directly to official portals (`UP Bhulekh`, `UP Bhu-Naksha`, `Bihar Bhumi`, `Bihar Bhu-Abhilekh`) with copy-ready checklists and downloadable PDF checklists clearly stamped **"NOT AN OFFICIAL GOVERNMENT-CERTIFIED RECORD"**.
- **No fake verification badges**: Listings start as `PENDING_REVIEW` and `SELF_DECLARED`. Ownership is never labeled legally verified without qualified professional review.
- **Configurable regional area units**: `bigha`, `kattha`, `dhur`, `biswa`, `dismil`, `acre`, `hectare`, `sqft`, `sqm` use state/district-configurable presets with explicit warnings and custom sq ft override.
- **Honest AI Land DNA & AI Future Vision**: Unavailable GIS/flood/DEM feeds display as `Unavailable` (never guessed scores). Conceptual plot visualizations carry clear "Concept Only / Not Approved" watermarks.
- **Clearly labeled Sample Data**: Demo listings, demo auctions, and demo OTP login are clearly marked.

## Architecture
- `frontend/` — **React 18 + TypeScript + Vite + Tailwind CSS + Leaflet** (green-and-white visual identity, custom BhuJagat SVG emblem).
- `backend/` — **Node.js 24 + Express + TypeScript + Zod + JWT + PDFKit + built-in `node:sqlite`** (runnable locally with zero external database install).
- `database/migrations/` — Complete **PostgreSQL 15+ / PostGIS 3.3+** production schema (`001_init.sql`) and seed conversion rules (`002_seed_geo_and_units.sql`).
- `docker-compose.yml` — Optional PostgreSQL+PostGIS and MinIO (S3-compatible) stack for production-like deployment.

> Note on suggested backend stack: Java/Maven was not installed in the build workspace, so the runnable REST API was built in TypeScript/Node.js 24 for immediate local execution and automated API testing, paired with production PostgreSQL+PostGIS SQL migrations.

## Quick Start (Windows / macOS / Linux)

1. **Install dependencies** (already installed if run here):
   ```powershell
   cd backend; npm install
   cd ..\frontend; npm install
   ```
2. **Start the Backend REST API** (`http://localhost:4000`):
   ```powershell
   cd backend
   npm run dev
   ```
3. **Start the Frontend** (`http://localhost:5173`):
   ```powershell
   cd frontend
   npm run dev
   ```
4. **Run automated backend API tests**:
   ```powershell
   cd backend
   npm test
   ```

## Demo Login Accounts (Dev Mode Only)
Click **लॉग-इन / Login** in the header and use either OTP flow (returns dev `demoOtp` when `OTP_DEMO_MODE=true`) or the quick demo buttons:
- **Buyer**: `9000000005`
- **Seller**: `9000000003`
- **Admin**: `9000000001` (unlocks `/admin` moderation queue, fraud reports, users & audit logs)

## Modules Included
1. Homepage with large Buy Land, Sell Land, Check Land Records actions, Voice Search, featured properties & district discovery
2. Hindi / Hinglish / English switcher & Low-Bandwidth Lite Mode
3. Structured UP & Bihar geo hierarchy (24 districts, Tehsils/Anchals, Blocks, Villages/Mauzas) with Hindi/English alias search (`Allahabad → Prayagraj`, `Banaras → Varanasi`)
4. Buy Marketplace with cascading filters, configurable local units, budget, sort & List/Map toggle
5. 6-step Sell Land Wizard (OTP, location, local area preview, private Khasra/Khata, ownership declaration, photo/private doc upload, `PENDING_REVIEW` moderation)
6. Property Details page (gallery, seller type, WhatsApp link, enquiry, site visit scheduler, favourites, compare, PDF summary, Land DNA, fraud reporting)
7. Land Records Centre (separate UP Bhulekh, UP Bhu-Naksha, Bihar Bhumi, Bihar Bhu-Abhilekh cards + guided search + copy summary + checklist PDF)
8. Real downloadable PDF reports via PDFKit (stamped as informational summaries, not government-certified)
9. Interactive Leaflet Land Map with honest cadastral layer notice & Lite-mode coordinate fallback
10. AI Land DNA report (source-backed, honestly marks missing DEM/flood/cadastral feeds as Unavailable)
11. AI Future Vision conceptual plot planner (SVG block diagram with watermark & checklist)
12. Reverse Marketplace (buyer requirements & seller proposals)
13. Live Auctions Demo (clear legal workflow rules, EMD note, Razorpay status flag)
14. Admin Moderation Dashboard (analytics, listing approval, fraud reports, users/roles, audit logs, configurable unit editor API)
15. Buyer & Seller Dashboard (listings, enquiries, site visits, favourites, saved searches, notifications, messaging API)
16. Trust & Safety (OTP auth, JWT RBAC, document privacy, fraud reporting, audit logs, consent flags)
17. SEO pages (`/lands/:state`, `/lands/:state/:district`), Compare, FAQ, Support, Privacy, Terms & Legal Disclaimer

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) and [.env.example](.env.example) for production deployment and integration checklist.
