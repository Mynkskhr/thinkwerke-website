---
title: How these docs work
description: The conventions every lab, decision record, threat model and runbook on this site follows.
sidebar:
  order: 1
---

These docs are the hands on record behind [thinkwerke.com](https://thinkwerke.com). The main site says what was built and why it matters. This site shows how, in enough detail to reproduce it.

## Every lab has the same shape

| Section | What it answers |
| --- | --- |
| Goal | What will exist at the end, in one sentence |
| Threat model | What this lab defends against, and what it does not |
| Prerequisites | Tools, versions and accounts, stated exactly |
| Steps | Commands and configuration, in the order they are run |
| Verify | How to prove it worked, including a check that should fail |
| What breaks | Errors hit while building it, and the fix |
| Evidence | The artifacts the lab produces that an auditor could inspect |

## Pinned to a tag

Each lab names the repository and the git tag it was written against. If the code moves on, the lab still matches the tag.

## Decisions are recorded

Architecture decision records explain choices, including the options that were rejected and why. They are numbered and never rewritten; a changed decision gets a new record that supersedes the old one.

## Status is honest

Pages for work in progress say so at the top. Nothing is described as done before it is.
