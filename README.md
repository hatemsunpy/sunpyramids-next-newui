# sunpyramids-Next

Next.js migration for Sun Pyramids Tours.

## Deployment boundary

- `https://sunpyramidstours.com` is still the legacy **Nuxt** production build.
- Next.js changes are visible only in this repo and the staging preview: `https://sunpyramids-next.vercel.app`.
- Current verified local preview: `http://localhost:3003`.
- `http://localhost:3000` is a stale old dev process — do not use for validation.
- See `docs/next-migration/deployment-boundary.md` for the full rule.

## Dashboard redirects

Publish the enabled rules from **Dashboard → Redirect Rules → Push to GitHub**.
In the Next.js deployment, set the server environment variables to read that publication.

| Variable | Value |
| --- | --- |
| `DASHBOARD_REDIRECTS_REPOSITORY` | The `owner/repo` selected for the Dashboard publication. |
| `DASHBOARD_REDIRECTS_REF` | The branch where the Dashboard publishes. Omit to read the repository's default branch. |
| `DASHBOARD_REDIRECTS_PATH` | The published file path. Defaults to `redirect-rules.js`. |
| `DASHBOARD_REDIRECTS_TOKEN` | Required for a private repository. Use a token limited to **Contents: read** for the selected repository. |

Set the repository before deploying this change. The Laravel Dashboard owns the
rules and GitHub carries its published export. Next.js reads the export at
runtime, so subsequent Dashboard publishes take effect after refresh without
deploying Next.js again. A warm server process checks for updates on its first
eligible request after 60 seconds. If a refresh fails, it retries after 15 seconds
and can use the last valid export for up to ten minutes. A missing configuration
or an unavailable or expired export passes requests through to ordinary routing.

Published rules run before URL cleanup. Rules with a query match that query
before a path-only rule is considered. HTTP 404 and 410 are returned as status
responses. Redirects use the published destination and status. API, account,
checkout, payment, sitemap, and framework routes stay on ordinary routing.
