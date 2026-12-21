---
title: Limits and roadmap
description: What tfledger does not claim, what is validated and untested today, and the path from v0.6.0 to 1.0 and beyond.
sidebar:
  order: 2
---

## What tfledger does not claim

- **It does not prevent attacks.** It records what ran. A compromised provider still runs.
- **It does not verify signatures yet.** Recording a hash is not the same as checking it against a signature.
- **It does not certify modules as secure.** Recording that a module was used says nothing about whether the module is safe.

What it does claim is narrow: it shortens the time it takes to scope an incident.

## Validation status

| Environment | Status |
| --- | --- |
| GitHub Actions | Validated |
| S3 backend | Validated |
| GitLab CI | Not tested yet |
| OpenTofu | Not tested yet |

## Roadmap

### To 1.0: record and attest

- Schema versioning, so the record format can evolve without breaking old ledgers
- Tests and CI
- Module recording
- Anchoring the head hash outside the ledger, which closes the limit described in [How the ledger works](/projects/tfledger/how-it-works/)
- Validation on GitLab CI and OpenTofu

### After 1.0

- Reconciliation with CloudTrail, to check that what the ledger says ran matches what the cloud provider says happened
- Verification of module manifests
- A link to the identity risk engine, so the blast radius of the non human identity behind each run can be scored

### Version 2: alerts

Matching recorded runs against vulnerability sources such as NVD, GitHub advisories, ENISA and vendor feeds, and raising an alert when a past run used an affected version.

## Planned write ups

A worked demo is planned: a corrupted module is downloaded during a run, and the page will show what the ledger records and how the affected infrastructure is found afterwards.
