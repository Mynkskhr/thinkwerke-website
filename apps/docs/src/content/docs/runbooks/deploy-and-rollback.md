---
title: Deploy and roll back the sites
description: How the three Thinkwerke sites are built, deployed and rolled back.
---

## Normal deploy

A push to `main` runs the CI workflow:

1. Secret scan of the full git history with gitleaks.
2. `npm ci` from the lockfile.
3. `npm audit --omit=dev --audit-level=high`. A high or critical finding fails the build.
4. CycloneDX SBOM generated into the main site.
5. All three sites built, each with a per page hash based CSP.
6. Text checks (no en or em dashes and no unfinished placeholders in published pages).
7. Every page loaded in headless Chromium; any CSP violation fails the build.
8. Each `dist` folder deployed to its Cloudflare Pages project. The AWS site deploys only when the repository variable `DEPLOY_AWS_SITE` is `true`.

Pull requests run steps 1 to 7 without deploying. A weekly scheduled run rebuilds the site so the public record stays current.

## Local build

```bash
npm ci
npm run build
```

Set `TW_OFFLINE=1` to skip the GitHub API calls for the public record during local builds.

## Verify a deploy

```bash
curl -sI https://thinkwerke.com | grep -iE 'strict-transport|content-security|x-frame'
curl -s https://thinkwerke.com/.well-known/security.txt
curl -s https://thinkwerke.com/sbom.cdx.json | head -c 300
```

## Roll back

Cloudflare Pages keeps every deployment. In the dashboard, open the Pages project, go to **Deployments**, pick the last good deployment and choose **Rollback**. Then revert the bad commit on `main` so the next build does not redeploy it.

## Rotate the deploy token

1. Create a new Cloudflare API token with only **Account, Cloudflare Pages, Edit**.
2. Replace the `CLOUDFLARE_API_TOKEN` repository secret.
3. Delete the old token in Cloudflare.
4. Re run the latest workflow to confirm deploys still work.
