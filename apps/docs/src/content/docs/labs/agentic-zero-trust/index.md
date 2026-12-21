---
title: Agentic zero trust lab
description: A lab series that puts a deterministic tool gateway between an AI agent and everything it can touch.
sidebar:
  order: 0
  label: Overview
---

:::note[Status]
In progress. Part 1 (mutual TLS) is being written up now.
:::

## Goal

An AI agent that can call tools, where the model is treated as untrusted and every call is authenticated, scoped, decided by policy in code and logged.

## Architecture

```text
 agent client  ──mTLS──▶  tool gateway  ──▶  tools / data
 (untrusted)               │  policy as code
                           │  token exchange (RFC 8693)
                           ▼
                      evidence log
```

## Parts

1. **Mutual TLS with step ca.** The agent client and the tool gateway authenticate each other with short lived certificates.
2. **Token exchange with Keycloak.** The gateway swaps the caller's token for a narrowly scoped one that carries both the user and the agent identity (RFC 8693).
3. **Policy at the gateway.** Deny by default decisions in code, with every decision written to an evidence log.
4. **Attack it.** Prompt injection, credential replay and scope escalation attempts, and what the gateway does with each.

## Related

- [Project write up on thinkwerke.com](https://thinkwerke.com/work/agentic-zero-trust/)
- [NHI Identity Risk Engine](/identity-risk-engine/), which scores risk for non human and agent identities
