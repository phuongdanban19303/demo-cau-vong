# Spec: Ứng dụng trực tiếp Sở thích / đồ quen làm mồi khích lệ trên Hôm nay & Lịch tập

## 1. Bối cảnh & Vấn đề

- Ô nhập `Sở thích / đồ quen` trong modal `Mục tiêu & sở thích` ([RoadmapView.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/roadmap/components/RoadmapView.tsx)) trước đây chỉ lưu vào `childProfile.favoriteNote` mà không hiển thị ngay trên màn hình `Hôm nay`, thẻ bài `Lịch tập`, hay modal hướng dẫn buổi tập (chỉ áp dụng nếu phụ huynh nhớ bấm `Gợi ý lại lịch`).

## 2. Yêu cầu cải tiến

1. **Giải thích rõ công dụng ngay tại ô nhập**: Thêm dòng ghi chú ngắn `Tự động hiện làm gợi ý đồ khích lệ ngay trên Hôm nay & Lịch tập.` dưới ô `Sở thích / đồ quen`.
2. **Ứng dụng trực tiếp ngay lập tức (live, không cần tạo lại lịch)**:
   - **Trang `Hôm nay`** ([ParentTodayView.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/demo-shell/components/ParentTodayView.tsx)): Hiển thị dải gợi ý gọn **`Đồ khích lệ hôm nay: <sở thích>`** ngay trong khung `Bài hôm nay` (kèm ghi chú riêng của từng buổi nếu có).
   - **Trang `Lịch tập`** ([RoadmapView.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/roadmap/components/RoadmapView.tsx)):
     - Hiển thị tóm tắt `Sở thích: <sở thích>` trong khối Hồ sơ.
     - Trên mỗi thẻ buổi tập (chế độ `Theo ngày`), tự động hiện dòng `Khích lệ: <task.personalNote hoặc favoriteNote>`.
     - Trong modal chi tiết `Xem cách làm` (`selectedTask`), hiển thị ngay dòng **`Mồi khích lệ cho <tên bé>: <sở thích>`** bên dưới mục tiêu buổi tập để phụ huynh chuẩn bị đúng món/đồ chơi con thích trước khi bắt đầu.

## 3. Tiêu chí nghiệm thu

- Khi phụ huynh nhập sở thích (VD: `Xe buýt vàng, nho xanh`), gợi ý lập tức xuất hiện trên thẻ bài `Lịch tập`, modal `Xem cách làm`, và khung `Bài hôm nay` mà không cần bấm `Gợi ý lại lịch`.
- `typecheck`, `lint`, `format:check`, unit tests và `build` pass 100%.
