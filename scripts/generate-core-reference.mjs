/**
 * Sinh fixture đối chứng ĐỘC LẬP cho lõi tính toán. Không import engine của repo.
 *
 *   npm install --prefix /tmp/core-ref astronomy-engine@2.1.19 iztro@2.7.1 lunar-typescript@1.8.8
 *   CORE_REF_MODULES=/tmp/core-ref node scripts/generate-core-reference.mjs
 *
 * Ba thư viện chỉ cần khi sinh lại fixture nên không nằm trong package.json.
 * iztro / lunar-typescript theo truyền bản Hoa: lệch là câu hỏi, không phải phán quyết
 * cho Nam Phái (xem OPEN / VARIANT trong src/lib/reference/core-reference.ts).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const modules = process.env.CORE_REF_MODULES;
if (!modules) throw new Error("Thiếu CORE_REF_MODULES (xem hướng dẫn đầu file).");
const require = createRequire(path.resolve(modules, "package.json"));
const load = (name) => require(name); // cố ý động: không phải dependency của repo
const PINNED = { "astronomy-engine": "2.1.19", iztro: "2.7.1", "lunar-typescript": "1.8.8" };
for (const [name, version] of Object.entries(PINNED)) {
  const file = path.resolve(modules, "node_modules", name, "package.json");
  const actual = JSON.parse(readFileSync(file, "utf8")).version;
  if (actual !== version) throw new Error(`${name}: cần ${version}, đang có ${actual}`);
}
const A = load("astronomy-engine");
const { astro } = load("iztro");
const { LunarUtil, Solar } = load("lunar-typescript");

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "core-reference");
const DAY = 86_400_000;
const JD_UNIX = 2440587.5;

// --- 1. Âm lịch từ lịch thiên văn -------------------------------------------
function lunarMonths(offsetHours, firstYear, lastYear) {
  const localJdn = (date) => Math.floor(+date / DAY + JD_UNIX + 0.5 + offsetHours / 24);
  const toMidnight = (date) => {
    const s = Math.round((+date + offsetHours * 3_600_000) / 1000) % 86_400;
    return s > 43_200 ? s - 86_400 : s;
  };
  const moons = [];
  let cursor = new Date(Date.UTC(firstYear - 2, 0, 1));
  while (+cursor < Date.UTC(lastYear + 2, 0, 1)) {
    const { date } = A.SearchMoonPhase(0, cursor, 40);
    moons.push({ jdn: localJdn(date), midnight: toMidnight(date) });
    cursor = new Date(+date + 5 * DAY);
  }
  const zhongQi = [];
  const solstice = new Map();
  for (let year = firstYear - 2; year < lastYear + 2; year++) {
    for (let longitude = 0; longitude < 360; longitude += 30) {
      const { date } = A.SearchSunLongitude(longitude, new Date(Date.UTC(year, 0, 1)), 370);
      zhongQi.push(localJdn(date));
      if (longitude === 270) solstice.set(year, localJdn(date));
    }
  }
  const monthOf = (jdn) => moons.findLastIndex((moon) => moon.jdn <= jdn);
  const rows = [];
  for (let year = firstYear - 1; year <= lastYear + 1; year++) {
    const from = monthOf(solstice.get(year - 1));
    const to = monthOf(solstice.get(year));
    let month = 11;
    let lunarYear = year - 1;
    let leapUsed = to - from !== 13;
    for (let i = from; i < to; i++) {
      let leap = 0;
      if (i > from) {
        const hasZhongQi = zhongQi.some((jdn) => jdn >= moons[i].jdn && jdn < moons[i + 1].jdn);
        if (!leapUsed && !hasZhongQi) {
          leap = 1;
          leapUsed = true;
        } else if (++month === 13) {
          month = 1;
          lunarYear = year;
        }
      }
      rows.push([moons[i].jdn, month, lunarYear, leap, moons[i].midnight]);
    }
  }
  return rows;
}

// --- 2. Mẫu ngẫu nhiên tất định ---------------------------------------------
let seed = 20261222;
const random = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const pick = (from, count) => from + Math.floor(random() * count);

const HOURS = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const BRANCH = Object.fromEntries([..."子丑寅卯辰巳午未申酉戌亥"].map((han, i) => [han, HOURS[i]]));
const STAR = {
  紫微: "Tử Vi", 天机: "Thiên Cơ", 太阳: "Thái Dương", 武曲: "Vũ Khúc", 天同: "Thiên Đồng", 廉贞: "Liêm Trinh",
  天府: "Thiên Phủ", 太阴: "Thái Âm", 贪狼: "Tham Lang", 巨门: "Cự Môn", 天相: "Thiên Tướng", 天梁: "Thiên Lương",
  七杀: "Thất Sát", 破军: "Phá Quân", 左辅: "Tả Phụ", 右弼: "Hữu Bật", 文昌: "Văn Xương", 文曲: "Văn Khúc",
  天魁: "Thiên Khôi", 天钺: "Thiên Việt", 禄存: "Lộc Tồn", 天马: "Thiên Mã", 擎羊: "Kình Dương", 陀罗: "Đà La",
  火星: "Hỏa Tinh", 铃星: "Linh Tinh", 地空: "Địa Không", 地劫: "Địa Kiếp", 红鸾: "Hồng Loan", 天喜: "Thiên Hỷ",
  天姚: "Thiên Riêu", 咸池: "Đào Hoa", 天刑: "Thiên Hình", 三台: "Tam Thai", 八座: "Bát Tọa", 恩光: "Ân Quang",
  天贵: "Thiên Quý", 龙池: "Long Trì", 凤阁: "Phượng Các", 天才: "Thiên Tài", 天寿: "Thiên Thọ", 台辅: "Thai Phụ",
  封诰: "Phong Cáo", 天官: "Thiên Quan", 天福: "Thiên Phúc", 天厨: "Thiên Trù", 天哭: "Thiên Khốc", 天虚: "Thiên Hư",
  天空: "Thiên Không", 孤辰: "Cô Thần", 寡宿: "Quả Tú", 破碎: "Phá Toái", 华盖: "Hoa Cái", 天德: "Thiên Đức",
  月德: "Nguyệt Đức", 天使: "Thiên Sứ", 天伤: "Thiên Thương", 天巫: "Thiên Vu", 天月: "Thiên Nguyệt", 阴煞: "Âm Sát",
  解神: "Nguyệt Giải", 年解: "Giải Thần",
};
const RING = {
  博士: "Bác Sĩ", 力士: "Lực Sĩ", 青龙: "Thanh Long", 小耗: "Tiểu Hao", 将军: "Tướng Quân", 奏书: "Tấu Thư",
  飞廉: "Phi Liêm", 喜神: "Hỷ Thần", 病符: "Bệnh Phù", 大耗: "Đại Hao", 伏兵: "Phục Binh", 官府: "Quan Phủ",
};

function ziweiCases(algorithm, count) {
  astro.config({ algorithm, yearDivide: "normal", horoscopeDivide: "normal" });
  const cases = [];
  while (cases.length < count) {
    const [year, month, day, hour] = [pick(1930, 100), pick(1, 12), pick(1, 28), pick(0, 12)];
    const gender = random() < 0.5 ? "male" : "female";
    const lunar = Solar.fromYmd(year, month, day).getLunar();
    if (lunar.getMonth() < 0) continue; // tháng nhuận: quy ước chưa duyệt
    const chart = astro.bySolar(`${year}-${month}-${day}`, hour, gender === "male" ? "男" : "女", true, "zh-CN");
    const stars = {};
    const fortunes = {};
    for (const palace of chart.palaces) {
      const branch = BRANCH[palace.earthlyBranch];
      fortunes[branch] = palace.decadal.range[0];
      for (const star of [...palace.majorStars, ...palace.minorStars, ...palace.adjectiveStars]) {
        if (STAR[star.name]) stars[STAR[star.name]] = branch;
      }
      stars[RING[palace.boshi12]] = branch;
    }
    if (Object.keys(stars).some((name) => name === "undefined")) throw new Error("Tên sao chưa ánh xạ");
    cases.push({
      solarDate: `${day}/${month}/${year}`, birthHour: HOURS[hour], gender,
      lunar: [lunar.getDay(), lunar.getMonth(), lunar.getYear()], stars, fortunes,
    });
  }
  return cases;
}

function baziCases(count) {
  return Array.from({ length: count }, () => {
    const wall = [pick(1930, 100), pick(1, 12), pick(1, 28), pick(0, 24), pick(0, 60)];
    const eight = Solar.fromYmdHms(...wall, 0).getLunar().getEightChar();
    eight.setSect(1); // đổi ngày lúc 23:00, cùng quy ước mặc định của engine
    return {
      wall,
      pillars: [eight.getYear(), eight.getMonth(), eight.getDay(), eight.getTime()],
      conception: eight.getTaiYuan(),
      lifePalace: eight.getMingGong(),
    };
  });
}

const rowsJson = (rows) => `[\n${rows.map((row) => JSON.stringify(row)).join(",\n")}\n]`;
const lunarJson = [7, 8].map((tz) => `"${tz}": ${rowsJson(lunarMonths(tz, 1900, 2100))}`).join(",\n");
writeFileSync(
  path.join(OUT, "lunar-months.json"),
  `{\n"source": "astronomy-engine@2.1.19",\n"columns": ["jdnMung1", "thang", "nam", "nhuan", "giaySocCachNuaDem"],\n${lunarJson}\n}\n`,
);
writeFileSync(
  path.join(OUT, "charts.json"),
  `{\n"source": "iztro@2.7.1 + lunar-typescript@1.8.8, UTC+8",\n` +
    `"nam-phai": ${rowsJson(ziweiCases("default", 240))},\n` +
    `"trung-chau": ${rowsJson(ziweiCases("zhongzhou", 240))},\n` +
    `"bazi": ${rowsJson(baziCases(240))},\n` +
    `"hiddenStems": ${JSON.stringify(LunarUtil.ZHI_HIDE_GAN)}\n}\n`,
);
