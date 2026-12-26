---
title: "Cloud metadata checks for more clouds in malcontent"
project: "chainguard-dev/malcontent"
theme: detection
order: 2
summary: "malcontent finds suspicious behaviour in software. I proposed rules that catch code probing the metadata services of Azure, Oracle Cloud, Alibaba Cloud and DigitalOcean."
refs:
  - { repo: chainguard-dev/malcontent, number: 1813, kind: issue, fallback: open }
---
## The gap

malcontent scans programs and packages and reports behaviours that suggest something is wrong, such as code that reaches for credentials. Cloud machines expose a metadata service that can hand out credentials, and malware often asks for them. Every cloud has its own address and its own way of asking.

Coverage for some clouds already existed. Azure, Oracle Cloud, Alibaba Cloud and DigitalOcean were not covered.

## What I did

I opened issue 1813 with a proposal for rules for those four clouds, describing what each one's metadata service looks like so the rules can be checked against real behaviour.

I am waiting for a maintainer to say whether they want the rules and how they should be written before I write them.

## Why it matters

An attacker will use whichever cloud they find themselves on. A scanner that knows one cloud's address and not another's gives a false sense of safety.

## Where it stands

This is a proposal. No code has been written for it yet.
