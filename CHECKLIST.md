# Build checklist

## Done and verified (tsc, eslint, build, 33 tests, HTTP smoke test)
- [x] Single Next.js project; Tailwind design tokens; Manrope / Inter / Barlow Condensed via next/font
- [x] Logo at public/brand/black-vector-logo.webp
- [x] 12 page routes (10 public + /training + /admin); sitemap.ts, robots.ts, noindex portals, security headers
- [x] Header (utility bar, mega menus, mobile drawer), footer, mobile CTA, scroll progress
- [x] Reveal / Stagger / MaskHeading / MaskReveal / Parallax / AnimatedCounter / AutoScrollCarousel; reduced-motion handling
- [x] Home: hero slider (pause, controls, touch), trust strip, showcase, industries carousel, standard, technology, coverage, gallery (lightbox), testimonials, FAQ, CTA
- [x] Services / Industries explorer (search, filter, accordions, anchors, preselected proposal CTA)
- [x] Contact, Careers, 4-step Proposal forms -> MongoDB, honeypot, persistent rate limit, dedupe, optional SMTP
- [x] Auth (signed cookie + DB re-check, lockout, revocation), roles, origin checks
- [x] Admin CMS: generic CRUD for 19 collections, uploads (signed Cloudinary), media library, users, account, overview charts, CSV export, audit log
- [x] LMS: assignments, lessons, progress, server-graded quizzes, completion, admin progress report
- [x] Seed (idempotent, unpublished by default) and create-admin scripts

## Not built yet (be aware before sign-off)
- [ ] **Website Content module** (structured editing of page headings/values/credentials/footer/announcements/section visibility/logo). Page copy is currently in code.
- [ ] **SEO Settings are stored but not yet applied** to page metadata (pages use static metadata).
- [ ] External-LMS adapter interface (documented intent only; no code)
- [ ] Drag-and-drop reordering (order is a numeric field)
- [ ] Retention policy / soft-delete for leads (hard delete today; "Archived" status exists)
- [ ] Testimonial/location images are editable but not all rendered publicly
- [ ] Assignments table shows a short id for learner/course instead of names
- [ ] Per-lesson resume position beyond "first incomplete lesson"
- [ ] Privacy/consent text is draft copy in code, not yet admin-editable

## Needs real credentials / a browser (not verified)
- [ ] MongoDB Atlas, Cloudinary upload flow, SMTP delivery
- [ ] Lighthouse, responsive checks at 320–1920px, screen-reader/keyboard audit
- [ ] Real photography and client approval of all claims
- [ ] Vercel deployment
