---
name: spec-driven-development
description: >-
  Runs spec-driven development for this repository using constitution, spec,
  plan, and tasks templates. Use when starting a feature, clarifying assignment
  requirements, writing specs/plan/tasks, or implementing work from specs/.
---

# Spec-Driven Development

## Workflow

1. Read `specs/constitution.md` and `docs/requirements/README.md`.
2. Open the coverage file for the source requirement being implemented.
3. If the feature has no folder, copy `specs/templates/` into `specs/00N-feature-name/`.
4. Write `spec.md` first: what and why, user stories, acceptance scenarios, requirements. Record coverage ID and source file.
5. Write `plan.md`: NestJS services, data model, contracts, constitution check.
6. Write `tasks.md`: ordered tasks with file paths.
7. Implement only listed tasks.
8. Update README CURL commands and diagrams when contracts change.
9. Mark tasks complete.

## Rules

- Do not implement from chat memory when a spec exists.
- Record unknown requirements as `NEEDS CLARIFICATION`.
- Keep assignment requirements traceable to `Assignment - BE.pdf`.
- Continue existing specs in later sessions; do not restart completed setup work.
- Each coverage file belongs to one source requirement file.
- When a new requirement file arrives, create a new coverage ID, record received date and insert-after point, then create new numbered specs.
- Follow the implementation order in the active coverage file. Do not invent a different order from chat memory.

## Templates

- `specs/templates/spec-template.md`
- `specs/templates/plan-template.md`
- `specs/templates/tasks-template.md`
- `specs/templates/research-template.md`
- `specs/templates/data-model-template.md`
- `specs/templates/checklist-template.md`
- `specs/templates/coverage-template.md`
