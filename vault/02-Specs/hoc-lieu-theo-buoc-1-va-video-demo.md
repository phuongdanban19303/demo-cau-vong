# Đặc tả: Học liệu lọc chuẩn theo Bước 1 & Trình phát Video Demo 2 phút theo từng nhóm

## 1. Mục tiêu

1. **Khớp chặt với đánh giá Bước 1 (`selectedProblemIds`)**:
   - Trang **Bước 2: Kho Giải pháp & Học liệu cho Bé** chỉ hiển thị học liệu thuộc đúng các nhóm vấn đề phụ huynh vừa chọn ở Bước 1 (`Đánh giá`), kèm banner tóm tắt các nhóm đã chọn và nút quay lại điều chỉnh Bước 1 nếu cần.
   - Đếm đúng tiến độ `Đã xem X/Y` chỉ trên tập học liệu thuộc các nhóm Bước 1 đang chọn (không cộng dồn học liệu của nhóm đã bỏ chọn).
   - Tự đặt lại bộ lọc về `Tất cả` nếu nhóm đang lọc bị bỏ chọn ở Bước 1; hiển thị hướng dẫn rõ nếu Bước 1 chưa chọn nhóm nào.
2. **Thiết kế lại phần chi tiết khi bấm `Mở học liệu` rõ ràng kèm Video Demo ~2 phút theo từng loại nhóm**:
   - Xây dựng trình phát [DemoVideoStage.tsx](../../src/features/solutions/components/DemoVideoStage.tsx) với khung cảnh minh họa SVG hoạt họa riêng cho từng trong 5 loại nhóm (`communication`, `repetitive`, `sensory`, `feeding-gi`, `emotion-sleep`).
   - Hỗ trợ phát/tạm dừng theo thời gian thực (`00:00 / 02:xx`), thanh tiến trình tua theo chương, bấm nhảy tới từng mốc thời gian (`chapters`), hiển thị phụ đề hướng dẫn theo chương và nút nghe thuyết minh tiếng Việt (`speakVietnamese`).
   - Cấu trúc bên dưới chia làm 4 phần rõ ràng: (1) Video Demo 2 phút & Trọng tâm, (2) Các bước thực hành đánh số, (3) Nên làm vs. Cần tránh, (4) Bộ thẻ trực quan cho trẻ.

---

## 2. Tiêu chí nghiệm thu

1. Khi ở Bước 1 chỉ chọn 1 nhóm (ví dụ `sensory`), Bước 2 chỉ hiện học liệu của `sensory` và đếm `Đã xem` chính xác theo các bài thuộc `sensory`.
2. Khi bấm **Mở học liệu**, hiển thị trình phát **Video Demo ~2 phút** có nhãn thời gian (`00:00 / 02:...`), minh họa riêng theo nhóm (`aria-label` cảnh demo theo nhóm), chuyển mốc thời gian cập nhật đồng hồ và nội dung chương, cùng nút **Phát video mô phỏng** / **Tạm dừng** và 4 phần hướng dẫn rõ ràng.
3. Toàn bộ test hiện có ở `SolutionsView.test.tsx`, `App.test.tsx`, `typecheck`, `lint`, Prettier và `vite build` đều PASS.
