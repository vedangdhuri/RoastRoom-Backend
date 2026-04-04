---
name: model-update
description: Workflow command scaffold for model-update in RoastRoom-Backend.
allowed_tools: ["Bash", "Read", "Write", "Grep", "Glob"]
---

# /model-update

Use this workflow when working on **model-update** in `RoastRoom-Backend`.

## Goal

Updates existing database models to support new data requirements.

## Common Files

- `models/*.js`

## Suggested Sequence

1. Understand the current state and failure mode before editing.
2. Make the smallest coherent change that satisfies the workflow goal.
3. Run the most relevant verification for touched files.
4. Summarize what changed and what still needs review.

## Typical Commit Signals

- Update model files to add or change fields
- Optionally update related controllers or sockets to use new fields

## Notes

- Treat this as a scaffold, not a hard-coded script.
- Update the command if the workflow evolves materially.