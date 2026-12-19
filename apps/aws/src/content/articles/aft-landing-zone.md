---
title: A four account landing zone with Account Factory for Terraform
summary: Control Tower and AFT with security services centralised in the audit account, a primary region in Frankfurt and DR in Ireland.
theme: landing-zone
published: 2027-01-15
services: [AWS Control Tower, AFT, AWS Organizations, Security Hub, GuardDuty, AWS Config]
wellArchitected: [SEC01 Operate workloads securely, SEC04 Detect and investigate security events]
draft: true
---

> **Draft.** `draft: true` keeps this article out of production builds. Replace every TODO with real configuration and output, set the real publish date, add the repo and video links, then remove the draft flag.

## What you will build

A Control Tower landing zone with four accounts, provisioned and customised through Account Factory for Terraform. Security services are delegated to the audit account so that findings from every account land in one place. The primary region is eu-central-1 and the DR region is eu-west-1.

## Architecture

TODO: diagram of management, log archive, audit and workload accounts, delegated administrators, and cross region flows.

## Threat model

TODO: what the design defends against (a compromised workload account, disabled logging, drift from guardrails) and what it does not.

## Build it

TODO: prerequisites, AFT bootstrap, account request, global and account customisations, with the Terraform from the repository tag.

## Verify

TODO: how to prove findings from a workload account appear in the audit account, and that a guardrail blocks a forbidden change.

## Cost

TODO: monthly cost of the landing zone at rest, and what to delete after testing.

## Well Architected mapping

TODO: which security pillar best practices this covers, and how.
