# Spec: Báo trước khi hết giờ giải trí

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-11-27
- **Kế hoạch tham chiếu**: [doi-sao-giai-tri.md](./doi-sao-giai-tri.md)

## 1. Mục tiêu & Ngữ cảnh

Bổ sung cơ chế **“Báo trước khi hết giờ”** và kết thúc chuyển tiếp êm ái ngay bên trong app giải trí trẻ đang dùng, trước thời điểm đồng hồ khóa app (`00:00`), giúp trẻ chuẩn bị tâm lý chuyển tiếp nhẹ nhàng mà không bị gián đoạn đột ngột.

## 2. Yêu cầu chức năng (Functional Requirements)

- [x] **Góc bố mẹ — Cấu hình “Báo trước khi hết giờ”**:
  - Đặt ngay cạnh cấu hình thời lượng của từng app.
  - Mốc mặc định theo thời lượng:
    - Lượt `> 5 phút`: nhắc khi còn **5 phút** (`300s`) và **1 phút** (`60s`).
    - Lượt demo `1 phút`: nhắc khi còn **30 giây** (`30s`) và **10 giây** (`10s`).
    - Lượt `2–5 phút`: chỉ giữ mốc ngắn hơn thời lượng (ví dụ `1 phút` và `15 giây`).
  - Luôn lọc để **chỉ dùng mốc ngắn hơn thời lượng của lượt**.
  - Kiểu nhắc: **Chỉ nhắc bằng hình** (mặc định) hoặc **Hình kèm giọng đọc**.
  - Chọn hoạt động tiếp theo: **Xem tranh vừa vẽ** (mặc định cho Vẽ tranh) hoặc **Về Góc của con** (mặc định cho Xem hoạt hình / Nghe nhạc).
- [x] **Góc của con — Đồng hồ, dải màu và 2 mốc nhắc không làm gián đoạn**:
  - Đặt đồng hồ `mm:ss` cạnh một dải màu thu ngắn dần theo tỉ lệ thời gian còn lại.
  - Mốc đầu (`00:30` với lượt 1 phút, `05:00` với lượt 10 phút): hiện lời nhắc nhỏ ở mép màn hình (ví dụ: _“Còn 30 giây để vẽ nhé”_ / _“Còn 1 phút để vẽ nhé”_). Không chặn vùng vẽ hay nút điều khiển; trẻ không cần bấm xác nhận.
  - Mốc cuối (`00:10` với lượt 1 phút, `01:00` với lượt 10 phút): nêu rõ hành động tiếp theo kèm hình và tên hoạt động tiếp theo đã chọn:
    - Vẽ tranh + Xem tranh vừa vẽ: _“Con vẽ nốt nhé. Tranh của con sẽ được giữ lại”_.
    - Nghe nhạc + Về Góc của con: _“Sắp hết giờ nghe nhạc. Sau đó mình về Góc của con”_.
    - Xem hoạt hình + Về Góc của con: _“Sắp hết giờ xem hoạt hình. Sau đó mình về Góc của con”_.
  - Nếu bố mẹ bật giọng đọc, chỉ đọc mỗi lời nhắc **một lần**, âm lượng nhẹ; không còi, không rung, không nhấp nháy, không đọc đếm ngược từng giây.
- [x] **Nhắc đúng một lần & Đồng bộ với hạn khóa**:
  - Lưu `shownWarningMilestones` trên lượt mở đang hiệu lực (`ActiveRewardGrant`) để tải lại trang không nhắc lại mốc đã qua.
  - Nếu trẻ quay lại lúc còn 8 giây và chưa thấy lời nhắc cuối, **chỉ hiện lời nhắc cuối** (bỏ qua mốc đầu đã trôi qua).
  - Nếu đã hết giờ (`00:00`), vào thẳng màn hình kết thúc.
- [x] **Nút “Con xong rồi” & Màn hình kết thúc êm ái**:
  - Nút **“Con xong rồi”** cho phép trẻ chủ động kết thúc sớm lượt chơi.
  - Với bài vẽ, lưu nét vẽ trước khi rời/khi hết giờ; màn hình kết thúc hiển thị **“Tranh của con đây”** kèm tranh vừa vẽ và một nút lớn dẫn tới hoạt động tiếp theo (**Về Góc của con**). Không đặt nút đổi thêm sao ngay trên màn hình chuyển tiếp.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** lượt Vẽ tranh 1 phút (mốc 30s và 10s, mặc định tắt giọng đọc), **When** đồng hồ tới `00:30`, **Then** hiện lời báo đầu và trẻ vẫn vẽ được (không cần bấm xác nhận); **When** tải lại trang ở `00:25`, **Then** không phát/kích hoạt lại lời báo đầu.
- [ ] **Given** đang ở Vẽ tranh 1 phút, **When** đồng hồ tới `00:10`, **Then** hiện lời báo cuối nêu rõ giữ lại tranh và hoạt động tiếp theo.
- [ ] **Given** trẻ rời app lúc `00:40` và quay lại lúc `00:08` (chưa thấy mốc cuối), **Then** chỉ hiện lời nhắc cuối, không hiện lời nhắc đầu.
- [ ] **Given** đồng hồ về `00:00`, **Then** bảng vẽ ngừng nhận nét mới, hiện **“Tranh của con đây”** với nét vẽ đã lưu và nút **“Về Góc của con”** (không có nút đổi thêm sao tại đây).
- [ ] **Given** trẻ bấm **“Con xong rồi”** khi còn thời gian, **Then** lưu nét vẽ (nếu là Vẽ tranh), kết thúc lượt và chuyển sang màn hình kết thúc.

## 4. Thiết kế kỹ thuật & Ranh giới

- Mở rộng `src/features/rewards/`: `types/reward.types.ts`, `services/rewardRedemption.ts`, `components/ParentRewardsManager.tsx`, `components/EntertainmentAppView.tsx`.
- Cập nhật `src/features/demo-shell/components/DemoShell.tsx` để lưu `shownWarningMilestones`, `savedDrawing`, và kết thúc sớm lượt chơi.
