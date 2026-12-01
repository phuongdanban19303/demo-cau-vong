# Spec: Hai chế độ “Góc của con” và “Góc bố mẹ”

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-11-27
- **Kế hoạch tham chiếu**: [plan-5-nhom-hoat-dong.md](./plan-5-nhom-hoat-dong.md)

## 1. Mục tiêu & Ngữ cảnh

Bổ sung hai chế độ sử dụng riêng biệt trên cùng một thiết bị: **“Góc của con”** (giao diện đơn giản, ít chữ, ảnh lớn để trẻ tự chọn và chơi) và **“Góc bố mẹ”** (quản lý kỹ năng, học liệu, xếp lịch, xác nhận mức hỗ trợ và theo dõi tiến bộ), tái sử dụng toàn bộ 5 nhóm (6 bài) và màn hình chơi hiện có.

## 2. Yêu cầu chức năng (Functional Requirements)

- [x] **Màn hình vào ứng dụng (`RoleGate`)**:
  - Lần đầu mở app hiển thị câu **“Ai đang dùng Cầu Vồng?”** với 2 thẻ lớn: **“Góc của con”** (hình Cầu Vồng ôm bóng) và **“Góc bố mẹ”** (hình người lớn và trẻ chơi cùng nhau).
  - Ghi nhớ chế độ đã chọn vào `localStorage`; mở lại app vào thẳng trang chủ của chế độ đó. Mỗi chế độ đều có lối chuyển sang chế độ còn lại.
- [x] **Góc của con (`ChildHomeView`)**:
  - Mở bằng câu **“Hôm nay con muốn chơi gì?”**, hiển thị tối đa **3 thẻ hoạt động** lấy từ lịch hôm nay (nếu lịch trống thì gợi ý tối đa 3 bài đã sẵn sàng) với ảnh quen thuộc và tên ngắn.
  - Nút **“Chọn trò khác”** cho trẻ khám phá đủ 5 nhóm bằng hình và nhãn dễ hiểu: **Con muốn nói**, **Con tìm hình**, **Con vận động**, **Con tự làm**, **Chơi cùng nhau**.
  - Chạm thẻ mở đúng màn hình chơi hiện có; bài cần đồ thật hiển thị thẻ chuẩn bị ngắn (ví dụ: _Con lấy bóng và rủ bố mẹ nhé!_) trước khi bắt đầu.
  - Luôn có nút **“Con muốn nghỉ”** khi chơi; khi xong lượt chơi có nút **“Về Góc của con”**.
  - Ẩn hoàn toàn quản lý lịch, biểu đồ, xác nhận mức hỗ trợ và nút Reset khỏi Góc của con.
- [x] **Góc bố mẹ**:
  - Giữ 4 tab **Kỹ năng**, **Học liệu**, **Lịch tập**, **Tiến bộ** và tên chuyên môn của 5 nhóm.
  - Trang đầu ưu tiên **“Lịch hôm nay”** và **“Buổi chờ ghi nhận”**.
  - Trong **Lịch tập**, cho phép xếp bất kỳ bài nào trong 6 bài vào **lịch hôm nay** (`Sáng` / `Chiều` / `Tối`).
  - Nút **“Bắt đầu cùng con”** mở thẳng bài đó; khi trẻ kết thúc hoặc dừng sớm trong Góc của con, tạo một **buổi chờ ghi nhận** (chỉ khi bố mẹ xác nhận mới lưu vào nhật ký `Tiến bộ`).
  - Chơi lại cùng một bài tạo buổi mới; mở lại buổi chờ hoặc bấm Lưu hai lần chỉ cập nhật đúng một bản ghi.
- [x] **Chuyển chế độ trên thiết bị dùng chung**:
  - Góc bố mẹ có nút **“Sang Góc của con”**.
  - Góc của con có nút **“Dành cho bố mẹ”** mở xác nhận **“Mở Góc bố mẹ?”** với hai lựa chọn **“Mở”** và **“Quay lại”**.
  - Đổi chế độ giữa chừng khi đang chơi sẽ lưu trạng thái bước đang làm / người đang đến lượt; khi quay lại Góc của con hiển thị nút **“Chơi tiếp”**.
  - Giữ nguyên lịch và nhật ký đã có khi nâng cấp dữ liệu cũ.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** `localStorage` trống, **When** mở ứng dụng, **Then** thấy **“Ai đang dùng Cầu Vồng?”** với 2 thẻ **Góc của con** và **Góc bố mẹ**; sau khi chọn chế độ và tải lại, ứng dụng vào thẳng trang chủ của chế độ đã chọn.
- [ ] **Given** lịch hôm nay trống ở Góc của con, **When** mở Góc của con, **Then** vẫn thấy câu **“Hôm nay con muốn chơi gì?”**, gợi ý tối đa 3 bài sẵn sàng và mở được đủ 5 nhóm qua **“Chọn trò khác”**; không thấy nút Reset, Lịch tập hay Tiến bộ.
- [ ] **Given** đang chơi trò **Bóng đến lượt ai?** ở Góc của con (đang ở **Lượt bố/mẹ**), **When** bấm **Dành cho bố mẹ** → **Mở**, rồi bấm **Sang Góc của con**, **Then** thấy nút **“Chơi tiếp”** và khi bấm vào vẫn giữ đúng **Lượt bố/mẹ**.
- [ ] **Given** bố mẹ xếp **Cất giày khi về nhà** vào hôm nay → sang Góc của con → trẻ chơi tới bước 2 (**Xếp thành đôi**) rồi bấm **Con muốn nghỉ** → kết thúc → về Góc của con → mở Góc bố mẹ → mở buổi trong **Buổi chờ ghi nhận**, xác nhận từng bước (`Tháo giày: Con tự làm`, `Xếp thành đôi: Có gợi ý`, `Đặt lên kệ: Chưa thực hiện`), bấm Lưu 2 lần → mở **Tiến bộ**, **Then** chỉ có đúng 1 buổi với đủ 3 trạng thái tương ứng.
- [ ] **Given** dữ liệu `localStorage` cũ chưa có `activeMode`, **When** mở app và chọn **Góc bố mẹ**, **Then** lịch cũ và nhật ký cũ vẫn được giữ nguyên.

## 4. Thiết kế kỹ thuật & Ranh giới

- Assets: `src/assets/cards/mascot-with-ball.svg`, `src/assets/cards/parent-child-play.svg` xuất qua `src/assets/illustrations.ts`.
- Components mới trong `src/features/demo-shell/components/` hoặc `src/features/activities/`:
  - `RoleGate.tsx` (màn hình chọn chế độ)
  - `ChildHomeView.tsx` (Góc của con + Chọn trò khác + Chơi tiếp + modal xác nhận Góc bố mẹ)
- Mở rộng `ActivitySession.tsx` (hỗ trợ `mode: 'child' | 'parent'`, `initialSnapshot`, `onSnapshotChange`, `onChildComplete`), `RoadmapView.tsx` (xếp bài vào lịch hôm nay), `DemoShell.tsx` (điều phối 2 chế độ, `pendingSessions`, `pausedChildSession`, `activeMode`).
