---
title: "tfledger: a record of what each Terraform run changed"
project: "mayanksekhar/tfledger"
theme: own
order: 1
summary: "A ledger of Terraform and OpenTofu runs, so a team can answer who changed what, when and under which approval. Licensed Apache 2.0, with signed releases."
status: maintained
links:
  - { label: "Repository", url: "https://github.com/mayanksekhar/tfledger" }
  - { label: "Product notes and pinned incidents", url: "https://tfledger.thinkwerke.com" }
  - { label: "Documentation", url: "https://docs.thinkwerke.com/projects/tfledger/" }
---
## The gap

Terraform changes real infrastructure. After a run, most teams can see the plan in a build log that disappears, and the code in version control, but not a durable record that ties the two together.

## What it does

tfledger writes a record of each run: what was planned, what was applied and by whom. The aim is evidence you can show an auditor and use after an incident.

It is released under Apache 2.0 and its releases are signed, so you can check that what you downloaded is what I published.

## How it connects

Its records are one input to the Identity Risk Engine, which looks at the non human identities that infrastructure code creates.

## Where it stands

Maintained. The roadmap and what each version adds is on the documentation site.
