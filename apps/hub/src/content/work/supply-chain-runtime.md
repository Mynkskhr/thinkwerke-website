---
title: Supply chain and runtime, upstream
order: 3
status: shipping
summary: Detection rules and fixes contributed to CNCF Falco, and hardened container images for the wider community.
proves: The work survives review by maintainers who owe me nothing.
invariant: Controls produce evidence by default.
tags: [Falco, Runtime detection, Distroless, Java 25, Container hardening]
repo: https://github.com/mayanksekhar/oss-contributions
---

## Why upstream

Fixing a rule in my own fork helps one environment. Fixing it upstream helps everyone running Falco, and the change has to pass review by people who know the code better than I do. That review is the point.

## Merged so far

- **falcosecurity/rules #374.** A stable rule produced false positives on systemd hosts. The fix matches on the resolved binary path instead. Tracked for Falco 0.45.0.
- **falcosecurity/prempti #60.** Second merged contribution, following work on metadata service and IOC detection for WebFetch.

## In progress

- A distroless Azul Zulu Java 25 image, built for the people requesting one in the community.
- Kyverno plugin and Trivy images for the Docker Hardened Images catalog.

The current status of each item is on the [public record](/#record), read from GitHub at build time.
