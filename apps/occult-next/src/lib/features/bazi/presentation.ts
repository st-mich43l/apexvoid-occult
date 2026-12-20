import { BRANCHES, STEMS } from '@/lib/calendar/sexagenary';
import { getElement, type Element } from '@/lib/bazi/elements';

// Character order: Unicode CLDR Chinese cyclic dates, https://www.unicode.org/cldr/charts/42/summary/zh.html
const stemHan = [...'甲乙丙丁戊己庚辛壬癸'];
const branchHan = [...'子丑寅卯辰巳午未申酉戌亥'];
export function han(char: string): string {
  const stem = STEMS.indexOf(char);
  if (stem >= 0) return stemHan[stem] ?? '';
  const branch = BRANCHES.indexOf(char);
  return branch >= 0 ? branchHan[branch] ?? '' : '';
}
const tokens: Record<Element, string> = { Mộc: '--element-moc', Hỏa: '--element-hoa', Thổ: '--element-tho', Kim: '--element-kim', Thủy: '--element-thuy' };
export function elementToken(char: string): string { return tokens[getElement(char)]; }
export function elementColor(element: Element): string { return tokens[element]; }
export const starSourceLabels = { DayStem: 'từ can ngày', YearStem: 'từ can năm', DayBranch: 'từ chi ngày', YearBranch: 'từ chi năm' } as const;
export function utcDate(date: Date): string { return date.toISOString().slice(0, 10).split('-').reverse().join('/'); }
export function utcInstant(date: Date): string { return date.toISOString().replace('T', ' ').replace('.000Z', ' UTC'); }
/** Lấy các trường UTC của một mốc đã dịch sang giờ địa phương, làm tròn tới phút. */
function clock(date: Date): { time: string; day: string } {
  const rounded = new Date(Math.round(date.getTime() / 60_000) * 60_000);
  return { time: rounded.toISOString().slice(11, 16), day: `${rounded.getUTCDate()}/${rounded.getUTCMonth() + 1}/${rounded.getUTCFullYear()}` };
}
/** trueSolarTime của engine đã là giờ địa phương đặt trong trường UTC: không cộng múi giờ, không gắn Z. */
export function trueSolarLabel(date: Date, longitude: number): string { const value = clock(date); return `${value.time} ngày ${value.day}, tại kinh độ ${String(longitude).replace('.', ',')}°Đ`; }
export function zonedLabel(date: Date, timezone: number): string {
  const seconds = Math.round(Math.abs(timezone) * 3600);
  const suffix = new Date(seconds * 1000).toISOString().slice(11, seconds % 60 ? 19 : 16);
  const offset = Number.isInteger(timezone) ? String(Math.abs(timezone)) : suffix;
  const value = clock(new Date(date.getTime() + Math.sign(timezone) * seconds * 1000));
  return `${value.time} ngày ${value.day}, UTC${timezone < 0 ? '-' : '+'}${offset}`;
}
