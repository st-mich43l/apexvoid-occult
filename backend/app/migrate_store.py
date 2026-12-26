"""Chuyển bản ghi cũ sang mã có khóa và xóa nguyên văn câu người dùng đã kể.

Chạy một lần sau khi đặt CHART_HASH_KEY, trong container backend:
  python -m app.migrate_store            # chỉ đếm, không đổi gì
  python -m app.migrate_store --apply    # đổi thật, không hoàn tác được: hãy sao lưu trước
Chạy lại nhiều lần không sao.
"""
from __future__ import annotations

import argparse
import asyncio
import sys

from pymongo.errors import DuplicateKeyError

from .store import ID_VERSION, _secret, get_db, keyed_id

COLLECTIONS = ("observations", "reported_events")


async def migrate_collection(collection, secret: bytes, apply: bool) -> tuple[int, int]:
  """Trả về (số bản ghi cũ, số bản cũ bị xóa vì đã có bản mới tương ứng)."""
  old = duplicates = 0
  async for doc in collection.find({"idVersion": {"$ne": ID_VERSION}}):
    old += 1
    if not apply:
      continue
    try:
      await collection.update_one(
        {"_id": doc["_id"]},
        {"$set": {"chartHash": keyed_id(doc["chartHash"], secret), "idVersion": ID_VERSION},
         "$unset": {"note": ""}},
      )
    except DuplicateKeyError:
      await collection.delete_one({"_id": doc["_id"]})
      duplicates += 1
  return old, duplicates


async def main(apply: bool) -> int:
  secret = _secret()
  if secret is None:
    print("Chưa có CHART_HASH_KEY đủ dài. Dừng lại.")
    return 1
  db = get_db()
  for name in COLLECTIONS:
    old, duplicates = await migrate_collection(db[name], secret, apply)
    done = f"đã chuyển {old - duplicates}, xóa {duplicates} bản trùng" if apply else "chưa đổi gì"
    print(f"{name}: {old} bản ghi cũ, {done}.")
  return 0


if __name__ == "__main__":
  parser = argparse.ArgumentParser(description=__doc__)
  parser.add_argument("--apply", action="store_true")
  sys.exit(asyncio.run(main(parser.parse_args().apply)))
