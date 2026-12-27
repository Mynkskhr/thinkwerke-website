---
title: "Record first, enforce later"
order: 2
summary: "Why version 1.0 will not block anything, and why that is a feature."
---
The obvious product is a gate. Scan every module, block the bad ones, send an alert. It demos well and it is a trap.

A gate makes a promise: what passed is safe. To keep that promise you need a complete and current picture of what is bad, and nobody has one. The provider builds that hurt people are, by definition, the ones nobody had flagged yet. A gate that says "clean" on the day of a novel attack is worse than no gate, because people stop looking.

A record makes a smaller and truer promise: this is what ran. It is useful on the day of a novel attack precisely because it does not need to know the attack exists. When the advisory arrives, you ask the ledger.

So the plan for 1.0 is to record and attest, and the release notes will say that it does not verify or block anything. I agreed with myself early not to claim that tfledger makes modules secure. Recording that a module was used says nothing about whether the module is safe, and a product built on blurring those two sentences would eventually be caught out by the first real incident.

Alerting comes later, as a separate command that reads vulnerability data and compares it with past runs. It sits on top of the ledger instead of inside it, so the core stays offline and small.
