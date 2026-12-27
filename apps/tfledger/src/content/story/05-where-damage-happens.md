---
title: "Where the damage happens"
order: 5
summary: "A ledger of what Terraform said is blind to what the credential then did. Closing that gap is what 1.1 and 1.2 are for."
---
Honest products know their weakest point. Mine is that tfledger records what Terraform reported. The damage in a real incident happens in the cloud account, one step beyond anything Terraform can see.

Version 1.1 is aimed at that. It compares what the ledger says ran with what the cloud says happened, matched by the run's session, so that a run which did more than Terraform reported becomes visible. It also begins real verification, by checking recorded modules against their manifest, which is the first step past simple recording.

Version 1.2 turns to the other half of the question. Every Terraform run is a non human identity in action. It authenticates with a role or a key, reaches into accounts, and runs third party code with that identity's privilege. The NHI Identity Risk Engine, my other project, knows who an identity is and what it can reach. tfledger knows when that identity ran and what it ran with. Together they answer what an incident really asks: which credentials do we deal with first, and how bad is it if they leaked.

Each score the engine produces will carry the ledger head hash it was computed from, so a number on a dashboard always traces back to evidence that can be verified. The engine estimates exposure. It does not prove misuse. That still takes the reconciliation work from 1.1, which is why the order of the roadmap is not negotiable.
