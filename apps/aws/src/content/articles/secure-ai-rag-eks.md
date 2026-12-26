---
title: A secure retrieval augmented generation platform on EKS
summary: A self hosted RAG design on Amazon EKS with guardrails on both sides of the model, permission aware retrieval, a signed delivery pipeline, and an OWASP LLM Top 10 mapping of what each control covers.
theme: bedrock-ai
published: 2026-12-27
services: [Amazon EKS, Amazon S3, AWS KMS, Amazon Macie, Amazon GuardDuty, AWS CloudTrail, AWS Security Hub, AWS Config, Amazon CloudWatch, Amazon Bedrock Guardrails]
wellArchitected: [SEC04 Detect and investigate security events, SEC06 Protect compute resources, SEC07 Classify your data, SEC11 Incorporate and validate application security properties]
draft: false
---

> **Design article.** This describes an architecture and the reasoning behind it. It is not a deployed system, and nothing here has been load tested or measured for guardrail accuracy. The reference implementation is a separate project and will be linked here when it is ready.

## The problem

A company wants staff to ask questions of its own documents in plain language. The documents are in several formats, some contain personal data, and not everyone is allowed to read everything. The model must not leave the company's network, answers must cite their sources, and someone must be able to prove later what was asked and what was returned.

Most RAG tutorials stop at "embed the documents, search, call the model". The hard parts are what happens before the model sees the question, what the retriever is allowed to return, what the model is allowed to say back, and whether the code and model files that run in production are the ones you built.

## The design in one picture

The diagram has two halves. The left is the request path through the cluster. The right is the data path that feeds it. The strip at the bottom is the AWS control layer that watches both.

[![Request path through the EKS cluster, data path from sources to Qdrant, and the AWS controls around the cluster](/articles/secure-ai-rag-eks/runtime-and-data.svg)](/articles/secure-ai-rag-eks/runtime-and-data.svg)

## The request path

1. **The user asks a question.** The request arrives through an authenticated entry point. Identity is known before any model is involved.
2. **Input checks run first.** Validate length and format, screen for prompt injection patterns, test whether the question is in scope, and apply rate limits per user. An out of scope question stops here with a polite refusal that names who to contact. It never reaches the model.
3. **The orchestrator retrieves context.** It queries the vector database with the user's identity attached, so results are filtered to documents that user may read. This is the most important control in the whole design, and it is covered below.
4. **The orchestrator calls the model.** It builds the prompt from the question and the retrieved passages and sends it to Ollama, which runs the model inside the cluster on GPU nodes. Nothing leaves the VPC.
5. **Output checks run on the answer.** Scan for personal data, harmful content and unsupported claims, and make sure each statement can be traced to a retrieved source.
6. **The user receives the answer with its sources.** The request, the retrieved document identifiers and the decision of each check are logged.

## Permission aware retrieval

A vector database does not know who is asking. If every chunk of every document sits in one collection and the retriever returns the nearest matches, then a junior employee asking an innocent question can receive a passage from a board paper.

The fix is to decide permissions at ingestion and enforce them at retrieval:

- When a document is ingested, record who may read it as metadata on every chunk: groups, classification, source system.
- When the orchestrator queries, it passes the caller's groups as a filter. The database returns only chunks that match.
- The filter is applied by code the user cannot influence. It is never a sentence in the prompt asking the model to behave.

Qdrant supports payload filtering on vector search, which is what this relies on. If the filter cannot be trusted, the platform cannot be trusted, so test it with a set of users and documents on every release.

## The data path

Documents arrive in many formats. The ingestion job does the work in a fixed order, because the order is the control:

1. **Parse and extract** text and metadata from each format.
2. **Redact before embedding.** Detect and mask personal data and secrets in the text before it is chunked and embedded. Once a name or number is inside an embedding it is very hard to remove.
3. **Chunk and clean**, keeping the source and position of each chunk.
4. **Tag permissions** from the source system's own access model.
5. **Store raw and processed copies in Amazon S3**, with versioning, lifecycle rules and Block Public Access on, and encryption with a customer managed AWS KMS key.
6. **Embed and write vectors** to Qdrant with the tags attached.

Amazon Macie scans the buckets for sensitive data that slipped through. A finding means a redaction rule missed something, and it is the signal to improve the rule, not only to delete the file.

The ingestion and preparation stage can run on Databricks, with Delta Lake and Unity Catalog for lineage and governance, or as a plain Python job on the cluster. The stages are the same. Start with the simpler one and move to Databricks when the volume or the governance needs justify the cost.

## The platform on EKS

- **Private by default.** Nodes in private subnets, the control plane endpoint restricted, and network policies that deny traffic between namespaces unless a rule allows it. Only the gateway is reachable from outside.
- **Pod identity, not node roles.** Give each workload its own IAM role through EKS Pod Identity or IAM roles for service accounts. The ingestion job can write to S3. The orchestrator cannot. A compromised pod then holds only its own permissions.
- **GPU capacity that scales to zero.** Karpenter provisions GPU nodes when the model pods need them and removes them when idle. In non production, spot capacity is acceptable. GPU time is the largest cost in this design, so idle GPUs are the first thing to look for.
- **Model files are artefacts.** Store model weights in S3, record their hashes, and verify the hash when a pod starts. A swapped model file is a supply chain attack on the answers.
- **Admission control.** Kyverno rejects pods that run as root, use mutable tags, lack resource limits, or come from an unapproved registry.
- **Runtime detection.** Falco watches for unexpected process, file and network behaviour in the pods, and GuardDuty EKS protection adds audit log and runtime monitoring on the AWS side.

