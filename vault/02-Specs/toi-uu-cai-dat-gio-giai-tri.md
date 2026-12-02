# Spec: Tối ưu Quản lý giờ giải trí thành 1 nút bấm & Rút gọn trang Cài đặt

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-02
- **Kế hoạch tham chiếu**: [doi-sao-giai-tri.md](./doi-sao-giai-tri.md), [bao-truoc-het-gio.md](./bao-truoc-het-gio.md)

## 1. Mục tiêu & Ngữ cảnh

Trong modal **Cài đặt phụ huynh & Giải trí** (`DemoShell.tsx`), mục **Quản lý giờ giải trí** (`ParentRewardsManager`) hiện đang hiển thị dàn trải toàn bộ ví sao, cả 3 thẻ cấu hình chi tiết (**Xem hoạt hình**, **Nghe nhạc**, **Vẽ tranh**) và 2 bảng lịch sử dài theo chiều dọc. Trên màn hình điện thoại, trang Cài đặt trở nên rất dài và khó thao tác nhanh.

Tính năng này tối ưu lại **Quản lý giờ giải trí** thành **1 thẻ tóm tắt gọn với 1 nút bấm** trong trang Cài đặt, giúp rút gọn chiều dài trang Cài đặt; khi bấm nút đó sẽ mở màn hình/hộp thoại cấu hình chuyên biệt, trong đó phụ huynh **chọn từng hình thức giải trí** để cấu hình độc lập.

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] **Rút gọn trong modal Cài đặt phụ huynh & Giải trí**:
  - Mục **Quản lý giờ giải trí** chỉ hiển thị thẻ tóm tắt gọn gồm: tiêu đề, số dư ví sao hiện tại, tóm tắt nhanh trạng thái 3 hình thức giải trí (`X★ / Yp` hoặc `Mở tự do`) và **1 nút bấm duy nhất**: **“Cấu hình giờ giải trí”**.
  - Không hiển thị trực tiếp các form nhập số sao/số phút, chọn kiểu nhắc, nút nạp sao demo hay 2 bảng lịch sử ngay trên trang Cài đặt chính.
- [ ] **Màn hình/hộp thoại “Quản lý giờ giải trí” (khi bấm nút “Cấu hình giờ giải trí”)**:
  - Mở riêng biệt (trong `DemoShell` chuyển view ngay trong modal để tránh chồng 2 backdrop, có nút **“Quay lại cài đặt”** và nút **“Đóng”**; khi dùng `ParentRewardsManager` độc lập thì mở `<Modal>`).
  - Hiển thị nhãn **“Mô phỏng khóa ứng dụng trên thiết bị”** và thanh ví sao dùng chung gọn gồm số dư + nút **“Nạp 5 sao demo”**.
  - **Bộ chọn hình thức giải trí** (`role="tablist"` với 3 tab: **Xem hoạt hình**, **Nghe nhạc**, **Vẽ tranh**): chọn hình thức nào thì chỉ hiển thị form cấu hình của hình thức đó, giữ nguyên toàn bộ tùy chọn (Khóa bằng sao, Số sao, Số phút, Báo trước khi hết giờ, Nghe thử, Kiểu nhắc, Hoạt động tiếp theo, Lưu).
  - Giữ nguyên bản nháp (`drafts`) của từng hình thức khi chuyển tab qua lại trước khi bấm Lưu.
  - Phần **Lịch sử đổi giờ giải trí** và **Lịch sử ví sao** được thu gọn sau nút bật/tắt **“Xem lịch sử đổi giờ & ví sao”** (mặc định đóng để màn hình cấu hình luôn gọn).

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** phụ huynh mở **Cài đặt phụ huynh**, **When** trang Cài đặt hiển thị, **Then** mục **Quản lý giờ giải trí** chỉ hiện thẻ tóm tắt gọn với **1 nút “Cấu hình giờ giải trí”**, chưa hiện trực tiếp các ô nhập `Số phút mỗi lượt` hay nút `Nạp 5 sao demo`.
- [ ] **Given** đang ở Cài đặt phụ huynh, **When** bấm **“Cấu hình giờ giải trí”**, **Then** mở giao diện **Quản lý giờ giải trí** với thanh chọn 3 hình thức (**Xem hoạt hình**, **Nghe nhạc**, **Vẽ tranh**); mặc định hiển thị cấu hình **Xem hoạt hình** và ẩn form 2 hình thức còn lại.
- [ ] **Given** đang ở **Quản lý giờ giải trí**, **When** chọn tab **Vẽ tranh**, **Then** hiển thị cấu hình **Vẽ tranh** (`Số phút mỗi lượt Vẽ tranh`, `Kiểu nhắc Vẽ tranh`, `Nghe thử giọng nhắc Vẽ tranh`, `Lưu cấu hình Vẽ tranh`) và vẫn giữ nguyên tính năng validate số nguyên dương, cập nhật mốc nhắc 30s/10s cho 1 phút, và lưu cấu hình.
- [ ] **Given** đang ở **Quản lý giờ giải trí**, **When** bấm **“Xem lịch sử đổi giờ & ví sao”**, **Then** hiển thị **Lịch sử đổi giờ giải trí** và **Lịch sử ví sao** với bộ lọc và giới hạn 5 mục ban đầu; **When** bấm **“Quay lại cài đặt”**, **Then** quay về trang Cài đặt rút gọn.
- [ ] **Given** luồng End-to-End trong `App.test.tsx`, **When** phụ huynh mở Cài đặt → bấm **Cấu hình giờ giải trí** → chọn **Vẽ tranh** / **Nghe nhạc** để cấu hình & nạp 5 sao demo → đóng, **Then** toàn bộ luồng đổi sao ở Góc của con hoạt động đúng như trước.

## 4. Thiết kế kỹ thuật & Ranh giới

- Feature slice `src/features/rewards/`:
  - `components/ParentRewardsManager.tsx`: hỗ trợ chế độ rút gọn 1 nút bấm (`compact`) và giao diện cấu hình chọn tab (`configurator`), có thể chạy độc lập (tự mở `<Modal>`) hoặc điều khiển từ `DemoShell`.
- `src/features/demo-shell/components/DemoShell.tsx`: thêm state chuyển view giữa `main` và `rewards` trong modal Cài đặt để không xếp chồng 2 modal backdrop.
- `src/styles/index.css`: thêm style cho thẻ tóm tắt gọn và thanh chọn hình thức giải trí (`tablist` responsive trên mobile 360px–430px).
