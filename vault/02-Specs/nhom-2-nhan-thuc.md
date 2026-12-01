# Spec: Nhóm 2 — Nhận thức (Bài "Tìm chiếc tất giống nhau")

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-11-27
- **Kế hoạch tham chiếu**: [plan-5-nhom-hoat-dong.md](./plan-5-nhom-hoat-dong.md)

## 1. Mục tiêu & Ngữ cảnh

Triển khai nhóm hoạt động thứ hai **“Nhận thức”** với bài **“Tìm chiếc tất giống nhau”**, tái sử dụng khung chuẩn bị, tạm nghỉ, ghi nhận và lưu nhật ký từ [nhom-1-giao-tiep-ngon-ngu.md](./nhom-1-giao-tiep-ngon-ngu.md).

Mục tiêu quan sát của bài: trẻ ghép hai chiếc tất có cùng màu sắc và họa tiết thành một đôi (trên màn hình hoặc bằng tất thật ngoài đời).

## 2. Yêu cầu chức năng (Functional Requirements)

- [x] Mở khóa nhóm **Nhận thức** trên trang **Kỹ năng** (trạng thái `Sẵn sàng`, bài đầu tiên **“Tìm chiếc tất giống nhau”**, nút **“Bắt đầu cùng con”**).
- [x] Chuẩn bị 2 hình chiếc tất dễ phân biệt (**Tất sọc xanh** và **Tất chấm vàng**) cùng nền đơn giản, cùng kích thước và cùng hướng đặt; hai chiếc cùng đôi giống hệt nhau về họa tiết và màu sắc.
- [x] Màn hình chuẩn bị của phụ huynh hiển thị tên bài, đồ dùng cần chuẩn bị (2 đôi tất dễ phân biệt và chiếc giỏ nhỏ nếu chơi đồ thật), hai thẻ xem trước, hướng dẫn ngắn và nút **“Bắt đầu cùng con”** (cùng tùy chọn chuyển sang **“Chơi bằng tất thật”**).
- [x] Màn hình trẻ hiển thị:
  - Một chiếc tất mẫu ở đầu màn hình nằm trong một chiếc giỏ nhỏ.
  - Câu hướng dẫn ngắn **“Con tìm chiếc giống mẫu nhé”**.
  - Hai lựa chọn bên dưới cùng nền, kích thước và hướng đặt.
  - Nút **“Con muốn nghỉ”** dễ tìm (dùng lại luồng nghỉ của Nhóm 1).
- [x] Khi trẻ chạm đúng chiếc giống mẫu: hiển thị **hai chiếc tất cạnh nhau thành một đôi** và cho chuyển sang bước phụ huynh.
- [x] Khi trẻ chạm chiếc khác mẫu: giữ nguyên chiếc tất mẫu trong giỏ, không thoát lượt chơi, hiển thị lời nhắc nhẹ để trẻ thử lại trong cùng một lượt.
- [x] Cho phép đổi vị trí hai đáp án (trái/phải) mà vẫn đối chiếu đúng theo mã mẫu chứ không theo vị trí cố định.
- [x] Ở phần phụ huynh, có lựa chọn **“Chơi bằng tất thật”** để người lớn xác nhận điều quan sát được và chọn 1 trong 3 mức hỗ trợ chung (`Con tự làm`, `Có gợi ý`, `Chưa thực hiện`).
- [x] Lưu nhật ký vào `localStorage` tương thích ngược, mỗi buổi chỉ tạo một bản ghi dù bấm Lưu nhiều lần; hiển thị đúng tên bài, nội dung và mức hỗ trợ trên trang **Tiến bộ**.
- [x] Liên kết thêm đường vào từ **Học liệu** và **Lịch tập** (khi phụ huynh chọn nhóm liên quan).

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** mở trang **Kỹ năng**, **When** xem 5 nhóm kỹ năng, **Then** cả **Giao tiếp và ngôn ngữ** và **Nhận thức** đều ở trạng thái **Sẵn sàng** và mở được bài **“Tìm chiếc tất giống nhau”**; 3 nhóm còn lại vẫn hiển thị **Sắp ra mắt**.
- [ ] **Given** đang ở màn hình trẻ bài **“Tìm chiếc tất giống nhau”**, **When** đổi vị trí hai đáp án (`B` trước `A` hoặc `A` trước `B`), **Then** chạm đúng chiếc khớp mã mẫu mới ghép thành đôi; chạm chiếc sai vẫn giữ nguyên mẫu trong giỏ, hiện lời nhắc nhẹ và cho thử lại trong cùng lượt chơi.
- [ ] **Given** trẻ chọn đúng chiếc khớp mẫu, **When** ghép xong, **Then** hiển thị hai chiếc tất cạnh nhau thành một đôi trước khi chuyển sang bước phụ huynh.
- [ ] **Given** phụ huynh chọn **“Chơi bằng tất thật”**, **When** xác nhận kết quả quan sát được, chọn mức hỗ trợ và bấm Lưu 2 lần, **Then** nhật ký chỉ lưu 1 bản ghi cho buổi đó.
- [ ] **Given** đã lưu lượt chơi bài **“Tìm chiếc tất giống nhau”**, **When** tải lại trang và mở **Tiến bộ**, **Then** thấy đúng tên bài, câu tóm tắt (có thông tin thử lại / chơi bằng tất thật) và mức hỗ trợ.

## 4. Thiết kế kỹ thuật & Ranh giới

- Tài sản SVG: `src/assets/cards/sock-blue-stripe.svg`, `src/assets/cards/sock-yellow-dot.svg`, xuất qua `src/assets/illustrations.ts`.
- Mở rộng `src/features/activities/` (`types/activity.types.ts`, `data/activities.data.ts`, `components/ActivitySession.tsx`, `components/SockMatchStage.tsx`).
- Kết nối học liệu/lịch tập mới tại `src/features/solutions/data/solutions.data.ts` và `src/features/roadmap/data/roadmaps.data.ts`.
