# Đặc tả: Âm thanh tiếng Việt theo các trường hợp chuẩn

## 1. Mục tiêu

Bảo đảm chế độ **Âm thanh** trong ứng dụng Cầu Vồng đọc **tiếng Việt** tự nhiên, rõ ràng, nhẹ nhàng và nhất quán trên toàn bộ các bước thực hành của 5 nhóm hoạt động (và lời nhắc trong giờ giải trí), thay vì chỉ gán `lang = 'vi-VN'` rời rạc khiến trình duyệt dễ đọc sai giọng mặc định hoặc bỏ sót nhiều tình huống.

---

## 2. Cơ chế chọn giọng tiếng Việt dùng chung (`src/utils/vietnameseSpeech.ts`)

1. **Ưu tiên chọn `SpeechSynthesisVoice` tiếng Việt**:
   - Đọc danh sách từ `window.speechSynthesis.getVoices()` (kèm hỗ trợ sự kiện `voiceschanged` khi trình duyệt tải giọng bất đồng bộ).
   - Chọn giọng có `lang` khớp tiếng Việt (`vi-VN`, `vi_VN`, hoặc bắt đầu bằng `vi`), ưu tiên các giọng tiếng Việt phổ biến tự nhiên trên Windows/Chrome/macOS/Android (`HoaiMy`, `Google Tiếng Việt`, `Linh`, `An`, `NamMinh`) hoặc giọng `vi` bất kỳ tìm thấy.
   - Thiết lập `utterance.lang = 'vi-VN'`, tốc độ đọc dịu nhẹ (`rate = 0.92`), âm lượng vừa phải (`volume = 0.85` mặc định, có thể truyền mức nhỏ hơn `0.6` cho lời nhắc giờ giải trí).
2. **Dừng giọng sạch sẽ**:
   - Trước khi đọc câu mới, gọi `window.speechSynthesis.cancel()` để tránh chồng âm thanh gây quá tải giác quan cho trẻ.
   - Khi người dùng tắt âm thanh (`Âm thanh: Đang tắt`) hoặc rời khỏi màn hình hoạt động / hết giờ giải trí, lập tức gọi `stopVietnameseSpeech()`.
3. **Tái sử dụng chung**:
   - Dùng chung `speakVietnamese` và `stopVietnameseSpeech` cho cả [ActivitySession.tsx](../../src/features/activities/components/ActivitySession.tsx) và [EntertainmentAppView.tsx](../../src/features/rewards/components/EntertainmentAppView.tsx), loại bỏ hàm đọc trùng lặp.

---

## 3. Các trường hợp chuẩn khi bật âm thanh trong buổi thực hành

Mặc định âm thanh khởi tạo là tắt (`Âm thanh: Đang tắt`). Khi phụ huynh hoặc trẻ bật **Âm thanh: Đang bật**, hệ thống đọc tiếng Việt theo đúng từng trường hợp chuẩn:

