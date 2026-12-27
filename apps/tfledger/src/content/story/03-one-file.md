---
title: "One file, no dependencies"
order: 3
summary: "A tool that records supply chain facts should not have a supply chain of its own."
---
There is an irony waiting for any tool in this space. It exists to tell you what you depend on, and then it arrives with two hundred dependencies of its own.

tfledger is a single Python file that uses only the standard library. There is nothing to install beyond the file. The whole program can be read in one sitting by someone deciding whether to trust it, and that reader is exactly who I am writing for: a security engineer who has just been burned.

The constraint costs something. I write more small utilities than I would with a library to hand, and some conveniences are out of reach. I accept that because the property I get back is worth more than the time I lose. The tool cannot be broken by a compromised upstream package, because there is no upstream package.

The same thinking shapes what goes into a record. The ledger holds the type of credential a run used, never its value. A ledger that held secrets would immediately become the most valuable target in the pipeline, and it could never be shared with an auditor. Leaving secrets out is what makes the ledger safe to keep, export and hand over.

The [architecture page](/architecture/) shows how the parts of that one file connect.
