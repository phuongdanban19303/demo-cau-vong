# User Stories: Biên tập lại Góc Học Tập — 24 Bài giảng chung trong 10 Chủ đề

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-08
- **Spec liên quan**: [goc-hoc-tap-24-bai.md](../02-Specs/goc-hoc-tap-24-bai.md)
- **Tài liệu nguồn**: `docs/nghiên cứu.docx`, `docs/đánh thức 1.pdf`, `docs/đánh thức 2.pdf`, `output/qa/goc-hoc-tap/doi-chieu-hoc-lieu.md`, `output/pdf/ca-16/v5/`

---

## 1. Chân dung người dùng (Persona)

- **Vai trò chính**: Phụ huynh có con từ 2 đến trên 8 tuổi đang tìm hiểu và thực hành kỹ năng hỗ trợ con tại nhà.
- **Bối cảnh & Nhu cầu cốt lõi**: Danh mục cũ chia rời 23 học liệu hướng dẫn, 40 bài tập BT01–BT40 và 16 bài đọc có nguồn (79 thẻ) khiến phụ huynh bị quá tải lựa chọn và khó thấy bức tranh kỹ năng tổng thể. Phụ huynh cần một danh mục gọn gồm **24 bài giảng chung theo kỹ năng** trong **10 chủ đề**, mỗi bài có mô phỏng/video rõ ràng, hướng dẫn từng bước, ví dụ phân theo mức độ hoặc đồ vật quen thuộc (có nút **Bắt đầu cùng con** ở ví dụ chơi được) và trắc nghiệm ứng dụng.

---

## 2. Danh sách User Stories

### US-01: Khám phá danh mục 24 bài giảng chung theo 10 chủ đề

- **Là một** phụ huynh,
- **Tôi muốn** xem danh mục gồm 24 bài giảng chung được xếp vào 10 chủ đề (bao gồm chủ đề mới _Nhận thức trực quan_), với thẻ minh họa 2D pastel tối giản chữ (`<= 7` từ tiêu đề, `<= 12` từ mô tả), nút `Mở học liệu` và `Lưu`,
- **Để** nhanh chóng chọn đúng kỹ năng cần hỗ trợ con mà không bị rối bởi hàng chục thẻ lẻ.
- **Điều kiện hoàn thành (DoD)**:
  - Danh mục chỉ render 24 bài giảng chung (6 thẻ/trang, 4 trang khi xem `Tất cả`).
  - Lọc được theo tuổi, 10 chủ đề, `Phù hợp với bé`, `Tất cả`, `Đã lưu`.
  - Thẻ phù hợp hồ sơ hiện một lý do ngắn; tìm bằng tên cũ, tiếng Việt không dấu hoặc mã `BT01–BT40` đều trả về đúng bài giảng đích.

### US-02: Học qua mô phỏng 2D hoặc video thực tế & Bài đọc 6 khối

- **Là một** phụ huynh mở một bài giảng chi tiết,
- **Tôi muốn** xem mô phỏng 2D đúng tình huống (hoặc video Ca 16 V5 / Ca lâm sàng 2 ở bài có video thật) kèm phụ đề, đọc hướng dẫn 6 khối chuẩn (`Mục tiêu`, `Hiểu kỹ năng`, `Cách thực hành`, `Ví dụ`, `Điều cần quan sát`, `Dẫn chứng & nguồn`), và bấm `Bắt đầu cùng con` ngay tại ví dụ có hoạt động tương tác (như _Ghép đôi tất giống nhau_),
- **Để** hiểu chắc nguyên tắc an toàn, chọn ví dụ phù hợp mức độ của con và thực hành ngay cùng con.
- **Điều kiện hoàn thành (DoD)**:
  - Tab `Video` chỉ tải video khi mở chi tiết, phát khi người dùng bấm, dừng khi rời tab và gắn nhãn `Mô phỏng` cho bài dùng mô phỏng 2D.
  - Tab `Bài đọc` hiện ngay mục tiêu, cách bắt đầu và lưu ý an toàn cần thiết; cho phép mở rộng diễn giải chi tiết và ví dụ bổ sung.
  - Ví dụ có hoạt động tương tác mở đúng hoạt động hiện có (`cog-match-socks`, `comm-what-to-play`, `sensory-rest-choice`, `feeding-meal-needs`, `emotion-bedtime-sequence`).

### US-03: Kiểm tra áp dụng sau khi hoàn thành Video và Bài đọc

- **Là một** phụ huynh,
- **Tôi muốn** tab `Trắc nghiệm` chỉ mở sau khi tôi hoàn thành cả `Video` và `Bài đọc`, sử dụng bộ câu hỏi tình huống kèm giải thích đáp án,
- **Để** củng cố cách áp dụng đúng kỹ năng và ghi nhận tiến độ học tập theo hồ sơ của con.

### US-04: Tương thích liên kết cũ, mục đã lưu và Lịch tập

- **Là một** phụ huynh đã dùng phiên bản trước,
- **Tôi muốn** các liên kết cũ (`?bai=sol-cog-socks`, `?bai=sheet-bt20`, `?bai=study-tu-choi-xin-nghi`, ...), các mục đã lưu cũ, lịch sử xem và các buổi tập trong `Lịch tập` tiếp tục hoạt động chính xác,
- **Để** không mất dữ liệu cũ, bỏ lưu là biến mất vĩnh viễn sau tải lại trang và vẫn tách biệt giữa các hồ sơ gia đình.

---

## 3. Luồng trải nghiệm tổng quan

1. Phụ huynh vào `Góc Học Tập` → xem bộ lọc `Phù hợp với <bé>` / `Tất cả (24)` / nút `Lọc` (tuổi, 10 chủ đề, đã lưu) / ô tìm kiếm.
2. Bấm `Mở học liệu` (hoặc đi thẳng từ `?bai=<mã>`) → vào trang chi tiết 3 tab `Video` · `Bài đọc` · `Trắc nghiệm`.
3. Xem `Video` (hoặc mô phỏng 2D) → bấm `Đã xem xong Video` → sang `Bài đọc` → xem mục tiêu, thực hành, chọn ví dụ (có thể bấm `Bắt đầu cùng con` ở ví dụ chơi được) → bấm `Đã đọc xong bài`.
4. Sang `Trắc nghiệm` → trả lời và kiểm tra giải thích đáp án → quay lại `Về danh mục` với đầy đủ bộ lọc, từ khóa, trang, vị trí cuộn và tiêu điểm được khôi phục.

---

## 4. Ràng buộc & Ghi chú UX

- Tuân thủ phong cách 2D pastel dịu mắt, `prefers-reduced-motion`, tối giản chữ trên thẻ danh mục (`<= 7` từ tiêu đề, `<= 12` từ mô tả).
- Tuyệt đối không đưa nội dung gây mất an toàn (như `cuộn chăn`, `ghì chặt`, ép ăn) trong bất kỳ bài giảng hay ví dụ nào; mọi dẫn chứng kiểm chứng được đối chiếu từ `docs/` và dữ liệu nguồn hiện có.
