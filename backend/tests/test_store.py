import unittest
from unittest.mock import AsyncMock, patch
import hashlib
import os
from app.event_parse import parse_event
from app.migrate_store import migrate_collection
from app.store import record_observation, record_event, _hash_chart, keyed_id
from app.schemas import ChartDTO
from pymongo.errors import DuplicateKeyError

class TestStore(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        env = patch.dict(os.environ, {"CHART_HASH_KEY": "k" * 32})
        env.start()
        self.addCleanup(env.stop)
        self.mock_db = AsyncMock()
        self.mock_db.observations.update_one = AsyncMock()
        self.mock_db.reported_events.update_one = AsyncMock()
        
        self.chart = ChartDTO(
            school="nam-phai",
            gender="male",
            birthDayStem="Giáp",
            birthDayBranch="Tý",
            birthMonthStem="Ất",
            birthMonthBranch="Sửu",
            birthHourStem="Bính",
            birthHourBranch="Dần",
            yearStem="Đinh",
            yearBranch="Mão"
        )
        self.chart_hash = _hash_chart(self.chart)

    @patch("app.store.get_db")
    async def test_record_observation_success(self, mock_get_db):
        mock_get_db.return_value = self.mock_db
        await record_observation(self.chart, 2025, "Tài Bạch", ["loc_phung_xung_pha"])
        self.mock_db.observations.update_one.assert_called_once()
        args, kwargs = self.mock_db.observations.update_one.call_args
        self.assertEqual(args[0], {"chartHash": self.chart_hash, "year": 2025, "palace": "Tài Bạch"})
        self.assertTrue(kwargs["upsert"])

    @patch("app.store.get_db")
    async def test_record_observation_health_excluded(self, mock_get_db):
        mock_get_db.return_value = self.mock_db
        await record_observation(self.chart, 2025, "Tật Ách", ["cach_cuc"])
        self.mock_db.observations.update_one.assert_not_called()

    @patch("app.store.get_db")
    async def test_record_event_success(self, mock_get_db):
        mock_get_db.return_value = self.mock_db
        await record_event(self.chart, 2025, "Tài Bạch", "negative", "wealth")
        self.mock_db.reported_events.update_one.assert_called_once()
        args, kwargs = self.mock_db.reported_events.update_one.call_args
        self.assertEqual(args[0], {"chartHash": self.chart_hash, "year": 2025, "palace": "Tài Bạch", "domain": "wealth"})
        self.assertEqual(args[1]["$setOnInsert"]["valence"], "negative")
        self.assertTrue(kwargs["upsert"])

    @patch("app.store.get_db")
    async def test_record_event_health_excluded(self, mock_get_db):
        mock_get_db.return_value = self.mock_db
        await record_event(self.chart, 2025, "Tật Ách", "negative", "health")
        self.mock_db.reported_events.update_one.assert_not_called()
        
    @patch("app.store.get_db")
    async def test_record_event_health_domain_excluded(self, mock_get_db):
        mock_get_db.return_value = self.mock_db
        await record_event(self.chart, 2025, "Mệnh", "negative", "health")
        self.mock_db.reported_events.update_one.assert_not_called()

    def test_event_never_carries_the_users_words(self):
        event = parse_event("Năm 2020 tôi bị mất việc vì trầm cảm", 2026)
        self.assertEqual(event, {"year": 2020, "domain": "career", "palace": "Quan Lộc", "valence": "negative"})

    def test_id_cannot_be_recomputed_without_the_key(self):
        c = self.chart
        raw = f"{c.gender}{c.birthDayStem}{c.birthDayBranch}{c.birthMonthStem}{c.birthMonthBranch}{c.birthHourStem}{c.birthHourBranch}{c.yearStem}{c.yearBranch}"
        self.assertNotEqual(self.chart_hash, hashlib.sha256(raw.encode()).hexdigest())
        with patch.dict(os.environ, {"CHART_HASH_KEY": "z" * 32}):
            self.assertNotEqual(self.chart_hash, _hash_chart(c))

    @patch("app.store.get_db")
    async def test_nothing_is_stored_without_a_strong_key(self, mock_get_db):
        mock_get_db.return_value = self.mock_db
        for key in ("", "ngắn"):
            with patch.dict(os.environ, {"CHART_HASH_KEY": key}):
                await record_observation(self.chart, 2025, "Tài Bạch", [])
                await record_event(self.chart, 2025, "Tài Bạch", "negative", "wealth")
        self.mock_db.observations.update_one.assert_not_called()
        self.mock_db.reported_events.update_one.assert_not_called()


class _Cursor:
    def __init__(self, docs):
        self.docs = docs

    async def __aiter__(self):
        for doc in list(self.docs):
            yield dict(doc)


class _Collection:
    """Bản mô phỏng nhỏ của collection, có chỉ mục duy nhất trên chartHash + year + palace."""
    def __init__(self, docs):
        self.docs = docs

    def find(self, _query):
        return _Cursor([d for d in self.docs if d.get("idVersion") != 2])

    async def update_one(self, query, update):
        doc = next(d for d in self.docs if d["_id"] == query["_id"])
        new = update["$set"]["chartHash"]
        if any(d is not doc and (d["chartHash"], d["year"], d["palace"]) == (new, doc["year"], doc["palace"]) for d in self.docs):
            raise DuplicateKeyError("dup")
        doc.update(update["$set"])
        for field in update["$unset"]:
            doc.pop(field, None)

    async def delete_one(self, query):
        self.docs[:] = [d for d in self.docs if d["_id"] != query["_id"]]


class TestMigration(unittest.IsolatedAsyncioTestCase):
    def _docs(self):
        return [{"_id": 1, "chartHash": "a", "year": 2020, "palace": "Quan Lộc", "note": "vì trầm cảm"},
                {"_id": 2, "chartHash": keyed_id("b", b"s"), "idVersion": 2, "year": 2021, "palace": "Phu Thê"},
                {"_id": 3, "chartHash": "b", "year": 2021, "palace": "Phu Thê", "note": "cũ"}]

    async def test_dry_run_changes_nothing(self):
        docs = self._docs()
        self.assertEqual(await migrate_collection(_Collection(docs), b"s", apply=False), (2, 0))
        self.assertEqual(docs, self._docs())

    async def test_apply_rekeys_drops_notes_and_can_run_twice(self):
        docs = self._docs()
        self.assertEqual(await migrate_collection(_Collection(docs), b"s", apply=True), (2, 1))
        self.assertEqual([d["_id"] for d in docs], [1, 2])
        self.assertEqual(docs[0]["chartHash"], keyed_id("a", b"s"))
        self.assertFalse(any("note" in d for d in docs))
        self.assertEqual(await migrate_collection(_Collection(docs), b"s", apply=True), (0, 0))
