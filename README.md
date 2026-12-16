# Black Vector Security Group Inc. — Website, CMS and Employee LMS

One Next.js (App Router, TypeScript) project: public website, `/admin` CMS and `/training` LMS. MongoDB (Mongoose) for data, Cloudinary for images, optional SMTP for notifications. Deployable on Vercel.

**Exactly 12 page routes:** `/ /about /services /industries /security-consulting /technology /locations /careers /contact /request-proposal` (public), `/training` (LMS), `/admin` (CMS). Login is a conditional view inside `/admin` and `/training`. Everything under `/api` is an endpoint, not a page.

## Quick start

```bash
npm install
cp .env.example .env.local      # then fill in values (see below)
npm run seed                    # idempotent; add -- --publish to publish seeded content
npm run create-admin -- "Full Name" admin@yourdomain.com   # prompts for the password (hidden)
npm run dev                     # http://localhost:3000
```

Without `MONGODB_URI` the public pages render **preview mode** from built-in seed content (a banner says so). Forms, `/admin` and `/training` report "database not configured" and never pretend a write succeeded.

## Environment (`.env.local`, never commit)

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `AUTH_SECRET` | 32+ random characters (`openssl rand -base64 48`). Signs session cookies. |
| `NEXT_PUBLIC_SITE_URL` | Canonical production URL |
| `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET` | Image storage (secret stays server-side) |
| `SMTP_HOST/PORT/USER/PASS/FROM`, `ADMIN_NOTIFICATION_EMAIL` | Optional email notifications. Submissions are saved even if email is off or fails; the delivery status is stored on each record. |

