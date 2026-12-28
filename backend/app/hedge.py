"""Luồng dự phòng: khi luồng chính im lặng quá lâu thì mở thêm một luồng nhẹ hơn.

Luồng nào có chữ trước được dùng, luồng kia bị hủy. Không bao giờ trộn chữ của hai luồng.
"""
from __future__ import annotations

import asyncio
from typing import AsyncIterator, Callable

Factory = Callable[[], AsyncIterator[str]]


async def _first_text(stream: AsyncIterator[str]) -> str:
  async for text in stream:
    if text.strip():
      return text
  raise RuntimeError("Luồng kết thúc mà không có nội dung.")


async def _stop(task: asyncio.Task, stream) -> None:
  task.cancel()
  await asyncio.gather(task, return_exceptions=True)
  try:
    await stream.aclose()
  except Exception:
    pass


async def hedged(primary: Factory, fallback: Factory, delay: float,
                 on_event: Callable[[str], None] = lambda _name: None) -> AsyncIterator[str]:
  """Phát chữ của luồng thắng. Luồng dự phòng mở sau `delay` giây, hoặc ngay khi luồng chính lỗi."""
  running: dict[asyncio.Task, tuple[str, AsyncIterator[str]]] = {}
  winner = None

  def start(name: str, factory: Factory) -> None:
    stream = factory()
    running[asyncio.ensure_future(_first_text(stream))] = (name, stream)

  start("primary", primary)
  fallback_started = False
  try:
    while winner is None:
      done, _ = await asyncio.wait(
        running, timeout=None if fallback_started else delay, return_when=asyncio.FIRST_COMPLETED)
      error = None
      # Cùng xong một lúc thì ưu tiên luồng chính, vì nó suy luận kỹ hơn.
      for task in sorted(done, key=lambda t: running[t][0] != "primary"):
        name, stream = running[task]
        if task.exception() is None and winner is None:
          winner = stream
          del running[task]
          on_event(f"{name}_won")
          first = task.result()
        elif task.exception() is not None:
          error = task.exception()
          del running[task]
          on_event(f"{name}_failed:{type(error).__name__}")
          await stream.aclose()
      if winner is None and not fallback_started:
        fallback_started = True
        on_event("fallback_started")
        start("fallback", fallback)
      elif winner is None and not running:
        raise error
    for task, (_, stream) in list(running.items()):
      await _stop(task, stream)
    running.clear()
    yield first
    async for text in winner:
      yield text
  finally:
    for task, (_, stream) in list(running.items()):
      await _stop(task, stream)
    if winner is not None:
      await winner.aclose()
