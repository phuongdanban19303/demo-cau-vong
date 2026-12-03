# Checkpoint: 2026-12-02 — Hoàn tất `/spec` Luồng Đăng ký 2 trường → Kho Video & Test từng Video → Lộ trình

- **User Stories**: [dang-ky-nhanh-hoc-lieu-test-video-lo-trinh.md](../06-User-Stories/dang-ky-nhanh-hoc-lieu-test-video-lo-trinh.md)
- **Spec**: [dang-ky-nhanh-hoc-lieu-test-video-lo-trinh.md](../02-Specs/dang-ky-nhanh-hoc-lieu-test-video-lo-trinh.md) (`Draft`)

## Đã hoàn thành

- Chốt 3 lựa chọn UX với người dùng:
  1. Form đăng ký chỉ giữ `Tên gọi của con` + `Năm sinh`, cho phép bỏ trống để vào thử nhanh; bỏ hoàn toàn form khảo sát.
  2. Hiển thị toàn bộ 14 video/bài giảng cùng bộ lọc theo vấn đề; khi học/xem xong từng video sẽ mở bài test 2 câu riêng của video đó ngay bên dưới + theo dõi trạng thái đạt test trên từng thẻ.
  3. Bấm `Lên lộ trình rèn luyện` tự động sinh lịch tập trong `Lịch tập` từ các vấn đề/video đã lọc và học xong (cho phép sửa/bỏ bớt bài).
- Đã viết User Story (`US-01` → `US-04`) và Spec (`FR-1` → `FR-5`, `AC-1` → `AC-5`), cập nhật [00-Index.md](../00-Index.md).

## Bước tiếp theo

- Chờ người dùng duyệt Spec để chuyển sang `/plan` & `/build` (TDD Red → Green → Refactor).
