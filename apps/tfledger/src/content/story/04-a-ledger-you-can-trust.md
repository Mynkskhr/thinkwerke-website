---
title: "A ledger you can edit is just a story"
order: 4
summary: "The hash chain, the limit it cannot get past, and the fix on the road to 1.0."
---
Evidence is only as good as the answer to one question: could someone have changed it afterwards?

Each tfledger record carries the hash of the record before it. Edit an old record, or remove one from the middle, and every hash after it stops matching. Anyone who re checks the chain sees the break. The order of runs is fixed by the chain, not by a timestamp that can be rewritten.

There is a hole in that, and I would rather state it than have it found. A chain on its own cannot show that the whole ledger was swapped for a new, internally consistent one. Someone who can rewrite the file can recompute every hash. The only answer is to store the latest hash, the head, somewhere the attacker cannot reach, and compare against it later. That anchoring is planned for the road to 1.0, and until it ships, the limit applies. The documentation says so in plain words.

Two smaller decisions follow from the same thinking about longevity. Records carry a schema version, and hashes carry an algorithm prefix, so the algorithm can change in ten years without invalidating ledgers written today. And a ledger written by an older version must still verify under a newer one. That is one of the four conditions for calling 1.0 ready.
