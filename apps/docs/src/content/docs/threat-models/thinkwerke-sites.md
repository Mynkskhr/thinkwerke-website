---
title: Threat model for the Thinkwerke sites
description: Assets, trust boundaries, threats and controls for thinkwerke.com, docs.thinkwerke.com and aws.thinkwerke.com.
---

**Last reviewed:** 2026-12-19

A security engineer's own website is a reasonable target, and a cheap one to get wrong. This is the threat model for it.

## Assets

| Asset | Why it matters |
| --- | --- |
| Domain and DNS | Whoever controls DNS controls every site and can issue certificates |
| Source repository | Every published page comes from it |
| CI pipeline and its deploy token | Can publish anything to production |
| Published content | Reputation: a defaced or malicious page is public |
| Visitors | Must not be served script that is not mine |

## Trust boundaries

```text
author laptop ─▶ git host ─▶ CI runner ─▶ Cloudflare Pages ─▶ visitor
                    ▲             ▲
             npm registry   GitHub Actions marketplace
```

## Threats and controls

| Threat | Control |
| --- | --- |
| DNS hijack through registrar or DNS account takeover | Hardware key MFA on registrar and Cloudflare accounts, DNSSEC, registrar lock |
| Certificate mis issuance for the domain | CAA records limiting which CAs may issue |
| Malicious or compromised npm dependency | Lockfile with `npm ci`, `npm audit` gate on high and critical, CycloneDX SBOM published per build, Dependabot updates reviewed before merge |
| Compromised third party GitHub Action | Actions pinned to full commit SHAs, minimal `permissions` per job |
| Leaked CI deploy token | Cloudflare token scoped to Pages edit on one account only, stored as a CI secret, rotated on any suspicion |
| Secret committed to the repository | Secret scanning in CI on every push |
| Injected script in a page | Hash based CSP for scripts, no third party scripts, `object-src 'none'` ([ADR 0002](/decisions/0002-content-security-policy/)) |
| Clickjacking | `frame-ancestors 'none'` and `X-Frame-Options: DENY` |
| Visitor tracking | No analytics, no third party requests, self hosted fonts |

## Out of scope

Availability attacks are left to Cloudflare's default edge protection. There is no user data, login or form to protect.

## Reporting a vulnerability

Email **Thinkwerke@tutamail.com** with the affected URL and steps to reproduce. Expect a reply within a week. Please do not run automated scanners at volume against the sites. The machine readable contact is at [/.well-known/security.txt](https://thinkwerke.com/.well-known/security.txt).
