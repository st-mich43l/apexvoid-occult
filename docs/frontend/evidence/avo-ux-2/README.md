# AVO-UX-2 visual evidence

Legacy React before-state and native SvelteKit after-state screenshots use the same chart fixture: 21 September 1991, giờ Dậu, UTC+7, female, Nam Phái, viewing year 2026. Chromium generated the native captures after the chart layout and export changes.

| Capture | File |
|---|---|
| Legacy full chart | [legacy-before-desktop.png](legacy-before-desktop.png) |
| Legacy mobile chart | [legacy-before-mobile-overview.png](legacy-before-mobile-overview.png) |
| Legacy mobile palace detail | [legacy-before-mobile-detail.png](legacy-before-mobile-detail.png) |
| Full chart, dark appearance | [native-desktop-dark.png](native-desktop-dark.png) |
| Full chart, light appearance | [native-desktop-light.png](native-desktop-light.png) |
| Dense palace | [native-dense-palace.png](native-dense-palace.png) |
| Exported PNG | [native-export.png](native-export.png) |
| Mobile overview | [native-mobile-overview.png](native-mobile-overview.png) |
| Mobile palace detail | [native-mobile-detail.png](native-mobile-detail.png) |
| Bản mệnh | [layer-natal.png](layer-natal.png) |
| Đại Vận | [layer-major-fortune.png](layer-major-fortune.png) |
| Lưu Niên | [layer-annual.png](layer-annual.png) |
| Tiểu Hạn | [layer-small-fortune.png](layer-small-fortune.png) |
| Lưu Nguyệt | [layer-month.png](layer-month.png) |

The mobile overview is the chart's 390px local-scroll viewport at its initial horizontal position; it shows a readable palace column and the next column peeking in, without sticky application chrome over the evidence. The grid retains 1200px width so users can scroll horizontally without shrinking the palace content. The legacy desktop and mobile chart captures provide the structural before-state for the same fixture. WebKit could not launch because this host lacks the Playwright dependencies, including `libicu74`; the host provides ICU 78. Explicit owner visual approval remains pending.
