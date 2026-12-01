# Spec: Nhóm 3 — Vận động tinh và thô

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-11-27
- **Kế hoạch tham chiếu**: [plan-5-nhom-hoat-dong.md](./plan-5-nhom-hoat-dong.md)

## 1. Mục tiêu & Ngữ cảnh

Triển khai nhóm hoạt động thứ ba **“Vận động tinh và thô”** gồm hai bài thực hành bằng đồ vật thật ngoài đời, tái sử dụng khung **Bắt đầu cùng con**, **Con muốn nghỉ** và **Lưu kết quả** đã xây ở Nhóm 1 và Nhóm 2.

## 2. Yêu cầu chức năng (Functional Requirements)

- [x] Trên trang **Kỹ năng**, nhóm **Vận động tinh và thô** ở trạng thái **Sẵn sàng** và hiển thị **hai bài riêng**:
  - Bài 1: **“Dán hình vào ô”** kèm nhãn **Tinh**.
  - Bài 2: **“Lăn bóng tới rổ”** kèm nhãn **Thô**.
- [x] Trên màn hình chuẩn bị của phụ huynh cho mỗi bài: hiển thị nhãn **Tinh** hoặc **Thô**, ảnh đồ dùng/minh họa, danh sách đồ dùng cần chuẩn bị và câu hướng dẫn.
- [x] **Bài 1 — “Dán hình vào ô”** (`motor-fine-sticker`, nhãn **Tinh**):
  - Hai ảnh cận cảnh bàn tay đang **“Bóc hình”** và **“Dán vào ô”**, giữ nguyên cùng tờ giấy có ô đích và cùng hình dán ở cả hai ảnh.
  - Màn hình trẻ cho xem từng ảnh, có nút **xem lại** ảnh trước/từ đầu, nút **“Con muốn nghỉ”** và nút chuyển sang bước phụ huynh.
  - Phụ huynh ghi được mức hỗ trợ riêng cho **động tác bóc** và **động tác dán**; khi bóc là _Có gợi ý_ và dán là _Con tự làm_, nhật ký thể hiện rõ tình huống **“Bố bóc sẵn một góc, con tự dán”**.
- [x] **Bài 2 — “Lăn bóng tới rổ”** (`motor-gross-roll-ball`, nhãn **Thô**):
  - Chuẩn bị quả bóng mềm và chiếc rổ; hình minh họa ngang tầm nhìn của trẻ thấy rõ **điểm bắt đầu** và **chiếc rổ**.
  - Câu hướng dẫn trên màn hình trẻ: **“Con lăn bóng về phía rổ nhé”**, mời gia đình đặt điện thoại xuống thực hành ngoài đời.
  - Phụ huynh xác nhận động tác đã quan sát; hỗ trợ ghi nhận cả khi **trẻ lăn bóng về phía rổ nhưng bóng chưa tới đích**.
- [x] Xem hết ảnh ở màn hình trẻ vẫn cho phép phụ huynh ghi **“Chưa thực hiện”**.
- [x] Trên trang **Tiến bộ**, phụ huynh phân biệt ngay buổi nào tập tay (**Tinh**), buổi nào tập lăn bóng (**Thô**).

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** mở trang **Kỹ năng**, **When** xem nhóm **Vận động tinh và thô**, **Then** thấy và mở được cả hai bài **“Dán hình vào ô”** (nhãn **Tinh**) và **“Lăn bóng tới rổ”** (nhãn **Thô**); 2 nhóm còn lại vẫn hiển thị **Sắp ra mắt**.
- [ ] **Given** đang chơi bài **“Dán hình vào ô”**, **When** xem ảnh 1 (**Bóc hình**), bấm sang ảnh 2 (**Dán vào ô**), bấm **Xem lại**, rồi chuyển sang phụ huynh chọn Bóc = `Có gợi ý`, Dán = `Con tự làm` và lưu, **Then** nhật ký lưu đúng nội dung chứa `Bố bóc sẵn một góc, con tự dán` và nhãn **Tinh**.
- [ ] **Given** đã xem hết ảnh hướng dẫn, **When** phụ huynh chọn **“Chưa thực hiện”** và lưu, **Then** vẫn lưu được bản ghi `Chưa thực hiện`.
- [ ] **Given** đang chơi bài **“Lăn bóng tới rổ”**, **When** thấy hình minh họa ngang tầm nhìn và câu **“Con lăn bóng về phía rổ nhé”**, chuyển sang phụ huynh chọn **“Con lăn bóng về phía rổ (bóng chưa tới đích)”**, `Con tự làm`, và lưu 2 lần, **Then** chỉ lưu 1 bản ghi với nhãn **Thô** và nội dung tập lăn bóng.
- [ ] **Given** đã lưu cả hai bài và tải lại trang, **When** mở **Tiến bộ**, **Then** nhận ra ngay buổi nào tập tay (**Tinh**) và buổi nào tập lăn bóng (**Thô**).

## 4. Thiết kế kỹ thuật & Ranh giới

- Tài sản SVG: `src/assets/cards/sticker-peel.svg`, `src/assets/cards/sticker-place.svg`, `src/assets/cards/ball-roll-eyelevel.svg`, xuất qua `src/assets/illustrations.ts`.
- Mở rộng `src/features/activities/` (`types/activity.types.ts`, `data/activities.data.ts`, `components/SkillGroupsCatalog.tsx`, `components/RealWorldGuideChildStage.tsx`, `components/ActivitySession.tsx`).
- Hiển thị `activityBadge` (`Tinh` / `Thô`) trong `src/features/progress/components/ProgressView.tsx`.
