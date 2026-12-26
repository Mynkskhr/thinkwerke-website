---
title: "Blocking an AI agent from fetching cloud credentials"
project: "falcosecurity/prempti"
theme: ai-security
order: 1
summary: "Prempti guards what AI coding agents are allowed to do. I added a URL field and default rules that stop an agent fetching cloud metadata addresses or malware hosting sites."
refs:
  - { repo: falcosecurity/prempti, number: 49, kind: issue, fallback: closed }
  - { repo: falcosecurity/prempti, number: 60, kind: pull, fallback: merged }
---
## The gap

Prempti sits between an AI coding agent and the machine it works on. Each time the agent wants to run a tool, a rule can allow it, ask a person, or deny it.

The agent can use a tool called WebFetch to read a web page. Until now the rules could see that WebFetch was being used, but not which address it was reaching for. That matters because of one address in particular. On a cloud machine, `169.254.169.254` is the instance metadata service. It can return temporary credentials for the role the machine runs as. An agent that is tricked by hidden instructions in a web page or a document could be steered into fetching it.

## What I changed

I opened an issue first and agreed the approach with the maintainers, then wrote the change in pull request 60.

1. A new field, `tool.input_url`, which carries the address from a WebFetch call so rules can match on it.
2. A default rule that **denies** WebFetch to cloud metadata endpoints.
3. A default rule that **asks a person first** when WebFetch targets a known malware hosting or indicator of compromise domain.

Denying is right for the first rule because an agent has no legitimate reason to read a machine's credentials. Asking is right for the second because some of those domains also host harmless files, so a person should decide.

## Why it matters

Prompt injection is when text an agent reads is treated as an instruction. You cannot reliably stop an agent from being misled, so the safer move is to limit what a misled agent can do. This puts a hard stop in front of the worst outcome, theft of cloud credentials.

## Where it stands

The pull request was approved by the maintainer and merged. The live state is shown in the panel on this page.