## Delivery with gates

The pipeline is as much a part of the security design as the cluster. Every stage that can fail the build is a gate, shown with an orange bar.

[![Ten stage delivery pipeline with five blocking gates, and the runtime controls in the cluster](/articles/secure-ai-rag-eks/pipeline.svg)](/articles/secure-ai-rag-eks/pipeline.svg)

| Stage | What it stops |
| --- | --- |
| Secrets scan | Keys and tokens committed to the repository |
| SAST | Insecure patterns in the application code |
| SCA | Vulnerable or unlicensed dependencies |
| DAST on staging | Problems that only appear in a running service, such as missing headers or injectable inputs |
| Admission gate | An image that is unsigned, altered, or fails policy |

The build step records the image digest and generates a software bill of materials. A signing step then signs the image by digest with Cosign, preferably keyless, using the pipeline's own identity. Sketches of this pipeline often show verification at the gate and forget who signs, so signing is its own stage here. Without a signing step the admission gate has nothing to verify. Kyverno refuses to start any image whose signature does not match the pipeline that was supposed to build it.

If you move images to Amazon ECR, Amazon Inspector adds continual vulnerability scanning of what is already deployed, so a new CVE in an old image is noticed without a new build.

## Watching it

Three layers of observation answer different questions.

- **CloudWatch** for logs and metrics from AWS services and the cluster, with alarms for error rates and unusual request volume.
- **Prometheus and Grafana** for application and GPU metrics, such as queue depth, token throughput and memory use on the nodes. This is where unbounded consumption shows first.
- **CloudTrail, Security Hub, Config and GuardDuty** for the AWS control plane: who changed what, which resources drifted from policy, and which findings need a person.

Keep the application's audit log, with the user, the question, the document identifiers retrieved and each check's verdict, somewhere the platform's operators cannot edit. Treat the question text itself as sensitive and set a retention period.

## What each control covers

The OWASP Top 10 for LLM Applications is a useful checklist. The table maps each risk to the control above, and says honestly where coverage is thin.

| OWASP LLM risk | Main control here | Coverage |
| --- | --- | --- |
| LLM01 Prompt injection | Input checks, separation of retrieved text from instructions, output checks | Reduces risk. No filter is complete, so limit what the model can do |
| LLM02 Sensitive information disclosure | Redaction before embedding, permission filters, output PII checks, Macie | Strong, if the filter is tested |
| LLM03 Supply chain | Signed images, SBOM, SCA, admission policy, model file hashes | Strong for images. Model provenance needs more work |
| LLM04 Data and model poisoning | Controlled ingestion sources, versioned S3, review of new sources | Partial. A poisoned but permitted document still gets in |
| LLM05 Improper output handling | Output checks, never executing model output as code or queries | Depends on how the front end renders text |
| LLM06 Excessive agency | Narrow tools, a separate IAM role per workload, approval for risky actions | Strong if the tools stay few |
| LLM07 System prompt leakage | Keep secrets out of prompts, output checks | Treat the prompt as public |
| LLM08 Vector and embedding weaknesses | Permission tags, per user filters, encrypted storage and network policy | Strong for access, weaker for embedding inversion |
| LLM09 Misinformation | Grounded answers with citations, a refusal when nothing relevant is retrieved | Reduces risk. Measure it |
| LLM10 Unbounded consumption | Rate limits, token limits, node and pod limits, cost alarms | Strong |

## Self hosted or Amazon Bedrock

The design hosts the model itself with Ollama. That fits when the model must run inside your own network boundary, you want to choose and pin the exact weights, or you are experimenting cheaply. It costs you GPU operations, capacity planning and model patching.

Amazon Bedrock removes that work and offers managed models and guardrails. Bedrock Guardrails also has an ApplyGuardrail API that checks text without calling a Bedrock model, so the input and output checks in this design could use it even in front of a self hosted model. That is worth evaluating before building the checks yourself. The right answer depends on data residency rules, model quality needs and cost at your volume, and for many teams it is Bedrock.

The diagram also shows two vector databases. Run one in production. Qdrant is used here because its filtering fits the permission model, and a second store only adds a second thing to secure.

## What this design does not cover

- It is a design. There is no tested repository behind this article yet, and no cost figure.
- Guardrail quality is unmeasured. Build a test set of attack prompts, out of scope questions and permission edge cases, and run it on every release.
- Redaction is never perfect. The design assumes some personal data survives and limits the damage with permissions and output checks.
- It does not cover model fine tuning, multi tenant isolation between customers, or incident response for a leaked answer.
- A formal threat model is still to be written. The OWASP table above is a checklist, not a threat model.
