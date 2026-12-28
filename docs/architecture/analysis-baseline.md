# Analysis baseline

**STATUS: CURRENT** · measured 2026-12-28 on `4b4ecec`

What the four released modules actually output, on 1,500 seeded invented charts
per school (births 1950–2019, viewing years 2020–2031). This measures spread, not
accuracy: nothing here says a reading is right.

Rerun after any change to star placement, brightness or scoring:

```bash
npm run research:analysis-baseline
```

| Module | School | p10 / p50 / p90 | Labels |
| --- | --- | --- | --- |
| Palace Overview V1.2 | Nam Phái | 35.0 / 66.3 / 86.2 | supportive 32.4%, strong 30.4%, guarded 21.9%, balanced 13.1%, low 2.2% |
| | Trung Châu | 46.3 / 67.8 / 85.3 | supportive 38.8%, strong 30.8%, balanced 16.6%, guarded 13.0%, low 0.8% |
| Annual Axes | Nam Phái V0.12 | 44.3 / 51.2 / 59.4 | balanced 53.3%, guarded 37.9%, supportive 8.6%, strong 0.1% |
| | Trung Châu V0.2 | 49.5 / 54.9 / 60.7 | balanced 75.6%, supportive 12.7%, guarded 11.7% |
| Major Fortune V0.5 | Nam Phái | 33.8 / 59.8 / 76.3 | support 35.6%, mixed 34.7%, strong-support 14.0%, pressure 11.7%, strong-pressure 4.0% |
| | Trung Châu | 37.5 / 63.0 / 77.5 | support 39.9%, mixed 33.2%, strong-support 14.7%, pressure 9.8%, strong-pressure 2.4% |
| Monthly Flow V0.3 | Nam Phái | 27.4 / 56.9 / 80.0 | favorable 33.2%, obstructed 22.4%, breakthrough 20.3%, stable 16.3%, alert 7.9% |

## Before and after the December corrections

Same charts on `85d64f6`, the commit before the calendar, placement and
brightness fixes and the V0.12 release:

| Module | School | Scores that moved | Labels that changed |
| --- | --- | --- | --- |
| Palace Overview | Nam Phái | 89.9% (median 1.1, max 65.8) | 13.6% |
| | Trung Châu | 98.7% (median 3.2, max 66.5) | 30.7% |
| Annual Axes | Nam Phái | 71.5% (median 10.1, max 37.9) | 44.9% |
| | Trung Châu | 84.0% (median 0.3, max 17.0) | 7.2% |
| Major Fortune | Nam Phái | 26.7% (max 43.1) | 13.3% |
| | Trung Châu | 43.3% (max 75.0) | 25.6% |
| Monthly Flow | Nam Phái | 84.3% (median 3.6, max 71.8) | 32.1% |

Individual charts changed a lot, but the spread of each unchanged module moved by
a few points at most in Nam Phái. The label cut-offs were left alone.

## What stands out

1. **The decade adds nothing to 73.2% of Nam Phái yearly scores.** V0.12 counts a
   Đại Vận factor only when it falls in a palace of that axis. The owner decided on
   2026-12-24 that the decade is the base of the year. V0.15 does this; V0.12 cannot.
2. **Palace Overview leans favourable.** 63% of Nam Phái and 70% of Trung Châu
   palaces get one of the top two labels.
3. **Every monthly score skips one rule.** The element relation between the month
   palace and the birth element waits for approval, so it scores 0 in all 18,000
   months. A month palace without a main star also gets no borrowed star (16%).

These need expert review. None is fixed by moving a cut-off.
