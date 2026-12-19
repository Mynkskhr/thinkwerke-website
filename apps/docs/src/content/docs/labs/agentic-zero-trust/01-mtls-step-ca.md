---
title: "Part 1: Mutual TLS with step ca"
description: The agent client and the tool gateway authenticate each other with short lived certificates from a private step ca.
draft: true
sidebar:
  order: 1
---

:::caution[Draft]
`draft: true` keeps this page out of production builds. Replace every TODO with real commands and output from the lab, then remove the draft flag.
:::

**Repository:** TODO repo URL · **Tag:** TODO tag

## Goal

The agent client and the tool gateway refuse any connection that is not authenticated in both directions by a certificate from the lab's own CA.

## Threat model

Defends against:

- A process on the network calling the gateway while pretending to be the agent
- The agent being pointed at an impostor gateway
- A leaked certificate being useful for long

Out of scope for this part: what the agent is allowed to do once connected (Part 3).

## Prerequisites

TODO: exact versions of step, step ca, the gateway runtime and the OS used.

## Steps

### 1. Initialise the CA

TODO: commands used, and where the root and intermediate keys live.

### 2. Issue the gateway certificate

TODO

### 3. Issue the agent client certificate

TODO: certificate lifetime chosen, and why.

### 4. Require client certificates at the gateway

TODO: gateway TLS configuration.

### 5. Renewal

TODO: how certificates are renewed before expiry.

## Verify

TODO: a successful call with a valid client certificate, and the exact failure for each of these:

- no client certificate
- a certificate from a different CA
- an expired certificate

## What breaks

TODO: errors hit while building this and the fix for each.

## Evidence

TODO: what this part produces that an auditor could inspect (CA configuration, issued certificate log, gateway access log showing rejected handshakes).
