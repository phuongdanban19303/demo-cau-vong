# User Stories: Trang chủ Lộ trình, Kho Video Phụ huynh & Giao diện Hoạt hình 2D Tối giản Chữ

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-02
- **Spec liên quan**: [home-page-lo-trinh-va-giao-dien-2d.md](../02-Specs/home-page-lo-trinh-va-giao-dien-2d.md)
- **Tài liệu nguồn**: [AGENTS.md](../../AGENTS.md) (Rule 5: Home-First & Giao diện Hoạt hình 2D)

---

## 1. Chân dung người dùng (Persona)

- **Vai trò chính**: Phụ huynh lần đầu mở App Cầu Vồng cùng con tại nhà.
- **Bối cảnh & Nhu cầu cốt lõi**: Hiện tại vừa mở app chỉ thấy 2 nút chọn chế độ khô khan (`RoleGate`), sau đó lập tức đẩy vào form điền thông tin/câu hỏi dài và nhiều chữ rải khắp màn hình khiến người mới bị ngợp và rối mắt. Phụ huynh cần nhìn thấy ngay **Trang chủ sinh động phong cách hoạt hình 2D dễ thương**, nắm được app giúp mình đi theo **lộ trình 4 bước** nào, xem thử được **video học liệu cho cha mẹ** trước khi nhập liệu, và toàn bộ màn hình gọn thoáng, ít chữ.

---

## 2. Danh sách User Stories

### US-01: Mở app là thấy Trang chủ Hoạt hình 2D dễ thương, thân thiện

- **Là một** phụ huynh lần đầu mở ứng dụng,
- **Tôi muốn** thấy ngay một **Trang chủ (Home Page)** có nhân vật hoạt hình 2D dễ thương, chuyển động nhẹ nhàng dịu mắt, nút **"Bắt đầu lộ trình của bé"** và lối tắt **"Vào Góc của con"**,
- **Để** có cảm giác ấm áp, dễ hiểu ngay từ giây đầu mà không bị đẩy đột ngột vào form khảo sát dài.
- **Điều kiện hoàn thành (DoD)**:
  - Có màn hình Trang chủ riêng (`HomePage`) dùng tranh/sticker hoạt hình 2D đồng bộ, chữ tối giản (`<= 7` từ tiêu đề, `<= 12` từ mô tả).
  - Hỗ trợ chuyển thẳng vào **Góc của con** hoặc bắt đầu/tiếp tục **Lộ trình của bố mẹ**.

### US-02: Nhìn thấy tổng quan tính năng App theo từng bước của Lộ trình

- **Là một** người mới tìm hiểu app,
- **Tôi muốn** trên Trang chủ hiện rõ **4 chặng lộ trình của app** (_1. Quan sát hiểu con_ → _2. Video học liệu_ → _3. Lịch tập ngắn 5–8p_ → _4. Theo dõi tiến bộ_) với hình 2D minh họa riêng cho từng chặng,
- **Để** biết rõ app gồm những tính năng gì, dùng theo thứ tự nào và có thể bấm xem nhanh chặng mình quan tâm.
- **Điều kiện hoàn thành (DoD)**:
  - Hiển thị đủ 4 trạm tính năng theo lộ trình kèm ảnh hoạt hình 2D + tiêu đề 2–4 từ + 1 nhãn ngắn.
  - Chạm vào từng trạm điều hướng đúng hoặc mở hướng dẫn ngắn tương ứng.

### US-03: Xem trước Video & Học liệu tham khảo cho Cha mẹ ngay từ Trang chủ

- **Là một** phụ huynh muốn tìm hiểu phương pháp trước khi lập lịch cho con,
- **Tôi muốn** thấy khu **Video & Học liệu tham khảo cho cha mẹ** ngay trên Trang chủ và bấm mở xem được trình phát video mô phỏng 2 phút + mẹo Nên/Tránh mà không bắt buộc phải hoàn thành onboarding trước,
- **Để** trải nghiệm giá trị chuyên môn ngay lập tức và yên tâm đồng hành cùng con.
- **Điều kiện hoàn thành (DoD)**:
  - Hiển thị 3–4 thẻ video nổi bật theo các nhóm phổ biến (giao tiếp, kén ăn, cảm xúc/giấc ngủ, chuyển việc) kèm hình 2D dễ thương.
  - Bấm vào thẻ mở modal/sheet `LearningMaterialDetail` ngay tại Trang chủ (hỗ trợ phát/tạm dừng, mốc chương, nghe thuyết minh).

### US-04: Giao diện toàn app đồng bộ hoạt hình 2D và giảm hẳn chữ thừa gây rối mắt

- **Là một** phụ huynh hay dùng điện thoại ban tối hoặc lúc mệt,
- **Tôi muốn** các màn hình (`Trang chủ`, `Hôm nay`, `Học liệu`, `Lịch tập`, `Tiến bộ`, `Đánh giá`) thay thế hình cứng/chữ dài lặp lại bằng icon/ảnh hoạt hình 2D pastel dịu mắt, thẻ thoáng, mỗi thẻ chỉ giữ thông tin cốt lõi nhất,
- **Để** mắt không bị mỏi hay khó chịu vì quá nhiều chữ, tìm đúng nút cần bấm chỉ trong 1–2 giây.
- **Điều kiện hoàn thành (DoD)**:
  - Áp dụng đồng bộ token bo góc mềm, màu pastel dịu giác quan, hiệu ứng nổi/nhảy nhẹ 2D (tắt khi `prefers-reduced-motion`).
  - Rà soát rút gọn các đoạn văn hướng dẫn dài trên thẻ ở `ParentTodayView`, `SolutionsView`, `RoadmapView`, `ProgressView` (đưa chi tiết vào bottom-sheet khi cần).

---

## 3. Luồng trải nghiệm mới tổng quan

1. **Mở App** → **Trang chủ (`Home`)**:
   - Hero Hoạt hình 2D (Linh vật Cầu Vồng & Bé) + 2 nút: **Bắt đầu lộ trình** | **Góc của con**.
   - **Bản đồ 4 bước lộ trình tính năng**: `1. Hiểu con` → `2. Video học liệu` → `3. Lịch chơi 5p` → `4. Tiến bộ`.
   - **Video tham khảo cho cha mẹ**: Bấm xem trực tiếp video mẫu 2 phút.
2. **Bấm "Bắt đầu lộ trình" (lần đầu)** → `AssessmentFlow` (chọn mục tiêu gọn) → vào không gian bố mẹ (`ParentMobileShell` với tab `Trang chủ` | `Hôm nay` | `Học liệu` | `Lịch tập` | `Tiến bộ`).
3. **Bấm "Vào Góc của con"** → `ChildHomeView` (giữ nguyên tính an toàn, hình lớn, chữ cực ngắn).

---

## 4. Ràng buộc & Ghi chú UX

- Tuyệt đối không xóa mất khả năng quay về **Góc của con** nhanh hoặc **SOS khẩn cấp**.
- Giữ nguyên chuẩn tương phản màu dễ đọc (WCAG AA) và chế độ không nhấp nháy/không giật mạnh cho trẻ nhạy cảm giác quan.
