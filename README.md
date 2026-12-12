# داریک | بستهٔ توسعهٔ بازی ۳٫۰

[راهنمای شروع فارسی](START-FA.md) · [بازی آفلاین](play/Daric-Palace-Play.html) · [تصویر نمونه](assets/reference/sample.png)

## Local playable edition

The standalone build supports two to four people on one device. The default table starts with four. Open settings to change names or count. The current SVG board overlays the painted palace plate. Local data lives in browser storage under daric-local-1.

Run these from the extracted project directory with Python 3.10+ and Node.js 20+. The local build has no package installation step.

```sh
python3 scripts/build.py
node qa/local.test.cjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory play
```

Open http://127.0.0.1:8080/Daric-Palace-Play.html once the server starts. See [source map and implementation status](docs/14-handoff.md). The distribution number is independent of the pinned game rules and API versions.

## Telegram multiplayer target

1. Read `AGENTS.md` and `docs/01-product.md`.
2. Treat `docs/02-game-rules.md` and `content/ruleset.v1.json` as the authoritative v1 game specification. Do not change rules without an ADR and tests.
3. Implement `planning/backlog.csv` in dependency order, using `planning/github-workflow.md` and the issue/PR templates.
4. Use `contracts/openapi.yaml`, `docs/05-data-model.md`, `qa/scenarios.md`, and `qa/vectors.json` as implementation contracts.
5. Release only after `docs/09-release-operations.md` gates pass.

| File | Purpose |
|---|---|
| `docs/01-product.md` | BSD/PRD, audience, scope, KPIs, non-goals |
| `docs/02-game-rules.md` | Complete MVP game mechanics and state transitions |
| `docs/03-ux-design.md` | Persian storyboard, UI, design system, RTL, accessibility |
| `docs/04-architecture.md` | SRD, stack, module boundaries, concurrency, scaling |
| `docs/05-data-model.md` | ERD, persistence, invariants, lifecycle |
| `docs/06-api-behavior.md` | Authentication, REST semantics, polling, error handling |
| `docs/07-security-privacy.md` | Threat model, abuse, data isolation, policy |
| `docs/08-analytics-balance.md` | Events, metrics, balance methodology |
| `docs/09-release-operations.md` | Environments, CI/CD, SLOs, runbooks |
| `docs/10-test-strategy.md` | Test levels, QA matrix, acceptance gates |
| `docs/11-decisions.md` | Architecture and product decisions, open release gates |
| `content/ruleset.v1.json` | Versioned board, assets, event deck, numerical configuration |
| `content/fa-IR.json` | Persian copy and error keys |
| `content/design-tokens.json` | UI tokens |
| `contracts/openapi.yaml` | Machine-readable API contract |
| `qa/scenarios.md`, `qa/vectors.json` | Acceptance scenarios and deterministic calculation fixtures |
| `planning/backlog.csv`, `planning/github-workflow.md` | Implementation issues and agent workflow |


The 34 backlog rows describe target work. Online sessions, Telegram integration, persistence services, production OTP and deployment are pending. The provider adapter depends on vendor details. See docs/09-release-operations.md for release checks.

## References

- [Telegram Mini Apps](https://core.telegram.org/bots/webapps)
- [Telegram Bot API](https://core.telegram.org/bots/api)
- [PostgreSQL locking](https://www.postgresql.org/docs/current/explicit-locking.html)
- [GitHub repository custom instructions](https://docs.github.com/en/copilot/reference/customization-cheat-sheet)

