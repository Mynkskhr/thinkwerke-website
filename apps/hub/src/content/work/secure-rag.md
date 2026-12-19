---
title: Secure RAG on Bedrock and Databricks
order: 2
status: building
summary: A retrieval augmented generation architecture for banking and retail, with Databricks governing the data and Amazon Bedrock running the models and guardrails.
proves: Retrieval, access control and guardrails can be designed together and shown end to end.
invariant: Every artifact has a bill of materials, including models and data.
tags: [Amazon Bedrock, Databricks, RAG, Guardrails, AI BOM]
---

## The problem

Most RAG demos stop at "it answers questions". Regulated businesses need more: the model must only retrieve what the asking user is allowed to see, sensitive data must not leak into prompts or logs, and the whole system must be explainable to an auditor.

## Design

Responsibilities are split so each control has one owner:

- **Databricks** is the data, governance and retrieval engine. Access control is applied at retrieval time, before anything reaches a model.
- **Amazon Bedrock** is the managed model execution and safety layer, where guardrails are applied to inputs and outputs.
- An **AI BOM** records the models, datasets and components that make up the system, so it can be reviewed like any other software.

## Threat model focus

- Retrieval of documents the user is not entitled to see
- Prompt injection carried inside retrieved documents
- Sensitive data in prompts, responses and logs
- Unreviewed model or dataset changes

## Public output

A step by step tutorial and walkthrough video, published on [aws.thinkwerke.com](https://aws.thinkwerke.com) as part of the AWS work.
