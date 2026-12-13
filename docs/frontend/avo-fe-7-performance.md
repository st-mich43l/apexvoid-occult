# FE-7 performance evidence

Measurements are laboratory comparisons of local production Nginx images using Chromium, a 4× CPU slowdown and no network throttling. Seven runs were alternated for each comparison; figures below are medians unless stated otherwise. The baseline is the alpha.7 image; the candidate is alpha.8 at `31daa48be89b1cba98a242dacad84f1c68bbc23e`. These are not field INP measurements or physical-device results. Cold navigation times include the benchmark's network-idle wait and compare different legacy and native implementations.

| Measurement | alpha.7 | alpha.8 |
|---|---:|---:|
| Cold article navigation | 1,948 ms | 783 ms |
| Warm article navigation | 954 ms | 91 ms |
| Article CLS | 0.0304 | 0.0630 |
| Article initial encoded JavaScript / CSS / fonts | 82,051 / 13,781 / 0 bytes | 88,188 / 17,437 / 246,004 bytes |
| Home LCP | 116 ms | 124 ms |
| Home CLS | 0.001 | 0.001 |
| Home total blocking time | 0 ms | 0 ms |
| Chart interaction | 92.8 ms | 92.0 ms |
| Warm export | 509.3 ms | 508.5 ms |

The candidate's explicit article search took 90 ms in this lab. The three source article data files total 75,204 bytes uncompressed and 16,104 bytes when gzipped together; this is a content-size indicator, not a measurement of the actual transferred search chunks. The candidate home bundle report shows 53,280 bytes of gzipped JavaScript and 12,319 bytes of CSS, below the configured 150,000 / 50,000 byte budgets.

On the candidate's mobile-sized library landing, median navigation was 644 ms, with initial encoded resources of 62,614 bytes JavaScript, 15,508 bytes CSS and 66,392 bytes fonts. A scripted roughly one-second scroll recorded 61–62 animation frames and no long tasks in each of seven runs. The article runs observed at most one long task for the candidate and none for the baseline. This synthetic scroll does not establish real-device smoothness. The article font transfer and higher measured article CLS deserve review on actual connections and devices; the previously reported FE-5 performance difference is not isolated by this comparison.

Raw measurements: [article](avo-fe-7-evidence/performance/article.json), [home](avo-fe-7-evidence/performance/home.json), [library](avo-fe-7-evidence/performance/library.json).
