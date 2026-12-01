# Spec: Nhóm 5 — Chơi cùng nhau (Bài "Bóng đến lượt ai?")

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-11-27
- **Kế hoạch tham chiếu**: [plan-5-nhom-hoat-dong.md](./plan-5-nhom-hoat-dong.md)

## 1. Mục tiêu & Ngữ cảnh

Triển khai nhóm hoạt động thứ năm **“Chơi cùng nhau”** (tên hiển thị cho nhóm _Chơi trò chơi_) với bài **“Bóng đến lượt ai?”**. Mục tiêu là giúp trẻ và người lớn nhận biết và trao lượt qua lại với quả bóng mềm.

## 2. Yêu cầu chức năng (Functional Requirements)

- [x] Mở khóa nhóm **Chơi cùng nhau** trên trang **Kỹ năng** (trạng thái **Sẵn sàng**, bài **“Bóng đến lượt ai?”**, nút **“Bắt đầu cùng con”**), hoàn tất đủ 5 nhóm và 6 bài trong toàn bộ demo.
- [x] Màn hình phụ huynh chuẩn bị:
  - Hướng dẫn chuẩn bị quả bóng mềm (tái sử dụng hình quả bóng) và ngồi đối diện con.
  - Hiển thị hai thẻ dễ phân biệt bằng cả hình và chữ: **“Lượt con”** (hình trẻ) và **“Lượt bố/mẹ”** (hình người lớn).
  - Cho phép chọn người bắt đầu (**Lượt con** hoặc **Lượt bố/mẹ**) trước khi bấm **“Bắt đầu cùng con”**.
- [x] Màn hình khi chơi:
  - Chỉ hiển thị **một thẻ** của người đang giữ lượt hiện tại (**Lượt con** hoặc **Lượt bố/mẹ**).
  - Nút **“Đổi lượt”** chuyển đúng sang người còn lại để gia đình chủ động nhịp chơi và chọn thời điểm kết thúc (**“Kết thúc trò chơi”**).
  - Nút **“Con muốn nghỉ”** tạm dừng và khi bấm **“Tiếp tục chơi”** phải giữ đúng người đang đến lượt.
  - Số lần bấm **Đổi lượt** chỉ dùng để điều khiển trò chơi, không đánh giá/chấm điểm trẻ.
- [x] Màn hình phụ huynh sau buổi chơi:
  - Xác nhận điều quan sát được, chọn mức hỗ trợ (`Con tự làm`, `Có gợi ý`, `Chưa thực hiện`), và ghi quan sát (ví dụ: `Con lăn bóng lại cho mẹ sau một lần nhắc`) kèm gợi ý chọn nhanh.
  - Lưu 1 bản ghi cho mỗi buổi (bấm Lưu nhiều lần không trùng lặp).
- [x] Trang **Tiến bộ** phân biệt rõ bài **“Lăn bóng tới rổ”** (nhóm _Vận động tinh và thô_, nhãn _Thô_) với bài **“Bóng đến lượt ai?”** (nhóm _Chơi cùng nhau_, nhãn _Luân phiên_).

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** mở bài **“Bóng đến lượt ai?”**, **When** phụ huynh chọn **Lượt con** bắt đầu rồi bấm **Bắt đầu cùng con**, **Then** màn hình chơi chỉ hiện thẻ **Lượt con** (không hiện thẻ **Lượt bố/mẹ**); bấm **Đổi lượt** chuyển sang chỉ hiện thẻ **Lượt bố/mẹ**.
- [ ] **Given** chọn **Lượt bố/mẹ** bắt đầu, đang ở **Lượt bố/mẹ**, **When** bấm **Con muốn nghỉ** rồi bấm **Tiếp tục chơi**, **Then** vẫn giữ đúng **Lượt bố/mẹ**; bấm **Đổi lượt** mới chuyển sang **Lượt con**.
- [ ] **Given** gia đình kết thúc trò chơi, **When** phụ huynh xác nhận quan sát, nhập hoặc chọn câu `Con lăn bóng lại cho mẹ sau một lần nhắc`, chọn `Có gợi ý` và bấm **Lưu kết quả** 2 lần, **Then** chỉ lưu 1 bản ghi với nội dung quan sát đó.
- [ ] **Given** mở ứng dụng từ tab **Kỹ năng**, **Then** có đủ 5 nhóm mở được đủ 6 bài; sau khi lưu cả **Lăn bóng tới rổ** và **Bóng đến lượt ai?** rồi tải lại, trang **Tiến bộ** phân biệt rõ hai bài.

## 4. Thiết kế kỹ thuật & Ranh giới

- Tài sản SVG: `src/assets/cards/turn-child.svg`, `src/assets/cards/turn-parent.svg`, xuất qua `src/assets/illustrations.ts` cùng `ball` (`toy-ball.svg`).
- Tạo `src/features/activities/components/TurnTakingChildStage.tsx`, mở rộng `ActivitySession.tsx`, `activities.data.ts`, `activity.types.ts`.
