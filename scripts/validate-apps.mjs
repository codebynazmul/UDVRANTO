import { APPS, PRIVACY_BASE_URL } from "../src/data/apps.ts";

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TODO_RE = /\btodo\b/i;

function collectTodoPaths(value, path, out) {
  if (typeof value === "string") {
    if (TODO_RE.test(value)) {
      out.push(`${path} = ${JSON.stringify(value)}`);
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => collectTodoPaths(item, `${path}[${index}]`, out));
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
      errors.push(
        `[${app.slug}] Live app cannot contain TODO placeholders:\n    - ${todoHits.join("\n    - ")}`
      );
    }

    if (!app.playStoreUrl || !app.playStoreUrl.startsWith("https://")) {
      errors.push(
        `[${app.slug}] Live app must have a valid https:// playStoreUrl.`
      );
    }

    if (!app.icon || (!app.icon.startsWith("/") && !app.icon.startsWith("https://"))) {
      errors.push(
        `[${app.slug}] Live app must have a valid icon path.`
      );
    }

    if (!Array.isArray(app.features) || app.features.length < 3) {
      errors.push(
        `[${app.slug}] Live app must list at least 3 confirmed features.`
      );
    }
  }
}

if (errors.length > 0) {
  console.error("\n[apps-check] Build failed due to invalid app data in src/data/apps.ts:\n");
  for (const err of errors) {
    console.error(`  ✗ ${err}`);
  }
  console.error(
    "\nFix the issues above (or set status to \"in-development\" / \"coming-soon\" until confirmed) before building for production.\n"
  );
  process.exit(1);
}

console.log(`[apps-check] Validated ${APPS.length} apps in src/data/apps.ts.`);
