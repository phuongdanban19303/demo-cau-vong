# Spec: Tối ưu trang Tiến bộ gọn rõ và chế độ Xem minh họa 4 tuần có nút Quay lại tiến độ thật

## 1. Bối cảnh & Vấn đề

- Khi bấm `Xem minh họa 4 tuần` trong trang `Tiến bộ` ([ProgressView.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/progress/components/ProgressView.tsx)), dữ liệu mẫu bị ghi thẳng vào `activityLogs` và `behaviorObservations` thật của bé và không có nút quay lại theo dõi tiến độ thật.
- Bố cục trang `Tiến bộ` nhiều chữ mô tả thừa, thẻ tuần/giai đoạn quá cao và form `Ghi nhận quan sát mới` xổ xuống inline thay vì mở bottom-sheet modal.

## 2. Yêu cầu cải tiến

1. **Chế độ Xem minh họa 4 tuần an toàn, đảo chiều được**:
   - Bấm `Xem minh họa 4 tuần` chỉ bật chế độ xem trước cục bộ cho phần `Thay đổi qua các tuần & giai đoạn` (không ghi đè/làm bẩn KPI thật, Nhật ký, Mục tiêu hay Quan sát thật; đồng thời lọc sạch dữ liệu demo cũ nếu từng lưu).
   - Khi đang ở chế độ mẫu, hiển thị rõ nhãn trạng thái `Đang xem mẫu 4 tuần` và nút **`Quay lại tiến độ thật`** để thoát về dữ liệu thật ngay lập tức.
2. **Gọn, rõ ràng, ít chữ hơn trên `Tiến bộ`**:
   - Rút gọn tiêu đề, bỏ câu phụ dài dòng, thu gọn lưới KPI 2x2 và làm gọn từng hàng tuần/giai đoạn.
   - Đưa form `Ghi nhận quan sát mới` vào bottom-sheet `<Modal variant="sheet">` (kéo xuống để đóng).

## 3. Tiêu chí nghiệm thu

- Có nút `Quay lại tiến độ thật` khi xem mẫu 4 tuần; dữ liệu thật không bị sai lệch sau khi bật/tắt mẫu 4 tuần.
- `typecheck`, `lint`, `format:check`, các test liên quan và `build` pass 100%.
