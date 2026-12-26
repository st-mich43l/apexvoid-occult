"""Test thuần stdlib — chạy: python -m unittest discover -s tests (từ backend/)."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.liencung import build_focus, classify_intent  # noqa: E402

BRANCHES = ["Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi", "Tý", "Sửu"]
PAL = ["Mệnh", "Phụ Mẫu", "Phúc Đức", "Điền Trạch", "Quan Lộc", "Nô Bộc",
       "Thiên Di", "Tật Ách", "Tài Bạch", "Tử Tức", "Phu Thê", "Huynh Đệ"]
ELEM = {"Thái Dương": "Hỏa", "Thái Âm": "Thủy", "Hỏa Tinh": "Hỏa", "Thiên Lương": "Thổ", "Cự Môn": "Thủy"}
MENH = 5  # Mùi


def _fix(n):
  return ((n % 12) + 12) % 12


def _star(name, major=False, b="", src="natal", t=None):
  return {"name": name, "layer": "major" if major else "minor", "brightness": b,
          "source": src, "targetStar": t, "element": ELEM.get(name, "")}


def _mock_chart():
  stars_at = {
    "Hợi": [_star("Thái Dương", major=True, b="Hãm")],            # Quan Lộc
    "Mùi": [_star("Thiên Lương", major=True, b="Đắc")],           # Mệnh
    "Mão": [_star("Thái Âm", major=True, b="Hãm"), _star("Hỏa Tinh", b="Đắc")],  # Tài Bạch
    "Tỵ":  [_star("Cự Môn", major=True, b="Hãm")],                # Phu Thê (xung)
  }
  palaces = []
  for i, br in enumerate(BRANCHES):
    palaces.append({
      "index": i, "branch": br, "name": PAL[_fix(i - MENH)], "stem": "Giáp",
      "isMenh": i == MENH, "isThan": False, "changSheng": "Đế Vượng",
      "majorFortuneActive": False, "stars": stars_at.get(br, []),
    })
  return {
    "palaces": palaces, "menhElement": "Thổ", "menhBranch": "Mùi",
    "yearStem": "Mậu", "yearBranch": "Dần",
    "annualStem": "Bính", "annualBranch": "Ngọ", "annualYear": 2026, "nominalAge": 29,
    "majorFortunePalace": {"name": "Quan Lộc", "branch": "Hợi", "start": 26, "end": 35},
    "taiTuePalace": {"name": "Huynh Đệ", "branch": "Ngọ"},
    "natalMutagens": [{"mutagen": "Lộc", "starName": "Thái Âm", "palaceName": "Tài Bạch"},
                      {"mutagen": "Kỵ", "starName": "Thiên Cơ", "palaceName": "Quan Lộc"}],
    "annualMutagens": [{"mutagen": "Kỵ", "starName": "Liêm Trinh", "palaceName": "Phu Thê"}],
    "majorMutagens": [],
  }


def _mock_chart_voi_sao_luu():
  base = _mock_chart()
  for p in base["palaces"]:
    if p["name"] == "Phu Thê":
      p["stars"].append(_star("Lưu Lộc Tồn", src="annual"))
      p["stars"].append(_star("Lưu Hóa Quyền", src="annual"))
  return base


class TestBuildFocus(unittest.TestCase):
  def test_intent(self):
    self.assertEqual(classify_intent("Sự nghiệp năm nay thế nào?")["intent"]["key"], "career")
    self.assertTrue(classify_intent("Sự nghiệp năm nay thế nào?")["timing"])
    self.assertEqual(classify_intent("Tình duyên hôn nhân ra sao?")["intent"]["key"], "love")
    self.assertFalse(classify_intent("Tình duyên hôn nhân ra sao?")["timing"])

  def test_career_focus(self):
    f = build_focus(_mock_chart(), "Sự nghiệp năm nay thế nào?")
    # liên cung Mệnh-Tài-Quan + xung Phu Thê
    self.assertIn("[chính] Quan Lộc", f)
    self.assertIn("[tam hợp] Tài Bạch", f)
    self.assertIn("[xung chiếu] Phu Thê", f)
    # cách cục
    self.assertIn("Nhật-Nguyệt", f)
    self.assertIn("Âm-Dương-Lương", f)
    self.assertNotIn("Cơ-Nguyệt-Đồng-Lương", f)
    # sinh-khắc tính sẵn
    self.assertIn("Hỏa sinh Thổ", f)
    self.assertIn("Thổ khắc Thủy", f)
    # Tứ Hóa phi tinh + flag
    self.assertIn("⚠ điểm vướng", f)
    self.assertIn("✦ điểm thông", f)
    # timing overlay
    self.assertIn("[ĐẠI VẬN hiện hành]", f)
    self.assertIn("[LƯU NIÊN]", f)

  def test_love_no_timing(self):
    f = build_focus(_mock_chart(), "Chuyện tình duyên hôn nhân?")
    self.assertIn("[chính] Phu Thê", f)
    self.assertNotIn("[ĐẠI VẬN hiện hành]", f)

  def test_natal_love_khong_ro_sao_luu(self):
    chart = _mock_chart_voi_sao_luu()
    ci = classify_intent("người vợ tương lai của tôi là người thế nào?")
    self.assertFalse(ci["timing"])
    focus = build_focus(chart, "người vợ tương lai của tôi là người thế nào?", ci)
    self.assertNotIn("Lưu Lộc Tồn", focus)
    self.assertNotIn("Lưu Hóa Quyền", focus)
    self.assertNotIn("Lưu niên", focus)

  def test_timing_love_co_sao_luu(self):
    chart = _mock_chart_voi_sao_luu()
    ci = classify_intent("năm nay có lấy vợ không?")
    self.assertTrue(ci["timing"])
    focus = build_focus(chart, "năm nay có lấy vợ không?", ci)
    self.assertIn("Lưu Lộc Tồn", focus)
    self.assertIn("Lưu Hóa Quyền", focus)
    self.assertIn("Lưu niên", focus)

  def test_natal_van_giu_tu_hoa_nam_sinh(self):
    chart = _mock_chart_voi_sao_luu()
    ci = classify_intent("người vợ tương lai của tôi là người thế nào?")
    focus = build_focus(chart, "người vợ tương lai của tôi là người thế nào?", ci)
    self.assertIn("Năm sinh:", focus)

  def test_overview_khong_keo_luu_nien(self):
    chart = _mock_chart_voi_sao_luu()
    ci = classify_intent("luận tổng quan mệnh cách của tôi")
    self.assertEqual(ci["intent"]["key"], "overview")
    self.assertFalse(ci["timing"])
    focus = build_focus(chart, "luận tổng quan mệnh cách của tôi", ci)
    self.assertNotIn("Sao lưu", focus)
    self.assertNotIn("Lưu niên", focus)
    self.assertIn("TỔNG QUAN", focus)

  def test_foreign_year_does_not_synthesize_partial_annual_chart(self):
    chart = _mock_chart()
    focus = build_focus(chart, "Nghiệm lý năm 2019 và 2030 thế nào?")
    self.assertIn("[NĂM NGOÀI PHẠM VI LÁ SỐ ĐÃ TÍNH]", focus)
    self.assertIn("2019", focus)
    self.assertIn("2030", focus)
    self.assertNotIn("GIẢ LẬP LÁ SỐ", focus)
    self.assertNotIn("Lưu Lộc Tồn", focus)
    self.assertNotIn("get_annual_stars", focus)

  def test_tuan_triet_va_vo_chinh_dieu_den_duoc_ai(self):
    chart = _mock_chart()
    menh = next(p for p in chart["palaces"] if p["name"] == "Mệnh")
    menh["stars"] = [_star("Triệt"), _star("Địa Không")]
    opposite = next(p for p in chart["palaces"] if p["name"] == "Thiên Di")
    opposite["stars"] = [_star("Tử Vi", major=True, b="Miếu")]
    f = build_focus(chart, "Luận tổng quan mệnh cách của tôi")
    line = next(x for x in f.splitlines() if x.startswith("• [chính] Mệnh"))
    self.assertIn("Vô chính diệu, mượn Tử Vi(Miếu) từ Thiên Di", line)
    self.assertIn("Án ngữ: Triệt", line)

  def test_cach_doi_noi_ro_dong_cung_hay_hoi_chieu(self):
    chart = _mock_chart()
    f = build_focus(chart, "Sự nghiệp của tôi?")
    self.assertIn("KHÔNG đồng cung, chỉ hội chiếu", f)
    quan = next(p for p in chart["palaces"] if p["name"] == "Quan Lộc")
    tai = next(p for p in chart["palaces"] if p["name"] == "Tài Bạch")
    quan["stars"].append(tai["stars"].pop(0))
    self.assertIn("đồng cung tại Quan Lộc", build_focus(chart, "Sự nghiệp của tôi?"))

  def test_hoi_nam_thi_co_sao_cua_cung_dai_van_va_luu_nien_dai_van(self):
    chart = _mock_chart()
    chart["annualHeadPalace"] = {"name": "Mệnh", "branch": "Mùi"}
    f = build_focus(chart, "Năm nay tình duyên thế nào?")
    self.assertIn("26–35 tuổi tại Quan Lộc (Hợi): Thái Dương(Hãm)", f)
    self.assertIn("[LƯU NIÊN ĐẠI VẬN] cung Mệnh (Mùi): Thiên Lương(Đắc)", f)
    self.assertLess(f.index("[ĐẠI VẬN hiện hành]"), f.index("[LƯU NIÊN]"))


if __name__ == "__main__":
  unittest.main(verbosity=2)
