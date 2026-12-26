"""Đọc câu hỏi: hỏi về lĩnh vực nào, có hỏi thời điểm không, có hỏi theo tháng không.

So khớp THEO TỪ và CÓ DẤU: "cuối năm" không phải "cưới", "ưu tiên" không phải "tiền",
"đạt được" không phải "đất". Từ người dùng gõ không dấu vẫn được so theo bản không dấu.
Khi nhiều nhóm cùng khớp, nhóm có tổng độ dài từ khóa khớp lớn hơn được chọn.
"""
from __future__ import annotations

import re
import unicodedata

from .constants import INTENTS, MONTHLY_KW, NEUTRAL_PHRASES, TIMING_KW
from .temporal_request import resolve_requested_years, strip_past_facts

_TONES = {"\u0300": "1", "\u0301": "2", "\u0303": "3", "\u0309": "4", "\u0323": "5"}
_WORD = re.compile(r"[^\W_]+", re.UNICODE)

# Người được hỏi tới: "sức khỏe của mẹ tôi" là hỏi về mẹ, không phải về đương số.
# "với / cho / cùng vợ tôi" chỉ nhắc tới người đó, lĩnh vực vẫn là việc đang hỏi.
_KIN = {
  "parents": ["cha mẹ", "bố mẹ", "ba mẹ", "cha", "bố", "mẹ"],
  "love": ["vợ", "chồng", "người yêu", "bạn gái", "bạn trai"],
  "children": ["con trai", "con gái", "con cái", "con"],
  "siblings": ["anh trai", "em trai", "chị gái", "em gái", "anh chị em", "anh em", "chị em"],
}
_SELF = ("tôi", "mình")
_MENTION_ONLY = ("với", "cùng", "cho", "và")


def _word_key(word: str) -> str:
  """'khoẻ' và 'khỏe' cho cùng một khóa: dấu thanh được đưa về cuối từ."""
  base, tone = [], ""
  for ch in unicodedata.normalize("NFD", word.lower()):
    if ch in _TONES:
      tone = _TONES[ch]
    else:
      base.append(ch)
  return unicodedata.normalize("NFC", "".join(base)) + tone


def _bare(word: str) -> str:
  s = unicodedata.normalize("NFD", word.lower()).replace("đ", "d")
  return "".join(c for c in s if unicodedata.category(c) != "Mn")


def _tokens(text: str) -> list[tuple[str, str]]:
  return [(_word_key(w), _bare(w)) for w in _WORD.findall(unicodedata.normalize("NFC", text))]


def _match_at(tokens, i: int, phrase, loose: bool) -> bool:
  if i + len(phrase) > len(tokens):
    return False
  for (key, bare), (want_key, want_bare) in zip(tokens[i:], phrase):
    typed_without_marks = key == bare
    if key != want_key and not (loose and typed_without_marks and bare == want_bare):
      return False
  return True


def _find(tokens, phrases, loose: bool) -> list[tuple[int, int]]:
  """Các đoạn khớp (vị trí, số từ), ưu tiên cụm dài, không chồng lên nhau."""
  spans, used = [], set()
  for phrase in sorted(phrases, key=len, reverse=True):
    for i in range(len(tokens)):
      cells = set(range(i, i + len(phrase)))
      if not cells & used and _match_at(tokens, i, phrase, loose):
        used |= cells
        spans.append((i, len(phrase)))
  return spans


def _phrases(texts) -> list[list[tuple[str, str]]]:
  return [_tokens(t) for t in texts]


_INTENT_PHRASES = [(it, _phrases(it["kw"])) for it in INTENTS]
_NEUTRAL = _phrases(NEUTRAL_PHRASES)
_TIMING = _phrases(TIMING_KW)
_MONTHLY = _phrases(MONTHLY_KW)
_KIN_PHRASES = {
  key: _phrases([f"{who} {me}" for who in names for me in _SELF]
                + [f"{who} của {me}" for who in names for me in _SELF])
  for key, names in _KIN.items()
}
_MENTION = {_word_key(w) for w in _MENTION_ONLY} | {_bare(w) for w in _MENTION_ONLY}


def _mask(tokens, loose: bool):
  """Xóa các cụm trung tính ('cuối năm', 'ưu tiên', 'chất lượng') trước khi tìm lĩnh vực."""
  out = list(tokens)
  for start, size in _find(tokens, _NEUTRAL, loose):
    for i in range(start, start + size):
      out[i] = ("·", "·")
  return out


def _asked_person(tokens, loose: bool):
  for key, phrases in _KIN_PHRASES.items():
    for start, _size in _find(tokens, phrases, loose):
      if start == 0 or tokens[start - 1][0] not in _MENTION:
        return next(it for it in INTENTS if it["key"] == key)
  return None


def _pick_intent(question: str) -> dict:
  raw = _tokens(question)
  has_marks = any(key != bare for key, bare in raw)
  # Câu có dấu: so đúng dấu trước. Chỉ khi không thấy gì mới nới cho từ gõ không dấu.
  for loose in ([False, True] if has_marks else [True]):
    person = _asked_person(raw, loose)
    if person:
      return person
    tokens = _mask(raw, loose)
    best, best_score = None, (0, 0)
    for it, phrases in _INTENT_PHRASES:
      spans = _find(tokens, phrases, loose)
      if spans:
        length = sum(len(tokens[i][1]) for s, n in spans for i in range(s, s + n))
        score = (length, -min(s for s, _ in spans))
        if best is None or score > best_score:
          best, best_score = it, score
    if best:
      return best
  return next(i for i in INTENTS if i["key"] == "overview")


def classify_intent(question: str) -> dict:
  intent = _pick_intent(question)
  tokens = _tokens(strip_past_facts(question))
  monthly = bool(_find(tokens, _MONTHLY, True)) or bool(
    re.search(r"\btháng\s+(?:1[0-2]|[1-9])\b", strip_past_facts(question).lower()))
  # Có năm cụ thể (2028, "năm ngoái", "3 năm tới") cũng là hỏi thời điểm. Mốc 2000 chỉ để
  # nhận ra câu có nhắc thời gian; năm thật do main.resolve_requested_years tính.
  names_a_year = resolve_requested_years(question, 2000).code != "NO_TEMPORAL_TARGET"
  timing = monthly or names_a_year or bool(_find(tokens, _TIMING, True))
  return {"intent": intent, "timing": timing, "monthly": monthly}
