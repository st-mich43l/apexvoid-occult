# AVB-1 Bát Tự calculation requalification plan

Status: **AVB1_CALCULATION_PARTIAL**. Native birth-time inputs and interval comparisons are implemented. Default Gregorian Khởi Vận promotion requires owner review.

Baseline master: `079c37d19a01728872e41ca2dc1d6824f2bf71a0`. Baseline native version `3.0.0-alpha.16`. This PR targets `3.0.0-alpha.18` and keeps Gregorian Khởi Vận in the comparison panel.

## Baseline findings

| Area | Reproduced behavior | Scope of proposed change |
|---|---|---|
| Khởi Vận | Female profile, 1991-09-21 18:00 UTC+7. Traditional age 5 years, 9 months, 10 days. Current start: 1997-06-01 12:18:19.177 UTC. Gregorian addition comparator: 1997-07-01 11:00 UTC, about 29.95 days later. | Separate solar-term distance, traditional conversion, age display, and civil calendar addition. Preserve the released behavior as a compatibility control. |
| Đại Vận | Later starts are spaced by ten mean tropical years. No explicit end is recorded, so the native lookup extends the final period indefinitely. | Model half-open start/end intervals for the candidate convention. |
| Lưu Niên | Each labelled year belongs to one Đại Vận by Gregorian start year. In the sample, all of 1997 is assigned to the first Đại Vận. | Use consecutive Lập Xuân instants and list all overlapping periods. Retain the year-label adapter for existing consumers. |
| Birth time precision | The native branch selector chooses a representative hour and can yield a single start timestamp even when the exact time is unknown. | Support exact minute input and branch intervals. Show alternatives when an interval crosses a solar term or day boundary. Explicitly anchor a Tý interval to the intended civil date. |
| Civil time and longitude | The default day turns at 23:00 local civil time. The leap-day probe switched day and hour pillars at 23:00 and retained them at midnight. The flag `earlyLateZi` has no distinct effect. Apparent solar time is metadata. | Preserve the default and document unsupported split-Tý combinations. Keep civil time, UTC, local mean solar time, and apparent solar time distinct. |
| Historical timezones | The native form offers UTC+7 and UTC+8. The historical Hồ Chí Minh zone also records offsets such as UTC+7:06:30 and UTC+9. | Qualify historical cases separately with a documented location, era, offset and source revision. Require an explicit choice when the historical record is ambiguous. |

## Implementation sequence

1. Build an independent fixture corpus covering all stems, branches, genders and month-changing solar terms. Include Lập Xuân, 23:00, midnight, leap years, historical Vietnamese offsets, both longitude correction signs, forward and reverse luck cycles, and overlapping annual and decade periods. Record source revisions, civil and UTC instants, rounding and expected results.
2. Verify the four pillars and existing VSOP87 term calculation. Retain the strict under-two-minute limit. Use civil time as the default. Compare terms at published precision, with before/after fixtures outside the reference uncertainty. Keep historical location and offset selection separate from the fixed UTC+7 diagnostic.
3. Compare a versioned Gregorian Khởi Vận candidate with the legacy method. The initial candidate floors to whole traditional days, applies combined Gregorian years and months in the given civil offset with month-end clamping, and then adds calendar days. Document leap-day behavior, equality at a term, and the ten-year anchor. Request convention approval after presenting the independent comparisons.
4. Implement explicit half-open intervals for the approved candidate. Verify time before the first Đại Vận, exact transitions, an annual interval spanning two periods, and the final calculated end. Preserve existing year-label interfaces through an adapter.
5. Display precision, civil and apparent time, convention and chronological intervals in the existing native Bát Tự layout. Run the 48 fixed UTC+7 cases (years 1960/1984/2000/2024, odd months, the 15th at noon, both genders) and report pillar agreement, timing error, start-date differences, impacted charts and unresolved cases.
6. Run root typecheck, full tests and build, native check/test/build, Python unittest, relevant browser checks, API verification where applicable, and `git diff --check`. Update the changelog and approved native version after qualification.

Tử Vi, protected goldens, Vượng/Nhược, Dụng Thần, knowledge tables, shared API contracts and CI/CD remain outside this change.

## Independent references

