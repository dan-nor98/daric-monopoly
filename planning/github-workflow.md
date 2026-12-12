# GitHub / Work implementation playbook

This pack is prepared for GitHub-backed human or coding-agent work. It does not assume a particular subscription or claim that a GitHub integration automatically imports CSV issues.

## Repository setup
Create a private repository `daric-monopoly`, commit all files from this archive (including dotfiles). Protect main, require PR and checks; grant minimal access. Configure a GitHub Project with status Backlog/Ready/In progress/Review/Done, priority P0/P1, milestone, dependency IDs. Import issues manually from `backlog.csv` or run the provided optional `create-issues.py` with authenticated GitHub CLI after preview. It creates issues, not a Project board; add issues to Project using UI. Do not execute against an existing repository blindly. Labels (including milestone labels) created by script only when explicitly using --apply; ID embedded in titles for repeat detection.

## Agent/Work prompt
```
Read AGENTS.md, README.md, docs/11-decisions.md and planning/backlog.csv.
Implement only issue DM-001. Inspect the repo first. Follow its acceptance criteria.
Use a branch, small commits, and a PR with tests and evidence. Do not implement later
issues or modify game rules unless a blocker requires an explicit ADR proposal.
If you cannot execute a test or access an environment, state this in the PR.
Do not deploy production or expose secrets. Stop after the PR is ready for review.
```
For later issues replace ID and confirm dependencies merged. Agent sessions should work from one issue; no giant prompt to implement whole system. Keep concurrent work limited to independent modules; engine/schema changes reviewed before dependent UI integration. Use PR review as acceptance checkpoint. If using ChatGPT Work, connect/select the target GitHub repository and provide the issue ID; actual branch/PR capability depends on connected tools and permissions. If using Copilot, repo instructions are in .github/copilot-instructions.md and AGENTS.md.

## Milestones / lean release slices
M0 Foundation: workspace, engine rules/contracts, CI. M1 Playable vertical slice: two users sign in, verify phone using test adapter, join, roll, buy, finish a simple board match. M2 Complete rules and UX: exchange, events, elimination, timeout, final results and recovery. M3 Pilot: real SMS adapter, security, analytics, performance, staging, balance, device validation and operations. M4 post-pilot backlog only; scope changes need approval. Backlog dependency IDs represent implementation order, not estimates. No calendar estimate without team capacity.

## Ready / Done
Ready: dependencies merged, acceptance criteria clear, no unresolved rule change. Done: tests green, evidence, reviewed PR merged, documentation/contract synchronized, no secret or accessibility regression. P0 release gate issues require human verification. Reopen defects rather than hiding failures. Keep WIP small (one issue per agent/developer), use trunk-based short branches.

For v1.2 upgrades to an existing GitHub backlog: the issue script skips existing IDs; manually update existing DM-009, DM-018, DM-020, DM-021, DM-031 and DM-033 from the revised CSV and add DM-034. Do not retain obsolete contact/consent acceptance criteria.
