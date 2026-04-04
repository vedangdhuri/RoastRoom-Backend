---
name: feature-development-multiple-files
description: Workflow command scaffold for feature-development-multiple-files in RoastRoom-Backend.
allowed_tools: ["Bash", "Read", "Write", "Grep", "Glob"]
---

# /feature-development-multiple-files

Use this workflow when working on **feature-development-multiple-files** in `RoastRoom-Backend`.

## Goal

Implements a new feature that requires coordinated changes across controllers, sockets, routes, configuration, and sometimes seeding scripts.

## Common Files

- `controllers/*.js`
- `sockets/*.js`
- `routes/*.js`
- `config/db.js`
- `scripts/seed.js`
- `package.json`

## Suggested Sequence

1. Understand the current state and failure mode before editing.
2. Make the smallest coherent change that satisfies the workflow goal.
3. Run the most relevant verification for touched files.
4. Summarize what changed and what still needs review.

## Typical Commit Signals

- Update or create relevant controller logic
- Modify or add socket event handling
- Update database configuration or models if needed
- Add or update routes to expose new endpoints
- Update seeding scripts to support new data requirements

## Notes

- Treat this as a scaffold, not a hard-coded script.
- Update the command if the workflow evolves materially.