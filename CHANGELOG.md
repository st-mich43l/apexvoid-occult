# Changelog

## Unreleased

### Thêm Mới (Added)

- **Tử Vi**: Mỗi trục khí vận năm nêu rõ sao nào nâng, sao nào hạ điểm. Nam Phái ghi số điểm của từng sao và cộng đúng bằng điểm hiển thị; Trung Châu xếp theo mức ảnh hưởng.

- **Tử Vi**: Khí vận năm hiện ngay dưới lá số: sáu trục so với mốc cân bằng 50, câu tóm tắt trục cao nhất, thấp nhất và thay đổi so với năm trước. Chọn một trục để xem cả giáp 12 năm, chọn một năm để chuyển lá số sang năm đó.

- **Bát Tự (Tứ Trụ)**: Nhập giờ và phút sinh, độ lệch UTC lịch sử và kinh độ. Khi chỉ biết khoảng giờ, lá số ghi rõ giờ đại diện và hiển thị các phương án qua ranh tiết khí hoặc ngày.
- **Bát Tự (Tứ Trụ)**: Bổ sung đối chiếu Khởi Vận theo lịch Gregorian và các khoảng Đại Vận, Lưu Niên đang thẩm định. Quy ước hiện hành tiếp tục được dùng cho lá số chính.

- **Tử Vi**: Mở lá số ở chế độ toàn màn hình và chuyển qua chi tiết từng cung ngay trong biểu đồ.

- **Tử Vi**: Luận giải AI theo lá số đã lập, với hội thoại trực tiếp và thông báo dữ liệu được gửi đi.

- **Kinh Dịch**: Đọc ba bài Lục Hào trong thư viện mới, tìm nội dung và lưu tiến độ trên thiết bị.

- **Bát Tự (Tứ Trụ)**: Xem Tứ Trụ, Ngũ Hành, Dụng Thần và các kỳ Đại Vận, Lưu Niên trong giao diện mới.
- **Bát Tự (Tứ Trụ)**: Xuất lá số dạng văn bản hoặc ảnh sáng và tối; hồ sơ sinh được giữ trong bộ nhớ khi chuyển trang.

- **Tử Vi**: Xem các chu kỳ Đại Vận và Lưu Nguyệt theo trường phái hỗ trợ, cùng bằng chứng và tình trạng dữ liệu.
- **Tử Vi**: Chọn các lớp thời gian, xem nguồn Tứ Hóa và khám phá liên hệ Phi Hóa trên lá số.

- **Tử Vi**: Bổ sung điều hướng năm xem, thông tin trung tâm, đánh dấu cung liên hệ và xuất văn bản; phân tích gốc được hiển thị theo trạng thái phát hành hiện có.

- **Tử Vi**: Giao diện mới trở thành trang chính tại `fate.apexvoid.net`, gồm trang chủ, không gian lá số và thư viện Kinh Dịch; điều hướng riêng cho điện thoại, máy tính bảng và máy tính.
- **Tử Vi**: Bản phân tích đầy đủ hiện tại vẫn dùng được tại `/legacy/tu-vi` qua nút "Mở bản phân tích đầy đủ" (cần nhập lại thông tin sinh).
- **Tử Vi**: Lá số đã lập được giữ lại khi chuyển trang trong giao diện mới.

- **Tử Vi**: Người sinh giờ Tý chọn được giữ ngày đã nhập hay tính sang ngày sau. Lá số ghi chú khi âm lịch trước 1976 khác nhau giữa UTC+7 và UTC+8, hoặc khi sinh sau ngày 15 của tháng nhuận.
- **Bát Tự (Tứ Trụ)**: Thông tin lịch ghi rõ khi âm lịch trước 1976 khác nhau theo múi giờ và khi trụ ngày tính sang ngày hôm sau.

### Sửa Lỗi (Fixed)

- **Tử Vi**: Điểm khí vận năm và Lưu Nguyệt không còn ghi "thiếu dữ liệu" khi lá số đã đủ dữ liệu. Lưu Nguyệt nêu riêng những quy tắc chưa được duyệt nên chưa tính vào điểm. Phần "Vì sao" cho biết khi Đại Vận không góp gì vào điểm.