| #   | Trường hợp                                                                                 | Câu đọc tiếng Việt chuẩn                                                                                                                                                                     |
| --- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Bật nút Âm thanh ở màn hình Chuẩn bị (`prep`)**                                          | Góc bố mẹ: `Đã bật âm thanh tiếng Việt. Bài <tên bài>. <hướng dẫn bố mẹ>` · Góc của con: `Đã bật âm thanh tiếng Việt. <lời chào chuẩn bị của con>`                                           |
| 2   | **Bật nút Âm thanh khi đang ở màn hình Chơi / Nghỉ / Xong / Ghi nhận**                     | Đọc ngay câu tương ứng với màn hình hiện tại (yêu cầu/bước hiện tại của con, câu nghỉ ngơi, câu chúc mừng, hoặc lời nhắc ghi nhận cho bố mẹ)                                                 |
| 3   | **Tắt nút Âm thanh (`Âm thanh: Đang tắt`)**                                                | Ngừng đọc ngay lập tức                                                                                                                                                                       |
| 4   | **Bấm `Bắt đầu cùng con` / `Bắt đầu`**                                                     | Đọc yêu cầu của bài; nếu là bài nhiều bước thì đọc thêm `Bước 1: <tên bước>. <mô tả>`; nếu là bài luân phiên thì đọc thêm người giữ lượt đầu; nếu là bài ghép tất thì nêu thêm mẫu trong giỏ |
| 5   | **Bấm `Chơi bằng tất thật`**                                                               | `Bây giờ mình chơi bằng tất thật cùng bố mẹ nhé.`                                                                                                                                            |
| 6   | **Giao tiếp (`Con muốn chơi gì?`) — Chạm thẻ**                                             | `Con chọn <tên món>` (ví dụ `Con chọn Bóng`, `Con chọn Ô tô`)                                                                                                                                |
| 7   | **Giao tiếp — Chỉ hoặc nói ngoài màn hình**                                                | `Bố mẹ đã ghi nhận lựa chọn ngoài màn hình của con nhé.`                                                                                                                                     |
| 8   | **Nhận thức (`Tìm chiếc tất giống nhau`) — Ghép đúng**                                     | `Đúng rồi! Đây là <tên tất>. Thành một đôi rồi!`                                                                                                                                             |
| 9   | **Nhận thức — Chọn khác mẫu**                                                              | `Chưa đúng rồi, con nhìn lại mẫu rồi thử lại nhé.`                                                                                                                                           |
| 10  | **Nhận thức — Đổi mẫu khác**                                                               | `Mẫu mới là <tên tất>. Con tìm chiếc giống mẫu nhé.`                                                                                                                                         |
| 11  | **Hướng dẫn nhiều bước (`Dán hình vào ô`, `Cất giày khi về nhà`) — Chuyển bước / Xem lại** | `Bước <số>: <tên bước>. <mô tả bước>`                                                                                                                                                        |
| 12  | **Hướng dẫn nhiều bước — Tới bước hoàn thành cuối**                                        | `Hoan hô! <tiêu đề hoàn thành>. <mô tả hoàn thành>`                                                                                                                                          |
| 13  | **Chơi cùng nhau (`Bóng đến lượt ai?`) — Đổi lượt**                                        | `Đến lượt con nhé.` / `Đến lượt bố mẹ nhé.`                                                                                                                                                  |
| 14  | **Bấm `Con muốn nghỉ`**                                                                    | `Không sao đâu, mình nghỉ một chút nhé!`                                                                                                                                                     |
| 15  | **Bấm `Tiếp tục chơi` từ màn hình nghỉ**                                                   | `Mình chơi tiếp nhé. <câu nhắc của màn hình hiện tại>`                                                                                                                                       |
| 16  | **Kết thúc lượt chơi (`Góc của con` hoặc sang bước phụ huynh)**                            | Góc của con hoàn thành: `Hoan hô! Con đã chơi rất ngoan!` · Dừng sớm: `Mình nghỉ ngơi nhé!` · Chuyển phụ huynh: `Hoan hô con! Mời bố mẹ ghi nhận kết quả nhé.`                               |
| 17  | **Bấm nút `Nghe lại` khi âm thanh đang bật trên màn hình trẻ**                             | Đọc lại câu hướng dẫn hiện tại của màn hình trẻ                                                                                                                                              |

---

## 4. Tiêu chí nghiệm thu

1. Chọn đúng `SpeechSynthesisVoice` tiếng Việt (`vi-VN` / `vi`) từ `getVoices()` khi khả dụng và đặt `lang = 'vi-VN'`.
2. Khi bật `Âm thanh: Đang tắt` ở màn hình chuẩn bị hoặc đang chơi, giọng đọc tiếng Việt vang lên ngay theo ngữ cảnh và hiển thị `Âm thanh: Đang bật`; khi tắt, gọi `cancel()`.
3. Đầy đủ câu đọc tiếng Việt cho toàn bộ 17 trường hợp chuẩn nêu trên, kiểm chứng bằng unit test cho helper câu đọc và component test trong `ActivitySession.test.tsx`.
4. `EntertainmentAppView` dùng chung helper đọc tiếng Việt và vẫn giữ toàn bộ test giờ giải trí PASS.
