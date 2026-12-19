# thinkwerke

Source for three sites that share one design system:

| Site | App | Built with |
| --- | --- | --- |
| [thinkwerke.com](https://thinkwerke.com) | `apps/hub` | Astro |
| [docs.thinkwerke.com](https://docs.thinkwerke.com) | `apps/docs` | Astro Starlight |
| [aws.thinkwerke.com](https://aws.thinkwerke.com) | `apps/aws` | Astro |

Shared tokens, fonts, header and footer live in `packages/brand`.

## Work locally

```bash
npm ci
npm run dev:hub      # or dev:docs, dev:aws
TW_OFFLINE=1 npm run build
npm run check:text
CHROME_PATH=/usr/bin/google-chrome npm run check:csp
```

## Writing

- Project write ups: `apps/hub/src/content/work/*.md`
- Public record entries: `apps/hub/src/data/contributions.ts`
- Docs pages: `apps/docs/src/content/docs/**`
- AWS articles: `apps/aws/src/content/articles/*.md`

Set `draft: true` in frontmatter to keep a page out of production. Published pages must not contain `TODO` or en or em dashes; CI fails if they do.

## Security

Every build scans for secrets, blocks on high and critical dependency findings, publishes a CycloneDX SBOM at `/sbom.cdx.json`, generates a per page hash based Content Security Policy, and fails on any CSP violation in a headless browser. See the [threat model](https://docs.thinkwerke.com/threat-models/thinkwerke-sites/) and [ADR 0002](https://docs.thinkwerke.com/decisions/0002-content-security-policy/).

Report vulnerabilities to Thinkwerke@tutamail.com.