- **Tử Vi**: Luận giải AI ít bị báo lỗi vì chờ lâu: sau 40 giây chưa có câu trả lời, hệ thống gọi thêm một lượt nhẹ hơn. Khung hỏi đáp đếm số giây đang chờ.
- **Tử Vi**: Khi bạn kể một sự kiện đã qua, hệ thống không còn lưu nguyên văn câu kể, và mã nhận diện lá số không thể dò ngược ra ngày sinh nếu chỉ có dữ liệu.
- **Tử Vi**: Luận giải AI nhận đúng câu hỏi hơn: "cuối năm nay sức khỏe" không còn bị đọc thành chuyện cưới hỏi, năm sinh trong câu hỏi không còn bị lấy làm năm cần luận, và năm bất kỳ như 2028 đều được xem là hỏi hạn.
- **Tử Vi**: Luận giải AI thấy Tuần, Triệt, cung vô chính diệu cùng sao mượn, và cung đại vận đầy đủ sao; đại vận được xét trước, rồi tới Tiểu Hạn và lưu niên.
- **Tử Vi**: Hỏi tiếp sau một câu trả lời rất dài không còn bị từ chối.
- **Tử Vi**: Ngũ hành của Tham Lang và Thiên Lương trên lá số Nam Phái theo Tử Vi Đẩu Số Tân Biên: Tham Lang thuộc Thủy, Thiên Lương thuộc Mộc. Lá số Trung Châu giữ nguyên.

- **Tử Vi**: Phần "Vì sao" của khí vận năm Nam Phái không còn ghi điểm từng sao gấp nhiều lần khi các sao nâng và hạ triệt tiêu nhau. Điểm sáu trục không đổi.

- **Tử Vi**: Lá số Trung Châu của người sinh sau ngày 15 tháng nhuận an Mệnh, Thân và các sao theo tháng kế tiếp. Lá số của những người này thay đổi.

- **Bát Tự (Tứ Trụ)**: Vượng nhược và Dụng Thần được tính lại. Nhật Chủ được xét trước Thông Quan, lá trung hòa tra bảng Điều Hậu theo Can ngày và tháng sinh, lá quá vượng thiên về tiết khí. Khi kết quả đổi theo trọng số hoặc nguồn chưa thống nhất, lá số ghi "chưa kết luận" kèm phương án khác. Dụng Thần của nhiều lá số sẽ thay đổi.

- **Tử Vi**: Độ sáng của 14 chính tinh, Văn Xương, Văn Khúc, Hỏa Tinh, Linh Tinh trên lá số Trung Châu theo bảng của Vương Đình Chi. Điểm các cung của lá số Trung Châu có thể thay đổi.
- **Tử Vi**: Độ sáng (miếu, vượng, đắc, hãm) của 14 chính tinh, Văn Xương, Văn Khúc, Hỏa Tinh, Linh Tinh trên lá số Nam Phái theo *Tử Vi Đẩu Số Tân Biên*. Điểm các cung của lá số Nam Phái có thể thay đổi.
- **Tử Vi**: Điểm sáu lĩnh vực theo năm của lá số Nam Phái không còn bị một phụ tinh trong lá số gốc chi phối. Điểm nay phản ánh năm đang xem rõ hơn và bớt cực đoan; mức nền của Lưu Nguyệt đổi theo.

- **Bát Tự (Tứ Trụ)**: Mệnh Cung trước đây luôn lệch sang cung đối diện, nay an đúng và có xét Trung Khí của tháng sinh.
- **Bát Tự (Tứ Trụ)**: Tàng can của Tị nay xếp Canh là Trung khí, Mậu là Dư khí. Điểm Ngũ Hành và Dụng Thần của lá số có chi Tị có thể thay đổi.

- **Tử Vi**: Lá số Trung Châu an Thiên Quý theo chiều thuận và đổi chỗ Thiên Sứ, Thiên Thương cho Âm Nam, Dương Nữ.

- **Tử Vi**: Lá số Nam Phái an Hỏa Tinh, Linh Tinh đúng chiều cho Âm Nam và Dương Nữ, và an Giải Thần đồng cung Phượng Các theo tuổi. Điểm và luận giải của những lá số này có thể thay đổi.

- **Tử Vi**: Lá số Nam Phái an vòng Bác Sĩ theo chiều nghịch cho Âm Nam và Dương Nữ. Các sao Lực Sĩ, Thanh Long, Tiểu Hao, Đại Hao, Phục Binh... của những lá số này đổi cung.

- **Tử Vi**, **Bát Tự (Tứ Trụ)**: Sửa ngày âm lịch bị lệch ở khoảng 1,8% ngày sinh từ 1950 đến 2026, ví dụ Tết Đinh Hợi 2007 nay đúng ngày 17/2. Lá số Tử Vi của các ngày sinh này sẽ thay đổi.

- **Hạ tầng**: Khôi phục bản dựng Docker dùng để triển khai giao diện.

- **Giao diện**: Trình đọc màn hình đọc được giờ hiện tại trên la bàn trang chủ. La bàn vẫn giữ cách hiển thị gọn.

