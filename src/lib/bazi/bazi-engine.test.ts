import { describe, it, expect } from "vitest";
import { generateBaziChart } from "./bazi-engine";

describe("Bazi Full Engine Calculation", () => {
  it("Tính toàn bộ lá số Bát Tự sau Lập Xuân 2024", () => {
    const date = new Date(Date.UTC(2024, 1, 4, 9, 0, 0)); // 04/02/2024 lúc 16:00:00 UTC+7
    const chart = generateBaziChart(date, 105.8, 420, "M");
    
    // Tứ trụ
    expect(chart.details.year.pillar.stem).toBe("Giáp");
    expect(chart.details.year.pillar.branch).toBe("Thìn");
    expect(chart.details.month.pillar.stem).toBe("Bính");
    expect(chart.details.month.pillar.branch).toBe("Dần");
    expect(chart.details.day.pillar.stem).toBe("Mậu");
    expect(chart.details.day.pillar.branch).toBe("Tuất");
    expect(chart.details.hour.pillar.stem).toBe("Canh");
    expect(chart.details.hour.pillar.branch).toBe("Thân");
    
    // Nạp Âm
    expect(chart.details.year.nayin).toBe("Phú Đăng Hoả");
    expect(chart.details.day.nayin).toBe("Bình Địa Mộc");
    
    // Tuần Không (Giáp Ngọ -> Thìn, Tị)
    expect(chart.voids).toEqual(["Thìn", "Tị"]);
    
    // Thai Nguyên (Bính Dần -> Đinh Tị)
    expect(chart.derived.conception.pillar.stem).toBe("Đinh");
    expect(chart.derived.conception.pillar.branch).toBe("Tị");
    
    // Mệnh Cung (trước Vũ Thủy. Dần=1, Thân=7. 14 - (1+7) = 6 -> Mùi. Năm Giáp độn Bính Dần -> Tân Mùi)
    expect(chart.derived.lifePalace.pillar.stem).toBe("Tân");
    expect(chart.derived.lifePalace.pillar.branch).toBe("Mùi");
    
    // Đại Vận Khởi Vận
    // Dương Nam, đi thuận. Lập Xuân (4/2), tiết tiếp là Kinh Trập (~5/3).
    // Khoảng cách ~ 30 ngày. Tuổi khởi vận ~ 10.
    expect(chart.luck.startAgeYear).toBeGreaterThanOrEqual(9);
    expect(chart.luck.startAgeYear).toBeLessThanOrEqual(11);
    
    // Thập Thần
    // Ngày Mậu (Thổ Dương). Năm Giáp (Mộc Dương) -> Thất Sát.
    expect(chart.details.year.tenGod).toBe("Thất Sát");
    // Tháng Bính (Hoả Dương) -> Thiên Ấn.
    expect(chart.details.month.tenGod).toBe("Thiên Ấn");
    // Giờ Canh (Kim Dương) -> Thực Thần.
    expect(chart.details.hour.tenGod).toBe("Thực Thần");
  });

  it("1991-09-21 18:30 ICT nữ: Nhật Chủ trường sinh; thần sát đủ năm+ngày", () => {
    const date = new Date(Date.UTC(1991, 8, 21, 11, 30, 0));
    const chart = generateBaziChart(date, 105.8, 420, "F");
    expect(chart.details.year.pillar).toEqual({ stem: "Tân", branch: "Mùi" });
    expect(chart.details.month.pillar).toEqual({ stem: "Đinh", branch: "Dậu" });
    expect(chart.details.day.pillar).toEqual({ stem: "Giáp", branch: "Ngọ" });
    expect(chart.details.hour.pillar).toEqual({ stem: "Quý", branch: "Dậu" });
    expect(chart.details.year.lifeStage).toBe("Mộ");
    expect(chart.details.month.lifeStage).toBe("Thai");
    expect(chart.details.day.lifeStage).toBe("Tử");
    expect(chart.details.hour.lifeStage).toBe("Thai");
    const names = (k: "year" | "month" | "day" | "hour") =>
      chart.details[k].stars.map((s) => s.name);
    expect(names("year")).toEqual(expect.arrayContaining(["Hoa Cái", "Thiên Ất Quý Nhân"]));
    expect(names("month")).toEqual(expect.arrayContaining(["Lưu Hà", "Lộc Thần"]));
    expect(names("hour")).toEqual(expect.arrayContaining(["Lưu Hà", "Lộc Thần"]));
    expect(names("day")).toEqual(
      expect.arrayContaining(["Thiên Ất Quý Nhân", "Hồng Diễm", "Lục Quý Hợp", "Thái Cực Quý Nhân", "Tướng Tinh"]),
    );
    expect(names("day")).not.toContain("Thiên Nộ");
  });

  it("2024-02-04 ICT nam: Thái Cực can ngày Mậu trên Thìn/Tuất; Lộc can năm Giáp trên Dần", () => {
    const date = new Date(Date.UTC(2024, 1, 4, 9, 0, 0));
    const chart = generateBaziChart(date, 105.8, 420, "M");
    const names = (k: "year" | "month" | "day" | "hour") =>
      chart.details[k].stars.map((s) => s.name);
    expect(names("year")).toContain("Thái Cực Quý Nhân");
    expect(names("day")).toContain("Thái Cực Quý Nhân");
    expect(names("month")).toContain("Lộc Thần");
  });
});
