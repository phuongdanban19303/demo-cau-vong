# Spec: Gộp Mục tiêu & sở thích và Đổi mục tiêu thành 1 khối thống nhất, cân đối

## 1. Bối cảnh & Vấn đề

- Trên thẻ `Hồ sơ` của trang `Lịch tập` ([RoadmapView.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/roadmap/components/RoadmapView.tsx)), nút `Mục tiêu & sở thích (n)` bị rớt số `(n)` xuống dòng, và nằm cạnh nút `Đổi mục tiêu` gây trùng lặp ngữ nghĩa.
- Trong modal `Chọn mục tiêu ưu tiên`, các dòng mục tiêu bị ép ngang với 2 nút bên phải làm chữ tụt nhiều dòng và nút xếp chồng lệch hàng.

## 2. Yêu cầu cải tiến

1. **Gộp chung thành 1 điểm vào & 1 bottom-sheet modal duy nhất**:
   - Thẻ `Hồ sơ` chỉ còn 1 nút `Mục tiêu & sở thích (n)` (hiển thị 1 dòng cân đối, `white-space: nowrap`, không rớt dòng) và 1 nút `Gợi ý lại lịch`.
   - Mở bottom-sheet modal `Mục tiêu & sở thích` chứa đầy đủ:
     - Ô nhập `Sở thích / đồ quen của bé` (`ImeInput`).
     - Danh sách mục tiêu sắp xếp theo thứ tự rõ ràng (`Ưu tiên #1`, `Ưu tiên #2`, `Theo dõi`, `Chưa chọn`).
     - Nút `Đánh giá lại` và `Áp dụng lịch`.
2. **Tối ưu bố cục thẻ mục tiêu trong modal không tụt dòng**:
   - Mỗi thẻ mục tiêu tách 2 hàng rõ ràng: hàng trên là tên mục tiêu + badge trạng thái (`Ưu tiên #1/2` / `Theo dõi`); hàng dưới là cụm nút thao tác ngang gọn gàng (`Đưa lên ưu tiên` | `Bỏ chọn` / `Thêm theo dõi`) với `white-space: nowrap`.

## 3. Tiêu chí nghiệm thu

- Không còn nút `Đổi mục tiêu` tách rời trong thẻ Hồ sơ.
- Không có chữ `(n)` hay nhãn nút bị rớt dòng bất thường trên mobile.
- `typecheck`, `lint`, `format:check`, unit tests và `build` pass 100%.
