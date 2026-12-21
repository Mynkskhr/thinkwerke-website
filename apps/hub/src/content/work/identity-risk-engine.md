---
title: NHI Identity Risk Engine
order: 5
status: building
summary: A Go service that scores risk for human identities, non human identities and AI agents, shipped through a signed, SBOM gated pipeline.
proves: Identity risk can be scored from evidence, and the scorer can be held to the supply chain standard it asks of everyone else.
invariant: Identity risk is measured, not assumed.
tags: [Go, OWASP NHI Top 10, OWASP Agentic Top 10, Cosign, CycloneDX, Grype, Trivy]
repo: https://gitlab.com/mayanksekhar/identity-risk-engine
docs: https://docs.thinkwerke.com/identity-risk-engine/
---

## The problem

Most breaches that matter now involve an identity, and most identities are not people. Service accounts, API keys, CI roles, workloads and now AI agents all act with real privilege, and almost nobody can say which of them is the riskiest, or what it could reach if it leaked. Risk that is not measured gets managed by guesswork.

## What it does

The engine scores risk across three kinds of identity: people, non human identities and AI agents. The point of one engine for all three is that an agent acts through non human identities on behalf of a person, so their risks are connected and a score for one that ignores the others is incomplete.

## Held to its own standard

A tool that judges other people's supply chain should survive its own. The engine ships through a staged pipeline that generates an SBOM, scans it, gates on the result, signs the artifact with Cosign using keyless OIDC, and attests the build.

That pipeline earned its place. A scan found 81 vulnerabilities in the engine's own container, traced to a base image referenced by a floating tag. Pinning the base image brought High and Critical findings to zero, confirmed independently by Grype and Trivy. The incident, an RFC and a threat model are written up in the repository.

## Research

The engine is the base for a research paper with artifacts: a mapping between the OWASP Non Human Identity Top 10 and the OWASP Agentic Top 10, started as a cross reference discussion on OWASP issue 43. The question it asks is which classic NHI failures become worse, or new, once an agent holds the credential.

## Next: Terraform runs as identities

Every Terraform run is a non human identity in action. [tfledger](/work/tfledger/) records what each run used and which kind of credential it ran under, and the plan is to feed that evidence to the engine, so the answer to "which runs were affected" can become "which identities, and how bad is it". The design is in the [docs](https://docs.thinkwerke.com/identity-risk-engine/terraform-runs/). It is planned for tfledger 1.2 and is not shipped yet.
