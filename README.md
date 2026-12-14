# UDVRANTO Studio Website

## How to add a new app

1. **Add image assets** in `public/apps/<slug>/` (square app icon, plus optional screenshots).
2. **Add one app object** to the `APPS` array in `src/data/apps.ts` using a permanent lowercase hyphenated `slug`, `platform: "Android"`, and `privacyUrl: "https://privacy.udvranto.com/<slug>"`.
3. **Run the build check** (`npm run check:apps` or `npm run build`). Routes (`/apps`, `/apps/<slug>`), `sitemap.xml`, metadata, and JSON-LD update automatically with no additional code changes.

## Pre-publish checklist

Before switching an app's `status` to `"live"` and deploying:

- [ ] Real Google Play Store URL (`https://play.google.com/store/apps/details?id=...`) is filled in for `playStoreUrl`.
- [ ] App icon and any desired screenshots are added in `public/` and referenced in `src/data/apps.ts`.
- [ ] `privacyUrl` (`https://privacy.udvranto.com/<slug>`) opens cleanly in a new tab with the live privacy policy.
- [ ] No `"TODO"` placeholder text remains in any field (`npm run build` will fail automatically if a `live` app still contains `"TODO"`).
- [ ] Load `/apps` and `/apps/<slug>` in an incognito browser window (and test an unknown slug like `/apps/does-not-exist` to verify the 404 page).

---

# note for masud ibn musa

##
1. have to add cloudflare i am not a robot checkbox
2. add an ai assistant

## Recruitment administration

Provision the initial Founder through the deployment environment by setting
`RECRUITMENT_ADMIN_PASSWORD` to a strong, unique password and
`RECRUITMENT_ADMIN_EMAIL` to the Founder’s email address. Sign in at
`/admin/recruitment` and create individual staff accounts from the Team tab.
Existing administrator accounts can still sign in with their stored credentials.
