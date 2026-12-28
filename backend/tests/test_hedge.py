"""Luồng dự phòng và nhịp giữ kết nối khi Gemini im lặng."""
import asyncio
import sys
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from fastapi.testclient import TestClient  # noqa: E402

from app.hedge import hedged  # noqa: E402
from app.main import app  # noqa: E402
from tests.test_interpret_temporal import _minimal_chart  # noqa: E402

DELAY = 0.05


class Source:
  """Luồng giả: chờ `wait` giây rồi phát từng chữ, hoặc báo lỗi."""

  def __init__(self, wait=0.0, words=(), error=None):
    self.wait, self.words, self.error = wait, words, error
    self.started = self.closed = 0

  async def __call__(self):
    self.started += 1
    try:
      await asyncio.sleep(self.wait)
      if self.error:
        raise self.error
      for word in self.words:
        yield word
    finally:
      self.closed += 1


class TestHedged(unittest.IsolatedAsyncioTestCase):
  async def _run(self, primary, fallback):
    return [t async for t in hedged(primary, fallback, DELAY)]

  async def test_nhanh_thi_khong_goi_them(self):
    main, extra = Source(0, ["a", "b"]), Source(0, ["x"])
    self.assertEqual(await self._run(main, extra), ["a", "b"])
    self.assertEqual(extra.started, 0)

  async def test_im_lang_thi_luot_nhe_tra_loi_va_luot_chinh_bi_huy(self):
    main, extra = Source(30, ["a"]), Source(0, ["x", "y"])
    self.assertEqual(await self._run(main, extra), ["x", "y"])
    self.assertEqual((main.started, main.closed), (1, 1))

  async def test_luot_chinh_ve_truoc_thi_van_dung_luot_chinh(self):
    main, extra = Source(DELAY * 2, ["a", "b"]), Source(30, ["x"])
    self.assertEqual(await self._run(main, extra), ["a", "b"])
    self.assertEqual((extra.started, extra.closed), (1, 1))

  async def test_luot_chinh_loi_hoac_rong_thi_goi_luot_nhe_ngay(self):
    for broken in (Source(error=ValueError("x")), Source(words=["", " "])):
      loop = asyncio.get_running_loop()
      began = loop.time()
      out = [t async for t in hedged(broken, Source(0, ["x"]), 30)]
      self.assertEqual(out, ["x"])
      self.assertLess(loop.time() - began, 5)

  async def test_ca_hai_loi_thi_bao_loi(self):
    with self.assertRaises(ValueError):
      await self._run(Source(error=KeyError("a")), Source(DELAY, error=ValueError("b")))

  async def test_dung_giua_chung_thi_dong_ca_hai(self):
    main, extra = Source(30), Source(30)
    task = asyncio.ensure_future(self._run(main, extra))
    await asyncio.sleep(DELAY * 3)
    task.cancel()
    await asyncio.gather(task, return_exceptions=True)
    self.assertEqual((main.closed, extra.closed), (1, 1))


class TestStreamRoute(unittest.TestCase):
  def _post(self, source, **env):
    client = MagicMock(stream_async=lambda *_: source())
    with patch("app.main.get_client", return_value=client), \
         patch("app.main.HEARTBEAT_S", 0.02), patch.dict("os.environ", env):
      return TestClient(app).post("/api/interpret", json={
        "question": "Sức khỏe của tôi?", "chartText": "x", "chart": _minimal_chart()})

  def test_giu_ket_noi_khi_cho_roi_van_tra_du_noi_dung(self):
    r = self._post(Source(0.1, ["Chào", " bạn"]))
    self.assertIn(": dang cho\n\n", r.text)
    self.assertIn("event: done", r.text)
    self.assertEqual(r.text.count("event: delta"), 2)
    self.assertEqual(r.headers["x-accel-buffering"], "no")

  def test_qua_han_thi_bao_ro_va_huy_luot_goi(self):
    source = Source(30)
    r = self._post(source, LLM_TIMEOUT_S="0.1")
    self.assertIn("event: error", r.text)
    self.assertNotIn("event: done", r.text)
    self.assertEqual(source.closed, 1)


if __name__ == "__main__":
  unittest.main()
