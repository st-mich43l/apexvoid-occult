import os
import hashlib
import hmac
import logging
from datetime import datetime, timezone
from typing import Optional
from motor.motor_asyncio import AsyncIOMotorClient
import pymongo

from .schemas import ChartDTO

logger = logging.getLogger(__name__)

# Lazy initialization of db
_client = None
_db = None

def get_db():
  global _client, _db
  if _db is None:
    uri = os.getenv("MONGO_URI", "mongodb://localhost:27017")
    db_name = os.getenv("MONGO_DB", "void_occult")
    try:
      _client = AsyncIOMotorClient(uri, serverSelectionTimeoutMS=2000)
      _db = _client[db_name]
    except Exception as e:
      logger.error(f"Failed to connect to MongoDB: {e}")
  return _db

async def init_db():
  """Tạo unique indexes. Chạy một lần khi khởi động app."""
  db = get_db()
  if db is None:
    return
  try:
    await db.observations.create_index(
      [("chartHash", pymongo.ASCENDING), ("year", pymongo.ASCENDING), ("palace", pymongo.ASCENDING)],
      unique=True
    )
    await db.reported_events.create_index(
      [("chartHash", pymongo.ASCENDING), ("year", pymongo.ASCENDING), ("palace", pymongo.ASCENDING), ("domain", pymongo.ASCENDING)],
      unique=True
    )
    logger.info("MongoDB indexes initialized.")
  except Exception as e:
    logger.error(f"Failed to create indexes: {e}")


MIN_KEY_LENGTH = 32
ID_VERSION = 2   # 1 (hoặc không có trường này) = SHA-256 trần, cần chạy app.migrate_store
_warned_missing_key = False


def _secret() -> Optional[bytes]:
  """Khóa bí mật của máy chủ. Thiếu hoặc quá ngắn thì hệ thống KHÔNG lưu gì."""
  global _warned_missing_key
  key = os.getenv("CHART_HASH_KEY", "").strip()
  if len(key) >= MIN_KEY_LENGTH:
    return key.encode("utf-8")
  if not _warned_missing_key:
    _warned_missing_key = True
    logger.warning("CHART_HASH_KEY thiếu hoặc ngắn hơn %d ký tự: không lưu quan sát và sự kiện.", MIN_KEY_LENGTH)
  return None


def recording_enabled() -> bool:
  return _secret() is not None


def keyed_id(plain_hash: str, secret: bytes) -> str:
  return hmac.new(secret, plain_hash.encode("utf-8"), hashlib.sha256).hexdigest()


def _hash_chart(chart: ChartDTO) -> Optional[str]:
  """Mã đối chiếu quan sát và sự kiện của cùng một lá số.

  Chỉ có khoảng vài trăm nghìn tổ hợp ngày giờ sinh, nên SHA-256 trần bị dò ra ngày sinh trong
  vài giây. HMAC với khóa của máy chủ chặn việc đó khi chỉ cơ sở dữ liệu bị lộ. Ai có cả khóa
  lẫn dữ liệu vẫn dò được, nên đây là giả danh hóa, không phải ẩn danh.
  """
  secret = _secret()
  if secret is None:
    return None
  raw = f"{chart.gender}{chart.birthDayStem}{chart.birthDayBranch}{chart.birthMonthStem}{chart.birthMonthBranch}{chart.birthHourStem}{chart.birthHourBranch}{chart.yearStem}{chart.yearBranch}"
  return keyed_id(hashlib.sha256(raw.encode("utf-8")).hexdigest(), secret)


async def record_observation(chart: ChartDTO, year: int, palace: str, cach_cuc: list[str]):
  """MẪU SỐ: Ghi nhận cách cục đang hoạt động tại 1 năm, 1 cung.
  Chạy âm thầm (fire-and-forget), lỗi DB không được làm vỡ luồng.
  TUYỆT ĐỐI KHÔNG ghi domain sức khỏe.
  """
  if palace == "Tật Ách":
    return
    
  chart_hash = _hash_chart(chart)
  if chart_hash is None:
    return

  db = get_db()
  if db is None:
    return

  try:
    now = datetime.now(timezone.utc)
    # Upsert to ensure idempotency (chỉ đếm 1 lần cho mỗi chartHash-year-palace)
    await db.observations.update_one(
      {"chartHash": chart_hash, "year": year, "palace": palace},
      {
        "$setOnInsert": {
          "chartHash": chart_hash,
          "idVersion": ID_VERSION,
          "year": year,
          "palace": palace,
          "cachCuc": cach_cuc,
          "createdAt": now
        }
      },
      upsert=True
    )
  except Exception as e:
    logger.error(f"Failed to record observation: {e}")

async def record_event(chart: ChartDTO, year: int, palace: str, valence: str, domain: str):
  """TỬ SỐ: Ghi nhận biến cố do user tự thuật.
  CHỈ lưu năm, cung, lĩnh vực và tốt/xấu. Không lưu nguyên văn: câu kể về công việc hay hôn nhân
  vẫn có thể chứa bệnh tật, tên người, số điện thoại, và danh sách từ khóa không lọc hết được.
  TUYỆT ĐỐI KHÔNG ghi domain sức khỏe.
  """
  if domain == "health" or palace == "Tật Ách":
    return
    
  chart_hash = _hash_chart(chart)
  if chart_hash is None:
    return

  db = get_db()
  if db is None:
    return

  try:
    now = datetime.now(timezone.utc)
    # Upsert to ensure idempotency (chống khai trùng)
    await db.reported_events.update_one(
      {"chartHash": chart_hash, "year": year, "palace": palace, "domain": domain},
      {
        "$setOnInsert": {
          "chartHash": chart_hash,
          "idVersion": ID_VERSION,
          "year": year,
          "palace": palace,
          "valence": valence,
          "domain": domain,
          "createdAt": now
        }
      },
      upsert=True
    )
  except Exception as e:
    logger.error(f"Failed to record event: {e}")
