/**
 * School Registry: Trung tâm cấu hình đa phái cho Bát Tự (Tứ Trụ).
 * Mọi quy ước khác biệt giữa các trường phái đều phải được định nghĩa ở đây.
 * Không hard-code các logic mang tính phái lẻ tẻ trong engine.
 */

export interface BaziConventions {
  /**
   * Thời điểm đổi ngày (ranh giới ngày).
   * - "zi23": Ngày mới bắt đầu từ 23:00 (giờ Tý). Can ngày đổi tại 23:00.
   * - "midnight": Ngày mới bắt đầu từ 00:00. Từ 23:00 đến 23:59 vẫn là can ngày cũ.
   * Default: "zi23"
   */
  dayBoundary: "zi23" | "midnight";
  
  /**
   * Có chia Tý sớm (00:00 - 01:00) và Tý muộn (23:00 - 00:00) hay không.
   * Nếu true, Tý muộn có can giờ tính theo ngày cũ, Tý sớm có can giờ tính theo ngày mới.
   * Lưu ý: Cái này thường đi kèm với dayBoundary="midnight".
   * Default: false
   */
  earlyLateZi: boolean;

  /**
   * Hiệu chỉnh Phương trình thời gian khi ghi True Solar Time vào metadata.
   * Trụ giờ Bát Tự không dùng TST — an theo đồng hồ dân sự tại utcOffsetMinutes.
   * Default: true
   */
  useEquationOfTime: boolean;

  /**
   * Can âm đi nghịch vòng Trường Sinh.
   * - true: Phái cổ điển (Tử Bình Chân Thuyên), can âm đi nghịch.
   * - false: Một số phái hiện đại cho rằng can âm dương cùng hành thì cùng gốc, đều đi thuận.
   * Default: true
   */
  yinLifeStageReverse: boolean;

  /**
   * Mốc Trường Sinh trên tứ trụ.
   * - "dayMaster": Nhật Chủ vs chi từng trụ (1991: Mộ / Thai / Tử / Thai). Mặc định.
   * - "selfSit": can trụ vs chi trụ (1991: Suy / Trường Sinh / Tử / Bệnh).
   * - "outerSelfSit": năm+tháng tự tọa, ngày+giờ Nhật Chủ — không dùng mặc định.
   */
  lifeStageMode: "dayMaster" | "selfSit" | "outerSelfSit";

  /**
   * Dị bản bảng Thiên Ất Quý Nhân.
   * - "A": Giáp/Mậu -> Sửu/Mùi; Canh/Tân -> Ngọ/Dần (Khớp engine Tử Vi hiện có).
   * - "B": Dị bản "Giáp Mậu Canh Ngưu Dương" (Giáp/Mậu/Canh -> Sửu/Mùi).
   * Default: "A"
   */
  quyNhanVariant: "A" | "B";

  /**
   * Nguồn gốc khởi Thần Sát.
   * - "dayFirst": Khởi từ Chi Ngày (phái Tử Bình thường dùng).
   * - "yearFirst": Khởi từ Chi Năm (phái Bát Tự cổ thường dùng).
   * Engine sẽ tính cả 2 và gán nhãn, cấu hình này có thể dùng làm mốc ưu tiên mặc định.
   * Default: "dayFirst"
   */
  thanSatBase: "dayFirst" | "yearFirst";

  /**
   * Phương pháp luận Dụng / Hỷ / Kỵ Thần (nhãn phái ưu tiên khi ghi metadata).
   * Pipeline thực tế: Chuyên Vượng → Phù Ức → (trung hòa) Thông Quan → Điều Hậu.
   * - "phu-uc": Phù Ức (Cân bằng Nhật Chủ)
   * - "dieu-hau": Điều Hậu (Hàn Noãn)
   * - "thong-quan": Thông Quan
   * Default: "phu-uc"
   */
  baziYongShenMethod: "phu-uc" | "dieu-hau" | "thong-quan";

