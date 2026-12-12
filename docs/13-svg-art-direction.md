# Palace handoff

Use the palace section of assets/manifest.json and docs/14-handoff.md for the active build. The following sections preserve historical specifications for earlier alternatives.

## Royal Garden • visual handoff v2

The active artwork lives in assets/paint. Use the painted section of assets/manifest.json as the primary mapping. The 20 square scenes follow board indices 00 through 19. Files 20 through 23 supply the seat portraits, reused as miniature pawn medallions. The full garden is a separate landscape painting. All three event images map to the same event behavior.

Use dark emerald enamel, fine brass edges, illustrated tile faces, white captions over a dark lower gradient and gold values. Use the cream deed panel for exact numbers. At compact widths keep a short caption on the board, preserve full names in accessible labels and open a dismissible bottom sheet. Show the entire painting in the zoom dialog. Keep the gallery and help controls outside the movement path. The preview is a static game snapshot with interactive inspection.

Use Noto Sans Arabic Bold for labels and Noto Naskh Arabic Bold for display lettering. Fonts and license are bundled under assets/fonts. The HTML embeds these assets for offline review. Production should reuse external hashed local files. Target 2 MiB for all painted WebP files combined. Verify visual quality in Telegram at 320–430 CSS pixels and at desktop widths. Keep the previous local SVG set as a fallback and honor its validation rules below.

## Archived vector theme

# Persian palace miniature art direction

The three supplied images are the visual brief for v1.3–1.5. The landscape board establishes the courtyard hierarchy and flanking information panels. The compact board establishes the illuminated tile ring, coin treatment and strong turn CTA. The turquoise queen establishes the portrait treatment through jewel-toned textiles, floral embroidery, crown, metalwork and expressive faces. Draw original compositions for بازار داریک. Treat the architecture and costume as stylized fantasy.

| Layer | Direction | Production use |
|---|---|---|
| Palace and garden | Turquoise dome with interlaced tiles, patterned iwans, carved windows, distant mountain facets, cypress alleys, rose clusters and a stepped reflecting pool | One SVG in the center of the board. Reuse its cropped scene for welcome and results. Board state sits in a separate DOM layer |
| Tile ring | Warm parchment, gold-edged illustrated scenes, etched category bands and distinct foreground props | Each of the 20 indexed scenes has its own SVG. Preserve full Persian names and use a compact caption on narrow boards. The deed shows the uncropped scene and full name |
| Frame | Deep enamel teal panels, double gold keylines, twelve-petal rosettes, floral vines and geometric bands | Restrict repeated tilework to the outer frame. Action and number surfaces use solid fills |
| Court portraits | Queen in turquoise, sage in lapis, envoy in magenta, guard in amber. Use rosette halos, brocade, stitched trim and individually colored jewelry in larger views | Four visual seat presets in manifest order. Use in player strip, lobby and results. Portraits confer no abilities |
| Pawns | Flower, bird, cypress, lion on distinct seat pedestals | Match each portrait with its symbol. Use seat number and accessible player name alongside color. Fan co-located pawns within their tile |
| UI illustrations | Stamped Daric coin, sealed scroll for events, existing phone and trophy vectors | Coin precedes virtual-price context. Event art can appear on the history card. Phone verification gets a small accent above the form |

Art is layered behind or beside DOM text. Decorative artwork is hidden from assistive technology. Details reuse the tile art at a larger size. Use local SVGs for tiles, portraits and frame. The three market-event illustrations are visual variants of the same event tile type. No external icon service or raster payload. Do not copy fictional UI values, faces or tile positions from the supplied images.

## SVG and performance contract

- Tile miniatures use a 150×100 viewBox and target ≤12 KiB raw per scene. Pawn artwork uses a 64×64 viewBox and targets ≤3 KiB raw per file. Portraits use a 144×160 viewBox and target ≤8 KiB each. The tilework repeat is ≤4 KiB. The garden scene uses a 600×400 viewBox and targets ≤32 KiB. Total shipped SVG budget is ≤240 KiB raw. The HTML concept is a separate review artifact.
- Validate XML and enforce a tag and attribute allowlist in CI. Reject scripts, event attributes, foreignObject, embedded images/fonts, links, CSS imports and remote references. Permit same-file fragment references to defined motifs, paint patterns and gradients in the garden, tilework and court illustrations. Reject unresolved, cyclic or nonlocal references.
- Manifest resolves all 20 tile indexes and four portrait/pawn pairs. Files load as local images or trusted compiled components. Use hashed caching and defer large portrait/detail art if only the pawn is visible.
- Review at 320–430 CSS px in Android and iOS Telegram, plus wide desktop. Check foreground silhouettes at the narrowest board size, short captions and full deed names, text contrast, selected/focused tiles, overlapping tokens and reduced motion. Review fine illustration detail at its full-size view and silhouettes at their actual board size. Check brand and art clearance before public release.


[Current local edition](../play/Daric-Palace-Play.html) · [Earlier vector sheet](../assets/preview.svg)
