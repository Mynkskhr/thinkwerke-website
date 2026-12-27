---
title: "Vault: four bulletins in one day, 7 October"
kicker: "Pinned incident"
date: "7 October 2026"
order: 2
summary: "HashiCorp published four Vault bulletins on one day. They covered a path to code execution, an access control bypass, a cross namespace policy flaw and certificates issued to unverified identities."
gap: "Vault is where many pipelines get their cloud credentials. An advisory about it is really a question about identities, and the Terraform side of that question is only half answered by anything on record today."
facts:
  - { label: "Bulletins", value: "HCSEC-2026-40, 41, 42 and 43, all published 7 October" }
  - { label: "Affected", value: "Vault Community and Enterprise up to 2.1.1" }
  - { label: "Fixed in", value: "2.1.2, with Enterprise backports to 1.21.12, 1.20.17 and 1.19.23" }
  - { label: "Highest rated", value: "Code execution via restored snapshots, CVSS 8.0, CVE-2026-105816" }
timeline:
  - { when: "7 October", what: "Four Vault bulletins are published together, with fixed versions." }
  - { when: "12 November", what: "Further Vault fixes land in 2.2.2, covering access control bypass and multi factor authentication issues." }
sources:
  - { label: "HCSEC-2026-41 on HashiCorp Discuss", url: "https://discuss.hashicorp.com/t/hcsec-2026-41-vault-vulnerable-to-arbitrary-code-execution-via-plugin-catalog-entries-restored-from-raft-snapshots/77813" }
  - { label: "HashiCorp security bulletins", url: "https://discuss.hashicorp.com/c/security/52" }
  - { label: "Vulners entry for HCSEC-2026-41", url: "https://vulners.com/hashicorp/HASHICORP:HCSEC-2026-41" }
  - { label: "vuln.today: CVE-2026-105816", url: "https://vuln.today/cve/CVE-2026-105816" }
---
## What happened

On 7 October 2026 HashiCorp published four security bulletins for Vault on the same day.

- **HCSEC-2026-41.** Vault did not consistently check that plugin entries pointed at binaries inside the configured plugin directory. A privileged operator who could restore a Raft snapshot, on a setup using Shamir seals with an external plugin directory, could get code to run. Rated 8.0.
- **HCSEC-2026-43.** Inconsistent policy evaluation could let a request get past a deny rule in an access policy. Rated 7.2 by one aggregator.
- **HCSEC-2026-42.** An Enterprise only flaw in the policy cache could resolve policies across namespaces.
- **HCSEC-2026-40.** The default policy for the ACME certificate endpoint could issue certificates to identities that had not been verified.

All affected versions up to 2.1.1. Several more Vault issues were fixed on 12 November in 2.2.2.

This is a vulnerability disclosure, not a breach. Nothing here says anyone was attacked. It is on this site because of what a Vault flaw puts at stake.

## Why this lands on Terraform teams

Many pipelines do not hold cloud keys. They ask Vault for short lived ones, and Terraform then runs with whatever Vault handed over. Vault's access rules are therefore part of the identity boundary around every infrastructure run. A deny rule that can be bypassed, or a policy that leaks across namespaces, is a statement about which identities could see which credentials.

## The question the advisory raises

Reading the bulletins, a platform team has to work out three things:

1. Are we on an affected version, and who has the privileges the code execution path needs?
2. Which pipelines and roles take credentials from this Vault?
3. If a policy was bypassed, which runs may have held credentials they should not have?

Question one is inventory. Questions two and three are about identities and runs, and that is where the record is usually thin.

## What tfledger covers, and what it does not

This is a half answer today, and the site says so.

What it records that helps: which Terraform and provider versions each run used, including a Vault provider if one was installed, and what kind of credential each run held, such as a static key or an assumed role. That lets you list the runs that held long lived credentials, which are the ones to review first if a secret source is in doubt.

What it does not do:

- It does not see Vault. It has no view of the server, its version, its policies or what it issued.
- It cannot say that a particular run received a particular lease. That needs Vault's audit log joined to the run.
- It does not know what a role can reach. That is the job of the identity risk engine planned for 1.2, which joins run records with IAM inventory and scores each identity.

The route from an advisory like this to a ranked list of identities to review runs through that join. It is designed. It is not built, and nothing on this page should be read as if it were.
