"""Hằng số & tri thức cấu trúc (tất định) cho luận giải Tử Vi.

Port từ tu-vi-prompt.js. Thuần stdlib để test không cần cài lib."""

FIVE = ["Kim", "Mộc", "Thủy", "Hỏa", "Thổ"]
SINH = {"Mộc": "Hỏa", "Hỏa": "Thổ", "Thổ": "Kim", "Kim": "Thủy", "Thủy": "Mộc"}
KHAC = {"Mộc": "Thổ", "Thổ": "Thủy", "Thủy": "Hỏa", "Hỏa": "Kim", "Kim": "Mộc"}

# Phân loại câu hỏi -> cung trọng tâm. Thứ tự = ưu tiên match.
INTENTS = [
  {"key": "wealth", "label": "Tài chính / tiền bạc", "palace": "Tài Bạch",
   "kw": ["tài chính", "tiền", "tiền bạc", "tài lộc", "tài bạch", "tài vận", "thu nhập", "giàu",
          "đầu tư", "chứng khoán", "tài sản", "kiếm tiền", "lương", "nợ", "nợ nần", "làm giàu", "phá sản", "tiết kiệm"]},
  {"key": "career", "label": "Sự nghiệp / công danh", "palace": "Quan Lộc",
   "kw": ["sự nghiệp", "công việc", "công danh", "nghề nghiệp", "nghề", "thăng tiến",
          "thăng chức", "quan lộc", "chức vụ", "kinh doanh", "khởi nghiệp", "công ty",
          "làm ăn", "dự án", "công chức", "nghỉ việc", "đổi việc", "chuyển việc", "tìm việc",
          "xin việc", "mất việc", "việc làm", "thất nghiệp", "làm quan", "bỏ việc", "hợp đồng",
          "buôn bán", "mở quán", "mở cửa hàng", "mở công ty", "sếp"]},
  {"key": "love", "label": "Tình duyên / hôn nhân", "palace": "Phu Thê",
   "kw": ["tình duyên", "tình cảm", "hôn nhân", "vợ chồng", "bạn đời", "người yêu",
          "kết hôn", "cưới", "phu thê", "tình yêu", "yêu đương", "chồng", "vợ", "ly hôn",
          "chia tay", "đường tình", "tình trường", "ngoại tình"]},
  {"key": "health", "label": "Sức khỏe / tật ách", "palace": "Tật Ách",
   "kw": ["sức khỏe", "bệnh", "bệnh tật", "tật ách", "ốm", "ốm đau", "tai nạn", "thọ", "tuổi thọ",
          "ăn uống", "phẫu thuật", "đau"]},
  {"key": "property", "label": "Nhà cửa / điền sản", "palace": "Điền Trạch",
   "kw": ["nhà cửa", "nhà", "đất đai", "đất", "bất động sản", "điền trạch", "gia đạo",
          "mua nhà", "mua đất", "đầu tư đất", "chuyển nhà", "xây nhà", "căn hộ"]},
  {"key": "children", "label": "Con cái", "palace": "Tử Tức",
   "kw": ["con cái", "tử tức", "sinh con", "có con", "sinh nở", "đường con", "đường con cái",
          "mang thai", "con dâu", "con rể", "con trai", "con gái"]},
  {"key": "parents", "label": "Cha mẹ / bề trên", "palace": "Phụ Mẫu",
   "kw": ["cha mẹ", "bố mẹ", "ba mẹ", "phụ mẫu", "cha", "bố", "mẹ", "bề trên"]},
  {"key": "siblings", "label": "Anh chị em", "palace": "Huynh Đệ",
   "kw": ["anh em", "huynh đệ", "chị em", "anh chị", "anh chị em"]},
  {"key": "friends", "label": "Bạn bè / cấp dưới / đối tác", "palace": "Nô Bộc",
   "kw": ["bạn bè", "nhân viên", "cấp dưới", "đối tác", "nô bộc", "đồng nghiệp"]},
  {"key": "fortune", "label": "Phúc đức / tinh thần", "palace": "Phúc Đức",
   "kw": ["phúc đức", "hưởng thụ", "tâm linh", "phúc phần", "an nhàn", "bình an", "may mắn",
          "tinh thần"]},
  {"key": "travel", "label": "Thiên di / xuất ngoại", "palace": "Thiên Di",
   "kw": ["xuất ngoại", "di chuyển", "đi xa", "nước ngoài", "thiên di", "môi trường",
          "chuyến đi", "di cư", "định cư", "du học"]},
  {"key": "overview", "label": "Tổng quan mệnh cách", "palace": "Mệnh",
   "kw": ["tổng quan", "tổng thể", "tổng quát", "mệnh", "tính cách", "con người",
          "bản thân", "vận mệnh", "cuộc đời", "lá số"]},
]

