---
title: "Stopping a Falco rule from flagging systemd itself"
project: "falcosecurity/rules"
theme: detection
order: 1
summary: "The sensitive file read rule raised alerts on normal systemd helper processes. I changed how it recognises them so the alerts that remain are worth reading."
refs:
  - { repo: falcosecurity/rules, number: 374, kind: pull, fallback: merged }
---
## The gap

Falco is a runtime security tool. It watches what programs do on a machine and raises an alert when behaviour looks wrong. One of its default rules, `Read sensitive file untrusted`, alerts when a program that is not on a trusted list reads a file such as `/etc/shadow`.

On systems that run systemd, two of its own helper programs, `systemd-executor` and `systemd-userwork`, read those files as part of normal work. They were not on the trusted list, so the rule alerted on them again and again.

## What I changed

The trusted list matched programs by `proc.name`, which is the short name of the running process. A short name is easy to confuse, and these helpers do not always present the name the list expected. I added a macro called `systemd_sensitive_file_readers` that matches on `proc.exepath`, the full path of the executable on disk, and used it in the rule.

Matching on the path is also the safer choice. A process can pick its own name, but it cannot easily pick the path it was started from.

## Why it matters

A detection rule that cries wolf gets muted, and a muted rule protects nobody. Removing a known source of false alerts, without opening a gap that an attacker could use by renaming a process, keeps the rule useful for the people who run it.

## Where it stands

The pull request was reviewed by the maintainers and merged. It is tracked for a Falco release, so check the Falco release notes for the exact version that contains it.
