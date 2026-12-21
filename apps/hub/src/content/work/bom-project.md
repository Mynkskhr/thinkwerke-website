---
title: The BOM Project
order: 5
status: building
summary: One inventory model that ties every project together, from software and models to clusters, cryptography and operations.
proves: A system can be inventoried completely enough to answer an auditor's questions from data, not interviews.
invariant: Every artifact has a bill of materials.
tags: [CycloneDX, SBOM, AIBOM, KBOM, CBOM, OBOM]
---

## The idea

A single SBOM answers "what libraries are in this container". It does not answer what model the assistant runs, what the cluster depends on, which cryptography protects the data, or how the system is operated. The BOM Project applies one inventory approach across all of my work:

| BOM | Covers | Produced by |
| --- | --- | --- |
| SBOM | Software components | The DevSecOps pipeline |
| AIBOM | Models, datasets, AI components | The secure RAG project |
| KBOM | Kubernetes clusters and add ons | Wherever Kubernetes runs |
| CBOM | Cryptographic assets | Every project |
| OBOM | Operational and runtime dependencies | Every project |

## Starting with this site

This website is the first subject. Its SBOM is generated in CI on every build and published at [/sbom.cdx.json](/sbom.cdx.json).