### MongoDB Atlas
Create a free cluster, a database user, and allow network access (for Vercel, `0.0.0.0/0` or Vercel's IP allow-list integration). Paste the SRV string into `MONGODB_URI`. Indexes (unique emails/slugs, assignment and progress uniqueness, TTL for rate limits) are created automatically by Mongoose.

### Cloudinary
Create an account, copy cloud name/key/secret. Uploads go **browser → Cloudinary** using short-lived server-signed parameters (folder `blackvector/*`, formats jpg/jpeg/png/webp/gif, 10 MB). The server re-reads each asset from Cloudinary before attaching it. Assets that are in use cannot be deleted; replaced/removed images are deleted from Cloudinary only when no other record references them.

## Admin provisioning and password recovery
- First admin: `npm run create-admin -- "Name" email` (password via hidden prompt or `ADMIN_PASSWORD` env var; never a CLI argument; min 12 chars, upper, lower, number).
- Running it for an existing email **resets the password and revokes all sessions** (this is the recovery path).
- More admins and learners: `/admin?m=users`. Disabling an account or resetting its password revokes its sessions immediately. The last active admin cannot be disabled.

## Admin CMS (`/admin`)
Modules: Overview (real counts/charts), Proposal Requests, Contact Inquiries, Career Inquiries (status, notes, search, date/province/service filters, CSV export with formula-injection protection), Service Categories, Services, Industries, Gallery (single + bulk upload), Testimonials, FAQs, Homepage Hero (desktop + mobile images), Locations, Job Vacancies, SEO Settings records, Media Library, LMS Courses / Modules / Lessons / Quizzes / Assignments / Announcements / Training Progress, Users & Roles, Account Settings.
Every mutation: same-origin check → server-side ADMIN check → Zod validation (strict, allow-listed fields) → write → audit log (ids only) → `revalidatePath`.

**Seeded content is unpublished unless you pass `--publish`.** Review claims with the client, then publish from the CMS.

## LMS (`/training`)
Internal foundational LMS. Admin creates learners, courses (draft/published/archived), modules, lessons, quizzes (configurable pass mark and attempts) and assignments. Learners see only **assigned + published** courses and their own progress. Lesson completion is idempotent; quiz grading, attempt limits and course completion are computed server-side; answer keys never reach the browser. Seeded courses are **draft titles only**. No external LMS is connected.

## Replacing placeholder assets
No official photography was supplied, so image slots show a clearly labelled "Illustrative placeholder". Upload real/licensed images in `/admin` (Hero, Services, Industries, Gallery, Locations). Recommended sizes: hero 2400×1200 + mobile 1080×1600, banners 2400×900, service/industry 1200×900, gallery 1600×1200, OG 1200×630. The logo is `public/brand/black-vector-logo.webp` (converted from the supplied artwork, unchanged); replace the file to update it.

## Commands
`npm run dev` · `npm run build` · `npm start` · `npm run lint` · `npm run typecheck` · `npm test` (Vitest; uses an **in-memory MongoDB**, never your real database) · `npm run seed` · `npm run create-admin`

## Deploy to Vercel
1. Push the repo, import in Vercel. 2. Add the env vars above (Production). 3. Deploy. 4. Run `npm run seed` and `create-admin` locally against the production `MONGODB_URI` (or via a one-off shell). 5. Set the production domain in `NEXT_PUBLIC_SITE_URL`. HTTPS and HSTS are enforced; session cookies are `Secure` in production.

## Verification status (be precise)
**Verified locally with evidence:** TypeScript, ESLint, production build (12 page routes); 33 automated tests on an isolated in-memory MongoDB (validation, auth, lockout, session revocation, role restrictions, origin checks, form persistence/honeypot/rate-limit/dedupe, CRUD, publish visibility, relation protection, CSV safety, LMS assignment isolation, answer-key stripping, progress idempotency, quiz grading and completion); a production-server smoke test over HTTP (pages, seed, admin/learner login, role separation, CRUD, CSV export).
**Not verified (needs real credentials or a browser):** MongoDB Atlas, Cloudinary uploads, SMTP delivery, Lighthouse scores, visual/responsive checks at the listed breakpoints, assistive-technology testing, Vercel deployment.

## Known gaps / next steps
See `CHECKLIST.md`.

## Production readiness (audit summary)

- Gate passed: `tsc --noEmit`, `eslint src scripts`, `next build`, `vitest run` (33 tests).
- Lighthouse (mobile, throttled, local production build): Home Performance 78 / Accessibility 96 / Best Practices 100 / SEO 100 (LCP 1.0s, CLS 0, TBT ~1s). Performance is below the 90 target; the remaining cost is script evaluation. Re-measure on the real host (CDN, real TTFB).
- Before go-live: set strong `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`, Cloudinary + SMTP vars; change the seeded admin password at `/admin?m=account`; remove `ADMIN_PASSWORD` and `ADMIN_ALLOW_WEAK` from env.
- Branded 404 (`not-found.tsx`) and error page (`error.tsx`) included; default Open Graph image set.
- Known gaps: see CHECKLIST.md (SEO settings from the CMS not yet wired into page metadata; Cloudinary, SMTP and hosting not verified live; no real-device or screen-reader testing).

## Image uploads (MongoDB, serverless-safe)
Admin images are uploaded via `POST /api/upload` (admin-only, folders `products|gallery|pages|misc`, JPG/PNG/WEBP/GIF, max 8 MB, file signature verified) and stored as binary in the `StoredUpload` collection. They are served from `GET /api/uploads/{folder}/{filename}` with immutable caching. Records store only the URL. Replacing/removing an image (or deleting a record) deletes its stored bytes. Nothing is written to disk. Legacy `/uploads/...` URLs render a placeholder. Note: Vercel limits serverless request bodies to about 4.5 MB, so keep photos under 4 MB there.

## Security, audit and compliance

- **Activity Log** (`/admin?m=activity`): append-only, 24-month retention (MongoDB TTL), each entry numbered and HMAC-signed so edits or deletions are detectable ("Verify integrity"). Records sign-ins (success and failure), sign-outs and timeouts, user creation/changes/deactivation, role and access changes, record create/update/delete, uploads, downloads, exports, and training progress, assessments and completions, each with time, user, role and IP. Only administrators with Activity Log access can open or export it (`AUDIT_ADMIN_EMAILS` or the per-user grant). The app exposes no edit or delete path. Anyone holding raw database credentials could still alter data, so keep database access restricted; tampering would show in "Verify integrity".
- **Roles**: ADMIN (everything), RECRUITER (career applications and resumes only), LEARNER (training portal). Enforced on every API route.
- **Inactivity**: admin/recruiter sessions end after 20 minutes idle, learners after 30. Enforced server-side and by a client timer.
- **Copy/print controls**: displayed records in the admin and learner portals block selection, copy, right-click, print and save shortcuts. This deters casual copying; it cannot stop screenshots.
- **Exports/downloads**: ADMIN only (recruiters may download resumes); every export and download is logged.
- **Encryption**: TLS in transit (HSTS enabled); MongoDB Atlas encrypts data at rest; resumes are additionally encrypted with AES-256-GCM before storage (`DATA_ENCRYPTION_KEY`, or derived from `AUTH_SECRET`). Keep the key backed up: encrypted resumes cannot be read without it.

## Email

Sent through Microsoft Graph (app-only OAuth) as two shared mailboxes: `noreply@` (applicant confirmations, staff invitations and one-time password links, internal notifications) and `clientservices@` (anything addressed to a client). The app is restricted to those two mailboxes in Exchange Online; see `docs/M365-MAIL-SETUP.md`. SMTP (`SMTP_*`) remains as a fallback. Resume emails contain a link that opens in the admin area (sign-in required); resumes are never attached. New users receive a one-time link (`/set-password`, 72 hours; reset links 2 hours) and no password is ever emailed.
