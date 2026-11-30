# Mẫu "Hoa rum dập nổi": phân tích video tham khảo

Nguồn: video Klickpin của chủ dự án, 44 giây, 720×1280, 30 khung/giây, không có cắt cảnh cứng: mọi chuyển cảnh đều là tan (dissolve).
Cách tách: 4 khung/giây (176 khung) cho cả video, 10 khung/giây cho đoạn mở phong bì, khung gốc 2 khung/giây để lấy chi tiết.

Yêu cầu của chủ dự án là "giống y hệt". Bản dựng giữ nguyên bố cục, thứ tự, nhịp chuyển động, màu, kiểu chữ và chất liệu. Toàn bộ hình vẽ (hoa rum nổi, tranh nét vàng, ruy băng, dấu sáp) được vẽ lại bằng code, không cắt ảnh từ video. Chữ đổi sang tiếng Việt và dữ liệu của đám cưới.

## Chất liệu chung
- **Nền:** giấy trắng ngà hơi xám ấm (#ECE9E4 đến #F1EEEA), thớ giấy mịn, không viền.
- **Hoa rum (calla) dập nổi:** cùng màu giấy, chỉ khác nhau bằng ánh sáng: sáng từ trên trái, bóng mềm dưới phải. Gồm bông rum to có mép cuộn và nhuỵ có hạt, lá thuôn có gân giữa và gân song song, thân tròn, chùm linh lan chuông nhỏ, chùm quả tròn, dây leo mảnh.
- **Vàng kim:** gradient vàng ấm từ #8A6424 qua #E9C77A tới #B8862E. Nét vẽ vàng có gờ nổi (sáng một mép, tối mép kia).
- **Chữ:**
  - tiêu đề: thư pháp kiểu copperplate, xám than #4A4744, hiện như đang viết từ trái sang phải;
  - chữ in hoa: serif mảnh, giãn chữ rộng;
  - thân bài: serif cổ điển cỡ nhỏ, xám #5A5652.
- **Chuyển cảnh:** cảnh cũ mờ dần, cảnh mới hiện dần, khoảng 0,5 s. Tranh vàng của cảnh mới hiện ra trước (mờ, rồi rõ).

## Từng cảnh, theo thời gian

| # | Giây | Cảnh | Element | Chuyển động |
|---|------|------|---------|-------------|
| 1 | 0,0–3,5 | Phong bì | nền giấy; nắp chữ V với hai đường gấp in chìm; dấu sáp trắng có cành lá; nơ voan trong viền chỉ vàng; hai cành rum nổi nhỏ ở hai góc dưới | 0–1,4 s: nơ "thở" nhẹ. 1,4–2,1 s: hai quai nơ lỏng ra. 2,1–2,8 s: hai đuôi ruy băng tuột sang hai bên rồi rơi xuống mép dưới. 2,8–3,4 s: nắp lật lên phía người xem (sáng dần, bóng dưới dấu sáp dài ra). 3,4–3,6 s: loé trắng rồi sang bìa. |
| 2 | 3,5–7,6 | Bìa | khung vòm nổi (hai đường ray) có hoa rum góc trên trái và dưới phải, dây leo, linh lan; chữ lồng vàng hai ký tự; tên hai người viết tay; ngày in hoa giãn chữ, 2 dòng | khung và ngày hiện cùng cảnh; tên được viết dần trong khoảng 1,6 s. |
| 3 | 7,6–12,2 | Địa điểm | khung chữ nhật đôi mảnh; rum to góc trên trái và dưới phải; tiêu đề viết tay lệch phải; tranh nét vàng toà nhà; tên nơi tổ chức in hoa; địa chỉ; nơi thứ hai; mã QR góc dưới trái | tranh vàng hiện mờ rồi rõ; tiêu đề hiện từng chữ, khoảng cách chữ khép lại (~1 s); các dòng địa chỉ hiện lần lượt từ trên xuống (~1,5 s); QR có sẵn. |
| 4 | 12,2–17,4 | Chương trình | bó rum ở mép dưới (dùng lại cho cảnh 5, 6, 7, 9); tiêu đề viết tay trên cùng; cây thời gian: trục dọc giữa, mốc so le trái/phải, mỗi mốc có giờ, tên và gạch chân | tiêu đề viết tay ~1,5 s; sau đó trục và các mốc hiện. |
| 5 | 17,4–20,8 | Trang phục | tranh vàng vòm cột với váy cưới và vest trên móc; tiêu đề viết tay; dòng chữ in hoa bên dưới | tranh vàng hiện trước; dòng in hoa hiện mờ; tiêu đề viết tay ~1 s. |
| 6 | 20,8–25,2 | Thông tin | tiêu đề viết tay giữa; gạch dọc bên trái; 3 mục (tiêu đề in hoa nhỏ + đoạn văn) | gạch dọc hiện trước; từng dòng văn hiện lần lượt từ trên xuống, như đang gõ (~3 s). |
| 7 | 25,2–32,6 | Mừng cưới | tiêu đề viết tay; tranh vàng ba hộp quà thắt nơ; 3 dòng lời nhắn; dòng các nơi nhận quà | hộp quà hiện mờ rồi rõ; tiêu đề hiện từng chữ, giãn rồi khép; văn hiện mờ. |
| 8 | 32,6–37,3 | Hồi âm | vòng hoa nổi hình bầu dục (rum trên phải, dưới trái); biểu tượng phong bì vàng chữ RSVP; hạn hồi âm; lời nhắn quét mã; QR giữa | nền đổi sang vòng hoa; biểu tượng hiện mờ; QR hiện. |
| 9 | 37,3–44 | Kết | ảnh cưới khung vòm, mép dưới tan vào giấy; ngày số to vàng; lời cảm ơn; tên viết tay; bó rum mép dưới | ảnh hiện mờ; ngày vàng hiện từ trái sang phải; lời cảm ơn hiện mờ; tên viết tay ~1,6 s. |

## Cách đưa lên web
- Video là trình chiếu tự chạy. Bản web giữ y nguyên: sau khi mở phong bì, các cảnh tự chuyển theo đúng nhịp của video. Khách vuốt hoặc cuộn được bất cứ lúc nào (vuốt thì dừng tự chạy), và có nút tạm dừng.
- Mỗi cảnh là một trang toàn màn hình (cuộn dính từng trang). Hiệu ứng của cảnh chạy khi cảnh hiện ra.
- QR cảnh 3 dẫn tới Google Maps, QR cảnh 8 dẫn tới phần hồi âm. Trong thiệp thật, cảnh 8 có thêm nút "Xác nhận tham dự".
