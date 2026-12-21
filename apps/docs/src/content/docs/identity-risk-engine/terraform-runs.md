---
title: From Terraform runs to identity risk
description: How the evidence tfledger records about each Terraform run can feed the NHI Identity Risk Engine, and what the combination can and cannot tell you.
sidebar:
  order: 1
---

:::caution[Design, not a shipped feature]
This page describes the planned link between tfledger and the engine. It is scheduled for tfledger 1.2. Nothing here is available today, and details may change as the schema is versioned.
:::

## Why Terraform runs belong in an identity model

Every Terraform run is a non human identity in action. It authenticates with a role or a key, reaches into one or more accounts, and installs third party code from providers and modules that then runs with the same privilege. Upgrading and updating infrastructure is exactly when many such identities are exercised.

The two tools answer different halves of one question.

| Tool | Answers |
| --- | --- |
| tfledger | Which runs used the affected binary, provider or module, and under what kind of credential |
| Identity Risk Engine | Who that identity is, what it can reach, and how risky that is |

Together they answer what an upstream incident actually raises: which credentials need rotating first, and how bad it is if they leaked.

## Evidence mapped to the OWASP NHI Top 10

| Evidence about a run | Related risk | Source |
| --- | --- | --- |
| A static IAM user key was used | NHI7 Long Lived Secrets | tfledger |
| Terraform Cloud token variables or a credentials file were present | NHI2 Secret Leakage, NHI7 | tfledger |
| Root or IAM user used, instead of a web identity from OIDC | NHI4 Insecure Authentication | tfledger |
| A CI identity seen running from a workstation | NHI10 Human Use of NHI | tfledger, needs CI context |
| One role used against non production and production accounts | NHI8 Environment Isolation, NHI9 NHI Reuse | tfledger |
| A third party provider or module ran under that identity | NHI3 Vulnerable Third Party NHI | tfledger |
| An identity absent from the ledger for a long time but still present in IAM | NHI1 Improper Offboarding | engine, needs IAM inventory |
| Effective permissions of the role | NHI5 Overprivileged NHI | engine, from IAM policy analysis |

## How the link is designed

1. **tfledger stays a producer.** It remains a single file, standard library only and offline. It emits one record per run describing the identity, the credential class, the account, the CI context and the hashes of the components used. It never includes secret values.
2. **A stable identity key.** Assumed role session names change on every run, so sessions are normalised to the role. For static keys, a keyed hash lets reuse be correlated without storing the key identifier itself.
3. **The engine is the consumer.** It ingests the records, joins them with IAM inventory through a read only role, and scores each identity and each run. It keeps the ledger head hash it ingested, so every score traces back to evidence that can be verified.
4. **A versioned contract.** A JSON Schema, versioned together with the tfledger schema, lets a Python producer and a Go consumer change independently.

## What the combination does not tell you

The engine estimates exposure. It does not prove that a credential was misused. Showing what actually happened in the cloud needs CloudTrail, which is why [CloudTrail reconciliation](/projects/tfledger/limits-and-roadmap/) comes before the identity link in the tfledger plan.

## Where this feeds the research

Real runs, with real credential classes, give the NHI to Agentic mapping reproducible evidence from the infrastructure lifecycle, not only a taxonomy. That is the artifact side of the planned research paper described on the [engine overview](/identity-risk-engine/).
