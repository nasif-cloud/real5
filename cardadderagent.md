Card Adder Agent — Data ingestion guidelines

Purpose
- Provide a strict, minimal checklist for adding new card entries so the ingestion pipeline reliably preserves the `emoji` value and other important fields.

Formatting rules
- Each card object must include an explicit `emoji` property when a visual icon is required.
- Valid emoji formats (recommended order):
  - Custom Discord emoji: `<:name:123456789012345678>` or `<a:name:123456789012345678>` (must include both name and ID, no surrounding whitespace).
  - Unicode emoji: any standard unicode character/string (e.g. `🎴`, `🔹`).
- Do not include commas, trailing comments, or extra quoting inside the emoji string. Example: `emoji: "<:Luffy:1492353158960124037>"`.
- Emoji strings must not contain leading or trailing whitespace. A whitespace-only emoji string is treated as missing.
- If the card has attribute `BASE` and no custom `emoji` is provided, the ingestion will automatically assign the global BASE fallback symbol `•`.

Character name and capitalization rules
- `character` fields must use proper title-case capitalization consistent with the One Piece source material (e.g. `"Monkey D. Luffy"` not `"monkey d. luffy"`).
- Do not change the capitalization of an existing `character` name without updating all alias entries to match.
- Aliases in the `alias` array should be fully lower-case strings to support case-insensitive lookup.

Best practices
- Prefer custom Discord emoji with IDs only when the emoji is hosted in a server the bot has access to. Otherwise use a unicode fallback.
- Keep `emoji` values short and do not include markup or markup-like characters beyond the required `<:name:id>` wrapper for custom emoji.
- Validate the emoji locally before submitting: paste into Discord and verify it renders for the bot account.

Examples
- Valid custom emoji:
  - emoji: "<:4232:1511143040085704856>"
- Valid unicode emoji:
  - emoji: "🎴"
- BASE fallback handled automatically — do not rely on a missing emoji to be replaced with a server-only emoji.

Validation checklist for contributors
- [ ] `id` is present and unique
- [ ] `attribute` is set (STR/DEX/QCK/INT/PSY/BASE)
- [ ] `rank` is provided (D/C/B/A/S/SS/UR)
- [ ] `emoji` present (preferred) or acceptable to rely on BASE fallback
- [ ] `image_url` points to a valid image

If an ingestion bug is found after adding cards, open an issue and include the exact raw file diff of the card(s) added so the pipeline can reproduce and fix parsing errors.