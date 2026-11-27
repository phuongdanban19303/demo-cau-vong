# Đặc tả: Làm gọn UI Nhật ký, mở Trang Nhật ký riêng & hiển thị rõ trạng thái Chưa thực hiện

## 1. Vấn đề hiện tại

1. Badge `Chưa thực hiện` dùng `tone="neutral"` (`.ui-badge--neutral` có `background: var(--bg-subtle)` trùng với nền `.activity-log-item` và không có viền), khiến chữ `Chưa thực hiện` chìm vào nền thẻ, trông như bị mất nhãn.
2. Phần **Nhật ký thực hành tại nhà** trong [ProgressView.tsx](../../src/features/progress/components/ProgressView.tsx) hiển thị toàn bộ danh sách dài dọc thẳng vào trang Bước 4 (`Tiến bộ`), làm trang bị dài và khó theo dõi biểu đồ.
3. Các nhãn đếm (`Con tự làm`, `Có gợi ý`, `Chưa thực hiện`) mới chỉ là nhãn tĩnh, chưa cho bấm lọc hoặc mở sang trang riêng gọn gàng.

---

## 2. Giải pháp thiết kế

1. **Làm nổi rõ nhãn `Chưa thực hiện` (`.ui-badge--neutral`)**:
   - Đổi style `.ui-badge--neutral` sang nền `#e2e8f0`, màu chữ `#334155`, viền `1px solid #cbd5e1` để hiển thị rõ nét trên mọi nền thẻ (`--bg-subtle` hay `#ffffff`).
2. **Làm gọn khu Nhật ký ngay trong Bước 4 (`ProgressView`)**:
   - Hàng đếm mức hỗ trợ thành thanh lọc nhanh (`Tất cả`, `Con tự làm`, `Có gợi ý`, `Chưa thực hiện`) để phụ huynh có thể bấm xem ngay các buổi `Chưa thực hiện` hoặc các mức khác.
   - Chỉ hiển thị tối đa **3 buổi gần nhất** (sau khi lọc) với bố cục dòng gọn (compact row).
   - Đặt nút **“Xem trang Nhật ký (N buổi)”** để chuyển sang **Trang Nhật ký riêng** (`ActivityJournalView`).
3. **Trang Nhật ký thực hành riêng (`ActivityJournalView` & `DemoShell`)**:
   - Màn hình độc lập mở từ Bước 4 (`Quay lại Tiến bộ` ở đầu trang), thanh lọc theo trạng thái (`Tất cả`, `Con tự làm`, `Có gợi ý`, `Chưa thực hiện`), hiển thị gọn gàng theo trang (6 buổi/trang kèm điều hướng `Trang trước` / `Trang sau`) giúp gia đình theo dõi lịch sử dài mà không bị rối mắt.

---

## 3. Tiêu chí nghiệm thu

1. Trên Bước 4 (`Tiến bộ`), khi có hơn 3 nhật ký (ví dụ 5–11 buổi), khung xem nhanh chỉ hiện tối đa **3 buổi gần nhất** và hiện nút chuyển sang **Trang Nhật ký đầy đủ**.
2. Có thể bấm lọc `Chưa thực hiện` để thấy ngay các buổi có mức hỗ trợ `Chưa thực hiện`, và bấm sang trang Nhật ký riêng hiển thị đầy đủ nhật ký kèm nút `Quay lại Tiến bộ`.
3. Badge `.ui-badge--neutral` (`Chưa thực hiện`) có nền và viền phân biệt rõ ràng với `.activity-log-item`.
4. Các test hiện có ở `ProgressView.test.tsx` (2 log) và `App.test.tsx` (1–2 log) tiếp tục PASS 100%, cùng test mới cho UI gọn + trang riêng + lọc `Chưa thực hiện`.
