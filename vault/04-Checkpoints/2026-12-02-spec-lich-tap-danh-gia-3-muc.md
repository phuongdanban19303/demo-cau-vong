# Checkpoint: 2026-12-02 — Hoàn tất `/spec` Tối ưu Lịch tập (Hẹn giờ vs Linh hoạt), Khảo sát Biểu hiện & Đánh giá 3 Mức độ

- **User Stories**: [toi-uu-lich-tap-khao-sat-danh-gia-3-muc.md](../06-User-Stories/toi-uu-lich-tap-khao-sat-danh-gia-3-muc.md)
- **Spec**: [toi-uu-lich-tap-khao-sat-danh-gia-3-muc.md](../02-Specs/toi-uu-lich-tap-khao-sat-danh-gia-3-muc.md) (`Draft`)

## Đã hoàn thành

- Viết xong User Story & Spec dựa trên yêu cầu thực tế và ảnh giao diện mobile 375×667px từ người dùng:
  1. Thiết lập luyện tập 2 bước gọn sau khi học video: Bước 1 khảo sát các biểu hiện con đang gặp (đủ 5 nhóm vấn đề), Bước 2 chọn khung giờ rảnh cho riêng việc hẹn giờ cùng con.
  2. Tách rõ **Việc hẹn giờ cùng con** (`scheduled`) và **Việc linh hoạt trong ngày** (`flexible`, VD: bữa ăn, góc yên tĩnh) + dọn sạch thanh gói/tuần/giai đoạn rối mắt trên `Lịch tập`.
  3. Rút gọn đánh giá hiệu quả chỉ còn **3 mức độ** (`Còn khó / Chưa hợp tác`, `Làm cùng bố mẹ`, `Con chủ động tốt`) và phân tích `Tiến bộ` đi thẳng từ các biểu hiện đã chọn.

## Bước tiếp theo

- Chờ người dùng duyệt Spec để chuyển sang `/plan` & `/build` theo TDD.
