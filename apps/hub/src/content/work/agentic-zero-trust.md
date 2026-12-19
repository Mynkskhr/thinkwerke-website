---
title: Agentic zero trust lab
order: 1
status: building
summary: Identity, delegation and policy for AI agents, enforced by a deterministic tool gateway instead of by the model.
proves: Agent identity, delegation and blast radius can be enforced without trusting the LLM.
invariant: Every identity is short lived, and enforcement lives outside the model.
tags: [mTLS, step ca, Keycloak, RFC 8693, OWASP NHI, OWASP Agentic Top 10]
docs: https://docs.thinkwerke.com/labs/agentic-zero-trust/
---

## The problem

An AI agent that can call tools is a new kind of non human identity. It acts on behalf of a user, it can be steered by any text it reads, and in most deployments it holds long lived credentials with far more reach than the task in front of it needs. A prompt telling the model to behave is not a control.

## Threat model and blast radius

The agent is treated as untrusted. The questions the lab answers:

- If the model is fully hijacked through prompt injection, what can it reach?
- Can a tool tell which human the agent is acting for, and with what scope?
- Can a stolen agent credential be replayed somewhere else, or after the task ends?

## Design

The agent never talks to tools directly. Every call goes through a **tool gateway** that the model cannot influence:

1. The agent client and the gateway authenticate each other with **mutual TLS**, using short lived certificates issued by **step ca**.
2. The gateway exchanges the caller's token for a narrowly scoped, short lived one using **OAuth 2.0 Token Exchange (RFC 8693)** with **Keycloak**, so each downstream call carries both the user and the agent identity.
3. Policy is evaluated in code at the gateway, deny by default, and every decision is written to an evidence log.

## Status

mTLS between the agent client and the tool gateway is the current milestone. Token exchange is next.

## Related work

This lab pairs with **identity risk engine**, which scores risk for non human and agent identities, and with the OWASP discussion cross referencing the Non Human Identity Top 10 and the Agentic Top 10. Both feed a planned research paper with artifacts.
