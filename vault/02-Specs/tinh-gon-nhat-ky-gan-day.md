# Spec: Tinh gọn Nhật ký gần đây (`ProgressView`)

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-04
- **User Story**: [tinh-gon-nhat-ky-gan-day.md](../06-User-Stories/tinh-gon-nhat-ky-gan-day.md)

## 1. Mục tiêu & Ngữ cảnh

Tinh gọn khối `Nhật ký gần đây` trong `src/features/progress/components/ProgressView.tsx` để giảm chiều cao chiếm dụng trên mobile và tăng tốc độ đọc lướt cho phụ huynh.

## 2. Yêu cầu chức năng (Functional Requirements)

1. **Bố cục danh sách mảnh (Compact Divided List)**:
   - Thay thế các thẻ viền rời rạc (`.progress-simple-log` dạng card lồng card) bằng danh sách ngăn cách bằng đường kẻ mảnh (`1px solid #eef2f6`) và padding nhỏ gọn.
   - Hàng 1: Tên hoạt động + thời gian ngắn (`HH:mm · dd/MM` qua `formatCompactLogTimestamp`) + nút `Sửa` kích thước gọn (`.progress-log-edit-btn`).
   - Hàng 2: Huy hiệu 3 mức độ (`Con chủ động tốt` / `Làm cùng bố mẹ` / `Còn khó / Chưa hợp tác`) đặt cùng dòng với mô tả tóm tắt hoặc ghi chú ngắn.
2. **Loại bỏ lặp nội dung**:
   - Không lặp lại `summaryLine` nếu trùng nhãn mức độ (`meta.label`).
   - Không hiển thị trùng `note` nếu `summaryLine` đã chứa nội dung `note`.
   - Giữ nguyên `stepSummaries` khi hoạt động có đánh giá từng bước (dạng badge thu gọn).
3. **Thu gọn mặc định & Xem thêm**:
   - Mặc định hiển thị tối đa `3` buổi mới nhất (`DEFAULT_VISIBLE_LOG_COUNT = 3`).
   - Nếu `sortedLogs.length > 3` (giới hạn tối đa `COMPACT_LOG_LIMIT = 8`), hiển thị nút `Xem thêm (X buổi)` (`aria-expanded={showAllLogs}`) để mở rộng lên tối đa 8 buổi, và nút `Thu gọn` khi đang mở.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] Khi có `<= 3` buổi, toàn bộ buổi hiển thị ngay và không hiện nút `Xem thêm`.
- [ ] Khi có `5` buổi, mặc định chỉ hiển thị `3` buổi mới nhất kèm nút `Xem thêm (2 buổi)`; bấm vào sẽ hiện đủ `5` buổi và nút chuyển thành `Thu gọn`.
- [ ] Không lặp lại văn bản `note` khi `summaryText` đã bao gồm nội dung `note` đó.
- [ ] Giữ nguyên bộ lọc `Tất cả` / `Theo tuần` / `Theo tháng`, luồng `Sửa mức đánh giá`, `summaryText`, và `stepSummaries`.
