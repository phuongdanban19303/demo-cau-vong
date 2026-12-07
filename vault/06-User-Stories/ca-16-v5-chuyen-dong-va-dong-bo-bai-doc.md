# User Stories: Sửa Chuyển động 2D & Đồng bộ Bài đọc Ca 16 V5 (“Con thấy thế nào?”)

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-07
- **Spec liên quan**: [ca-16-v5-chuyen-dong-va-dong-bo-bai-doc.md](../02-Specs/ca-16-v5-chuyen-dong-va-dong-bo-bai-doc.md)
- **Tài liệu nguồn**: [prompt-antigravity-ca-16-video-bai-doc-v5.md](../05-Plans/prompt-antigravity-ca-16-video-bai-doc-v5.md)

---

## 1. Chân dung người dùng (Persona)

- **Vai trò chính**: Trẻ nhỏ (~5–7 tuổi, đặc biệt trẻ có nhu cầu hỗ trợ nhận diện cảm giác cơ thể & giao tiếp) cùng phụ huynh / giáo viên đồng hành.
- **Bối cảnh & Nhu cầu cốt lõi**:
  - Trẻ xem video ngắn 22 giây và đọc lại sách tranh 5 trang + 3 bước thực hành ngoại tuyến để học cách nhận biết cảm giác “hơi mệt” và nói mong muốn “ngồi nghỉ một lát”.
  - Chuyển động nhân vật 2D phải dịu mắt, dễ đọc ý đồ, chân bám nền vững, cử chỉ tay và tư thế ngồi tự nhiên để trẻ không bị nhiễu thị giác hay hiểu nhầm hành động.

---

## 2. Danh sách User Stories

### US-01: Quan sát chuyển động đi, dừng và bắt–ôm bóng tự nhiên của An

- **Là một** trẻ đang xem video “Con thấy thế nào?”,
- **Tôi muốn** thấy An đón bóng bằng đôi tay gập nhẹ khuỷu, đưa bóng vào ngực liên tục rồi bước chân bám đất, dừng lại vững vàng trước cô giáo,
- **Để** tôi dễ theo dõi mạch câu chuyện mà không bị phân tâm bởi chân trượt hay tư thế giật cục.
- **Điều kiện hoàn thành (DoD)**:
  - Đón bóng đúng hướng, khuỷu tay gập đỡ lực, bóng chuyển mượt về ngực không nhảy vị trí.
  - Chân trụ đứng yên trên nền trong pha chống; bước cuối ngắn dần và dừng liên tục qua cảnh cắt `f106`, không bật góc chân.

### US-02: Hiểu rõ cử chỉ hỏi thăm và mời ngồi nghỉ của Cô giáo

- **Là một** trẻ và phụ huynh xem cùng,
- **Tôi muốn** thấy cô giáo quay sang hỏi bằng ánh mắt–thân–tay nối tiếp và chỉ về phía ghế gỗ bằng bàn tay thả mềm có khoảng giữ ngắn,
- **Để** tôi đọc ngay được sự dịu dàng và hướng mời ra ghế nghỉ.
- **Điều kiện hoàn thành (DoD)**:
  - Ánh mắt và thân dẫn hướng trước; vai → khuỷu → cổ tay nối tiếp tự nhiên, không đổi chế độ tay đột ngột.
  - Tay chỉ hướng đúng về ghế gỗ (không chĩa lên trời), giữ nhẹ để dễ đọc rồi hạ tay có kiểm soát trước khi đi.

### US-03: Thấy rõ tư thế đi tới ghế, ngồi tựa đúng mặt ghế và đặt bóng xuống đất

- **Là một** trẻ quan sát kết thúc câu chuyện,
- **Tôi muốn** thấy hai cô trò đi tới ghế theo nhịp bước riêng, ngồi xuống có độ gập hông–gối rõ ràng với hông tựa đúng mặt ghế, và tay An giữ bóng cho đến khi bóng chạm sàn mới mở ra,
- **Để** cảnh ngồi nghỉ trông ấm áp, thật mắt và nhất quán hoàn toàn giữa video và sách tranh.
- **Điều kiện hoàn thành (DoD)**:
  - An và cô có sải chân và nhịp đi riêng, dừng mượt trước ghế.
  - Ngồi xuống nội suy khớp hông–gối–cổ chân liên tục (không đổi hình cứng ở `seated = 0.5`), hông tựa sát mặt ghế, bàn chân đúng cao độ nhân vật.
  - Tay An giữ bóng tới đúng khung bóng chạm sàn, sau đó mới mở tay và thu về đùi.

### US-04: Đọc sách tranh 5 trang và thực hành 3 bước ngoại tuyến đồng bộ hoàn toàn với video

- **Là một** phụ huynh mở `bai-doc-v5.html` ngoại tuyến trên máy tính hoặc điện thoại,
- **Tôi muốn** tất cả 8 ảnh minh họa khớp 100% thiết kế và tư thế đã nâng cấp của video V5, giữ nguyên âm thanh tiếng Việt nhúng, các nhánh thực hành và nút Giảm chuyển động,
- **Để** con có thể xem phim rồi mở sách đọc–thực hành lại mà không gặp hình khác biệt hay lỗi tài nguyên.
- **Điều kiện hoàn thành (DoD)**:
  - 8 ảnh JPEG 1280×720 xuất trực tiếp từ cùng mã nguồn Remotion (`BookStillsV5.tsx` / `Root.tsx`).
  - Trang 1 thấy rõ chân trụ, trang 2 đọc rõ động tác hỏi, trang 5 thấy hông tựa ghế–gối gập–bóng hợp lý, ảnh về nhà có chân trụ của An và cử chỉ của mẹ tự nhiên.
  - `bai-doc-v5.html` mở ngoại tuyến hoạt động trọn vẹn (8 ảnh, tiến/lùi, nghe đọc, 3 bước thực hành, chế độ Giảm chuyển động).

---

## 3. Luồng trải nghiệm tổng quan

1. Chuẩn hóa 2 skill cấp dự án (`natural-2d-character-motion` và `remotion-video-storybook-sync`).
2. Nâng cấp hệ động học 2D (IK 2 khớp, chân trụ bám đất, cử chỉ tay nối tiếp, ngồi liên tục, giữ–thả bóng chính xác) cho `AnRig`, `TeacherRig`, `VideoV4` và `BookStillsV5`.
3. Xác minh bằng TDD unit tests + render thử từng phân đoạn + render đồng bộ `video-ca-16-v5.mp4` và 8 JPEG.
4. Rà soát khung-theo-khung & bài đọc ngoại tuyến (Prompt 2), sửa vòng cuối các lỗi còn thấy được và chốt `npm run verify`.

---

## 4. Ràng buộc & Ghi chú UX

- Giữ nguyên bảng màu hoạt hình 2D pastel dịu mắt, tỷ lệ và nhận diện nhân vật V5 (lọn tóc vểnh, áo xanh ngọc, giày cam nhạt của An; áo khoác màu mơ, tóc buộc thấp của Cô).
- Giữ nguyên lời thoại tiếng Việt, phụ đề, thời lượng 22 giây (660 frame @ 30fps, 1920×1080) và các mốc thẻ cảm xúc chính.
- Giữ nguyên sách tranh dạng ảnh tĩnh, âm thanh tiếng Việt nhúng và chế độ giảm chuyển động trong `bai-doc-v5.html`.
