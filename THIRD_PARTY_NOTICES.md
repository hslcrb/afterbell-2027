# Third-party notices

After Bell adapts the following components and shader. Their original authors retain their copyrights. The 2026-12-03 visual rebuild combines their source implementations with Korean benefit data, plain CSS, the existing `motion/react` dependency, native dialog/buttons, reduced-motion handling and application-specific navigation. The original Segmented Tabs and Filter Toolbar notices below remain applicable after restyling.

## Segmented Tabs — Micka Touillaud

- Original component: https://21st.dev/@micka_design/components/tabs-base
- Upstream license: https://github.com/mickadesign/fluid-functionalism/blob/main/LICENSE
- Adaptation: `components/ui/segmented-control.tsx`

MIT License

Copyright (c) 2026 Micka Touillaud

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Filter Toolbar — Elia Kuratli

- Original component: https://21st.dev/@kuratlielia/components/filter-toolbar
- Upstream license: https://github.com/kuratlielia/arc-library/blob/main/LICENSE
- Adaptation: `components/ui/filter-toolbar.tsx`

MIT License

Copyright (c) 2026 Elia Kuratli

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## God Rays — Paper Design / Paper Shaders

- 21st.dev component: https://21st.dev/@paper-design/components/god-rays (demo 17973)
- Upstream: https://shaders.paper.design/god-rays
- Upstream license: https://github.com/paper-design/shaders/blob/main/LICENSE
- Upstream NOTICE: https://github.com/paper-design/shaders/blob/main/NOTICE
- Adaptation: `components/ui/god-rays.tsx`, used by `components/graduation-hero.tsx`
- License: Apache License, Version 2.0. The full upstream license is retained unchanged in [licenses/Apache-2.0-Paper-Shaders.txt](licenses/Apache-2.0-Paper-Shaders.txt).
- The upstream NOTICE is retained unchanged in [licenses/NOTICE-Paper-Shaders.txt](licenses/NOTICE-Paper-Shaders.txt).

Modified for After Bell on 2026-12-03: the palette and timing, pause/resume controls, reduced-motion output, failure fallback and memoized integration were adapted. The original shader field and renderer lifecycle remain. A prominent modification notice is also present in the source file.

Upstream NOTICE:

> Powered by Paper Shaders:
> https://shaders.paper.design

## Spotlight, Dock and Animated Number — Julien Thibeaut / Motion Primitives

- Author: `ibelick` / Julien Thibeaut
- Components: https://21st.dev/@ibelick/components/spotlight (1500), https://21st.dev/@ibelick/components/dock (990), https://21st.dev/@ibelick/components/animated-number (1429)
- Upstream license: https://github.com/ibelick/motion-primitives/blob/main/LICENCE.md
- Adaptations: `components/ui/spotlight.tsx`, `components/ui/navigation-dock.tsx`, `AnimatedDay` in `components/graduation-hero.tsx`
- The original motion logic is adapted to `motion/react`, native controls, plain CSS and reduced motion. Pointer listener cleanup and coordinate handling are corrected for the application.

Full upstream license is also retained in [licenses/MIT-Motion-Primitives.txt](licenses/MIT-Motion-Primitives.txt).

MIT License

Copyright (c) 2024 ibelick

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
app/page.tsx

## Interactive Hover Button — Dillion Verma / Magic UI

- Author: `dillionverma` / Magic UI
- Component: https://21st.dev/@dillionverma/components/interactive-hover-button (969)
- Upstream: https://magicui.design/docs/components/interactive-hover-button
- Upstream license: https://github.com/magicuidesign/magicui/blob/main/LICENSE.md
- Adaptation: `components/ui/interactive-button.tsx`
- The expanding dot and swapping labels are retained with plain CSS, keyboard focus, touch and reduced-motion handling.

Full upstream license is also retained in [licenses/MIT-Magic-UI.txt](licenses/MIT-Magic-UI.txt).

MIT License

Copyright (c) Magic UI

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Dialog — ebnsina / Sina UI

- Author: `ebnsina`
- Component: https://21st.dev/@ebnsina/components/dialog (43876, Sheet dialog)
- Upstream: https://github.com/ebnsina/sinaui
- Upstream license: https://github.com/ebnsina/sinaui/blob/main/LICENSE
- Adaptation: `components/offer-dialog.tsx`
- The native dialog, edge sheet composition and backdrop pointer guard are adapted to React, existing history callbacks and benefit data.

Full upstream license is also retained in [licenses/MIT-Sina-UI.txt](licenses/MIT-Sina-UI.txt).

MIT License

Copyright (c) 2026 ebnsina

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Table — Origin UI

- Component: https://21st.dev/@originui/components/table (95)
- Original collection: https://originui.com/tables
- MIT source snapshot: https://github.com/shadcn/originui/blob/main/LICENSE.md
- Adaptation: named table primitives in `components/compare-benefits.tsx`
- Plain CSS replaces utility classes. The comparison data, named scroll region and application dialog behavior are specific to After Bell. This notice applies to the retrieved MIT table implementation, not to unrelated code in successor projects.

Full upstream license is also retained in [licenses/MIT-Origin-UI.txt](licenses/MIT-Origin-UI.txt).

MIT License

Copyright (c) 2025 Origin UI

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Search Toolbar Page Header — 7Ovr / Oliver

- Author: `olewandowski1` / 7Ovr
- Component: https://21st.dev/@olewandowski1/components/page-header-5 (26793)
- Upstream registry: https://7ovr.com/r/page-header-5.json
- Upstream license statement: https://7ovr.com/license
- Standard MIT-0 text: https://opensource.org/license/mit-0
- Adaptation: search header, filter arrangement and view switch in `components/dashboard.tsx`

The component's 21st.dev page identifies it as MIT-0. 7Ovr's license page states that free blocks use MIT-0. The standard permission and warranty text is retained in [licenses/MIT-0-7Ovr.txt](licenses/MIT-0-7Ovr.txt). No copyright year is inferred where the block does not supply one.

MIT No Attribution (MIT-0)

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Wanted Sans

Wanted Sans is distributed under the SIL Open Font License. The font's complete license and provenance are retained in `public/fonts/wanted-sans/OFL.txt` and `public/fonts/wanted-sans/SOURCES.md`.
