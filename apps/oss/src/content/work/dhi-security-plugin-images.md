---
title: "Hardened images for Kyverno and Trivy plugins"
project: "docker-hardened-images/catalog"
theme: supply-chain
order: 1
summary: "Docker Hardened Images had no images for several widely used Kubernetes security tools. I added three: the Kyverno policy reporter plugin and two Trivy images."
refs:
  - { repo: docker-hardened-images/catalog, number: 302, kind: issue, fallback: open }
  - { repo: docker-hardened-images/catalog, number: 462, kind: pull, label: "kyverno-plugin", fallback: open }
  - { repo: docker-hardened-images/catalog, number: 463, kind: pull, label: "trivy-plugin", fallback: open }
  - { repo: docker-hardened-images/catalog, number: 464, kind: pull, label: "trivy-operator-polr-adapter", fallback: open }
---
## The gap

Docker Hardened Images is a catalog of container images that are small, kept patched and shipped with signed build records. A security team can only use it for a whole cluster if the images for its tools are in it. The catalog was missing the images for some of the tools that run security in Kubernetes clusters, so people had to keep running unhardened copies of the very tools meant to protect them.

## What I changed

Issue 302 asked for these images. I then wrote the definitions for three of them, one pull request each:

| Pull request | Image | Version |
|---|---|---|
| 462 | kyverno-plugin | 0.6.1, on Debian 13 |
| 463 | trivy-plugin | 0.4.13 |
| 464 | trivy-operator-polr-adapter | 0.11.3 |

Each one is a separate pull request on purpose. A reviewer can approve, change or reject one image without holding up the others.

## Why it matters

Security tools usually run with wide permissions inside a cluster, so a weakness in one is a weakness in the cluster. A smaller image with fewer packages has fewer places for a known vulnerability to sit, and signed build records let a team prove where the image came from.

## Where it stands

A Kyverno maintainer reviewed the first one and said it looked good, and I have said I will follow up with a matching chart change. The live state of each pull request is shown on this page.
