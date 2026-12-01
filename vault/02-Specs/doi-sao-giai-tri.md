# Spec: Đổi sao lấy giờ giải trí

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-11-27
- **Kế hoạch tham chiếu**: [che-do-con-va-bo-me.md](./che-do-con-va-bo-me.md)

## 1. Mục tiêu & Ngữ cảnh

Tích hợp cơ chế **“Đổi sao lấy giờ giải trí”** dùng chung một ví sao duy nhất giữa **Góc của con**, **Góc bố mẹ** và lịch sử hoạt động. Vì đây là bản demo web, toàn bộ thao tác khóa, mở và sử dụng 3 ứng dụng giải trí (**Xem hoạt hình**, **Nghe nhạc**, **Vẽ tranh**) được mô phỏng ngay bên trong ứng dụng Cầu Vồng.

## 2. Yêu cầu chức năng (Functional Requirements)

- [x] **Ví sao & Lịch sử giao dịch dùng chung**:
  - Một số dư sao duy nhất cho toàn bộ ứng dụng, đồng bộ qua `localStorage` và sự kiện `storage` giữa các tab.
  - Phân biệt rõ nguồn sao: **Sao từ hoạt động**, **Sao demo** (+5 sao từ nút _Nạp 5 sao demo_ ở Góc bố mẹ), và **Đổi giờ giải trí** (trừ sao khi xác nhận mở app).
- [x] **Góc bố mẹ — Quản lý giờ giải trí**:
  - Ghi rõ nhãn **“Mô phỏng khóa ứng dụng trên thiết bị”**.
  - Cấu hình riêng cho 3 app: **Xem hoạt hình**, **Nghe nhạc**, **Vẽ tranh**: bật/tắt **Khóa bằng sao**, đặt số sao và số phút (số nguyên dương, cho phép đặt `1` phút để demo).
  - Hiển thị tóm tắt ngay cạnh nút Lưu (ví dụ: _Mỗi lần mở Vẽ tranh, con dùng 3 sao và được chơi 5 phút_).
  - Sửa cấu hình khi con đang có lượt mở còn hiệu lực **không thay đổi giờ hết hạn** của lượt đó; chỉ áp dụng từ lần đổi sau.
  - Nút **“Nạp 5 sao demo”** ở Góc bố mẹ (ghi nhận giao dịch _Sao demo_).
  - Bảng lịch sử đổi hiển thị: tên app, số sao đã dùng, số phút đã đổi, giờ bắt đầu, giờ hết hạn và trạng thái **Đang dùng** / **Đã hết giờ**.
- [x] **Góc của con — Mục Giờ giải trí**:
  - Hiển thị số dư sao hiện tại và 3 thẻ app với trạng thái rõ ràng (_Đang khóa_, _Chơi tiếp · Còn mm:ss_, hoặc _Mở tự do_).
  - Khi chạm app đang khóa:
    - Nếu đủ sao: hỏi xác nhận cụ thể (ví dụ _“Con dùng 3 sao để vẽ trong 5 phút nhé?”_), hiển thị số dư trước → sau (_Con có 8 sao → còn 5 sao_), hai nút **“Đổi và mở”** và **“Để sau”**.
    - Nếu thiếu sao: báo _“Con cần thêm X sao”_ và nút **“Về hoạt động”**.
  - Xử lý chạm nhanh 2 lần hoặc đổi đồng thời ở 2 tab bằng cách đối chiếu trạng thái mới nhất trong `localStorage` trước khi trừ sao.
- [x] **Mô phỏng app đang mở & tự khóa khi hết giờ**:
  - **Vẽ tranh**: chọn màu và vẽ trực tiếp trên bảng (`<canvas>`), nút Xóa bảng.
  - **Nghe nhạc**: nút Phát nhạc / Dừng nhạc (âm thanh êm dịu chỉ phát khi trẻ chủ động bấm).
  - **Xem hoạt hình**: cảnh chuyển động ngắn kèm nút Phát / Tạm dừng.
  - Hiển thị đồng hồ `mm:ss` tính từ `expiresAt - Date.now()` và nút **“Về Góc của con”**.
  - Rời app sớm thời gian vẫn chạy; quay lại dùng tiếp thời gian còn lại không trừ thêm sao; chuyển tab/tải lại/đưa tab xuống nền vẫn giữ đúng hạn và kiểm tra hạn ngay khi quay lại (`visibilitychange` / `focus`).
  - Khi hết giờ (`00:00`): dừng ngay nội dung/âm thanh/vẽ, hiện thông báo nhẹ _“Đã hết giờ ... rồi”_ và nút **“Về Góc của con”**, không tự gia hạn hay tự trừ sao.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** Vẽ tranh cấu hình 3 sao / 1 phút và ví có 5 sao, **When** con bấm **Để sau**, **Then** ví vẫn còn 5 sao; **When** bấm **Đổi và mở**, **Then** ví còn 2 sao, bảng vẽ mở và đồng hồ bắt đầu ở `01:00`.
- [ ] **Given** đang mở bảng vẽ còn 01:00, **When** trôi qua 20 giây, về Góc của con rồi mở lại (hoặc tải lại trang), **Then** đồng hồ còn `00:40`, ví vẫn còn 2 sao và vẽ tiếp được.
- [ ] **Given** đồng hồ chạy hết `00:00` (hoặc hết hạn khi tab ở nền), **Then** dừng tương tác vẽ, hiện _“Đã hết giờ vẽ rồi”_, Vẽ tranh trở về _Đang khóa_ (hai app khác giữ nguyên trạng thái riêng); đổi lại khi còn 2 sao báo _“Con cần thêm 1 sao”_.
- [ ] **Given** app tắt khóa (_Mở tự do_), **When** con chạm vào, **Then** mở ngay không trừ sao.
- [ ] **Given** bấm **Đổi và mở** 2 lần nhanh hoặc mở cùng lúc trên 2 phiên/tab đọc chung `localStorage`, **Then** chỉ trừ sao đúng 1 lần cho lượt đó.

## 4. Thiết kế kỹ thuật & Ranh giới

- Feature slice mới: `src/features/rewards/` (`types/reward.types.ts`, `data/rewards.data.ts`, `services/rewardRedemption.ts`, `components/ParentRewardsManager.tsx`, `components/ChildRewardsSection.tsx`, `components/EntertainmentAppView.tsx`, `index.ts`).
- Assets SVG: `src/assets/cards/app-cartoon.svg`, `app-music.svg`, `app-drawing.svg`.
- Tích hợp vào `DemoShell.tsx` và `ChildHomeView.tsx`, đồng bộ `localStorage` qua key `app-cau-vong-demo-state-v3`.
