"""Đọc câu hỏi: lĩnh vực, thời điểm, năm được hỏi."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.question_intent import classify_intent  # noqa: E402
from app.temporal_request import resolve_requested_years  # noqa: E402

CASES = [
  ("Khi nào tôi thăng tiến?", "career", True),
  ("Cuối năm nay sức khỏe tôi thế nào?", "health", True),
  ("Tôi có đạt được mục tiêu sự nghiệp không?", "career", False),
  ("Năm 2028 công việc của tôi ra sao?", "career", True),
  ("Năm 2030 tài lộc thế nào?", "wealth", True),
  ("Con đường học vấn của tôi ra sao?", "overview", False),
  ("Tôi nghe nói lá số tôi xấu, đúng không?", "overview", False),
  ("Tôi muốn đạt được bình an", "fortune", False),
  ("Vợ tôi là người thế nào?", "love", False),
  ("Chồng tôi có tốt không?", "love", False),
  ("Tôi có số xuất ngoại không?", "travel", False),
  ("Sức khỏe của mẹ tôi thế nào?", "parents", False),
  ("Tiến triển tình cảm năm nay?", "love", True),
  ("Tôi nên ưu tiên gì trong sự nghiệp?", "career", False),
  ("Chất lượng cuộc sống của tôi?", "overview", False),
  ("Cuộc sống về già của tôi?", "overview", False),
  ("Bao giờ tôi cưới?", "love", True),
  ("Tôi có mua được nhà không?", "property", False),
  ("Quan hệ với đồng nghiệp?", "friends", False),
  ("Đời tôi có con không?", "children", False),
  ("Năm 2028 thế nào?", "overview", True),
  ("Đại vận này tốt không?", "overview", True),
  ("Tháng sau có gì cần chú ý?", "overview", True),
  ("Đất đai của tôi thế nào?", "property", False),
  ("Con người tôi ra sao?", "overview", False),
  ("Con tôi học hành thế nào?", "children", False),
  ("Tính cách của tôi thế nào?", "overview", False),
  ("Tôi có thọ không?", "health", False),
  ("Tiền bạc năm nay?", "wealth", True),
  ("Lương của tôi có tăng không?", "wealth", False),
  ("Tôi có nên nghỉ việc không?", "career", False),
  ("Tôi hợp nghề gì?", "career", False),
  ("Năm nay tôi có tai nạn gì không?", "health", True),
  ("Ai là quý nhân của tôi?", "overview", False),
  ("Bố mẹ tôi có khỏe không?", "parents", False),
  ("Tôi có số làm quan không?", "career", False),
  ("Mệnh tôi có gì đặc biệt?", "overview", False),
  ("Đầu tư chứng khoán được không?", "wealth", False),
  ("Chuyển nhà năm nay được không?", "property", True),
  ("Hôn nhân của tôi cuối cùng ra sao?", "love", False),
  ("Vận tài chính của em sắp tới có khởi sắc không ạ?", "wealth", True),
  ("Em nên chuyển việc vào lúc nào?", "career", True),
  ("Tôi có duyên với nghề giáo không?", "career", False),
  ("Chồng em có ngoại tình không?", "love", False),
  ("Bao giờ em có người yêu?", "love", True),
  ("Tôi hay đau dạ dày, có sao không?", "health", False),
  ("Vay nợ mua nhà năm 2029 có ổn không?", "property", True),
  ("Tôi có hợp sống ở nước ngoài không?", "travel", False),
  ("Con dâu tôi thế nào?", "children", False),
  ("Mối quan hệ của tôi với bố thế nào?", "parents", False),
  ("Tôi hợp tác với bạn bè được không?", "friends", False),
  ("Điểm mạnh điểm yếu của tôi là gì?", "overview", False),
  ("Thầy xem giúp con đường công danh", "career", False),
  ("Năm 2031 có biến cố gì?", "overview", True),
  ("Tháng 8 này tôi có nên ký hợp đồng?", "career", True),
  ("Tuổi già của tôi có an nhàn?", "fortune", False),
  ("Tôi có bị phá sản không?", "wealth", False),
  ("Hậu vận thế nào?", "overview", False),
  ("Khi nào trả hết nợ?", "wealth", True),
  ("Tôi có lấy chồng xa không?", "love", False),
  ("dau tu dat nam nay duoc khong", "property", True),
  ("chat luong cuoc song", "overview", False),
  ("suc khoe cuoi nam", "health", True),
  ("bao gio cuoi", "love", True),
  ("nam 2027 the nao", "overview", True),
  ("tien trien cong viec", "career", False),
  ("Có quý nhân giúp đỡ không?", "overview", False),
  ("Em trai tôi ra sao?", "siblings", False),
  ("Tôi muốn mở quán cà phê", "career", False),
  ("Mẹ chồng tôi khó tính, làm sao?", "love", False),
  ("Tôi có số giàu sang không?", "wealth", False),
  ("Sếp mới có hợp tôi không?", "career", False),
  ("Đường tình của tôi lận đận?", "love", False),
  ("Học hành thi cử năm nay?", "overview", True),
  ("Nên sinh con năm 2027 hay 2028?", "children", True),
  ("Vợ tôi sinh năm 1992 có hợp không?", "love", False),
  ("cuoi nam nay suc khoe toi the nao", "health", True),
  ("uu tien gi trong su nghiep", "career", False),
  ("Tôi có nên làm ăn với vợ tôi không?", "career", False),
  ("Sức khoẻ con trai tôi", "children", False),
  ("Con muốn hỏi thầy về công việc", "career", False),
  ("Tôi sinh năm 1990, sự nghiệp thế nào?", "career", False),
]


class TestQuestionIntent(unittest.TestCase):
  def test_linh_vuc_va_thoi_diem(self):
    for question, intent, timing in CASES:
      with self.subTest(question):
        got = classify_intent(question)
        self.assertEqual((got["intent"]["key"], got["timing"]), (intent, timing))

  def test_thang_cu_the_la_hoi_theo_thang(self):
    self.assertTrue(classify_intent("Tháng 3 thế nào?")["monthly"])
    self.assertFalse(classify_intent("Khi nào tôi thăng tiến?")["monthly"])

  def test_unicode_dung_san_va_to_hop_cho_cung_ket_qua(self):
    import unicodedata
    for question, intent, _ in CASES:
      with self.subTest(question):
        nfd = unicodedata.normalize("NFD", question)
        self.assertEqual(classify_intent(nfd)["intent"]["key"], intent)


class TestBirthYearIsNotRequested(unittest.TestCase):
  def _years(self, question):
    return resolve_requested_years(question, 2026).years

  def test_nam_sinh_khong_phai_nam_can_luan(self):
    self.assertEqual(self._years("Tôi sinh năm 1990, sự nghiệp thế nào?"), ())
    self.assertEqual(self._years("Tôi sinh 12/5/1988 năm nay thế nào"), (2026,))
    self.assertEqual(self._years("Con tôi sinh năm 2022, năm 2027 ra sao?"), (2027,))

  def test_sinh_con_nam_nao_van_la_nam_duoc_hoi(self):
    self.assertEqual(self._years("Tôi muốn sinh con năm 2027"), (2027,))
    self.assertEqual(self._years("Nên sinh năm 2027 hay 2028?"), (2027, 2028))

  def test_sang_nam(self):
    self.assertEqual(self._years("Sang năm tôi thế nào?"), (2027,))


if __name__ == "__main__":
  unittest.main(verbosity=2)
