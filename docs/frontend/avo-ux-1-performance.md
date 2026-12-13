# AVO-UX-1 performance evidence

Local Chromium lab, production Nginx images, loopback, no network throttle, 4× CPU throttling. Seven alternating alpha.6/alpha.7 samples; [raw homepage and chart samples](avo-ux-1-comparison.raw.json). Alpha.6 image uses `f87dcde` (the tested implementation underlying merged production `74d2eb4`); alpha.7 image uses `fc5ec0c`. Numbers include layout/paint and vary by machine; they are not field INP or real-device results.

| Median | alpha.6 | alpha.7 |
|---|---:|---:|
| Home LCP / CLS / lab TBT | 132 ms / 0.002 / 0 ms | 124 ms / 0.001 / 0 ms |
| Navigate to Tử Vi | 182.4 ms | 169.1 ms |
| Generate / regenerate | 94.4 / 15.5 ms | 88.1 / 15.8 ms |
| Palace selection / theme | 13.2 / 24.1 ms | 14.3 / 26.1 ms |
| First / warm PNG | 721.3 / 493.4 ms | 679.7 / 509.4 ms |

Homepage initially requested compressed JS/CSS/font bytes were 60,036 / 15,365 / 123,912 for alpha.6 and 60,908 / 14,882 / 79,304 for alpha.7; [resource list](avo-ux-1-payload.raw.json). These exclude response headers and are one cold sample. Requested JS and CSS are below the 150 KB and 50 KB gzip budgets; sampled LCP, CLS and homepage TBT meet the lab targets. Fonts include the on-demand Bát Tự CJK subset used in the homepage preview.

Seven alpha.7 analytical interaction samples are in [analysis raw data](avo-ux-1-analysis.raw.json): first visible Palace 144.7 ms, Annual 179.2 ms, Major 129.9 ms, Monthly 145.4 ms; Major and Monthly selection 63.9 and 63.5 ms. They include browser automation, computation and rendering, and do not isolate computation or prove equivalent workload against alpha.6.

The earlier FE-4→FE-5 generation regression remains unisolated; this comparison does not close it. See [FE-6 performance](avo-fe-6-performance.md). Repeat on physical devices and profile any material differences before release.
