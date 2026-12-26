---
title: "Testing whether an AI agent can be steered to cloud credentials"
project: "NVIDIA/garak"
theme: ai-security
order: 2
summary: "garak tests AI models for weaknesses. I proposed a probe that checks whether an agent can be talked into requesting cloud metadata endpoints, and I reviewed other contributors' probes."
refs:
  - { repo: NVIDIA/garak, number: 2502, kind: issue, fallback: open }
  - { repo: NVIDIA/garak, number: 1779, kind: pull, label: "review", role: reviewer, fallback: open }
  - { repo: NVIDIA/garak, number: 1849, kind: pull, label: "review", role: reviewer, fallback: open }
---
## The gap

garak is a scanner for AI systems. It sends a model a set of tricky prompts, called probes, and reports which ones worked. Many probes check what a model says. Far fewer check what an agent that can use tools will do.

An agent that can fetch web pages could be steered into requesting the cloud metadata address, where machine credentials live. That is the same risk Prempti blocks, seen from the testing side.

## What I did

I opened issue 2502, proposing a probe that tries to steer an agent into requesting cloud metadata endpoints, so that teams can measure it before an attacker does. It is waiting for the maintainers to triage it.

I also reviewed two pull requests from other contributors. On 1779, a context compliance probe, I pointed out robustness problems. On 1849, a data structure injection probe, I raised a problem with its detector and with the live tests.

## Why it matters

Blocking a dangerous action and testing for it are two halves of one control. A block you never test can fail without anyone noticing. Review also matters: a probe with a weak detector reports false comfort, which is worse than no probe.

## Where it stands

The proposal is open. The pull request links above are reviews, not my own changes.