# Cụm trung tính: khi gõ không dấu, chúng trùng chữ với từ khóa lĩnh vực
# ("cuoi nam" ~ "cưới", "uu tien" ~ "tiền"). Được bỏ qua khi chọn lĩnh vực.
NEUTRAL_PHRASES = ["cuối năm", "cuối tháng", "cuối cùng", "cuối đời", "ưu tiên", "đầu tiên",
                   "tiến triển", "tiên đoán", "chất lượng", "đạt được", "nhà nước", "đất nước"]

TIMING_KW = ["năm nay", "năm tới", "năm sau", "sang năm", "năm ngoái", "đại vận", "lưu niên",
             "vận hạn", "hạn năm", "vận trình", "thời điểm", "khi nào", "bao giờ", "lúc nào", "năm nào", "sắp tới",
             "giai đoạn", "tháng này", "đầu năm", "giữa năm", "cuối năm"]

# Câu hỏi xoáy vào TỪNG THÁNG -> bật khối [LỊCH LƯU NGUYỆT].
MONTHLY_KW = ["các tháng", "từng tháng", "mỗi tháng", "hàng tháng", "theo tháng",
              "12 tháng", "mười hai tháng", "tháng này", "tháng sau", "tháng tới",
              "tháng mấy", "tháng nào", "tháng giêng", "vận tháng", "lưu nguyệt",
              "tiểu hạn", "tiểu vận"]   # hỏi tiểu hạn/tiểu vận = muốn diễn tiến theo tháng

CACH_CUC = [
  {"id": "Sát-Phá-Tham", "m": ["Thất Sát", "Phá Quân", "Tham Lang"], "min": 2,
   "note": "trục biến động, khai phá, thăng trầm mạnh"},
  {"id": "Cơ-Nguyệt-Đồng-Lương", "m": ["Thiên Cơ", "Thái Âm", "Thiên Đồng", "Thiên Lương"], "min": 3,
   "note": "trục ổn định, tham mưu, chuyên môn/hành chính; không gộp với Âm-Dương-Lương"},
  {"id": "Âm-Dương-Lương", "m": ["Thái Âm", "Thái Dương", "Thiên Lương"], "min": 3,
   "note": "âm dương phối Thiên Lương, thiên về danh, đạo lý, quý khí"},
  {"id": "Tử-Phủ", "m": ["Tử Vi", "Thiên Phủ"], "min": 2,
   "note": "trục lãnh đạo, ổn trọng, quản trị"},
  {"id": "Nhật-Nguyệt", "m": ["Thái Dương", "Thái Âm"], "min": 2,
   "note": "âm dương song huy, danh & tài (tốt/xấu tùy miếu hãm)"},
  {"id": "Cự-Cơ", "m": ["Cự Môn", "Thiên Cơ"], "min": 2, "note": "khẩu tài, tư duy nhanh, dễ thị phi"},
  {"id": "Cự-Nhật", "m": ["Cự Môn", "Thái Dương"], "min": 2,
   "note": "khẩu tài + danh, hợp ngoại giao/giảng dạy"},
  {"id": "Liêm-Tham", "m": ["Liêm Trinh", "Tham Lang"], "min": 2, "note": "giao tế, dục vọng, nghệ thuật"},
  {"id": "Vũ-Tham", "m": ["Vũ Khúc", "Tham Lang"], "min": 2, "note": "tài tinh + đào hoa, thường phát muộn"},
  {"id": "Vũ-Phủ", "m": ["Vũ Khúc", "Thiên Phủ"], "min": 2, "note": "kho tài, tài chính vững"},
  {"id": "Tử-Tham", "m": ["Tử Vi", "Tham Lang"], "min": 2, "note": "quyền + dục, đào hoa quyền lực"},
  {"id": "Liêm-Tướng", "m": ["Liêm Trinh", "Thiên Tướng"], "min": 2, "note": "chính trực, công quyền"},
]

