---
title: "The question that started it"
order: 1
summary: "Every upstream incident ends in the same sentence: which of our runs used it?"
---
Every few months a vendor in the infrastructure chain has a bad week. A provider is re published. A signing key is in doubt. A build system is breached. The advisory arrives, and within an hour someone in a platform team is asked one question: which of our runs used the affected version?

I have watched that question get answered, and the process is always the same. Someone opens the CI system. The logs for the interesting days have expired, or they are there but nobody wrote down which provider build was installed. The lock file in the repository says one thing today and may have said another last week. The runner that did the work was destroyed minutes after it finished. What comes out is a reconstruction, and it takes days.

The fact being searched for was known with certainty at the time of the run. Terraform knew exactly which binary it was, which providers it installed and what they hashed to. Then it forgot.

tfledger is the smallest thing I could build that stops that forgetting. It wraps a Terraform or OpenTofu run, writes down what was used, and appends one record to a ledger. It does not change what the run does.

That is the whole product idea. Everything after this chapter is about how to make that record trustworthy, how far it can honestly be pushed, and where it stops being enough.
