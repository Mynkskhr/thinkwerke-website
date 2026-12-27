---
title: "HashiCorp's CI was breached on 5 December"
kicker: "Pinned incident"
date: "5 to 15 December 2026"
order: 1
summary: "Two HashiCorp bot accounts pushed secret stealing workflows into a dozen repositories, including the AWS, Google and Azure Terraform providers. Four days after the breach was disclosed, HCP Terraform went offline for six days."
gap: "Nobody could say quickly which of their runs had installed what, or which of their credentials had passed through the affected systems."
facts:
  - { label: "Bulletin", value: "HCSEC-2026-64, published 7 December" }
  - { label: "Repositories hit", value: "At least 12, including Vault, Packer and the AWS, Google and Azure providers" }
  - { label: "HCP Terraform", value: "Suspended 9 December, restored 15 December" }
  - { label: "Customer impact", value: "HashiCorp reported possible misuse of customer API tokens in a small subset of organisations" }
timeline:
  - { when: "5 December", what: "Two HashiCorp bot accounts push branches with workflows built to exfiltrate CI secrets. Researchers place the first activity at 13:59 UTC and the last at 19:54 UTC." }
  - { when: "7 December", what: "HashiCorp publishes bulletin HCSEC-2026-64. Security firms publish their own findings the same day. New releases are restricted while the investigation runs." }
  - { when: "9 December", what: "Unauthorised access is found inside HCP Terraform and the service is suspended." }
  - { when: "15 December", what: "HCP Terraform is restored, reportedly with auto apply switched off." }
sources:
  - { label: "HashiCorp status page", url: "https://status.hashicorp.com/" }
  - { label: "HashiCorp security bulletins", url: "https://discuss.hashicorp.com/c/security/52" }
  - { label: "Orca Security: breach summary and indicators", url: "https://orca.security/resources/blog/hashicorp-github-breach-reportedly-exposes-production-signing-keys-threatening-terraform-and-vault-supply-chain/" }
  - { label: "Kodem Security: what ran in HashiCorp CI", url: "https://www.kodemsecurity.com/resources/hashicorp-ci-breach" }
  - { label: "Scalr: what Terraform users should do", url: "https://scalr.com/learning-center/hashicorp-ci-breach-what-terraform-users-should-do" }
  - { label: "Wikipedia: Terraform, HCP Terraform suspension dates", url: "https://en.wikipedia.org/wiki/Terraform_(software)" }
---
## What happened

On 5 December 2026 two legitimate HashiCorp bot accounts on GitHub were used to push branches containing malicious GitHub Actions workflows and test files. The code was written to read secrets out of automated build and test jobs. At least twelve repositories were touched, among them the Terraform providers for AWS, Google and Azure, and the repositories for Vault and Packer.

HashiCorp's own notice says it detected malicious activity in its internal continuous integration systems and that internal automation credentials were exposed. It disclosed this on 7 December. During the investigation it also found possible malicious use of customer API tokens in a small number of HCP Terraform organisations, and it told those customers.

Two points are still being argued over, and this page keeps them apart. HashiCorp said it was assessing whether credentials used for building, signing and distributing its software were accessed. Independent researchers said run logs show release signing credentials left the CI environment. Treat the second as a researcher claim until HashiCorp's final report says otherwise. Secondary reports of HashiCorp's statements say the open source Terraform command line tool and its published releases were not affected.

## Why this lands on every Terraform team

A Terraform run is more than your code. It downloads a Terraform binary and one or more provider binaries, checks them against signatures, and then runs them with your cloud credentials in hand. The trust in that chain rests on the vendor's build and signing systems. When those systems are in doubt, so is every run that used their output.

Teams that ran on HCP Terraform had a second exposure. The service holds state, variables and API tokens for their organisations, and for six days it was simply off.

## The question nobody could answer fast

After a disclosure like this, security teams ask the same things:

1. Between these dates, which of our pipelines installed which Terraform and provider builds, from where?
2. Which of those runs held which kind of credential, and in which account?
3. Which tokens do we rotate first?

The honest answer in many organisations is to open CI logs, many already expired, and compare them with a lock file that may have changed since. That is a reconstruction. It takes days and ends in "probably".

## What a ledger changes

tfledger writes one record at the time of each run. For this incident the useful fields are:

| Recorded at run time | What it answers |
| --- | --- |
| Terraform binary that actually ran | Which executable, not which one the pipeline meant to run |
| Provider versions and hashes | Which provider build was installed, so a re published version can be told from the original |
| Lock file state | Whether providers were pinned, and whether the lock changed |
| Credential type | Static key, role, or a Terraform Cloud token, never the secret |
| Backend | Where state was read and written, so where to look next |

With those, question one becomes a query that takes minutes, and question three has a starting order: runs that held a long lived key or a Terraform Cloud token come first.

## What tfledger would not have done

This is the part that matters for trust.

- **It would not have stopped anything.** It records. A compromised provider still runs.
- **It does not verify signatures yet.** It records a hash. Checking that hash against a signature is not built.
- **It does not see runs that execute remotely.** tfledger wraps the command line where it is invoked. A run executed on HCP Terraform's own workers is outside it.
- **It cannot show what an attacker did inside HCP Terraform.** That evidence belongs to the vendor.
- **It does not see the cloud account.** It records what Terraform reported, not what the credential did next. CloudTrail reconciliation is planned for 1.1 for exactly this reason.

The gap it fills is narrow and real: your own side of the record, written at the time, so that you are not rebuilding it from expired logs during an incident.
