# Palace edition engineering handoff

The local HTML is the reference implementation for current visuals and same-device play. The ruleset, GDD and OpenAPI define the server target. The original issue IDs remain available for the online roadmap. The local demo does not complete their server acceptance criteria.

| File | Editing responsibility |
|---|---|
| src/index.html | Persian shell, navigation icons, controls, dialogs and data placeholders |
| src/base.css and src/palace.css | Shared controls and responsive layout, followed by overrides aligned to the palace painting |
| src/state.js | Runtime names, display helpers and browser storage key |
| src/rules.js | Turn progression, inventory, rent, trades, liquidation, ranking and deck |
| src/board.js | Outer and inner track vertices, label abbreviations, SVG drawing, ownership and moving pieces |
| src/ui.js | Player and deed panels, actions, dialogs, storage and bootstrap |
| scripts/build.py | Read sources in order, resolve inline data and license, replace the portable output |
| qa/local.test.cjs and qa/local-cases.js | Seeded Node VM harness and tests against the built script |

## Visual asset map

Use the palace object in assets/manifest.json. plate.webp is the clean square background with ornamental frames and title. The board and panels use an 800 × 800 coordinate system and percentage positioning. Tile zero begins near the lower right. The path advances clockwise toward the lower left. Keep vertex pairs and tile indices aligned. Adjust src/palace.css and src/board.js together when moving frames. Keep the SVG viewBox fixed when scaling.

The two original sprite sheets in assets/originals are four columns by six rows, read left to right and top to bottom. Cells 00–19 correspond to the 20 indexed spaces. Cells 20–23 correspond to seat artwork. mini supplies cutout landmarks and figures. paint supplies full illustrations for detail views. Replace the corresponding WebP at the same path or change the ordered manifest entries. The old SVG contact sheet and earlier illustrations are retained for design history. The outer tilework SVG remains in use. Fonts and license are in assets/fonts. The PNG in assets/reference is an illustrative render, not a browser screenshot.

## Local verification and known gaps

Build before testing. The tests execute the final inline script using DOM and storage stand-ins. They cover the nine numeric vectors, 200 simulated matches for each supported player count, cash and asset invariants, a board smoke check, a turn and a save. Manual device checks still need real rendering, taps, app suspension, zoom, safe areas, right-to-left layout and reload under a stable origin. A file URL may have browser-specific storage behavior.

The browser owns a single local match, names and turn order. Existing saves use daric-local-1. The build embeds the JSON files, while some constants and Persian strings also live in JavaScript. Review both when changing rules or copy. Existing saves have no version migration layer. The simulation uses browser randomness during play and a seeded generator in tests. No online account or phone is required for this local demo.

## Online implementation sequence

1. Establish the TypeScript workspace and CI per DM-001. Validate shared data, move randomness and deadlines to the server and port the numerical tests through DM-006.
2. Build the persistence layer, Telegram authentication and mandatory verification gate per DM-007, DM-008 and DM-031. Use the local fake only in test environments. The live SMS provider remains a dependency for DM-034.
3. Implement rooms, authoritative snapshots and idempotent commands. Bind the board to allowed actions. Browser storage must never authorize online balances or rolls.
4. Complete recovery, timeout behavior, accessibility, device QA, security and load checks. Include DM-034 before a live OTP launch. See docs/09-release-operations.md for operational gates.

The GitHub issue helper defaults to preview. Preview the backlog locally with the following command.

```bash
python3 planning/create-issues.py --repo example/daric
```
