# Spec: Gộp 3 khối điều khiển Lịch tập vào 1 nút mở Bottom-Sheet Modal gọn gàng

## 1. Bối cảnh & Vấn đề

- Trang `Lịch tập` ([RoadmapView.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/roadmap/components/RoadmapView.tsx)) hiện hiển thị sẵn 3 khối điều khiển (`Hồ sơ`, `Lộ trình & nhịp tuần`, `Thêm & thao tác nhanh`) chiếm trọn chiều cao màn hình đầu tiên, đẩy lịch tập xuống dưới.
- Một số nút trong 2 cột bị rớt dòng (`Hoàn thành mẫu tuần \n 1`, `Chuyển việc Bây giờ → \n Tiếp theo`).

## 2. Yêu cầu cải tiến

1. **Gom cả 3 khối vào 1 nút duy nhất trên màn hình `Lịch tập`**:
   - Trên màn hình chính `Lịch tập`, ngay dưới tiêu đề chỉ hiển thị 1 thanh tóm tắt gọn (Tuần hiện tại, tiến độ, giai đoạn) kèm **1 nút duy nhất `Tùy chỉnh & thêm lịch`**.
   - Ngay bên dưới là toàn bộ phần **Lịch tuần / Theo ngày** hiển thị trực tiếp, không cần cuộn dài.
2. **Modal trượt từ dưới lên (`variant="sheet"`) chứa đủ 3 khối rõ ràng, không chồng chéo, không tụt dòng**:
   - Bấm `Tùy chỉnh & thêm lịch` mở bottom-sheet modal chứa 3 khối tách biệt rõ: `Hồ sơ`, `Lộ trình & nhịp tuần`, `Thêm & thao tác nhanh`.
   - Khi bấm các thao tác mở modal con (`Mục tiêu & sở thích`, `Thêm buổi tập`, `Tạo bài riêng`, `Xem 3 nếp`, `Chuyển việc Bây giờ → Tiếp theo`), tự động đóng modal điều khiển trước khi mở modal con để tuyệt đối không chồng chéo modal.
   - Các nút dài (`Hoàn thành mẫu tuần`, `Chuyển việc Bây giờ → Tiếp theo`, `Mục tiêu & sở thích`, `Gợi ý lại lịch`) hiển thị 1 hàng full-width với `white-space: nowrap` để không bao giờ bị tụt chữ.

## 3. Tiêu chí nghiệm thu

- 3 khối điều khiển không hiển thị chiếm màn hình chính mặc định; mở ra đầy đủ khi bấm `Tùy chỉnh & thêm lịch`.
- Không có 2 modal chồng lên nhau cùng lúc và không có nút bị tụt dòng.
- `typecheck`, `lint`, `format:check`, unit tests và `build` pass 100%.
