import { BRANCHES, getMonthStem, type Pillar, STEMS } from "../calendar/sexagenary";

/**
 * Tính Thai Nguyên (Tháng thụ thai).
 * Theo Tử Bình, Thai Nguyên được tính bằng cách lấy Can của tháng sinh tiến 1, Chi của tháng sinh tiến 3.
 */
export function getConceptionPillar(monthPillar: Pillar): Pillar {
  const stemIndex = STEMS.indexOf(monthPillar.stem);
  const branchIndex = BRANCHES.indexOf(monthPillar.branch);

  if (stemIndex === -1 || branchIndex === -1) return { stem: "", branch: "" };

  const conceptionStemIndex = (stemIndex + 1) % 10;
  const conceptionBranchIndex = (branchIndex + 3) % 12;

  return {
    stem: STEMS[conceptionStemIndex] ?? "",
    branch: BRANCHES[conceptionBranchIndex] ?? ""
  };
}

/**
 * Tính Mệnh Cung theo Tam Mệnh Thông Hội: khởi tháng Giêng tại Tý đếm nghịch đến tháng sinh,
 * đặt giờ sinh tại đó rồi đếm thuận đến Mão.
 * Công thức tương đương: Dần=1 ... Sửu=12, Mệnh Cung = 14 (hoặc 26) - (tháng + giờ).
 * Can Mệnh Cung: Ngũ Hổ Độn từ can năm, giống can tháng.
 *
 * @param yearStem Can năm sinh (để độn can Mệnh Cung)
 * @param monthBranch Chi tháng dùng để đếm, xem `BaziConventions.lifePalaceMonth`
 * @param hourBranch Chi giờ sinh
 */
export function getLifePalace(yearStem: string, monthBranch: string, hourBranch: string): Pillar {
  const monthIndex = BRANCHES.indexOf(monthBranch);
  const hourIndex = BRANCHES.indexOf(hourBranch);
  const yearStemIdx = STEMS.indexOf(yearStem);

  if (monthIndex === -1 || hourIndex === -1 || yearStemIdx === -1) return { stem: "", branch: "" };

  const fromDan = (index: number) => ((index + 10) % 12) + 1;
  const count = (26 - fromDan(monthIndex) - fromDan(hourIndex)) % 12 || 12;

  // Đổi số đếm từ Dần=1 về index 0-11 của BRANCHES (Tý=0)
  const lpBranchIndex = (count + 1) % 12;
  const lpBranch = BRANCHES[lpBranchIndex] ?? "";

  // Tìm can của Mệnh Cung bằng Ngũ Hổ Độn
  const lpStemIndex = getMonthStem(yearStemIdx, lpBranchIndex);
  const lpStem = STEMS[lpStemIndex] ?? "";

  return {
    stem: lpStem,
    branch: lpBranch
  };
}
