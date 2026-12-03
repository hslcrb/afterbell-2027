# Wanted Sans for Korean text

Selected on 1 December 2026 for the Third Portfolio. The page keeps Manrope for Latin characters and numerals. Wanted Sans supplies Hangul through a scoped `@font-face` Unicode range in `app/third-portfolio/portfolio-font.css`.

## Source and license

- Discovery reference: [Wanted Sans on Noonnu](https://noonnu.cc/font_page/1269).
- Authoritative project: [wanteddev/wanted-sans](https://github.com/wanteddev/wanted-sans).
- Source revision: [`02c9b822349c188ada95f9e2d90c2ed18f853235`](https://github.com/wanteddev/wanted-sans/tree/02c9b822349c188ada95f9e2d90c2ed18f853235).
- Font source: [`packages/wanted-sans/fonts/webfonts/variable/complete/woff2/WantedSansVariable.woff2`](https://github.com/wanteddev/wanted-sans/blob/02c9b822349c188ada95f9e2d90c2ed18f853235/packages/wanted-sans/fonts/webfonts/variable/complete/woff2/WantedSansVariable.woff2).
- Copyright 2024 The Wanted Sans Project Authors. SIL Open Font License 1.1; the unmodified upstream notice is included in `OFL.txt`.

The font and notice are byte-identical to the files at the recorded upstream revision. No outlines, names, metrics or font tables were edited. The CSS family alias `IRIS Wanted Hangul` scopes use within this application; it is not a renamed font binary or a claim to authorship.

| File | Bytes | Upstream Git blob | SHA-256 |
| --- | ---: | --- | --- |
| `WantedSansVariable.woff2` | 1,289,292 | `edca6ec90a39ee96ba1a8927fe5e624438ce22a6` | `4259e7e9a172e634c2cb419d793b84148990316341e910443e5d10965b2c8f16` |
| `OFL.txt` | 4,394 | `de64d7050da4906548292a504c8da5ac04957a79` | `db345ad0216d0b73ba5dd3a540507281da6695f234e0a4e70cf2e1a8f30d4331` |

## Delivery choice

The complete upstream variable font avoids a text-specific subset becoming incomplete when Korean project copy changes. A local `fc-scan` inspection reported all 11,172 modern precomposed Hangul syllables. The source module's 306 distinct Korean syllables were present at this checkpoint. The font is served from the same site with `font-display: swap`; there is no runtime CDN font request.

The Unicode range permits Hangul syllables and jamo blocks, while excluding Latin letters, ASCII punctuation and numerals. A range declaration does not add glyphs missing from the upstream font: archaic or decomposed jamo without an upstream glyph still use the remaining system fallback. Ordinary authored Korean copy uses precomposed syllables. Browser loading and rendered type must be inspected in the integrated page; the local coverage check is not a screenshot or a claim about browser fallback behavior.
