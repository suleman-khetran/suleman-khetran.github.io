---
title: Shortest-Path Retrieval Algorithm
summary: >-
  A pathfinding algorithm that plans robot movement through an automated parking
  facility, translated from published academic research into a production control system.
role: Sole developer
period: 2021–2022
tech: [Python, OPC UA, PostgreSQL]
outcome: >-
  Cut average park-in and park-out retrieval time by roughly 25% and reduced energy
  consumption per cycle.
featured: true
order: 3
---

Retrieval time is the metric customers judge an automated parking facility on, and the
original routing selected valid rather than optimal robot paths.

The replacement implements a research approach from the academic literature as a
production algorithm, planning routes that minimise combined travel distance and
handover count for lifts, conveyors, and turntables.
