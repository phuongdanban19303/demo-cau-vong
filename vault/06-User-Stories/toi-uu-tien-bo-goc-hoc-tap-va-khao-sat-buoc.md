# User Stories: Tối ưu Tiến bộ, Lịch tuần, Góc Học Tập & Khảo sát dấu hiệu dạng từng bước

- **Trạng thái**: Linked to Spec
- **Ngày tạo**: 2026-12-03
- **Spec liên quan**: [toi-uu-tien-bo-goc-hoc-tap-va-khao-sat-buoc.md](../02-Specs/toi-uu-tien-bo-goc-hoc-tap-va-khao-sat-buoc.md)
- **Tài liệu nguồn**: Yêu cầu tinh giản nút điều hướng thừa, ẩn gợi ý lên lộ trình khi đã trả lời dấu hiệu và đồng bộ UI khảo sát dấu hiệu theo mẫu Hoàn thiện hồ sơ

---

## 1. Chân dung người dùng (Persona)

- **Vai trò chính**: Phụ huynh đồng hành (`Bố/Mẹ`) trên thiết bị di động
- **Bối cảnh & Nhu cầu cốt lõi**:
  - Cần giao diện **Tiến bộ** gọn gàng, căn hàng đồng đều trên màn hình mobile, loại bỏ nút `Làm lại Demo từ đầu` (đã có trong Cài đặt) và `Quay lại Lịch tập/Lịch học`.
  - Ở **Lịch tuần**, không cần các nút `Về Học liệu` / `Xem Tiến bộ của bé` vì đã có menu dưới cùng và tab chuyển nhanh.
  - Ở **Góc Học Tập**, không hiển thị nút `Về Hôm nay` và chỉ hiện thẻ `Bước tiếp theo: Lộ trình đồng hành cùng bé` khi phụ huynh chưa trả lời khảo sát dấu hiệu bên Lịch học.
  - Khi trả lời các câu hỏi dấu hiệu thiết lập lộ trình (`TrainingSetupWizard`), cần giao diện từng bước giống **Hoàn thiện hồ sơ** (1 nhóm mỗi màn hình + thanh bước) để không bị cuộn quá dài.

---

## 2. Danh sách User Stories

### US-01: Tinh giản nút điều hướng thừa ở Tiến bộ, Lịch tuần & Góc Học Tập

- **Là một** `phụ huynh`,
- **Tôi muốn** loại bỏ các nút chuyển trang trùng lặp (`Làm lại Demo từ đầu`, `Quay lại Lịch học/tập`, `Về Học liệu`, `Xem Tiến bộ của bé`, `Về Hôm nay`) và chỉ hiện khung `Lên lộ trình rèn luyện cùng con` khi chưa trả lời khảo sát dấu hiệu,
- **Để** màn hình mobile gọn thoáng, tránh rối mắt và đúng trạng thái hành trình của gia đình.

### US-02: Tối ưu giao diện Tiến bộ trên mobile

- **Là một** `phụ huynh`,
- **Tôi muốn** các thẻ KPI, phân bổ 3 mức độ, phân tích theo biểu hiện và nhật ký gần đây được căn chỉnh thẳng hàng, dễ đọc trên mobile,
- **Để** nắm nhanh tiến bộ của con mà không bị lệch dòng hay bó hẹp.

### US-03: Khảo sát dấu hiệu thiết lập lộ trình theo dạng từng bước như Hoàn thiện hồ sơ

- **Là một** `phụ huynh`,
- **Tôi muốn** chọn các dấu hiệu của con theo từng nhóm một (kèm thanh tiến độ, thanh bước và nút `Bước trước` / `Tiếp theo`),
- **Để** thao tác nhẹ nhàng, không phải cuộn danh sách 7 nhóm quá dài.
