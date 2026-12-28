---
name: spec-driven-development
description: >-
  Runs spec-driven development for this repository using constitution, spec,
  plan, and tasks templates. Use when starting a feature, clarifying assignment
  requirements, writing specs/plan/tasks, or implementing work from specs/.
---

# Spec-Driven Development

## Workflow

1. Read `specs/constitution.md`.
2. If the feature has no folder, copy `specs/templates/` into `specs/00N-feature-name/`.
3. Write `spec.md` first: what and why, user stories, acceptance scenarios, requirements.
4. Write `plan.md`: NestJS services, data model, contracts, constitution check.
5. Write `tasks.md`: ordered tasks with file paths.
6. Implement only listed tasks.
7. Update README CURL commands and diagrams when contracts change.
8. Mark tasks complete.

## Rules

- Do not implement from chat memory when a spec exists.
- Record unknown requirements as `NEEDS CLARIFICATION`.
- Keep assignment requirements traceable to `Assignment - BE.pdf`.
- Continue existing specs in later sessions; do not restart completed setup work.

## Templates

- `specs/templates/spec-template.md`
- `specs/templates/plan-template.md`
- `specs/templates/tasks-template.md`
- `specs/templates/research-template.md`
- `specs/templates/data-model-template.md`
- `specs/templates/checklist-template.md`
