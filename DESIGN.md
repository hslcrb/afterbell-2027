# After Bell design direction

After Bell is a shared post-exam field guide. Its defining object is the final school bell, expressed as a graduation ticket with a large live day count and a dated tear-off stub. The most expressive moment belongs to this ticket; the offer directory stays quiet, compact, and usable.

## Tokens

- Midnight: `#080f21`, the dark canvas.
- Indigo surface: `#111b33`, readable card surfaces.
- Ice: `#f1f4ff`, primary text.
- Periwinkle: `#a9b7ff`, graduation and navigation.
- Coral: `#ffab91`, deadlines and selected details.
- Azure: `#5cbcfb`, informational cues.

Wanted Sans carries Korean copy and display numerals. System Korean sans fonts provide an immediate fallback. Numerals use tabular spacing without a separate monospace font. Display sizes, weight, and deliberate negative space establish hierarchy.

## Layout

A narrow wordmark and share navigation introduce one full-width graduation ticket. The ticket pairs an oversized left-aligned day count with a light lavender dated stub. Time is presented as hours, minutes, seconds below the day count, with a precise statement that the countdown ends at midnight on January 8 in Korea.

The directory starts with a short heading and live availability count. Category tabs precede a search field, regional control, and sort control. Useful offer cards lead with a recognizable brand, a clear price or discount, and the deadline. An accessible dialog reveals eligibility, companions, required documents, and primary links. A mobile bottom rail gives access to saved benefits without shrinking the cards.

## Review and decisions

A generic neon-accent dashboard was rejected in favour of a physical graduation-ticket metaphor. The light ticket stub is a supporting accent inside an otherwise dark interface, not an alternate light theme. Decorative statistics and background gradients were removed. There is one short entrance for the main ticket; motion elsewhere follows user input. No unverified placeholder offers are rendered. Every offer retains its evidence type, last-check date, and link.

Keyboard focus, dialog focus trapping, Escape dismissal, reduced-motion preferences, compact mobile controls, local-only bookmarks, and share/copy fallbacks are part of the baseline. Calendar-day calculations and expiry checks use Korea time.

## 2026-12-03 UX refinement

The graduation ticket remains the visual anchor. The directory now makes the decision path explicit: find, narrow, compare and share. Current availability is the default collection rather than a mixture of verified and uncertain offers.

21st.dev Segmented Tabs informs the moving selected indicator and keyboard navigation; Filter Toolbar informs removable conditions and focus recovery. Both are adapted to native controls, existing Motion and the established palette. No new theme or UI framework replaces the product's visual language.

Search and filters expose their scope through removable chips and a result badge. Mobile controls use 44px targets, search/select inputs use 16px text and actual offer conditions use 14px body text. The filter panel collapses on smaller screens instead of shrinking each control.

Comparison is an explicit choice of up to three benefits. It compares benefits, companions, dates, locations, documents and source state without inventing a common price for coupons and tickets. A selected tray keeps these choices available while browsing. Its placement and page padding reserve space for mobile navigation.

Shared collections encode verified public offer IDs, so two people see the same candidates without sharing local bookmarks. An explicit save action copies a received collection into local favorites. The second-by-second countdown is isolated from discovery state. Core hero content stays visible in server HTML before JavaScript finishes.
