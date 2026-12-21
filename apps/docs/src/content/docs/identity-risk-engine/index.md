---
title: NHI Identity Risk Engine
description: A Go service that scores risk for human identities, non human identities and AI agents, built and shipped to the supply chain standard it asks of others.
sidebar:
  label: Overview
  order: 0
---

:::note[Status]
In progress. The service and its pipeline are built. The research paper and the tfledger link are the current work.
:::

Source: [gitlab.com/mayanksekhar/identity-risk-engine](https://gitlab.com/mayanksekhar/identity-risk-engine). The project write up on the main site is at [thinkwerke.com/work/identity-risk-engine](https://thinkwerke.com/work/identity-risk-engine/).

## Why one engine for three kinds of identity

| Identity | Examples | Why it is in scope |
| --- | --- | --- |
| Human | Engineers, administrators, contractors | Still the source of intent and of approvals |
| Non human | Service accounts, API keys, CI roles, workloads | The majority of identities, and usually the least reviewed |
| AI agent | Assistants and automations that call tools | They act with delegated authority, through non human identities |

An agent does not hold power of its own. It borrows it, through a token or a role that a person or a pipeline issued. Scoring the three separately hides the chain that matters: who delegated what, to which agent, through which credential.

## Built to its own standard

The engine ships through a pipeline whose stages are generate an SBOM, scan, gate, sign and attest. Artifacts are signed with Cosign using keyless OIDC, so there is no long lived signing key to steal.

### The 81 vulnerability incident

An early scan reported 81 vulnerabilities in the container. The cause was not the application code. The base image was referenced by a floating tag, so the same build instructions pulled different contents over time.

1. The floating tag was replaced with a pinned reference.
2. High and Critical findings dropped to zero.
3. The result was confirmed by two independent scanners, Grype and Trivy, so one tool's blind spot could not hide a finding.
4. The incident, an RFC for the change and a threat model were written down in the repository.

The lesson is the same one the rest of this site is built on: evidence is a product of the pipeline, not something assembled afterwards.

## Research: NHI Top 10 meets Agentic Top 10

The engine is the practical base for a research paper with artifacts. It maps the OWASP Non Human Identity Top 10 onto the OWASP Agentic Top 10, started as a cross reference discussion on OWASP issue 43. The central question is which classic non human identity failures become worse, or new, once an AI agent is the one holding the credential.

## Where to go next

- [From Terraform runs to identity risk](/identity-risk-engine/terraform-runs/): how tfledger evidence can feed the engine.
- [tfledger limits and roadmap](/projects/tfledger/limits-and-roadmap/): where that link sits in the release plan.
- [Agentic zero trust lab](/labs/agentic-zero-trust/): the identity and delegation model for agents that this engine is meant to measure.
