# AVO-UX-8 visual comparison evidence

All full-page screenshots use the same synthetic birth profile (1991-09-21), 2048×1046 viewport, DPR 1, default browser zoom, and Nam Phái unless labeled otherwise. Legacy and alpha.12 are captured from the existing implementation; corrected captures are from the alpha.13 production build in Chromium. Dense-profile and export captures come from the UX-8 production-container Playwright suite.

## Same-viewport Nam Phái comparison

| Legacy | Previous native alpha.12 | Corrected native alpha.13, dark |
|---|---|---|
| ![Legacy chart](legacy-nam-phai-2048x1046-dark.png) | ![Native alpha.12 chart](current-native-alpha12-nam-phai-2048x1046-dark.png) | ![Corrected native chart](corrected-native-nam-phai-2048x1046-dark.png) |

Corrected native in light mode: ![Corrected native light chart](corrected-native-nam-phai-2048x1046-light.png)

Trung Châu dark/light: [dark screenshot](corrected-native-trung-chau-2048x1046-dark.png) · [light screenshot](corrected-native-trung-chau-2048x1046-light.png)

## Dense and export evidence

Dense palace close-up: ![Dense palace](dense-palace-closeup-dark.png)

Full-detail PNG export: [dark](full-detail-export-dark.png) · [light](full-detail-export-light.png)

## Measured results at 2048×1046

| Renderer | Chart dimensions on screen | Principal font | Auxiliary font | Stars | Missing | Clipped text |
|---|---:|---:|---:|---:|---:|---:|
| Legacy | 857×966 px | 14.6 px | 10.1 px | 123 | Not independently measured | Not independently measured |
| Native alpha.12 | 840×1020 px | 13.1 px | 10.5 px | 123 | 0 | Not measured |
| Native alpha.13 | 590×772 px | 12.3 px | 9.2 px | 123/123 | 0 | 0 |

Alpha.13 keeps the complete chart visible and fixes semantic placement, but the chart is smaller than both measured references at this viewport and its auxiliary labels are below the brief’s 11–13 px desktop target. At 2560×1440 it renders 891×1166 px, with 18.6 px principal and 13.9 px auxiliary text. Treat the 2048 screenshot as an open visual-review item; this PR remains a draft.

Detailed actual SVG text sizes, intrinsic geometry, chart fit, font families, identities and clipping counts across all required viewports and both schools are in [`native-browser-metrics.json`](native-browser-metrics.json). Baseline details are in [`legacy-and-alpha12-2048-metrics.json`](legacy-and-alpha12-2048-metrics.json) and [`alpha12-browser-metrics.json`](alpha12-browser-metrics.json).
