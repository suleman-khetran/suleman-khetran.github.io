---
title: Cross-Platform SCADA Platform for Automated Parking
summary: >-
  A Python and OPC UA control platform that configures, monitors, and operates
  large-scale robotic parking facilities, replacing per-project hard-coded controller
  logic with database-driven configuration.
role: Sole developer
period: 2021–2022
tech: [Python, OPC UA, JavaScript, Docker, PostgreSQL, SQLite, BabylonJS]
outcome: >-
  Adopted company-wide as the standard configuration tool and cut on-site commissioning
  time by roughly 40% per project.
featured: true
order: 1
---

Every parking installation previously required bespoke controller code, so each new site
meant weeks of on-site programming and testing.

The platform moves all machine parameters into PostgreSQL and pushes them to controllers
over OPC UA at commissioning time, so a new facility is configured rather than
programmed. A multithreaded Python service reads and writes controller and DCS
parameters, and an FDI server exposes non-native field protocols across heterogeneous
hierarchical networks. Deployment to remote sites runs on Docker, with local SQLite
holding backups and logs.