- [Hong Kong Observatory Almanac](https://www.hko.gov.hk/en/gts/astron2024/almanac2024_index.htm), monthly solar-term tables.
- [US Naval Observatory equation of time](https://aa.usno.navy.mil/faq/eqtime), apparent solar time minus mean solar time.
- [IANA tzdb Asia](https://data.iana.org/time-zones/tzdb/asia), release 2026f as audited.
- [lunar-python 1.4.8](https://pypi.org/project/lunar-python/1.4.8/), pinned implementation comparator after aligning conventions.
- [Tam Mệnh Thông Hội, volume 2](https://zh.wikisource.org/zh-hant/三命通會/卷二), Đại Vận section for historical context. Gregorian calendar-addition choices need separate review.

## Baseline verification

The four existing suites for solar terms, pillars, Lập Xuân annual boundaries, and annual years passed all 14 tests. The synthetic diagnostic above was executed against unchanged Bát Tự and calendar sources. These checks establish compatibility evidence. The independent corpus and 48-case comparison remain implementation deliverables.

## Requalification results

| Comparison | Result |
|---|---|
| Four Pillars | 94/94 exact across 48 fixed UTC+7 diagnostic profiles, 30 boundary examples, four historical offsets and 12 consecutive-day profiles. The combined cases cover all ten stems and twelve branches. |
| HKO month-changing solar terms | 12/12 within two minutes. Absolute error 4.94–50.31 seconds against the published minute values. Pillars agreed three minutes before and after each reference instant. |
| Luck direction and first Đại Vận Can Chi | 48/48 under matched year-stem polarity and gender conventions. |
| Traditional whole-day age and Gregorian onset | 43/48 exact against the independent comparator. The other five differed by one day. |
| Candidate vs. released date | All 48 candidate onsets moved later, by 10.80–40.96 days. The natal pillars and the starting-age representation are shared. |
| Annual crossings | All 48 first Đại Vận onsets split a Lập Xuân year between pre-cycle and the first period. The next nine onsets per case produce 432 annual intervals spanning two Đại Vận. |

The reference generator uses [lunar-python 1.4.8](https://pypi.org/project/lunar-python/1.4.8/) with the Vietnamese civil clock for day and hour (sect 1, day changes at 23:00). It converts the same UTC instant into the comparator's UTC+8 clock for year, month, term distance and luck direction. Yun sect 2 computes age in whole minutes of term distance with subday age discarded for this comparison. The Python generator applies the whole-day age to the original recorded civil date. Four historical Ho Chi Minh City cases use IANA 2026f at +07:06:30, +09:00, +08:00 and +07:00. The HKO data are from the [2024 public XML](https://www.hko.gov.hk/en/gts/astronomy/data/files/24SolarTerms_2024.xml), converted from HKT to UTC. The longitude and apparent-time checks use the [USNO solar coordinate approximation](https://aa.usno.navy.mil/faq/sun_approx), with a 30-second tolerance for the equation of time. Local mean time is UTC plus four minutes per degree east. Apparent time adds the equation of time. Both are metadata.

The Gregorian candidate takes the released whole traditional age (three real days per traditional year, 360 traditional days per year, 30 per month). It adds the combined years and months in the birth civil offset, clamps to the destination month's last day, then adds whole civil days and retains the birth clock. It adds ten-year increments from the original onset with the same clamp, so a February 29 anchor returns to February 29 in a subsequent leap year. All candidate decades and annual Lập Xuân periods use inclusive starts and exclusive ends. The annual model records all overlapping periods, including segments before onset and beyond the calculated sequence. The native workspace's existing year-label controls continue to use released data.

Reproduce the fixtures with `python3 -m pip install --target /tmp/avb-reference lunar-python==1.4.8` and `PYTHONPATH=/tmp/avb-reference python3 scripts/avb-1/reference.py`. Compare the output with `scripts/avb-1/reference.json` and run `npx vitest run src/lib/bazi/avb-1.test.ts`.

## Cần thầy duyệt

The [Tam Mệnh Thông Hội discussion of Đại Vận](https://zh.wikisource.org/zh-hant/三命通會/卷二#論大運) supports the forward/reverse rules and three-day conversion. Gregorian clamp, whole-day rounding and exact term-equality behavior require a modern convention decision. The table shows candidate minus independently calculated onset. The independent library and the engine use different term ephemerides and time precision. These results leave the rounding and ephemeris contributions unresolved for individual cases.

| Birth, civil UTC+7 | Gender | Difference |
|---|---|---|
| 1960-03-15 12:00 | F | −1 day |
| 1960-07-15 12:00 | M | +1 day |
| 1960-07-15 12:00 | F | −1 day |
| 1984-03-15 12:00 | F | −1 day |
| 2000-01-15 12:00 | M | −1 day |

An approximate hour retains the existing representative chart and exposes the distinct pillar ranges. A user can anchor Tý to the date containing 00:00 or the date containing 23:00. The approved 23:00 civil day rollover remains active. The existing `earlyLateZi` flag has no independent effect, and alternative rules for the late-Tý hour stem are unsupported.

## Nghi vấn bug engine cũ

The year can switch at the millisecond-resolution Lập Xuân root while the month switches at the sampled longitude, with a small difference between these instants. The approximate input partitions at both when they differ. The legacy luck calculation can also select a solar term from the wrong year in a millisecond-scale interval where its solved term and sampled longitude disagree. For example, around the computed 2024 Bạch Lộ instant a forward sample one millisecond after the truncated root produced a 121-year starting-age component before falling to about ten years. The published HKO values are minute resolution. The default legacy engine is preserved pending a decision on equality and the authoritative boundary.
