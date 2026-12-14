import { statSync } from "node:fs";
import { APPS, hasValidIcon, hasValidPlayStoreUrl, isTodoValue, PRIVACY_BASE_URL } from "../src/data/apps.ts";

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const publicDir = new URL("../public/", import.meta.url);

function collectTodoPaths(value, path, out) {
  if (typeof value === "string") {
    if (isTodoValue(value)) {
      out.push(`${path} = ${JSON.stringify(value)}`);
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) =>
      collectTodoPaths(item, `${path}[${index}]`, out)
    );
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, nested] of Object.entries(value)) {
      collectTodoPaths(nested, path ? `${path}.${key}` : key, out);
    }
  }
}

const errors = [];
const seenSlugs = new Set();

for (const app of APPS) {
  if (!SLUG_RE.test(app.slug)) {
    errors.push(
      `[${app.slug}] Invalid slug: must be lowercase alphanumeric with hyphens only (no underscores).`
    );
  }
  if (seenSlugs.has(app.slug)) {
    errors.push(`[${app.slug}] Duplicate slug found in src/data/apps.ts.`);
  }
  seenSlugs.add(app.slug);

  const expectedPrivacyUrl = `${PRIVACY_BASE_URL}/${app.slug}`;
  if (app.privacyUrl !== expectedPrivacyUrl) {
    errors.push(
      `[${app.slug}] privacyUrl must be "${expectedPrivacyUrl}" (found "${app.privacyUrl}").`
    );
  }

  if (app.status === "live") {
    const todoHits = [];
    collectTodoPaths(app, "", todoHits);
    if (todoHits.length > 0) {
      errors.push(`[${app.slug}] Live app contains placeholders: ${todoHits.join(", ")}`);
    }
    if (!hasValidPlayStoreUrl(app)) {
      errors.push(`[${app.slug}] Live app needs a Google Play listing URL.`);
    }
    if (!hasValidIcon(app) || !statSync(new URL(app.icon.slice(1), publicDir), { throwIfNoEntry: false })?.isFile()) {
      errors.push(`[${app.slug}] Live app needs an icon file under public/.`);
    }
    if (app.features.filter(({ title, text }) => title.trim() && text.trim() && !isTodoValue(title) && !isTodoValue(text)).length < 3) {
      errors.push(`[${app.slug}] Live app needs at least three complete features.`);
    }
  }
}

if (errors.length > 0) {
  console.error(
    "\n[apps-check] Build failed due to invalid app data in src/data/apps.ts:\n"
  );
  for (const err of errors) {
    console.error(`  ✗ ${err}`);
  }
  process.exit(1);
}

console.log(`[apps-check] Validated ${APPS.length} apps in src/data/apps.ts.`);
