---
title: Limits and roadmap
description: What tfledger does not claim, what is validated today, and the planned path from 0.6.0 through 1.0 to the identity risk engine link in 1.2.
sidebar:
  order: 2
---

The roadmap is also drawn as diagrams on [tfledger.thinkwerke.com](https://tfledger.thinkwerke.com/roadmap/).

## What tfledger does not claim

- **It does not prevent attacks.** It records what ran. A compromised provider still runs.
- **It does not verify signatures yet.** Recording a hash is not the same as checking it against a signature.
- **It does not certify modules as secure.** Recording that a module was used says nothing about whether the module is safe.
- **It cannot see the cloud side.** It records what Terraform reported, not what the credential then did in the account.

What it does claim is narrow: it shortens the time it takes to scope an incident.

## Validation status

| Environment | Status |
| --- | --- |
| GitHub Actions | Validated |
| S3 backend | Validated |
| GitLab CI | Planned for 0.9 |
| OpenTofu | Planned for 0.9 |

## Roadmap

Versions describe the order of work, not dates. Scope moves between versions only when something below it needs to land first.

### Release 0.6.0, today

Signed release and tag, a threat model, a security policy, architecture decision records, a sample report, pinned CI actions and Dependabot configuration.

### 0.7: a stable foundation

- **Schema versioning.** The ledger carries a version, and hashes carry an algorithm prefix so the algorithm can change later without breaking old ledgers. Room is reserved for run identity, so the later identity export is a format change, not a schema change.
- **Tests and CI.** Unit tests that run against a stub `terraform`, and a CI workflow that runs them.
- **Dependency updates read, not merged blind.** Each Dependabot change is reviewed by reading the diff.

### 0.8: more evidence, anchored

- **Module recording.** The source, version and content hash of every module used, read from the modules manifest.
- **Head hash anchoring and signing.** The latest hash of the chain is stored outside the ledger, which closes the limit described in [How the ledger works](/projects/tfledger/how-it-works/).
- **A frozen command line.** Flags and exit codes are fixed and documented, so pipelines can depend on them.

### 0.9: more places, proven

- **GitLab CI** validated on a real runner.
- **OpenTofu** validated, with a CI job that runs the tests against both `terraform` and `tofu`.
- **Docs, threat model and README** updated for schema versioning, module recording and anchoring.

### 1.0: record and attest

A release candidate, a clean install and verify smoke test, and a signed 1.0 tag. The release goal is a stable tool that records and attests what every Terraform or OpenTofu run used, in a ledger format that will not be broken. It does not verify or block anything yet.

1.0 is ready when:

1. Every item above is done.
2. CI is green on both `terraform` and `tofu`.
3. A ledger written by 0.6 still verifies under the new version.
4. The Limits section of the README lists only limits that are actually true.

### 1.1: reconcile with the cloud

The cloud account is where damage happens, and it is where a ledger on its own is blind. 1.1 is about closing that gap.

- **CloudTrail reconciliation.** Compare what the ledger says ran with what the cloud says happened, matched by the run's session, so a run that did more than Terraform reported becomes visible. This is the headline of 1.1.
- **Module manifest verification.** Check recorded modules against their manifest, which is the first real verification step beyond recording.
- **Identity export.** An export of one record per run that describes the identity behind it, ready for the identity risk engine, with a stable identity key and no secret values.

### 1.2: connect to the identity risk engine

- The [NHI Identity Risk Engine](/identity-risk-engine/) ingests the run records, joins them with IAM inventory through a read only role, and scores each identity and each run.
- Every score keeps the ledger head hash it was computed from, so it traces back to evidence that can be verified.
- The result answers the question an upstream incident really raises: which identities need attention first, and how bad it would be if they leaked. The design is on [From Terraform runs to identity risk](/identity-risk-engine/terraform-runs/).

The engine estimates exposure. It does not prove misuse, which still needs the reconciliation work from 1.1.

### Later, not scheduled

- Matching recorded runs against vulnerability sources such as OSV, GitHub advisories, ENISA and vendor bulletins, as a separate command that reads downloaded data so the core stays offline, with alerts when a past run used an affected version
- An incident mode for faster queries
- Shipping ledgers to S3 with Object Lock
- A package on PyPI

## Planned write ups

A worked demo is planned. A tampered module is pulled into a realistic workflow, inside an isolated lab with an inert simulated payload and canary credentials, and the page shows what the ledger records, what the identity could reach, and how least privilege shrinks the blast radius. It depends on module recording from 0.8.
