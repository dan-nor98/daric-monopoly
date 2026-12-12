# Persian UX and visual design

This document describes the Telegram target and the earlier layout. For the current angled board and local interactions, docs/14-handoff.md takes precedence.

## Direction
Use an original Persian palace miniature style. Frame the board in deep teal enamel and gold floral tilework. Use full-bleed paintings with a dark caption gradient on the ring and parchment for detail cards, and place the tiled pavilion, pool and cypresses in the central garden. Portraits use the turquoise queen reference for jewelry and embroidered fabrics across four seat presets. The compact reference guides mobile hierarchy. The landscape reference guides wide layouts. Keep the public working name بازار داریک.

The board is the 20-tile original ring. The reference controls for player-to-player trade, missions, a balance top-up, detention, multi-die rolls and a palace upgrade are out of MVP scope. Use the actual v1 tile names, costs, rules and turn actions from the GDD, ruleset and locale file.

## Design system

Theme values live in content/design-tokens.json. Use deep teal for navigation and primary actions, parchment with dark ink for values, and gold for frames and the Daric coin. Reserve floral tilework for edges, titles and scenic art. Use category badges with a label or symbol; show seat ownership with a separate owner symbol and accessible name. Maintain a distinct keyboard focus ring and selected state.

Use the bundled Noto Sans Arabic for controls and Noto Naskh Arabic for display headings with system sans fallback. Root lang=fa and dir=rtl, logical CSS, Persian display numerals via Intl.NumberFormat and bdi around numbers and codes. Phone and OTP inputs stay LTR; follow docs/12-phone-verification.md for input normalization and validity. Prices use «داریک» and holdings use «واحد طلا/نقره». Use 14px minimum for primary UI and 12px minimum for compact board labels. Target 44×44 CSS px for tile, navigation and action targets, WCAG AA text contrast, Telegram safe areas and reduced motion. Keep the same palette in Telegram light and dark environments. Audio starts off.

## Storyboard and screens
| Screen | Content / action | Persian headline and CTA | Empty/error state |
|---|---|---|---|
| Phone-first onboarding | Phone illustration, privacy notice, required mobile input, OTP entry, timer, resend and change number | شماره موبایل / دریافت کد تأیید / تأیید و ورود | کد نامعتبر یا منقضی شده است |
| Welcome | Brand, 1-line rules, disclaimer, create/join | بازار داریک / ساخت اتاق / ورود با کد | اتصال برقرار نشد / تلاش دوباره |
| Home | Active matches, recent results, rules | بازی‌های من / ادامه بازی | هنوز بازی‌ای نداری |
| Create | 2–4 capacity, fixed 12 rounds, display name | ساخت اتاق / ایجاد اتاق | سقف اتاق‌های فعال پر شده است |
| Lobby | Invite, seats, ready badge, host control | اتاق بازی / دعوت دوستان / آماده‌ام / شروع بازی | منتظر بازیکنان دیگر |
| Tutorial | Three compact cards: roll, buy, upgrade/exchange, finish | چطور بازی کنیم؟ / بزن بریم | قابل رد کردن |
| Board | Header round, current player, timer, 20 tiles, tokens; bottom action tray | نوبت شماست / انداختن تاس | اتصال قطع است؛ بازی ادامه دارد |
| Purchase sheet | Asset icon, price, fee, current cash, ownership group | خرید دارایی / خرید / رد کردن | موجودی کافی نیست |
| Manage sheet | Cash, metal prices, holdings, upgrades, remaining actions | مدیریت دارایی / خرید / فروش / ارتقا / پایان نوبت | فرصتی برای این عمل باقی نمانده |
| Event toast + log | Public event text and delta, history | رویداد بازار / تاریخچه بازی | هنوز رویدادی ثبت نشده |
| Results | Winner, standings, net worth components, rematch/share | نتیجه بازی / بازی دوباره / اشتراک نتیجه | بازی لغو شد؛ برنده‌ای ندارد |
| Help | Rules, virtual currency notice, support/privacy | راهنمای بازی / حریم خصوصی | — |

## Board layout

