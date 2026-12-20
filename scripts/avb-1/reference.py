"""Generate independent comparator fixtures with lunar-python==1.4.8.

The library's term and civil timestamps use UTC+08. Move the comparison
input from its recorded birth offset to that fixed clock for year/month.
Use the original civil clock and sect 1 (day changes at 23:00) for day/hour.
"""
from calendar import monthrange
from math import atan2, cos, degrees, radians, sin
from datetime import datetime, timedelta, timezone
from importlib.metadata import version
import json

from lunar_python import Solar

assert version("lunar-python") == "1.4.8"

def eight_char(wall):
    value = Solar.fromYmdHms(wall.year, wall.month, wall.day, wall.hour, wall.minute, wall.second).getLunar().getEightChar()
    value.setSect(1)
    return value

def case(wall, offset=420, gender="F"):
    utc = wall.replace(tzinfo=timezone(timedelta(minutes=offset))).astimezone(timezone.utc)
    seasonal = eight_char(utc.astimezone(timezone(timedelta(hours=8))))
    civil = eight_char(wall)
    yun = seasonal.getYun(int(gender == "M"), 2)
    # Compare sect 2 at whole traditional days. Its additional two-hour
    # increments are intentionally outside the whole-day candidate.
    age = [yun.getStartYear(), yun.getStartMonth(), yun.getStartDay()]
    year, month = divmod(wall.year * 12 + wall.month - 1 + age[0] * 12 + age[1], 12)
    month += 1
    clamped = wall.replace(year=year, month=month, day=min(wall.day, monthrange(year, month)[1]))
    onset = (clamped + timedelta(days=age[2])).replace(tzinfo=timezone(timedelta(minutes=offset)))
    return {
        "direction": "forward" if yun.isForward() else "reverse",
        "age": age, "firstPillar": yun.getDaYun(2)[1].getGanZhi(), "onset": onset.astimezone(timezone.utc).isoformat(),
        "civil": wall.isoformat(), "utc": utc.isoformat(), "offsetMinutes": offset,
        "gender": gender, "pillars": [seasonal.getYear(), seasonal.getMonth(), civil.getDay(), civil.getTime()],
    }

matrix = [
    case(datetime(y, m, 15, 12), gender=g)
    for y in (1960, 1984, 2000, 2024)
    for m in (1, 3, 5, 7, 9, 11)
    for g in ("M", "F")
]
boundaries = [case(datetime.fromisoformat(value)) for value in (
    "2024-02-04T15:24", "2024-02-04T15:31", "2024-02-29T22:59",
    "2024-02-29T23:00", "2024-03-01T00:00", "1991-09-21T18:00",
)]
# Historical offsets from IANA tzdb 2026f, Asia/Ho_Chi_Minh. Samples
# avoid zone transitions; all solar and pillar fields are synthetic.
historical = [case(datetime.fromisoformat(value), offset) for value, offset in (
    ("1905-06-15T12:00", 426.5), ("1945-06-15T12:00", 540),
    ("1960-06-15T12:00", 480), ("1976-06-15T12:00", 420),
)]
# HKO 2024 public XML, published minute precision in HKT (UTC+08).
# https://www.hko.gov.hk/en/gts/astronomy/data/files/24SolarTerms_2024.xml
hkt = ("01-06T04:49", "02-04T16:27", "03-05T10:23", "04-04T15:02",
       "05-05T08:10", "06-05T12:10", "07-06T22:20", "08-07T08:09",
       "09-07T11:11", "10-08T03:00", "11-07T06:20", "12-06T23:17")
terms = []
for index, value in enumerate(hkt):
    instant = datetime.fromisoformat(f"2024-{value}+08:00").astimezone(timezone.utc)
    for minutes in (-3, 3):
        civil = instant.replace(tzinfo=None) + timedelta(hours=7, minutes=minutes)
        boundaries.append(case(civil))
    terms.append({"longitude": (285 + 30 * index) % 360, "utc": instant.isoformat()})

cycle = [case(datetime(2024, 8, 12 + index, index * 2)) for index in range(12)]

def solar_reference(utc, longitude):
    # USNO approximate solar coordinates, apparent longitude and right ascension.
    instant = datetime.fromisoformat(utc)
    days = (instant - datetime(2000, 1, 1, 12, tzinfo=timezone.utc)).total_seconds() / 86400
    g = radians(357.529 + 0.98560028 * days)
    q = (280.459 + 0.98564736 * days) % 360
    apparent = radians(q + 1.915 * sin(g) + 0.020 * sin(2 * g))
    obliquity = radians(23.439 - 0.00000036 * days)
    ra = degrees(atan2(cos(obliquity) * sin(apparent), cos(apparent))) % 360
    equation = ((q - ra + 180) % 360 - 180) * 4
    return {"utc": utc, "longitude": longitude, "eotMinutes": equation}

solar = [solar_reference("2024-02-15T05:00:00+00:00", 109),
         solar_reference("2024-11-03T05:00:00+00:00", 103)]
sections = {
    "matrix": matrix, "boundaries": boundaries, "historical": historical,
    "cycle": cycle, "terms": terms, "solar": solar,
}
print("{")
print('  "reference": "lunar-python 1.4.8 with civil sect 1 and UTC+08 solar terms. IANA tzdb 2026f for historical offsets.",')
for section_index, (name, entries) in enumerate(sections.items()):
    print(f'  "{name}": [')
    print(",\n".join("    " + json.dumps(item, ensure_ascii=False) for item in entries))
    print("  ]" + ("," if section_index < len(sections) - 1 else ""))
print("}")
