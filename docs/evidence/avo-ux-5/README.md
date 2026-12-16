# AVO-UX-5 visual evidence

Screenshots and measurements were captured from the focused Playwright acceptance suite after the final column-width adjustment. The fixture covers Nam Phái and Trung Châu with annual stars, Tứ Hóa, Phi Hóa, and supported temporal labels enabled.

## Three-way visual comparison

The supplied Tuvi.vn sample is the structural reference. Its image is embedded in the original request and is not duplicated in this repository. The production deployment is linked for direct review. The browsing environment could not capture `fate.apexvoid.net`, so the cells below link to the live page instead of presenting an unverified production screenshot. Reviewers should compare the supplied sample and live production with the new screenshots before accepting the visual change.

| Appearance | Supplied reference | Current production | New implementation |
| --- | --- | --- | --- |
| Light | [Tuvi.vn chart reference](https://tuvi.vn/) | [fate.apexvoid.net](https://fate.apexvoid.net/tu-vi) | [1366 × 768](avo-ux5-nam-phai-desktop-1366x768-light.png) · [1920 × 1080](avo-ux5-nam-phai-desktop-1920x1080-light.png) |
| Dark | [Tuvi.vn chart reference](https://tuvi.vn/) | [fate.apexvoid.net](https://fate.apexvoid.net/tu-vi) | [1366 × 768](avo-ux5-nam-phai-desktop-1366x768-dark.png) · [1920 × 1080](avo-ux5-nam-phai-desktop-1920x1080-dark.png) |

Additional [mobile portrait Light](avo-ux5-nam-phai-mobile-portrait-390x844-light.png), [mobile portrait Dark](avo-ux5-nam-phai-mobile-portrait-390x844-dark.png), and [full-detail PNG export](avo-ux5-full-detail.png) are included. Equivalent appearance captures for Trung Châu are also included.

## Measured chart geometry

`chart-metrics.json` contains measurements for both schools at all seven required viewport sizes. The rendered star identity set matched the authoritative projection at every tested viewport. Clipped star text: zero. Clipped palace text: zero. The center metadata and enabled Phi Hóa labels were also verified.

| School | Viewport | Intrinsic chart | Displayed chart | Scale | Expected / rendered stars | Clipped stars | Minor text at display scale |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Nam Phái | 1366 × 768 | 958 × 1027 | 524 × 561 | 0.547 | 123 / 123 | 0 | 6.83 px |
| Nam Phái | 1920 × 1080 | 958 × 1027 | 815 × 873 | 0.850 | 123 / 123 | 0 | 10.63 px |
| Nam Phái | 390 × 844 | 958 × 1027 | 376 × 403 | 0.392 | 123 / 123 | 0 | 4.91 px |
| Trung Châu | 1366 × 768 | 982 × 1043 | 529 × 561 | 0.538 | 121 / 121 | 0 | 6.73 px |
| Trung Châu | 1920 × 1080 | 982 × 1043 | 822 × 873 | 0.837 | 121 / 121 | 0 | 10.47 px |
| Trung Châu | 390 × 844 | 982 × 1043 | 376 × 399 | 0.383 | 121 / 121 | 0 | 4.79 px |

The compact overview preserves every star, but dense labels are small on phones and at 1366 × 768. Use zoom, natural-size mode, or the palace detail view to read them. The acceptance does not treat the overview as legible at every scale.

Roboto Condensed measured narrower than Be Vietnam Pro for the representative star labels; Vietnamese and Traditional Chinese glyph checks passed. The browser suite verified both appearances, fullscreen, zoom, temporal filters, relationship overlays, and full-detail export in Chromium, Firefox, and WebKit.
