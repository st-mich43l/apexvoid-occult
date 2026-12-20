# AVB-1 Bát Tự calculation requalification plan

Status: **AVB1_CALCULATION_PARTIAL**. This document records the baseline audit and proposed implementation. The engine and released conventions are unchanged.

Baseline master: `079c37d19a01728872e41ca2dc1d6824f2bf71a0`. Native version: `3.0.0-alpha.16`. Proposed target: `3.0.0-alpha.18`, after checking version availability and owner approval.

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