- **Tử Vi**: Luận giải dùng ngữ cảnh của lá số đã lập và bắt đầu hội thoại mới khi đổi lá số hoặc năm xem.
- **Tử Vi**: Chuyển thẻ phân tích khi đang tải vẫn hiện kết quả của thẻ mới.
- **Tử Vi**, **Bát Tự (Tứ Trụ)**: Ảnh giữ giao diện đã chọn khi bấm xuất. Bát Tự hiện thông báo nếu không thể xuất ảnh.
- **Backend**: Luận giải báo lỗi khi Gemini không trả lời dù đã có thông báo ghi nhận sự kiện.

- **Tử Vi**: Vùng giữa lá số không còn vỡ chữ có dấu tiếng Việt trên Firefox.
- **Giao diện**: Chọn sáng, tối hoặc theo hệ thống bằng ba nút biểu tượng như apexvoid.net.
- **Tử Vi**: Trên điện thoại lá số kéo dài theo chiều dọc: ô cung hẹp lại vừa nội dung, nên lá số vẫn vừa khít bề ngang mà chữ lớn hơn khoảng 40%.
- **Giao diện**: Thêm logo cạnh chữ Apexvoid ở đầu trang.
- **Giao diện**: La bàn ở trang chủ không còn ghi số khung giờ (ví dụ 17–19) cạnh giờ hiện tại.
- **Tử Vi**: Lá số mới mặc định xem vận năm theo "Lưu Niên Đại Vận" (đổi tên từ "Đại Vận") để vị trí 12 tháng khớp tuvi.cohoc.net; hồ sơ đã lưu giữ nguyên lựa chọn cũ.
- **Tử Vi**: Trên điện thoại, thông báo "Hồ sơ đã thay đổi nhưng chưa áp dụng" không còn đè lên nút Cập nhật lá số; thông báo nằm trong hồ sơ khi hồ sơ đang mở.
- **Trang chủ**: La bàn ghi rõ khung giờ hiện tại (ví dụ Thân 15–17) ngay trong ô đang sáng và tự chuyển khi sang giờ mới.
- **Trang chủ**: Gỡ các dòng giải thích dưới tiêu đề, dưới ba vòng la bàn và ghi chú giờ hiện tại; tiêu đề chính vẫn có cho trình đọc màn hình.
- **Tử Vi**: Khung Luận giải AI bỏ dòng thông báo gửi dữ liệu tới backend và Gemini; ô tùy chọn gửi thêm hồ sơ vẫn còn.
- **Tử Vi**: Màn lá số dùng hết bề ngang: lá số, chi tiết đủ sao của cung và khung Luận giải AI nằm cạnh nhau, vừa một màn hình.
- **Tử Vi**: Vùng giữa lá số hiện bốn trụ, đại vận, năm xem và chú giải màu; tên cung căn giữa như bản cũ.
- **Tử Vi**: Ảnh PNG dùng đúng kiểu chữ của lá số trên màn hình.
- **Trang chủ**: Chân trang gọn lại một dòng, luôn nằm ở đáy cửa sổ.

- **Tử Vi**, **Bát Tự (Tứ Trụ)**: Trang nhập ngày sinh thẳng hàng với thanh điều hướng trên màn hình rộng, có la bàn chỉ giờ sinh đang chọn; hàng nút của lá số trải hết bề rộng trang.

- **Tử Vi**: Lá số kéo dài hơn; chính tinh xếp mỗi sao một dòng, in đậm, căn giữa ô như bản cũ.
- **Tử Vi**: Hai cột phụ tinh trong mỗi cung đối xứng (trái căn trái, phải căn phải), chính tinh đôi thẳng hàng với hai cột.

- **Tử Vi**: Viền focus của ô chọn giao diện nằm đúng khung nút trên điện thoại.
- **Tử Vi**: Chính tinh nằm giữa mỗi ô cung và cung an Thân hiện `<Thân>` trên lá số; bản đồ cung gọn trên điện thoại căn giữa tên cung và chính tinh.

- **Tử Vi**: Hình minh họa ở trang chủ dùng đúng trụ giờ Mậu Ngọ và đúng thứ tự hào của quẻ Thái.

- **Tử Vi**: Ổn định việc thu phóng biểu đồ, đặt Tuần/Triệt đúng giữa đường biên hai cung, tránh chồng lấn thông tin Phi Hóa với chân cung và giữ đủ màu, chữ khi xuất PNG. Bảng tùy chỉnh cũng tự mở lại khi quay về màn hình máy tính.