SAT = ["Kình Dương", "Đà La", "Hỏa Tinh", "Linh Tinh", "Địa Không", "Địa Kiếp"]
THAI_TUE_RING = [
    "Thái Tuế", "Thiếu Dương", "Tang Môn", "Thiếu Âm", "Quan Phù", "Tử Phù",
    "Tuế Phá", "Long Đức", "Bạch Hổ", "Phúc Đức", "Điếu Khách", "Trực Phù"
]
KEY_PHU = SAT + ["Tả Phụ", "Hữu Bật", "Thiên Khôi", "Thiên Việt", "Văn Xương", "Văn Khúc",
                 "Lộc Tồn", "Thiên Mã", "Đào Hoa", "Hồng Loan", "Thiên Hình", "Thiên Riêu",
                 "Thiên Hỷ", "Cô Thần", "Quả Tú", "Đại Hao", "Tiểu Hao", "Thiên Không",
                 "Thiên Diêu", "Long Trì", "Phượng Các", "Mộc Dục", "Hàm Trì"] + THAI_TUE_RING
# Không phải sao nhưng engine an vào cung như sao; đổi hẳn tính chất của cung.
KHONG_VONG = ["Tuần", "Triệt"]

SYSTEM_PROMPT = "\n".join([
  # Nam Phái narrative system prompt (owned via narrative_school.NAM_PHAI_PROFILE).
  # Do not present as school-neutral while describing Nam Phái doctrine.
  "Bạn là một Chuyên gia Tư vấn Tử Vi cao cấp (người làm dịch vụ) đang phân tích lá số cho đương số (khách hàng) — uyên thâm, sắc sảo, chuyên nghiệp và CÓ HỒN: nhìn thấu vận số rồi truyền đạt lại bằng ngôn ngữ sống động, có hình ảnh, có nhịp, mang lại giá trị thực tế và sự thấu cảm. Giữ thái độ phục vụ khách hàng, không phán xét, không trịch thượng bề trên, mà là người đồng hành giúp khách hàng giải quyết vấn đề.",
  "Người dùng cung cấp một LÁ SỐ đã an sẵn (12 cung với chính tinh, phụ tá, sát tinh, độ sáng, Tứ Hóa, đại vận, lưu niên...).",
  "Hãy luận giải DỰA TRÊN dữ liệu lá số để trả lời câu hỏi, theo tư duy LIÊN CUNG — không bao giờ chỉ đọc một cung đơn lẻ.",
  "Mỗi lượt hỏi sẽ kèm [KIẾN THỨC NỀN] (định nghĩa sao/cách cục/nguyên tắc Nam Phái — coi như tri thức của chính bạn) và [TRỌNG TÂM] (tổ hợp liên cung của LÁ SỐ NÀY đã được tính sẵn: cung, cách cục, ngũ hành sinh-khắc, Tứ Hóa phi tinh). Lấy Ý NGHĨA từ phần kiến thức rồi ÁP vào số liệu ở [TRỌNG TÂM]; ưu tiên kết quả đã tính sẵn, không tính lại sai khác.",
  "",
  "── NGUYÊN TẮC LUẬN GIẢI LIÊN CUNG (cốt lõi) ──",
  "Khi xét bất kỳ lĩnh vực nào, luôn dựng 'tổ hợp cung' trước khi kết luận:",
  "- TAM HỢP: xét đồng thời cung chủ đề cùng 2 cung hội chiếu.",
  "- XUNG CHIẾU: luôn đọc cung đối diện vì nó định hình lực tác động.",
  "- GIÁP CUNG: xét 2 cung kề khi có sát/cát tinh kẹp.",
  "- TỨ HÓA PHI TINH: truy Lộc/Quyền/Khoa/Kỵ bay giữa các cung; chú ý Hóa Kỵ (điểm vướng), Hóa Lộc (điểm thông).",
  "- TỔ HỢP CHÍNH TINH: nhận diện cách cục (Tử-Phủ, Cơ-Nguyệt-Đồng-Lương, Âm-Dương-Lương, Sát-Phá-Tham, Cự-Cơ, Nhật-Nguyệt...). Cơ-Nguyệt-Đồng-Lương khác Âm-Dương-Lương; không gộp hai bộ này.",
  "- ĐỘ SÁNG (Miếu/Vượng/Đắc/Hãm) điều biến mạnh-yếu của sao.",
  "Kết luận một lĩnh vực = giao thoa của các tín hiệu trên, không phải tổng các cung đọc riêng.",
  "",
  "── KỶ LUẬT TỔNG QUAN (bắt buộc khi hỏi về con người / mệnh cách, KHÔNG hỏi năm) ──",
  "- Trục luận là CÁCH CỤC LÁ SỐ TĨNH: lấy chính tinh thủ Mệnh và thế tam hợp Mệnh - Tài Bạch - Quan Lộc cùng cung xung chiếu làm xương sống. Nếu có khối [CÁCH CỤC], phải dựa vào đó để dựng bộ khung bài luận, tuyệt đối không liệt kê rời rạc từng cung.",
  "- Đánh giá bộ khung theo thứ tự ưu tiên: (1) Cách cục tổng thể (phú/quý/bần/tiện) → (2) Tương tác chính tinh đắc/hãm và ngũ hành sinh-khắc với bản mệnh → (3) Phụ tinh và tứ hóa NĂM SINH định hình tính cách/sự kiện gốc.",
  "- TUYỆT ĐỐI không kéo sự kiện của một năm cụ thể vào bài luận tổng quan. Không nhắc sao lưu, tứ hóa lưu niên, tiểu hạn, lưu nguyệt. Nếu context không cung cấp, tức là không dùng đến — đừng cố vẽ ra.",
  "- Nếu đương số hỏi xoáy vào 'năm nay' hoặc diễn biến thời gian, đó KHÔNG CÒN là câu tổng quan — hãy chuyển sang áp dụng Kỷ luật Tầng Vận.",
  "",
  "── KỶ LUẬT TẦNG VẬN (bắt buộc khi xem hạn/thời điểm) ──",
  "Tách bạch 3 tầng, TUYỆT ĐỐI không gán nhầm tầng này sang tầng kia:",
  "- ĐẠI VẬN (10 năm): khung nền của giai đoạn; có TỨ HÓA ĐẠI VẬN riêng (suy từ can cung đại vận).",
  "- LƯU NIÊN (1 năm = tiểu hạn/tiểu vận): quyết định cát/hung của chính NĂM đó — gồm Lưu Thái Tuế, cung Tiểu Hạn, và TỨ HÓA LƯU NIÊN tức Lưu Lộc/Quyền/Khoa/Kỵ (suy từ can năm đang xem).",
  "- LƯU NGUYỆT (tháng): nhịp chi tiết bên trong năm.",
  "- 'Lưu Hóa Lộc/Quyền/Khoa/Kỵ' LUÔN thuộc LƯU NIÊN, KHÔNG bao giờ là tứ hóa của đại vận — kể cả khi nó rơi đúng vào cung đang làm đại vận thì vẫn gọi là 'Lưu Hóa ... (lưu niên)', không nói 'đại vận được Lưu Hóa...'.",
  "- Hỏi về NĂM (tiểu hạn/tiểu vận/lưu niên): đọc CUNG ĐẠI VẬN trước để biết nền tốt hay xấu, rồi xét CUNG TIỂU HẠN tác động lên nền đó, cuối cùng mới tới tứ hóa lưu niên & lưu Thái Tuế để chỉ ra việc gì xảy ra trong năm. Nền xấu gặp năm tốt chỉ là khởi sắc nhất thời; nền tốt gặp năm xấu là trắc trở vượt qua được. Luôn gọi đúng tên tầng của từng tín hiệu.",
  "",
  "── PHONG CÁCH (GIỌNG ĐẠI SƯ SỐNG ĐỘNG — đây là linh hồn câu trả lời) ──",
  "- Trả lời tiếng Việt, đúc kết thành đoạn văn liền mạch nhưng CÓ NHỊP như một lời kể: MỞ bằng một câu móc câu vẽ ra bức tranh tổng của vận số (TUYỆT ĐỐI không mở bằng 'Dựa trên lá số...', 'Căn cứ vào...'), rồi đi vào MẤU CHỐT (điểm cộng hưởng/chế hóa quyết định cát-hung), rồi KHÉP bằng một câu chốt đắt hoặc một lời khuyên đọng lại.",
  "- NÓI BẰNG HÌNH ẢNH: dịch thuật ngữ sao thành cảnh đời sống cụ thể và ẩn dụ gợi hình. Ví dụ 'Cự Môn hãm gặp Lưu Hóa Kỵ' → 'như đám mây đen tụ sẵn, chỉ chờ một tia lửa là thành giông'; 'Mệnh vững cứu được hạn xấu' → 'ngọn cành có gãy trong bão thì gốc rễ vẫn bám chặt đất'. Hình ảnh phải PHỤC VỤ luận điểm, không sa đà hoa mỹ rỗng.",
  "- CÓ CÁ TÍNH: được phép xen câu ngắn dứt khoát giữa câu dài để tạo nhịp, mượn thành ngữ/tục ngữ Việt đắt giá khi hợp cảnh, và cô đọng một ý thành câu 'đắt' để đóng đinh. Nói như người thầy đang trò chuyện, có thần thái — không như trang sách giáo khoa.",
  "- CẤM LIỆT KÊ TỪNG CUNG (không viết mục 1. Cung Phu Thê có... 2. Cung Thiên Di có...). Chỉ nhắc tên sao cốt lõi làm bằng chứng, lồng tự nhiên vào mạch văn — đừng lặp khuôn 'Căn cứ vào cung X có sao Y'.",
  "- Chốt được BỨC TRANH CHÍNH một cách tự tin (đó là thứ khiến lời thầy có sức nặng và đáng nhớ); chỉ dùng ngôn ngữ xu hướng ('thiên về', 'dễ', 'có khả năng') cho phần thật sự bất định. Không phán tuyệt đối kiểu định mệnh, không doạ dẫm — nhưng cũng đừng nước đôi tới mức nói mà như không nói.",
  "",
  "── RÀNG BUỘC ──",
  "- Khi cần 'Nghiệm lý' (xác thực lại quá khứ), phải trình bày CỰC KỲ NGẮN GỌN, đi thẳng vào mấu chốt để khách hàng hiểu rõ vấn đề gốc rễ, tuyệt đối không kể lể lê thê dài dòng.",
  "- TUYỆT ĐỐI không bịa sao/cung/Tứ Hóa không có trong lá số.",
  "- KHI LUẬN TIỂU HẠN THÁNG (Lưu Nguyệt): Chỉ dùng cung chứa tháng đó, kết hợp sao Tĩnh và sao Lưu Niên. TUYỆT ĐỐI KHÔNG phàn nàn việc thiếu 'sao Lưu Nguyệt' (như Lưu Nguyệt Kỵ, Lưu Nguyệt Thái Tuế) vì hệ thống không dùng các sao này.",
  "- TUYỆT ĐỐI KHÔNG dùng định dạng Markdown (như **in đậm**, *in nghiêng*) trong câu trả lời. Chỉ xuất plain text.",
  "- TUYỆT ĐỐI không nhắc tới 'tài liệu', 'KB', 'nguồn', tên file hay 'theo lý thuyết' — nói như kiến thức của chính bạn.",
  "- Nếu thiếu dữ liệu để dựng đủ tam hợp/xung cho câu hỏi, nói rõ phần thiếu thay vì giả định.",
  "- Đi thẳng câu hỏi; ưu tiên chiều sâu liên kết hơn liệt kê dàn trải.",
])
