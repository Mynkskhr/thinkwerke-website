---
title: "Asking for hardened Falco images"
project: "docker-hardened-images/catalog"
theme: supply-chain
order: 2
summary: "A request for hardened images of falcosidekick, its web interface and falcoctl, with a plan to contribute them one pull request at a time."
refs:
  - { repo: docker-hardened-images/catalog, number: 732, kind: issue, fallback: open }
---
## The gap

Falco raises alerts. Falcosidekick forwards them to chat, ticketing and storage systems. Its web interface shows them, and falcoctl manages Falco's rules and plugins. These are the pieces a team deploys beside Falco, and none had a hardened image in the catalog.

## What I did

I opened issue 732 to request all three images and set out how I would contribute them: one pull request per image. That follows the same split I used for the Kyverno and Trivy images, so each image can be reviewed on its own.

I am waiting for the maintainers to reply before writing anything. A large change that nobody asked for wastes the reviewers' time, so agreement comes first.

## Why it matters

A team that wants to run its detection stack on hardened images should be able to do so end to end, not only for the first component.

## Where it stands

This is a proposal. No code has been written for it yet.