| Surface | Phone at 320–430 CSS px | Wide at 960 CSS px and above |
|---|---|---|
| Header | Compact brand, round, active seat and server timer. Cash beside the turn information where space permits | Centered ornamental nameplate. Round, active seat, timer and virtual cash in the board header |
| Players | Four portrait seats in a compact strip. Current seat has a visible turn marker and accessible text | Dedicated sidebar. Portrait, name, active status and public balance per seat |
| Ring | 6×6 grid around the garden. Use the illustrated landmark, a compact caption and a patterned category band per tile. The accessible name and details use the full label and exact values | Same grid with room for full tile names, prices and a larger view of each scene |
| Tile details | Tap opens a dismissible bottom sheet with full name and effects or property details. Return focus to the tile on close | Adjacent deed panel updated by tile selection |
| Turn actions | Sticky above the Telegram bottom inset. Promote the single primary action for the phase and show legal secondary actions | Action area below the ring; purchase actions can sit in the deed panel |

Tablet widths use the stacked layout until both side panels and the board fit. Use explicit coordinates independent of document direction. Top row indices 0–5 advance left-to-right, right side 6–9 advance down, bottom 10–15 advance right-to-left, left 16–19 advance up. Board buttons are in ascending index order in the DOM. Keep player markers within their tiles, fan out overlaps and preserve the accessible descriptions. No horizontal overflow at 320 CSS px. Keep the center image behind the visual board layer and give it no interactive region.

## Visual treatment by interaction

| State | Visible treatment |
|---|---|
| ROLL | «انداختن تاس» is the primary CTA during the active player's roll phase. Show the single server-returned die result with up to 500 ms of motion and skip the animation for reduced motion or reconnect |
| PURCHASE | Highlight the landed tile. Show the unowned asset deed, group, price, fee and applicable periodic income. «خرید» and «رد کردن» appear only while those actions are allowed. A different selected tile stays read-only |
| MANAGE | Show remaining trade and upgrade actions with «پایان نوبت». Label the trade «خرید و فروش طلا و نقره». Upgrade detail shows current level, next fee and cost up to level 2 |
| Opponent or expired turn | Keep the board and tile inspection available. Show the active player or the wait for the next update. Actions follow the existing server contract |
| Reconnect or error | Show a high-contrast banner with the localized state. Reload state without replaying prior animations |
| Phone / OTP | Tone down ornament around the fields. Use parchment form, small SVG accent and a clearly visible resend countdown, privacy notice and change-number action. Preserve intent to join by invite |
| Result | Frame the winning portrait and rank list with the garden accent. Use DOM text for score components and the rematch and share actions |

The local edition opens property details in a dialog. The Telegram implementation uses the bottom-sheet design above.

## Interaction contract
- Never optimistically alter cash or ownership. Pending action disables affected controls; display spinner and retry same idempotency key after uncertain response.
- Timer from serverTime offset and deadline; reaching zero disables client action, polls until worker advances. Client is never authoritative.
- Render controls from server allowedActions; API still independently validates. Non-current player sees read-only actions and «در انتظار نوبت ...».
- Trade inputs show price, integer units, total, resulting balance; confirm before submit. Upgrade shows current/next fee and cost. Error copy keyed from locale file; no raw stack traces.
- App resumes with a fresh GET; invite via Telegram share URL encoded from bot username/short name and opaque invite code. If share integration unavailable copy URL; do not assume group membership.
- Result share is preformatted Persian text and invite link; no private data beyond chosen display name and authorized result summary.

## Usability validation
Test with at least 5 Persian speakers on Android/iOS Telegram (including low-end device), 2–4 players per session; ask them to create/join, roll, buy, trade and finish without coaching. Record confusing labels, wrong taps, completion time, contrast/legibility, connectivity. Approval before public release.

Use the painted theme and local SVG ornaments specified in assets/manifest.json; see docs/13-svg-art-direction.md. Phone-first screens and privacy follow docs/12-phone-verification.md. Preserve invite routing through onboarding. Add visual tests for 320–430px, low-end devices and reduced motion.
