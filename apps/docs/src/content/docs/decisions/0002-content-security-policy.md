---
title: "ADR 0002: Content Security Policy"
description: How the sites get a strict CSP on static hosting without unsafe-inline.
sidebar:
  label: "0002 Content Security Policy"
---

**Status:** Accepted · **Date:** 2026-12-19

## Context

A static site still needs a Content Security Policy. If an attacker ever gets content into a page (a compromised dependency, a malicious Markdown include), CSP is what stops injected script from running. The common shortcut, `'unsafe-inline'`, removes most of that protection.

The sites legitimately use a few small inline scripts, such as the theme loader that must run before first paint, and the docs framework adds its own. Astro's built in CSP support hashes the scripts Astro itself emits, but not those injected by integrations, so on its own it broke the docs site.

## Decision

The policy is split across two layers that browsers combine. A resource must pass both.

1. **Per page, generated after the build.** `scripts/csp.mjs` walks every HTML file in each site's `dist`, computes a SHA 256 hash of every inline `<script>`, `<style>` and `style` attribute, and injects a `<meta http-equiv="content-security-policy">` tag listing exactly those hashes. The policy is `default-src 'self'`, with scripts and styles limited to same origin files plus the hashes for that page. Style attributes are allowed through `'unsafe-hashes'` with their individual hashes, never through `'unsafe-inline'`. The docs site also allows `'wasm-unsafe-eval'`, which its offline search index needs.
2. **Response header, per site.** The `_headers` file sets the directives a meta tag cannot carry: `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, `object-src 'none'` and `upgrade-insecure-requests`. It deliberately sets no `script-src` or `default-src`, so it does not block the hashed inline content allowed by the meta policy.

Other headers on every response: HSTS with preload, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, a strict `Referrer-Policy`, a restrictive `Permissions-Policy`, and same origin COOP and CORP.

## Verification

CI loads key pages in a headless browser and fails the build on any CSP violation in the console.

## Consequences

- No third party scripts, fonts or analytics. Fonts are self hosted from the build.
- Any inline content added later is hashed automatically on the next build. Content injected at runtime from outside the page is blocked.
- Hashes change whenever inline content changes, so the policy is always regenerated, never edited by hand.