  /**
   * Ngưỡng pipeline lấy Dụng Thần.
   * Nguồn khung: phân loại năm pháp trong chú *Tử Bình Chân Thuyên* (Xu).
   * Heuristic % đóng cửa — cần thầy duyệt ngưỡng khi calibrate lá thật.
   */
  yongShenPipeline: {
    chuyenVuongEnabled: boolean;
    /** % hành đúng Nhật Chủ tối thiểu để mở cửa Chuyên Vượng. */
    chuyenVuongDominantPct: number;
    /** % hành khắc Nhật Chủ tối đa (cao hơn → không còn «không chế»). */
    chuyenVuongCounterMaxPct: number;
    thongQuanEnabled: boolean;
    /** Mỗi bên trong cặp khắc tối thiểu (%). */
    thongQuanMinEachPct: number;
    /** Tổng hai bên tối thiểu (%). */
    thongQuanMinCombinedPct: number;
  };

  /**
   * Tháng dùng để đếm Mệnh Cung.
   * - "zhongQi": Sinh sau Trung Khí thì tính sang tháng kế tiếp (Tam Mệnh Thông Hội).
   * - "jieQi": Luôn dùng chi của trụ tháng.
   * Default: "zhongQi"
   */
  lifePalaceMonth: "zhongQi" | "jieQi";

  /**
   * Quy ước tính tuổi trong các bảng lưu niên.
   * - "nominal": Tuổi Mụ (Năm tra cứu - Năm sinh + 1)
   * - "chronological": Tuổi thực (Năm tra cứu - Năm sinh)
   * Default: "nominal"
   */
  annualAgeMethod: "nominal" | "chronological";

  /**
   * Dải «trung hòa» của Nhật Chủ, theo % trợ lực (Tỷ Kiếp + Ấn).
   * Tâm 45 là trung vị của 6.000 lá ngẫu nhiên (1940–2010); trợ lực chỉ gồm 2/5 hành
   * cộng chính Can ngày, nên 50 không phải điểm giữa. Độ rộng ±5 là heuristic, cần thầy duyệt.
   */
  strengthBand: { weakBelow: number; strongAbove: number };

  /**
   * Dấu hiệu Tòng: trợ lực thấp hơn ngưỡng này và Nhật Chủ không thông căn.
   * Engine chỉ báo «chưa kết luận», không tự lập cục Tòng.
   */
  followMaxPct: number;

  /** Độ lệch thử trên từng trọng số khi kiểm tra độ ổn định của Dụng Thần (0.2 = ±20%). */
  stabilityDelta: number;

  /**
   * Trọng số tính điểm Ngũ Hành.
   */
  elementWeights: {
    // Trọng số Thiên Can lộ ra
    heavenlyStem: number;
    // Trọng số Tàng Can theo role
    hiddenStems: {
      "Bản khí": number;
      "Trung khí": number;
      "Dư khí": number;
    };
    // Hệ số nhân cho Chi Tháng (Lệnh tháng)
    monthBranchMultiplier: number;
    // Trọng số cho từng Trụ
    pillarMultipliers: {
      year: number;
      month: number;
      day: number;
      hour: number;
    };
  };
}

export const DEFAULT_CONVENTIONS: BaziConventions = {
  dayBoundary: "zi23",
  earlyLateZi: false,
  useEquationOfTime: true,
  yinLifeStageReverse: true,
  lifeStageMode: "dayMaster",
  quyNhanVariant: "A",
  thanSatBase: "dayFirst",
  baziYongShenMethod: "phu-uc",
  yongShenPipeline: {
    chuyenVuongEnabled: true,
    chuyenVuongDominantPct: 48,
    chuyenVuongCounterMaxPct: 14,
    thongQuanEnabled: true,
    thongQuanMinEachPct: 22,
    thongQuanMinCombinedPct: 50,
  },
  lifePalaceMonth: "zhongQi",
  annualAgeMethod: "nominal",
  strengthBand: { weakBelow: 40, strongAbove: 50 },
  followMaxPct: 25,
  stabilityDelta: 0.2,
  elementWeights: {
    heavenlyStem: 1.0,
    hiddenStems: {
      "Bản khí": 1.0,
      "Trung khí": 0.6,
      "Dư khí": 0.3,
    },
    monthBranchMultiplier: 2.0,
    pillarMultipliers: {
      year: 1.0,
      month: 1.2,
      day: 1.2,
      hour: 1.0,
    },
  },
};
