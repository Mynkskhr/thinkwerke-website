---
title: tfledger, an execution ledger for Terraform
order: 4
status: shipping
summary: A single file tool that wraps Terraform and records what every run actually used, in a tamper evident ledger, so an upstream incident can be scoped with one query.
proves: Infrastructure as code runs can leave verifiable evidence of what executed, without storing a single secret.
invariant: Every infrastructure run leaves tamper evident evidence.
tags: [Terraform, CycloneDX, Supply chain, Hash chain, Python]
repo: https://github.com/mayanksekhar/tfledger
docs: https://docs.thinkwerke.com/projects/tfledger/
---

## The problem

When an upstream vendor has an incident, the first question is simple: which of our runs used the affected version? Most teams cannot answer it. CI logs expire, lock files change, and nobody wrote down which binary and which provider builds actually ran. Scoping the incident turns into archaeology.

## What it does

tfledger wraps a Terraform run and appends one record to a ledger. Each record holds the facts that matter after the fact:

- the Terraform binary that ran
- provider versions and their hashes
- the state of the lock file
- the backend in use
- the type of credential used

Records are hash chained, so editing an earlier record breaks the chain. The ledger never stores secret values, and it can export CycloneDX evidence for auditors. It is one Python file that uses only the standard library, released under Apache 2.0.

## What it does not claim

tfledger does not prevent attacks, it does not verify signatures yet, and it does not certify that any module is secure. It shortens the time it takes to scope an incident. That is a narrower claim than most security tools make, and it is one the tool can actually keep.

## Status

Release v0.6.0 is signed and public, with a threat model, architecture decision records and a security policy in the repository. It has been validated on GitHub Actions with an S3 backend. GitLab CI and OpenTofu are not tested yet.

The plan is public and runs in order. 0.7 adds schema versioning and a real test suite. 0.8 adds module recording and anchors the head hash. 0.9 proves it on GitLab CI and OpenTofu. 1.0 is "record and attest": a stable, signed release with a ledger format that will not break.

After 1.0, version 1.1 reconciles the ledger with CloudTrail, so what Terraform reported can be checked against what happened in the cloud, and verifies module manifests. Version 1.2 connects tfledger to my [NHI Identity Risk Engine](/work/identity-risk-engine/): each run is a non human identity, and the engine scores which identities matter most when an upstream incident lands. The full plan is in the [docs](https://docs.thinkwerke.com/projects/tfledger/limits-and-roadmap/).

The product story, the two pinned incidents behind it (HashiCorp's CI breach and the Vault advisories), the architecture and the roadmap diagrams live on [tfledger.thinkwerke.com](https://tfledger.thinkwerke.com).
