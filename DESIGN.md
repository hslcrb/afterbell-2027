# After Bell · light after the bell

## 2026-12-03 complete visual rebuild

The user requested a complete replacement of the ticket interface, assembled from existing 21st.dev components with limited adaptations. This direction supersedes the earlier ticket/stub design. The audience remains Korean students choosing post-exam experiences together.

## Compact token system

- Carbon `#08080b`: uninterrupted dark canvas.
- Graphite `#121216`: quiet offer and control surfaces.
- Chalk `#f5f3ef`: readable text and primary actions.
- Silver `#9a9aab`: secondary information.
- Dawn `#f5c39c`: warm small accents and deadlines.
- Haze `#b9adff`: light within the hero shader, not a repeated card theme.

Wanted Sans handles Korean headings and large tabular countdown numerals. Content is left aligned; the immersive graduation stage is centered. Body copy stays at 14–16px, with 44px or larger primary controls.

## Composition

A full-width God Rays shader turns the graduation countdown into a luminous stage. A compact wordmark and floating navigation sit above it. The actual graduation date and remaining time stay explicit, while server-rendered text appears before the shader initializes.

The stage flows into a small selection of real, currently available experiences. The directory changes rhythm: a narrow category/filter rail at left and a search/sort toolbar with a two-column offer collection at right. A list option supports quicker scanning. Mobile uses a compact category strip, expandable filters, one-column offers and floating bottom navigation.

Offer cards are quiet brand-and-benefit surfaces with pointer-following light. A right-edge detail sheet shows practical terms. Comparison is a large readable table. No ticket perforations, dated stubs or barcodes remain.

## Existing components, adapted

- Paper Design God Rays: actual shader code and lifecycle, with palette and motion controls adapted.
- Motion Primitives Spotlight and Dock: pointer-following card light and navigation magnification.
- Magic UI Interactive Hover Button: primary action transition.
- Search Toolbar Page Header: search, status/sort controls and grid/list composition.
- Existing 21st.dev Segmented Tabs and Filter Toolbar: moved into the new rail and toolbar hierarchy.

Source versions and licenses are recorded separately. Catalog demo data never enters the benefits dataset.

## Review against the brief

The rebuild changes the hero object, navigation, layout rhythm, cards, details and comparison surfaces. Shader motion supplies the expressive moment; reading and choosing remain calm. The luminous stage expresses the last school bell and the time before graduation.

Source-backed benefits, KST status calculation, list-sharing IDs, bookmarks and browser-back behavior stay intact. Shader rendering is isolated from the clock, pauses offscreen or in hidden tabs, respects reduced motion and has a non-WebGL fallback. Visible controls allow motion to stop.
