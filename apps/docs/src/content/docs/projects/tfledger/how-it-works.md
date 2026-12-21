---
title: How the ledger works
description: What tfledger records for each run, how the hash chain makes edits visible, and what the chain cannot protect against.
sidebar:
  order: 1
---

## One run, one record

tfledger wraps the normal Terraform command. When a run happens, it appends a single record to the ledger with the facts listed on the [overview](/projects/tfledger/). It records what was used. It does not change what Terraform does.

## The hash chain

Each record includes the hash of the record before it. That makes the ledger a chain: change any earlier record and every hash after it stops matching, so the edit is visible to anyone who re checks the chain.

```text
record 1 ──hash──▶ record 2 ──hash──▶ record 3 ──hash──▶ head
```

### What the chain gives you

- Editing a past record, or deleting one from the middle, is detectable.
- The order of runs is fixed by the chain, not by a timestamp someone can rewrite.

### What the chain does not give you

A hash chain on its own cannot show that the whole ledger was replaced by a new, internally consistent chain. Someone who can rewrite the entire file can recompute every hash. The fix is to store the latest hash, the head, somewhere the attacker cannot reach, and compare against it later. Anchoring the head hash is on the roadmap for 1.0, and until then this limit applies.

## No secrets, by design

The ledger records the type of credential used, never its value. That is what makes it safe to keep, export and share with auditors. A ledger that held secrets would itself become the most valuable target in the pipeline.

## One file, standard library only

tfledger is a single Python file with no third party dependencies. The consequence is that there is no dependency tree to trust inside a tool whose job is to record supply chain facts, and the whole program can be read in one sitting.

## A worked incident query, in prose

Suppose a provider publishes an advisory: version X of a provider, with a specific build hash, was compromised.

1. Search the ledger for records where the provider version and hash match the advisory.
2. The result is the list of runs that actually installed that build, with the time of each run, the backend it used and the type of credential it ran under.
3. From the credential type and backend you know where to look first: which state files were written, and which identities need to be rotated or reviewed.
4. Export the result as CycloneDX evidence for the incident record.

That is the whole value: step 1 takes minutes because the facts were written down when the run happened, not reconstructed afterwards.

## Where to go from here

[Limits and roadmap](/projects/tfledger/limits-and-roadmap/) lists what tfledger does not claim and what is planned.
