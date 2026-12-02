# Spec: Tối ưu UI trang Kho Giải pháp & Học liệu (Học liệu)

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-02

## 1. Mục tiêu & Ngữ cảnh

Trang **Học liệu** (`SolutionsView`) trên giao diện mobile hiện bị quá dài và khó dùng:

1. Phần đầu trang hiển thị trùng lặp cùng lúc tiêu đề, mô tả dài, hộp chọn Bước 1 với 5 badge xếp chồng dọc, và thanh lọc 6 pill xuống nhiều dòng — chiếm hết toàn bộ màn hình đầu tiên khiến người dùng chưa thấy bất kỳ thẻ học liệu nào.
2. Mỗi thẻ học liệu có ảnh bìa lớn (`9rem`) và nhiều chip dọc khiến 13 thẻ xếp thành danh sách quá dài trên điện thoại.

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] **Thu gọn phần đầu trang & thanh lọc**:
  - Loại bỏ danh sách badge lặp lại trong hộp Bước 1; gộp thành thanh tóm tắt gọn 1–2 dòng (`Đang hiển thị học liệu theo Bước 1 (N nhóm)` + nút `Điều chỉnh ở Bước 1` và `Xem thêm học liệu khác` khi có bài ngoài lựa chọn).
  - Thanh lọc nhóm vấn đề dùng dải cuộn ngang 1 hàng trên mobile (`overflow-x: auto; flex-wrap: nowrap`) hiển thị kèm số lượng mỗi nhóm, không chiếm nhiều hàng dọc.
- [ ] **Thẻ học liệu gọn (Compact Card)**:
  - Thay ảnh bìa lớn `9rem` bằng thumbnail vuông nhỏ (`3.5rem × 3.5rem`) đặt ngang cạnh tiêu đề, badge và thông số (`Video · Thời lượng · Số thẻ hình`) trên 1 dòng gọn.
  - Giữ nguyên nút **Mở học liệu** (mở modal đầy đủ video, các bước, nên làm/cần tránh, thẻ hình) và **Bắt đầu cùng con**.
- [ ] **Giới hạn hiển thị ban đầu**:
  - Khi danh sách đang lọc (`activeFilter === 'all'` và không bật `showAllCatalog`) có nhiều hơn 5 học liệu, chỉ hiển thị 5 thẻ đầu tiên kèm nút **“Xem thêm N học liệu”** / **“Thu gọn bớt”**.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** phụ huynh chọn cả 5 nhóm hỗ trợ (13 học liệu), **When** mở tab **Học liệu**, **Then** thanh lọc chỉ nằm trên 1 dải gọn (không lặp 5 badge tĩnh bên trên), ban đầu chỉ hiển thị 5 thẻ học liệu kèm nút **“Xem thêm 8 học liệu”**, bấm vào sẽ hiện đủ 13 thẻ.
- [ ] **Given** các bài kiểm thử hiện tại trong `SolutionsView.test.tsx`, **When** chạy kiểm thử, **Then** giữ nguyên đầy đủ lọc theo nhóm, đếm `Đã xem`, mở video demo, `Vì sao gợi ý`, `Tài liệu tham khảo`, `Bắt đầu cùng con` và `Xem thêm học liệu khác`.

## 4. Thiết kế kỹ thuật & Ranh giới

- `src/features/solutions/components/SolutionsView.tsx`
- `src/features/solutions/components/SolutionsView.test.tsx`
- `src/styles/index.css`
