# FE-7 Kinh Dịch content parity

The existing React articles remain the authority for this migration. `node scripts/check-iching-content.mjs` renders those components independently and compares normalized text, each table's text and ordering, section counts, SVG counts, original headings, subtitles and footer text with the source-controlled article data. It also rejects executable elements and unsafe attributes in the trusted migrated fragments. Run from the repository root after installing dependencies.

| Legacy source | Native article | Sections | Tables | Original SVG diagrams |
|---|---|---:|---:|---:|
| `BasicArticlePage.tsx` | `/kinh-dich/luc-hao-co-ban` | 7 | 3 | 2 |
| `AdvancedArticlePage.tsx` | `/kinh-dich/luc-hao-nang-cao` | 8 | 4 | 0 |
| `MasteryArticlePage.tsx` | `/kinh-dich/luc-hao-dai-thanh` | 6 | 0 | 0 |

The original instructional text, examples, headings, table order, Chinese text, source claims and footers remain in the data; presentation-only styles were removed. The basic article's two original SVGs retain their relationships and get unique marker IDs. Tables receive accessible captions and local scrolling. The Càn example preserves its original top-to-bottom display; each yang line has a textual accessible label. Text and counts alone do not independently verify every diagram edge, worked-example interpretation, visual symbol or doctrinal claim. Manual domain review remains open.

## Knowledge review backlog

- The basic article describes Lục Thân as **“6 ‘vai diễn’ trong quẻ”**, while the adjacent table lists five named relationships. Preserve the source and ask a subject-matter reviewer to clarify the wording and intended counting.
- The mastery article attributes its material as **“Bí truyền từ Tăng San Bốc Dịch & Bốc Phệ Chính Tông”**. The source does not establish that attribution; it is preserved as a legacy claim, not independently verified provenance.
- The advanced article's Hồi đầu sinh example reads **“vd Hỏa biến Thổ thì... ngược: biến Hỏa sinh động Thổ”**. The wording is potentially confusing and requires subject-matter review; no correction was invented.

The interface labels the material as traditional educational content rather than a guarantee of outcomes. No new divination calculations or doctrinal corrections are introduced.