- **Hạ tầng**: Khôi phục các kiểm tra trình duyệt sau thay đổi điều hướng, để xác nhận đúng luồng phân tích và trợ lý trước khi phát hành.
- **Hạ tầng**: Khôi phục kiểm tra hình ảnh để giao diện mới có thể được phát hành.
- **Tử Vi**: Giữ riêng hồ sơ đang sửa và thông tin của lá số đã lập khi chuyển trang hoặc xuất dữ liệu.

- **Tử Vi**: Ảnh lá số xuất trên trình duyệt được kiểm tra độ ổn định phông chữ trước khi tải xuống.
- **Tử Vi**: Xuất ảnh PNG trên giao diện mới nhanh hơn đáng kể.
- **Tử Vi**: Tên hỗ trợ truy cập của mỗi cung bao gồm nội dung hiển thị; dùng trực tiếp Noto Serif TC cho chữ Hán.
- **Hạ tầng**: Thay đổi của giao diện mới giờ được kiểm tra, đóng gói và triển khai tự động; triển khai lỗi được tự khôi phục về bản trước.
- **Hạ tầng**: Địa chỉ không tồn tại trả về trang 404 thay vì trang chủ.

### Cải Thiện (Changed)

- **Bát Tự (Tứ Trụ)**: Hiện hướng dẫn chọn múi giờ UTC+8 ngay trong hồ sơ.
- **Tử Vi**: Ghi rõ đường dẫn mở giao diện Tử Vi trước đây.

- **Tử Vi**: Giải thích dữ liệu được gửi và có thể được lưu ngay cạnh nút gửi câu hỏi.
- **Tử Vi**: Chi tiết Sáu trục khí vận của Trung Châu hiện loại bằng chứng đã có.

- **Backend**: Chuyển luận giải sang Gemini 4 Hydrogen, giữ streaming và cấu hình mức suy luận phù hợp với API mới.

- **Hạ tầng**: Pull request chạy bộ kiểm tra thiết yếu; triển khai dùng hai ảnh gắn SHA, kiểm tra sức khỏe gọn và quy trình khôi phục thủ công.

- **Tử Vi**: Khôi phục bố cục lá số truyền thống, giữ sao đúng cột cát/hung, tự tăng chiều cao theo mật độ và dùng Be Vietnam Pro/Lora với khổ biểu đồ vừa vùng nhìn.

- **Tử Vi**: Giao diện men ngọc mới, chữ tiếng Việt rõ dấu ở mọi cỡ; lá số có khổ cố định, không còn co giãn khi bật tắt tùy chọn hay đổi năm xem.
- **Tử Vi**: Khung Luận giải AI nằm ngay cạnh lá số trên màn hình rộng và mở bằng một nút trên máy nhỏ; Phi Hóa mặc định tắt.
- **Tử Vi**: Lập lá số ngay từ trang chủ; trên điện thoại có bản đồ mười hai cung dễ đọc.
- **Bát Tự (Tứ Trụ)**: Tứ Trụ trình bày thành bảng thẳng hàng; giờ mặt trời thật và Lập Xuân hiện theo giờ địa phương.

- **Tử Vi**: Tái dựng biểu đồ mười hai cung gọn giữa trang với chiều rộng tối đa 900px; chế độ tổng quan trên điện thoại giữ rõ tên cung và chính tinh, còn danh sách sao đầy đủ mở ngay khi chọn cung hoặc chuyển sang kích thước tự nhiên.
- **Tử Vi**: Trở lại bố cục lá số truyền thống, tự điều chỉnh theo toàn bộ sao và thông tin đang bật; xem đầy đủ khi phóng to hoặc xuất PNG.

- **Tử Vi**: Vừa đủ 12 cung vào vùng xem hiện có, rút gọn bảng điều khiển và báo rõ số sao cần mở chi tiết trên màn hình nhỏ.

- **Tử Vi**: Khôi phục thứ tự đọc 12 cung: chính tinh ở giữa, cát tinh bên trái, sao còn lại bên phải; mỗi sao có dòng riêng và bản PNG dùng cùng bố cục.
- **Tử Vi**: Làm rõ thông tin Can Chi, Đại Vận, Tràng Sinh, tháng và hồ sơ trung tâm; dùng Be Vietnam Pro trên biểu đồ, không đổi phông các trang khác.

- **Hạ tầng**: Chạy SvelteKit trên cổng 5175 trong Compose để phát triển cùng backend và lõi TypeScript dùng chung.
- **Giao diện**: Làm mới trang chủ, phông chữ và không gian khám phá Tử Vi, Bát Tự và Kinh Dịch.

- **Tử Vi**: Cải thiện kiểm tra hồ sơ, điều hướng phân tích và biểu đồ cấu trúc cung, sáu trục năm.

