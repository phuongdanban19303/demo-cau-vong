# Spec: Tối ưu UI trang Lịch tập — Gọn, Chuẩn hóa không tụt dòng

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-02

## 1. Mục tiêu & Ngữ cảnh

Trang **Lịch tập** (`RoadmapView.tsx` + `NowNextParentManager.tsx` trong `DemoShell.tsx`) trên màn hình điện thoại đang rất dài (~4.000px+) và nhiều cụm nút bị rớt/tụt dòng lệch hàng:

1. Thẻ **Hồ sơ cá nhân hóa** chiếm ~650px do hiển thị 3 nút dọc, 3 pill khung giờ bị rớt dòng (`Buổi Sáng` tách khỏi `Buổi Chiều / Buổi Tối`), 2 badge mục tiêu ưu tiên, 3 pill lớn **Theo dõi thêm** rớt 2–3 dòng chữ, và ô sở thích.
2. Cụm **Phản hồi nhịp độ** (`Còn khó khăn`, `Bình thường`, `Hợp tác tốt`) bị rớt `Hợp tác tốt` xuống hàng 2; cụm **Chọn ngày trong tuần** (`T2`–`CN`) bị rớt nhiều dòng; danh sách **Nếp sinh hoạt lặp đều mỗi ngày** chiếm ~230px.
3. Thanh **Chọn bài thực hành cho tuần** để 2 ô `<select>` Ngày & Buổi chung 1 dòng hẹp nên chữ bị cắt (`Ngày hôm nay (Thứ...`).
4. Khối **Chuyển hoạt động ngoài đời: Bây giờ → Tiếp theo** (`NowNextParentManager`) nằm dàn trải ~550px ở cuối trang Lịch tập.

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] **Chuẩn hóa layout không tụt dòng trên mobile**:
  - **Khung giờ thuận tiện**: lưới 3 cột đều (`Buổi Sáng` | `Buổi Chiều` | `Buổi Tối`) luôn nằm trên 1 hàng.
  - **Gói lộ trình** (`1 tuần` | `1 tháng` | `2 tháng`) và **Nhịp độ của con** (`Còn khó khăn` | `Bình thường` | `Hợp tác tốt`): lưới 3 cột đều trên 1 hàng, không rớt nút xuống dòng 2.
  - **Chọn tuần**: dải cuộn ngang 1 hàng (`white-space: nowrap`).
  - **Chọn ngày trong tuần (`Theo ngày`)**: lưới 7 cột (`T2`..`CN`) trên 1 hàng duy nhất, đánh dấu gọn ngày hôm nay.
  - **Chọn bài thực hành**: `<select>` chọn bài rộng hết hàng, hai ô Ngày & Buổi nằm lưới 2 cột đều không bị cắt chữ.
- [ ] **Rút gọn chiều dài trang**:
  - Thẻ **Hồ sơ cá nhân hóa** chỉ hiện tiêu đề, badge đồng hành, 3 nút khung giờ 1 hàng và hàng nút hành động gọn (`Gợi ý lại lịch`, `Đổi mục tiêu`, `Mục tiêu & sở thích`); chi tiết mục tiêu ưu tiên, theo dõi thêm (dạng dòng gọn), ô sở thích và nút `Đánh giá lại` thu gọn trong panel mở rộng `Mục tiêu & sở thích`.
  - **Nếp sinh hoạt lặp đều mỗi ngày (TEACCH)** thu gọn mặc định với nút mở/đóng `Xem 3 nếp`.
  - Khung giờ trống trong `Theo ngày` hiển thị 1 dòng gọn thay vì hộp rỗng cao.
  - **Bây giờ → Tiếp theo** (`NowNextParentManager`) mở qua Modal khi bấm nút **“Chuyển việc Bây giờ → Tiếp theo”**, không dàn trải ở cuối trang `Lịch tập`.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** phụ huynh mở `RoadmapView` với hồ sơ và mục tiêu, **Then** phần chi tiết mục tiêu phụ & ô sở thích được thu gọn mặc định sau nút `Mục tiêu & sở thích`, và panel `Nếp sinh hoạt lặp đều mỗi ngày` thu gọn sau nút `Xem 3 nếp` (bấm vào sẽ mở đủ nội dung).
- [ ] **Given** toàn bộ bài test hiện tại trong `RoadmapView.test.tsx` và `App.test.tsx`, **When** chạy kiểm thử, **Then** giữ nguyên đầy đủ chức năng đổi gói lộ trình, chọn tuần, điều chỉnh nhịp độ, thêm bài hôm nay, tạo bài riêng, sửa/đánh giá từng bài, kéo thả đổi lịch, và đổi mục tiêu ưu tiên.

## 4. Thiết kế kỹ thuật & Ranh giới

- `src/features/roadmap/components/RoadmapView.tsx`
- `src/features/demo-shell/components/DemoShell.tsx`
- `src/features/roadmap/components/RoadmapView.test.tsx`
- `src/styles/index.css`
