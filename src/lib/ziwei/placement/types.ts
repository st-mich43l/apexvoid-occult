/** Bảng luật an sao: mỗi sao một luật dạng dữ liệu, kèm nguồn và mức kiểm chứng. */
import type { ZiweiBranch } from "../schools/policy-types";

/** Số bước đếm được từ ngày giờ sinh. Tháng, ngày đếm từ 0 (tháng Giêng = 0). */
type Counter = "month" | "day" | "hour" | "yearBranch";
/** 1 thuận, -1 nghịch; "theo" = thuận cho Dương Nam Âm Nữ, nghịch cho còn lại; "nguoc" thì trái lại. */
export type Direction = 1 | -1 | "theo" | "nguoc";
export type PalaceAnchor = "Mệnh" | "Thân" | "Nô Bộc" | "Tật Ách";

export type Start =
  | ZiweiBranch
  | { readonly byStem: Readonly<Record<string, string>> }
  | { readonly byYearBranch: Readonly<Record<string, string>> }
  /** Mười hai cung theo tháng sinh âm lịch, tháng Giêng đứng đầu. */
  | { readonly byMonth: readonly ZiweiBranch[] }
  | { readonly palace: PalaceAnchor; readonly reversed?: PalaceAnchor }
  | { readonly anchor: "Tử Vi" | "Thiên Phủ" };

export interface Place {
  readonly from: Start;
  readonly count?: Readonly<Partial<Record<Counter, Direction>>>;
  /** Cộng thêm số cung cố định sau khi đếm. */
  readonly shift?: number;
}

/**
 * khop     : lời văn hoặc bảng trong nguồn trùng với luật.
 * mot-phan : nguồn có nêu sao, nhưng bản đọc được chỉ xác nhận một phần (ví dụ, bảng là ảnh).
 * khac     : nguồn ghi khác luật đang chạy, CẦN THẦY DUYỆT.
 * chua-co  : chưa tìm được nguồn của phái này.
 */
type SourceStatus = "khop" | "mot-phan" | "khac" | "chua-co";

export interface RuleSource {
  /** Mã nguồn trong sources.ts; bỏ trống khi "chua-co". */
  readonly ref?: "tan-bien" | "vuong-dinh-chi";
  readonly section?: string;
  readonly status: SourceStatus;
  readonly note?: string;
}

interface RuleBase {
  readonly layer: string;
  /** Sao lưu niên an theo can chi năm xem, không theo năm sinh. */
  readonly annual?: true;
  readonly source: RuleSource;
}

/** Một sao tại một cung. */
interface StarRule extends RuleBase {
  readonly star: string;
  readonly place: Place;
}

/** Vòng sao: mỗi tên một cung, bắt đầu từ `place`. */
interface RingRule extends RuleBase {
  readonly ring: string;
  readonly names: readonly string[];
  /** Chỉ an các tên ở vị trí này trong vòng (sao lưu niên). */
  readonly only?: readonly number[];
  readonly place: Place;
  readonly step: Direction;
}

/** Tuần, Triệt: mỗi loại chiếm hai cung liền nhau. */
interface VoidRule extends RuleBase {
  readonly void: "Tuần" | "Triệt";
}

export type PlacementRule = StarRule | RingRule | VoidRule;
