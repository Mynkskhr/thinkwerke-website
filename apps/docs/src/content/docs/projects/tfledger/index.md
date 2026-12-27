---
title: tfledger
description: An execution ledger that records what every Terraform run actually used, so an upstream incident can be scoped with one query.
sidebar:
  label: Overview
  order: 0
---

:::note[Status]
Release v0.6.0, signed. Pre 1.0, so expect change. Validated on GitHub Actions with an S3 backend. GitLab CI and OpenTofu are not tested yet.
:::

Source and releases: [github.com/mayanksekhar/tfledger](https://github.com/mayanksekhar/tfledger). Usage instructions live in the repository README so they stay in step with each release. These pages explain the design and its limits.

## The question it answers

When an upstream vendor has an incident, someone asks: which of our runs used the affected version?

Without records, answering means digging through expired CI logs and guessing what the lock file said on a given day. With tfledger, it is one query against a ledger written at the time of each run.

## What it is

A single Python file, standard library only, released under Apache 2.0. It wraps a Terraform run and appends one record to a ledger. The ledger is tamper evident and never contains secret values.

## What each record holds

| Field | Why it matters after an incident |
| --- | --- |
| Terraform binary | Which executable actually ran, not which one the pipeline intended to run |
| Provider versions and hashes | Which provider builds were installed, so a re published version can be told apart from the original |
| Lock file state | Whether providers were pinned, and whether the lock file changed |
| Backend | Where state was read and written |
| Credential type | What kind of identity ran it. The kind, never the secret |

## What you can do with it

- **Scope an incident.** Find every run that used an affected binary or provider build, and see which backend and credential type each one touched.
- **Produce evidence.** Export CycloneDX documents for auditors, generated from recorded facts rather than written afterwards.
- **Detect edits to the record.** The hash chain shows if earlier records were altered. See [How the ledger works](/projects/tfledger/how-it-works/) for what that does and does not protect against.

## What to read next

- [How the ledger works](/projects/tfledger/how-it-works/): records, the hash chain, and a worked incident query in prose.
- [Limits and roadmap](/projects/tfledger/limits-and-roadmap/): what it does not claim, and the path to 1.0.
- [From Terraform runs to identity risk](/identity-risk-engine/terraform-runs/): the planned link to the NHI Identity Risk Engine.
- The repository also carries a threat model, architecture decision records and a SECURITY.md.

The project write up on the main site is at [thinkwerke.com/work/tfledger](https://thinkwerke.com/work/tfledger/). The product story, pinned incidents, architecture and roadmap diagrams are at [tfledger.thinkwerke.com](https://tfledger.thinkwerke.com).
