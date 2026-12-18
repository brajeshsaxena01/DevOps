/**
 * Public address of the site. Netlify sets URL during its builds, so this is
 * right without configuration; NEXT_PUBLIC_SITE_URL overrides it.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  process.env.URL ??
  "http://localhost:3000"
).replace(/\/$/, "");
