# User Stories: Rút gọn Lịch tập (Hẹn giờ vs Linh hoạt), Khảo sát Biểu hiện sau Học & Đánh giá 3 Mức độ

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-02
- **Spec liên quan**: [toi-uu-lich-tap-khao-sat-danh-gia-3-muc.md](../02-Specs/toi-uu-lich-tap-khao-sat-danh-gia-3-muc.md)
- **Tài liệu nguồn**: Yêu cầu trực tiếp từ người dùng (2026-12-02) & [AGENTS.md](../../AGENTS.md) (Rule 1, Rule 5)

---

## 1. Chân dung người dùng & Vấn đề hiện tại

- **Vai trò chính**: Phụ huynh đã học video bài giảng trong app và chuyển sang phần thiết lập rèn luyện hằng ngày cho con trên điện thoại (375×667px).
- **Vấn đề hiện có**:
  1. Màn hình `Lịch tập` hiện quá rối rắm (chồng chéo chọn gói 1 tuần/1 tháng/2 tháng, tuần 1–4, giai đoạn 1–3, mức hợp tác tuần, kéo thả nhiều slot) và **gán cứng các việc linh hoạt** (như Khay ăn 80/20 hay Food Chaining) vào giờ cố định như "Buổi Sáng".
  2. Màn hình đánh giá buổi tập và màn hình `Tiến bộ` đòi nhập quá nhiều bộ đếm `+ / -` và hiển thị biểu đồ, phiên bản mục tiêu, phân tích sâu xa khiến cha mẹ rối mắt không hiểu kết quả thực sự của con.

---

## 2. Danh sách User Stories

### US-01: Khảo sát nhanh biểu hiện con đang gặp sau khi học xong video

- **Là một** phụ huynh vừa học video xong và chuẩn bị rèn luyện cho con,
- **Tôi muốn** điền nhanh khảo sát tick chọn **các vấn đề / biểu hiện con đang gặp cần cải thiện** (đủ cả 5 nhóm vấn đề của trẻ),
- **Để** mọi hoạt động và phân tích tiến bộ về sau bám đúng các biểu hiện thực tế của con mình.
- **Điều kiện hoàn thành (DoD)**:
  - Có màn/bước 1 khảo sát chạm chọn 15 biểu hiện thuộc 5 nhóm vấn đề của trẻ (`Giao tiếp & Xã hội`, `Hành vi lặp lại`, `Xử lý giác quan`, `Ăn uống & Tiêu hóa`, `Cảm xúc & Giấc ngủ`).

### US-02: Chọn khung giờ rảnh riêng cho việc cần hẹn giờ, giữ việc sinh hoạt linh hoạt trong ngày

- **Là một** phụ huynh bận rộn với lịch sinh hoạt thay đổi theo con,
- **Tôi muốn** chọn khung giờ rảnh (`Buổi Sáng`, `Buổi Chiều`, `Buổi Tối`) **chỉ áp dụng cho những phương pháp bắt buộc bố mẹ ngồi tương tác đúng lúc với con**, còn những việc không phụ thuộc giờ cố định (như chuẩn bị bữa ăn, Khay 80/20, góc yên tĩnh) thì để **linh hoạt trong ngày tùy phụ huynh**,
- **Để** lịch tập sát thực tế gia đình và không bị gò bó vô lý (như bắt ăn lúc 8h sáng).
- **Điều kiện hoàn thành (DoD)**:
  - Bước 2 cho chọn khung giờ rảnh của gia đình (`Sáng`, `Chiều`, `Tối`) kèm chú thích ngắn.
  - Màn hình `Lịch tập` chia rõ 2 khu: **Việc hẹn giờ cùng con** (theo buổi Sáng/Chiều/Tối đã chọn) và **Việc linh hoạt trong ngày** (dùng bất cứ khi nào tới bữa/tình huống).
  - Loại bỏ gói 1w/1m/2m, Tuần 1–4, Giai đoạn 1–3 và Mức hợp tác tuần khỏi màn chính `Lịch tập`.

### US-03: Đánh giá hiệu quả sau áp dụng chỉ với 3 mức độ đơn giản

- **Là một** phụ huynh vừa áp dụng xong 1 hoạt động/phương pháp cho con,
- **Tôi muốn** chỉ cần chạm **1 trong 3 mức độ** (`Còn khó / Chưa hợp tác`, `Làm cùng bố mẹ`, `Con chủ động tốt`) và ghi chú ngắn nếu muốn,
- **Để** ghi nhận kết quả trong 3 giây mà không phải bấm cộng trừ nhiều bước phức tạp.
- **Điều kiện hoàn thành (DoD)**:
  - Khi bấm `Đánh giá` trên mỗi bài ở `Lịch tập` hoặc `Hôm nay`, hiển thị đúng 3 nút chọn mức độ rõ ràng + ô ghi chú tùy chọn + 1 nút `Lưu`.

### US-04: Phân tích Tiến bộ đơn giản, đi thẳng từ các biểu hiện đã chọn và 3 mức độ

- **Là một** phụ huynh mở tab `Tiến bộ`,
- **Tôi muốn** xem phân tích dễ hiểu dựa trực tiếp trên **các biểu hiện tôi đã chọn ở khảo sát** và **tỷ lệ 3 mức độ** đã đánh giá,
- **Để** nắm ngay con đang tiến triển hay còn khó ở biểu hiện nào mà không bị ngợp bởi biểu đồ/chỉ số phức tạp.
- **Điều kiện hoàn thành (DoD)**:
  - Trang `Tiến bộ` hiển thị 3 thẻ số liệu gọn + thanh phân bổ 3 mức độ + danh sách phân tích từng biểu hiện đã chọn (số lần ở 3 mức + nhận xét 1 câu rõ ràng).

---

## 3. Luồng trải nghiệm tổng quan

1. `Học liệu` (xem video + làm test 2 câu) → Bấm **`Lên lộ trình rèn luyện cùng con`** (hoặc vào tab `Lịch tập` khi chưa thiết lập).
2. **Bước 1/2 — Khảo sát biểu hiện của bé**: Chạm chọn các biểu hiện con đang gặp thuộc 5 nhóm vấn đề → Bấm `Tiếp theo`.
3. **Bước 2/2 — Chọn khung giờ rảnh**: Chọn `Buổi Sáng` / `Buổi Chiều` / `Buổi Tối` cho các bài cần hẹn giờ chơi cùng con → Bấm `Tạo lịch luyện tập`.
4. **`Lịch tập` siêu gọn**:
   - Khu 1: **Việc hẹn giờ cùng con** (lọc theo `T2–CN` + hiển thị khung giờ rảnh đã chọn).
   - Khu 2: **Việc linh hoạt trong ngày** (bữa ăn, điều hòa cảm giác, chuyển việc — chạm `Đánh giá` bất cứ lúc nào).
5. **Đánh giá 3 mức độ** → **`Tiến bộ`**: Tự động tổng hợp trực tiếp theo từng biểu hiện đã chọn.
