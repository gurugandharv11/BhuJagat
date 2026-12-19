# BhuJagat Deployment & Production Readiness Guide

## 1. Environment Configuration
Copy `.env.example` to `backend/.env` and configure:
- `NODE_ENV=production`
- `OTP_DEMO_MODE=false` (disables dev OTP exposure and demo persona login!)
- Strong random `JWT_SECRET` (64+ characters)
- `DATABASE_URL` pointing to PostgreSQL 15+ with PostGIS 3.3+
- `SMS_PROVIDER` (MSG91 / Twilio / Kaleyra with India **DLT-approved** OTP templates)
- `S3_*` credentials for separate public photo bucket and **private** ownership-document bucket (served only via short-lived signed URLs to `ADMIN` / `VERIFIER` / owner).

## 2. Database & Storage Setup
```bash
docker compose up -d
```
The PostgreSQL container automatically runs:
- `database/migrations/001_init.sql` (PostGIS tables, enums, indexes, audit logs)
- `database/migrations/002_seed_geo_and_units.sql` (UP/Bihar states & configurable unit presets)

For MinIO/S3, create two buckets:
- `bhujagat-public-photos` (read-only public CDN for site photos)
- `bhujagat-private-docs` (block all public access; store Khatauni/Jamabandi/Deed uploads)

## 3. Authorized External Integrations
Only enable the respective feature flags after obtaining written API authorization / commercial keys:
- **UP Bhulekh / UP Bhu-Naksha / Bihar Bhumi / Bihar Bhu-Abhilekh**: Keep `*_API_ENABLED=false` until formal NIC/State Revenue Department API access is granted. Do **not** scrape or bypass CAPTCHAs.
- **KYC Provider**: Integrate Digilocker/NSDL/Karza compliant flows; never persist raw Aadhaar numbers.
- **Payments (Razorpay)**: Only activate for legally permitted platform fees/EMD escrow flows after legal review.
- **AI Future Vision Service**: Optional Python FastAPI image service connected via `AI_FUTURE_VISION_URL`; always keep concept disclaimers visible.

## 4. Build Commands
- Backend: `cd backend && npm ci && npm run build && npm start`
- Frontend: `cd frontend && npm ci && npm run build` (serve `frontend/dist/` behind Nginx/Cloudflare CDN with SPA fallback to `index.html` and `/api` proxied to backend port `4000`).

## 5. Pre-Launch Security Checklist
- [ ] HTTPS enforced (HSTS, secure cookies/headers via Helmet)
- [ ] `OTP_DEMO_MODE=false` verified
- [ ] Admin accounts seeded securely without hardcoded passwords
- [ ] Rate limiting & WAF tuned for SMS OTP endpoints
- [ ] Legal review of Terms, Privacy Policy, Auction Rules & Disclaimers
- [ ] Regular encrypted backups for PostgreSQL and private document bucket
