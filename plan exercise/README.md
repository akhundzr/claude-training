# Plan + Implement Exercise

**Focus:** Context reset + Knowledge Checkpoint + Happy to Delete
**Goal:** Turn your design into a plan, checkpoint it, reset context, and implement from a fresh session

---

## Overview

You have a `DESIGN.md` from the Design Exercise. Now you'll create a structured plan, checkpoint it, reset context, and implement from a clean session where the plan is the only input.

**Input:** Your `DESIGN.md` from the Design Exercise.
**Dataset:** Exoplanet data (continued from the Design Exercise).

**What you'll produce:**
- `PLAN.md` — structured plan with phases, deliverables, verification criteria
- A working implementation built from the plan in a fresh context

---

## Your Tasks

1. **Create PLAN.md** from your design — structured phases, scoped deliverables, verification criteria
2. **Checkpoint** — commit the plan (`git add PLAN.md && git commit`)
3. **Context reset** — start a fresh session with just the plan
4. **Implement** — build from the clean context, using the plan as your only input

---

## Patterns to Practice

**Knowledge Checkpoint** *(core)*
The plan is the artifact you protect. Commit before implementing.

**Context Reset** *(core)*
Plan in one session, implement in a fresh one. The fresh session gets clean context, peak quality, full attention.

The context reset is a composition of three patterns working together:
- **Knowledge Checkpoint** — save the plan as a committed artifact before switching sessions
- **Focused Agent** — the fresh session has clean context, so the agent gives full attention to one concern
- **Context Management** — curate what loads into the new session (the plan, not the entire conversation history)

All three must happen together. A fresh session without a saved plan loses your work. A saved plan loaded into a cluttered session still suffers from Context Rot.

How: Start a new session. Load only `PLAN.md`. Don't continue the planning conversation.

**Happy to Delete** *(core)*
AI-generated code is cheap. If iteration 3 isn't better than iteration 1, stop patching and restart fresh. Capture the lessons, not the fixes.

---

## Obstacles to Watch

**Context Rot** — The agent contradicts its own earlier decisions, re-introduces bugs, ignores constraints it followed ten minutes ago. The context reset is your defense.

**Sunk Cost** — Continuing to patch a failing implementation because you've already spent time on it. If quality is degrading with each correction, delete and restart from the plan.

**Trajectory Bias** — Correction-heavy sessions get worse, not better. Each correction teaches the agent that its role is to be wrong and apologize.

---

## CICS Self-Audit

Before handing your plan to the agent, audit your prompt:

| Input | Question | Fix |
|---|---|---|
| **Context** | Right files, docs, rules loaded? | Load what's missing |
| **Intent** | Goal and reason stated? | State both. Agent restates. |
| **Clarity** | One thing at a time? | Simplify. Break into steps. |
| **Specificity** | Constraints named? | Add constraints, examples. |

Run it forward (check your own prompt) and reverse (ask the agent to restate).

---

## Definition of Done

- [ ] `PLAN.md` created from design document
- [ ] Checkpoint committed before implementation
- [ ] Context reset performed (`/clear` or new session)
- [ ] Implementation completed from plan (fresh context, plan as input)
- [ ] Active Partner behavior continued from the Design Exercise (agent restates plan before implementing)

### Stretch Goals

- [ ] Run a parallel variant from the same checkpoint (second session, same plan) and compare results

---

## Workflow Suggestion

**Phase 1: Plan** (~10 min)
Enter Plan Mode. Generate a structured plan from your `DESIGN.md`. Review it — does it have phases, deliverables, and verification criteria? Commit.

**Phase 2: Implementation** (~15 min)
Fresh session. Load only `PLAN.md`. Implement. Don't fix endlessly — if it goes sideways after 2-3 corrections, consider a fresh start.

**Phase 3: Review and iterate** (~10 min)
Evaluate the result against your plan's verification criteria. If it's not meeting the bar, delete and restart from the checkpoint — that's Happy to Delete in action.

---

## Tool-Specific Setup

### Cursor

- **Plan Mode:** Shift+Tab to cycle to Plan Mode
- **Context reset:** Open a new chat tab, load `@PLAN.md`

### Claude Code

- **Plan Mode:** `/plan` or Shift+Tab (twice from Normal)
- **Context reset:** `/clear`, then `"Read PLAN.md and implement Phase 1."`

---

*Your PLAN.md and working implementation feed directly into the next module (Extend and Adapt).*
