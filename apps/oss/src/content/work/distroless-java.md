---
title: "A distroless Java 25 image built on Azul Zulu"
project: "mayanksekhar/distroless-java"
theme: supply-chain
order: 3
summary: "People asked for a distroless Azul Zulu Java 25 image. I built one, for anyone who wants a very small Java runtime."
status: building
links:
  - { label: "Repository", url: "https://github.com/mayanksekhar/distroless-java" }
  - { label: "The request on Azul's repository", url: "https://github.com/AzulSystems/azul-zulu-images/issues/1" }
---
## The gap

A distroless image holds the program and what it needs to run, and nothing else: no shell, no package manager. That leaves little for an attacker to use. Several people asked, on the Azul Zulu images repository, for such an image for Java 25. None existed from Azul.

## What I built

A Zulu Java 25 distroless image, published as a separate project. It is a third party image and I describe it that way: it is not made or supported by Azul.

## Why it matters

Java services often ship with a full operating system around them, and most of that is never used. Removing it shrinks the surface to patch and to attack.

## Where it stands

Under active work. Read the repository for the current state.