- **Tử Vi**: Cải thiện nền tảng giao diện thử nghiệm, bảng màu lá số và xuất ảnh theo giao diện sáng hoặc tối.

- **Tử Vi**: Thử nghiệm không gian lá số mới với giao diện sáng, tối và theo hệ thống; phiên bản hiện tại vẫn hoạt động độc lập.

- **Tử Vi**: Bổ sung nghiên cứu nguồn về sát tinh và cung vô chính diệu trong Đại Vận; nguồn và phạm vi phái còn cần thẩm định, không thay đổi kết quả luận.

- **Tử Vi**: Bổ sung đầu mối văn bản cho nghiên cứu chính tinh và phụ tinh trong Đại Vận; các nguồn và phạm vi phái vẫn cần thẩm định, không thay đổi kết quả luận.
- **Hạ tầng**: Bổ sung biểu tượng trang web cho tab trình duyệt và thiết bị di động, đồng thời tăng kiểm tra hợp đồng API trong CI.
- **Tử Vi**: Bổ sung hồ sơ thẩm quyền và tiếp nhận bằng chứng hiện hành cho Đại Vận V1; cô lập định danh lịch sử, giữ rõ các nghĩa vụ nguồn mở và không thay đổi kết quả runtime.
- **Tử Vi**: Kiểm định lại thẩm quyền bằng chứng và mức sẵn sàng nghiên cứu của Đại Vận V1 trên corpus hiện tại; không đổi công thức luận hay đưa V1 vào sản xuất.
- **Tử Vi**: Tối ưu luồng phân tích Đại Vận để mô hình thử nghiệm không còn chạy
  ngầm khi người dùng chỉ sử dụng kết quả chính thức.
- **Tử Vi**: Đo độ nhạy phân tích sau hiệu chỉnh Hóa Khoa Trung Châu (Mậu/Nhâm)
  trên toàn bộ corpus hiện tại; không đổi công thức luận hay bảng phái runtime.
- **Tử Vi**: Siết hợp đồng tọa độ lưu nguyệt (phân biệt cung focus với Can Chi
  lịch), phủ đủ 10 Thiên Can năm lưu niên trong golden, và bắt buộc kill-switch
  Annual Axes qua `getAnalysisStatus`; không đổi bảng Tứ Hóa hay công thức luận.
- **Tử Vi**: Mở rộng kiểm định nghiên cứu Tứ Hóa Trung Châu, đo đầy đủ phạm vi
  ảnh hưởng của hai ứng viên hiệu chỉnh Mậu/Nhâm; chưa thay đổi cách lập hoặc
  luận lá số hiện tại.
- **Tử Vi**: Củng cố hồ sơ nguồn Trung Châu (V0.2): xác minh sách 《安星法及推断实例》,
  đối chiếu đầy đủ Khôi/Việt, Tiểu Hạn, Lưu Niên Mệnh, sao đặc trưng và gói
  quyết định ERQ-005; không thay đổi kết quả lập lá số hiện tại.
- **Tử Vi**: Mở rộng hồ sơ nghiên cứu Trung Châu (V0.1): đối chiếu đầy đủ bảng
  Tứ Hóa với giáo trình Wang Tingzhi được trích dẫn; tách Tiểu Hạn / Lưu Niên /
  Đẩu Quân; không thay đổi kết quả lập lá số hiện tại.
- **Tử Vi**: Bổ sung nền tảng nghiên cứu Trung Châu có truy xuất nguồn và hàng
  chờ chuyên gia; không thay đổi cách lập hoặc luận lá số hiện tại.
- **Tử Vi**: Siết hợp đồng bảng phái (Tứ Hóa / Khôi Việt) và tách cơ chế hóa
  dùng chung; Đại Vận đọc bảng phái trực tiếp, không đi qua router engine.
  Lá số và kết quả phân tích không đổi.
- **Tử Vi**: Tách phần tính toán dùng chung và bảng phái (Tứ Hóa / Khôi Việt) rõ
  ràng hơn; lá số và kết quả phân tích không đổi.
- **Hạ tầng**: Dọn mã chết placement annual phía backend và bỏ alias transport
  frontend cũ; OpenAPI generate/check không còn bị local DEBUG làm lệch contract.
  Không đổi lá số / hành vi API.

### Sửa Lỗi (Fixed)

- **Tử Vi**: Ngăn Lưu Nguyệt Trung Châu chạy nhầm mô hình V0.3 chỉ được phát
  hành cho Nam Phái; trường phái chưa có runtime Lưu Nguyệt đã kiểm định sẽ
  hiển thị trạng thái chưa khả dụng thay vì điểm số sai trường phái.
