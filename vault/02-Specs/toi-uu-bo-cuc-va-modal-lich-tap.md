# Spec: Tối ưu bố cục tách khối, ít chữ và Bottom-Sheet Modal cho trang Lịch tập

## 1. Bối cảnh & Vấn đề

- Màn hình `Lịch tập` ([RoadmapView.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/roadmap/components/RoadmapView.tsx)) hiện gộp quá nhiều nút và form vào 2 card dài, nhiều nhãn chữ thừa khiến màn hình bị rối mắt.
- Các thao tác thêm/chọn (`+ Tự tạo bài riêng cho bé`, `Đổi mục tiêu ưu tiên`, `Mục tiêu & sở thích`, `Xem 3 nếp`, `Tùy chỉnh cho bé`, `Chọn bài thực hành`) hiện đang đặt sẵn hoặc xổ xuống inline làm trang dài ngoằng.

## 2. Yêu cầu cải tiến

1. **Tách riêng và làm nổi bật từng phần rõ ràng**:
   - **Phần 1 — Hồ sơ & Khung giờ**: Card riêng (viền/nền nhấn nhẹ xanh ngọc), giữ thông tin cốt lõi ngắn gọn (`Hồ sơ: <tên>`, `Cùng <người đồng hành>`, 3 khung giờ `Buổi Sáng / Buổi Chiều / Buổi Tối`, 2 nút mở modal gọn + nút `Gợi ý lại lịch`).
   - **Phần 2 — Lộ trình & Nhịp tuần**: Card riêng (`Gói lộ trình`, thanh tiến độ, chọn `Tuần`, nhãn `Giai đoạn`, chọn phản hồi nhịp độ `Còn khó khăn / Bình thường / Hợp tác tốt`).
   - **Phần 3 — Thao tác nhanh & Thêm bài**: Card riêng làm nổi bật cụm nút hành động (`+ Thêm buổi tập`, `+ Tạo bài riêng`, `Chuyển việc Bây giờ → Tiếp theo`, `Hoàn thành mẫu tuần`, `Nếp sinh hoạt lặp đều mỗi ngày`). Toàn bộ form chọn/tạo bài không hiển thị sẵn dài trên trang.
   - **Phần 4 — Lịch thực hành (`Theo ngày` / `Bảng tuần`)**: Tách rõ khối lịch tập với thanh chuyển chế độ xem, chú thích màu gọn, thẻ buổi tập ít chữ lặp lại hơn.
2. **Toàn bộ thao tác thêm/sửa/xem chi tiết dùng Modal trượt từ dưới lên (`variant="sheet"`)**:
   - Thêm buổi tập vào lịch (`+ Thêm buổi tập`) -> mở bottom-sheet modal chọn bài, ngày, buổi.
   - Tạo bài riêng (`+ Tạo bài riêng`) -> mở bottom-sheet modal tạo bài tập riêng.
   - Tùy chỉnh bài tập (`Tùy chỉnh`) -> mở bottom-sheet modal sửa tên, mục tiêu, gợi ý riêng.
   - Đổi mục tiêu ưu tiên -> mở bottom-sheet modal chọn mục tiêu ưu tiên.
   - Mục tiêu & sở thích -> mở bottom-sheet modal xem mục tiêu, nhập sở thích và nút đánh giá lại.
   - Nếp sinh hoạt lặp đều mỗi ngày -> mở bottom-sheet modal xem 3 nếp TEACCH.
3. **Ít chữ lại**: Rút gọn tiêu đề, loại bỏ câu mô tả phụ dài dòng và thông tin lặp lại trên card bài tập.

## 3. Tiêu chí nghiệm thu

- Không còn khối form nào xổ xuống inline khi ấn thêm, tạo mới, tùy chỉnh hoặc đổi mục tiêu trong `Lịch tập`.
- Mọi modal mới đều dùng `<Modal variant="sheet">` hỗ trợ kéo xuống để đóng.
- `npm run verify` (`typecheck`, `lint`, `format:check`, `test`, `build`) pass 100%.
