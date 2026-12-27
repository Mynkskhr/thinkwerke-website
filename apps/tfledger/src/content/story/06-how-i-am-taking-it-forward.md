---
title: "How I am taking it forward"
order: 6
summary: "Staying small on purpose, widening what is proven, and letting each release earn the next."
---
The roadmap is ordered by what has to be true before the next thing is worth doing, not by dates.

First a stable foundation: versioned schema, tests that run against a stub of the real command, and a CI workflow that runs them. Next more evidence, anchored: module recording and the head hash stored outside the ledger. Then more places, proven: GitLab CI and OpenTofu validated on real runners, not assumed. Only then does 1.0 mean something. Then reconciliation with the cloud, then the identity link.

Validation is the part I am strictest about. Today tfledger is proven on GitHub Actions with an S3 backend. It says so on every page, and it will keep saying so until another environment has genuinely run.

I am also changing who does the work. Two DevOps engineers with Terraform experience are joining the project, which adds people who will use it the way the target reader does. The work is divided by area: tests and CI, then OpenTofu validation; GitLab CI validation, then module recording; and I take schema versioning and head anchoring, because those decisions shape everything else.

One more piece is planned, and it will be a write up more than a feature: a realistic demo in an isolated lab, where a tampered module is pulled into a normal workflow, with an inert payload and canary credentials. It will show what the ledger recorded, what the identity could reach, and how least privilege shrinks the damage. It waits for module recording, because without that the ledger could not say which module it was.

The measure of the project is simple. The next time a vendor has a bad week, how long does it take to answer which of our runs used it?