- **Tử Vi**: Hiệu chỉnh Trung Châu Hóa Khoa Mậu (Hữu Bật → Thái Dương) và Nhâm
  (Tả Phụ → Thiên Phủ) theo quyết định ERQ-005 đã duyệt; Canh giữ Thiên Phủ.
  Đã di trú kỳ vọng golden Trung Châu sau kiểm định theo field; Nam Phái không đổi.

### Architecture

- Consolidated Zi Wei architecture documentation around Calculation Core,
  Analysis Core, versioned knowledge, released runtime, and research lifecycle
  (`docs/architecture/`).
- Clarified Annual Axes **V0.11** production, **V0.12** immutable registry-only
  control, and **V0.13** active doctrine-augmented research roles.
- Documented zero numeric dependency between Annual Axes and Palace Overview.

### Fixed

- **Hạ tầng**: Frontend Docker build copies `.npmrc` so `npm ci` respects
  `legacy-peer-deps` (openapi-typescript vs TypeScript 6) — unblocks master
  image/deploy after #251.

- **CI / Annual Axes**: After V0.12 VERIFIED_PRIMARY fallback (#242), V0.13 no
  longer expects numeric doctrine re-admission for 1998 Tài Bạch Thái Âm.
  Update coverage test to assert V0.12 fills the gap and V0.13 suppresses
  double-count — unblocks master Build & Deploy.

- **Tử Vi (Annual Axes)**: Decoupled six-axis natal foundation from Palace
  Overview. V0.11 domain engine scores static domain signals from ChartData +
  AnnualDomainProjection + V0.8 natal star policies. PO V1.2 FROZEN unchanged.
  Candidate `CANDIDATE-AAV11-DOMAIN-ENGINE` (experimental / uncalibrated).

- **Tử Vi (Palace Overview)**: Restored Palace Overview production numeric
  **and V1.2 version identity** to the historical runtime at
  `0ac04ad0875dd3de5b03036d8a673fa6b00b8a08` (`PO-FROZEN-0ac04ad`). Fixtures
  come from that worktree; a narrow PO brightness compat overlay covers later
  Calculation Core drift (Thiên Cơ@Sửu). Research V2 remains detached. Not a
  recalibration.

### Added

- **Tử Vi (research)**: added a non-numeric Romance / Phu Thê semantic evidence audit for Annual Axes V0.10 (`romance-semantic-v0.1`). No production score or routing changes.

- **Tử Vi**: Annual Axes **V0.10** layered fortune (Natal + Đại Vận + Lưu Niên + Resonance) được promote thành runtime hiện hành cho Nam Phái với profile `layered-balanced` (30/25/35/10). Radar và detail UI đọc trực tiếp điểm V0.10; V0.8.2 chỉ còn là research/control baseline, không còn là public runtime. V0.10 vẫn **EXPERIMENTAL / UNCALIBRATED**.

- **Bát Tự (Tứ Trụ)**: Pipeline lấy Dụng Thần đa pháp — **Chuyên Vượng → Thông Quan → Phù Ức (/ Điều Hậu)**. Ngưỡng cấu hình trong `conventions.yongShenPipeline`. Minh bạch: `pipelineNotes` + nhãn pháp trên UI / text export. Chuyên Vượng / Thông Quan dùng heuristic % đóng cửa (khung *Tử Bình Chân Thuyên* / chú Xu); **cần thầy duyệt ngưỡng**. Bệnh Dược và bảng Điều Hậu Xuân–Thu theo Can chưa làm (không bịa).
- **Kinh Dịch**: Tạo trang mới "Lục Hào Đại Thành" (`/kinh-dich/luc-hao-dai-thanh`) đóng vai trò là bách khoa toàn thư chuyên sâu, tổng hợp các tuyệt kỹ từ Tăng San Bốc Dịch & Bốc Phệ Chính Tông: Dụng Thần Lưỡng Hiện, Phục Thần lộ dụng, Ám Động vs Xung Tán, Tam Hợp cục và Ứng Kỳ.
- **Kinh Dịch**: Bổ sung hệ thống kiến thức chuẩn Lục Hào vào cheat sheet: Cách gieo 3 đồng xu, Hệ sinh thái Dụng thần (Nguyên thần, Kỵ thần, Cừu thần), Lục Thú (Thanh Long, Chu Tước...), và Tượng trạng thái (Du Hồn, Quy Hồn).
- **Kinh Dịch**: Thêm biểu đồ minh họa vòng sinh khắc của Lục Thân.

### Changed

- **Kinh Dịch**: Refactored I Ching articles (Căn bản, Nâng cao) from raw HTML injected via `dangerouslySetInnerHTML` into fully-typed React (`.tsx`) components, utilizing modular `iching.css` for styling and componentizing SVG diagrams.

- **Bát Tự (Tứ Trụ)**: Tứ trụ một bảng (dương/âm/nông, can–chi, tàng can, nạp âm, trường sinh, thần sát); giờ gộp ô đồng hồ.
- **Bát Tự (Tứ Trụ)**: Form chọn ngày / tháng / năm (không gõ `dd/mm/yyyy`). Giờ chọn chi như Tử Vi. Mặc định 21/09/1991 giờ Dậu nữ.
- **Bát Tự (Tứ Trụ)**: Trụ giờ theo đồng hồ. Header dương/âm/nông, ± ngũ hành, viết tắt thập thần.
- **Bát Tự (Tứ Trụ)**: Trường sinh Nhật Chủ trên bốn trụ. Thần sát SSOT năm+ngày (Thiên Ất, Thái Cực, Lộc, Tướng Tinh, …); không ẩn sao theo mẫu, không gọi Thái Cực là Thiên Nộ. Cần thầy duyệt roster v1.
- **Tử Vi**: Chat luận giải trên điện thoại cuộn được khi nội dung dài.
- **Tử Vi**: Radar 12 cung và sáu trục: điểm hiện dưới biểu đồ khi hover cả cánh trục; hai thẻ cùng cột, radar 320px.
- **Tử Vi**: Sáu trục khí vận Nam Phái: điểm = 50 + 50×tanh(raw/5) (không còn 50+5×raw, không còn tanh/2 dồn sát 10/90). Cần thầy duyệt.

- **Tử Vi**: Thiên Đồng tại Dậu là **Hãm** (không theo bảng engine Đắc). Thiên Cơ tại Sửu là **Đắc / đắc địa** (không theo bảng engine Hãm). Thiên Di tại Sửu là **đắc địa**. Engine/golden không đổi. Cần thầy duyệt độ lớn cung.
- **Tử Vi**: Đại Vận (Nam Phái và Trung Châu): Tứ Hóa = hóa **năm sinh chiếu hạn** (Kỵ hội TP4C; cát hóa chỉ cung đại vận). Không chấm hóa can cung, không sao Lưu. Cần thầy duyệt.
- **Tử Vi**: Palace Overview có bảng SSOT **chính/phụ tinh + cách cục + tổ
  hợp** (`nam-phai-star-systems.v1.json`): 14 chính, 92 phụ, Tứ Hóa, Tuần/
  Triệt, 12 trường sinh; 8 cách cục đã có không cộng lần hai; thêm tổ hợp
  KB (Kình Đà, Hỏa Linh, Tham Hỏa/Linh, Lộc Mã, ngựa què, Đào Hoa sát, …).
  Tam hợp Bác Sĩ chỉ ghi hình học, chưa chấm điểm. Cần thầy duyệt.
- **Tử Vi**: Hung tinh phản vi khi đắc chỗ: Tham Hỏa/Linh đắc = bạo phát
  (Hãm mới phạt); Kình/Đà tứ mộ nhập miếu; chính Hãm gặp Lộc/Khoa. Cần thầy duyệt.
- **Tử Vi**: Tam Minh Đào–Hồng–Hỷ được chấm cát; Thanh Long hội/đối Hóa Kỵ
  là long–vân. Cần thầy duyệt.
- **Tử Vi**: Hóa Kỵ tọa tứ mộ (Thìn/Tuất/Sửu/Mùi) không phạt như Kỵ thường.
- **Tử Vi**: Palace Overview: cách cục/tổ hợp nhân theo chỗ ngồi
  (tọa vs hội tam hợp); xung chiếu đối cung không sao chép 1:1. Cần thầy duyệt.
- **Tử Vi**: Đại Vận không dùng sao Lưu / Lưu Hóa. Nam Phái không chấm Tứ Hóa can đại vận. Cần thầy duyệt.
- **Tử Vi**: Radar: nhiều chính đồng cung không cộng thành nhiều Miếu — Tử Phủ Vũ Tướng Liêm không dính vành. Sao kèm ≤ Đắc; 用 không đội cung đã Miếu. Cần thầy duyệt.
- **Tử Vi**: Palace Overview Tứ Hóa is a transform of the host star
  (40-cell matrix), not a separate additive evidence row. 12 / 40 cells
  have star-specific heuristic deltas; the rest keep the old four-constant
  fallback. Numeric scores **change**. Cần thầy duyệt on filled cells.
- **Tử Vi**: Palace Overview formations expanded 3 → 8 (Cự Nhật, Song Lộc,
  Lộc Quyền hội, Khoa Quyền Lộc, Kình Đà giáp Kỵ). Interaction deltas only.
- **Tử Vi**: Structural rules now pass through Tuần/Triệt attenuation
  (`localStructuralMagnitudeFactor` 0.6 / 0.4) in the same void pass as
  stars. Exactly one `void-attenuate` evidence id per voided palace in the
  frame.
- **Tử Vi**: Annual-axes Trung Châu lock fixture refreshed because natal
  major-star seeds are shared with Palace Overview.

### Added

- **Tử Vi**: Palace Overview scoring-rebuild note
  (`docs/research/palace-overview-scoring-rebuild-v2-1.md`).
- **Tử Vi**: Palace Overview v2 knowledge-model note
  (`docs/research/palace-overview-v2-knowledge-model.md`).
- **Tử Vi**: Research-only four-axis Palace Overview score candidate
  (`w_st=0.15`, CLI `compare-four-axis`). Production remains 2-axis.
  Calibration / shadow / production stay **NO_GO**.
- **Tử Vi**: Palace Overview distribution invariants now fail closed if
  median/mean scores inflate away from 50 on a 500-chart deterministic
  corpus. Calibration remains **NO_GO**.

- Palace Overview pilot execution hardening: canonical rubric 2.1 enums,
  assignment-only review forms, assignment-aware ingest, and no fabricated
  confidence. Pilot remains unaccepted. Calibration, shadow, and production
  stay **NO_GO**. Numeric scores unchanged.
- Palace Overview expert corpus pipeline: deterministic structural case
  discovery, natal fingerprints, coverage/promotion, compact pairwise
  assignment, research-only review form, validated ingest, and a five-case
  blinded pilot corpus. Decision: **PILOT_READY**. Calibration, shadow, and
  production stay **NO_GO**. Numeric scores unchanged.
- Palace Overview Benchmark V2 integrity (Stage 3.1): review packs from
  `normalizeNatalFacts`, real reviewer-overlap units, school-sliced
  Krippendorff readiness, usable pairwise counts, strict raw-review
  validation, calibration/holdout accessors, and
  `research:palace-overview:status`. Decision remains
  **READY_FOR_EXPERT_DATA_COLLECTION**. Calibration, shadow, and production
  stay **NO_GO**. Numeric scores unchanged.
- Palace Overview Stage 3: 紫微斗數全書卷二 conditional palace claims with
  exact section locators, honest coverage (not fake 168/168), Benchmark V2
  (case / review / adjudication), blind review-pack CLI, review validator,
  Split V2 SHA-256 holdout rule, and Krippendorff α from real review
  matrices. Decision: **READY_FOR_EXPERT_DATA_COLLECTION**. Calibration,
  shadow, and production remain **NO_GO**. Numeric scores unchanged.
- Palace Overview Stage 2 doctrine layer: source registry, twelve-palace
  matrix, sparse 14×12 claims, star-system recognition, school VCD policy,
  coverage components, conflict diagnostic, Krippendorff alpha, and
  `validate:palace-overview` vs `release:palace-overview:shadow`. Numeric
  scores remain frozen. Decision: **RESEARCH_READY_FOR_EXPERT_REVIEW**.
- Palace Overview scoring validation infrastructure: parameter registry,
  net-quality score semantics, evidence traces, expert-benchmark workflow,
  frozen chart-level split, sensitivity and distribution gates, and
  `npm run release:palace-overview:gate`. Numeric coefficients are unchanged
  heuristic seeds. Release decision remains **NO_GO** until expert review
  exists (`NO_GO_FOR_CALIBRATION`).

### Changed

- **Tử Vi**: Restored the original analysis card grid: 12 cung beside Lưu
  Niên, Đại vận beside Lưu Nguyệt.
- Updated the root and analysis READMEs to match the current Calculation Core /
  Analysis module tree, UI folders, docs, and release-gate commands.
- Consolidated frontend validation into one CI job: whitespace, dead-code audit,
  typecheck, tests, production build, and source-tree cleanliness.
- Updated the CI runtime to Node.js 22 and Python 3.12 with current GitHub
  Actions.
- Kept only runtime analysis modules and their regression coverage; archived
  research generators, generated reports, preview-only UI, and obsolete audit
  workflows were removed.
- Tightened the public TypeScript surface by removing unused barrel exports and
  declaring Tailwind CSS as a direct build dependency.

### Fixed

- Removed a Node-only dynamic `eval("require")` path from the browser bundle.
- Removed dangling knowledge references to deleted research files.

### Current analysis integrations

- Annual axes: `0.10.0` Nam Phái current runtime (**experimental / uncalibrated**); V0.8.2 control-only
- Major fortune: `0.5.4`
- Monthly flow: `0.3.0`

Older changes remain available in Git history.
