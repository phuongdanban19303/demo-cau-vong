# Spec: Cẩm nang phổ tự kỷ

- **Ngày tạo**: 2026-12-03 (Cập nhật 2026-12-07)
- **Trạng thái**: Implemented

## Nội dung và trải nghiệm

- Thẻ Hiểu đúng về phổ tự kỷ có một minh họa, một đoạn giới thiệu ngắn và nút Đọc cẩm nang. Banner liên quan vẫn cuộn đến thẻ này.
- Cẩm nang mở trong giao diện sách lật trang (`AutismFlipBookDialog`), có **7 chương ngắn**:
  1. Vì sao gọi là phổ?
  2. Dấu hiệu sớm của phổ tự kỷ
  3. Quan sát trước khi phản ứng
  4. Giao tiếp theo cách của con
  5. Đồng hành trong sinh hoạt
  6. Khi nào cần hỏi thêm?
  7. **Phương pháp giáo dục trẻ**: Tổng hợp 5 phương pháp can thiệp – giáo dục có căn cứ khoa học (`NDBIs & ESDM`, `ABA & PRT`, `PECS & AAC`, `TEACCH`, `Âm ngữ trị liệu & Hoạt động trị liệu SLP/OT`), kèm ví dụ phối hợp hằng ngày và trích dẫn nghiên cứu.
- Hỗ trợ lật trang bằng chạm, nút Trang trước / Trang sau, mục lục hoặc bàn phím (`ArrowLeft` / `ArrowRight` / `Escape`). Hỗ trợ điện thoại 320 px và desktop.
- Diễn giải và dẫn liên kết nguồn chính thức: Bộ Y tế (QĐ 1862/QĐ-BYT), OHSU, CDC, WHO, NICE CG170, đồng thuận NDBI (Schreibman & Dawson, 2015 — PubMed 25737021) và Báo cáo lâm sàng AAP (Hyman et al., 2020 — PubMed 31843857). Nội dung là tài liệu dành cho phụ huynh và không thay thế chẩn đoán y khoa.

## Tiêu chí nghiệm thu

- Trên Trang chủ, nội dung dài chỉ xuất hiện sau khi chọn Đọc cẩm nang. Hộp thoại hiển thị đủ 7 chương ngắn (tới `Trang 7/7`) và danh sách liên kết tài liệu nghiên cứu khoa học / PDF gốc.
- Chương 7 hiển thị đủ 5 nhóm phương pháp giáo dục được công nhận cùng nguồn trích dẫn khoa học tương ứng.
- Khi cẩm nang mở, popup cuối Trang chủ chờ cho tới khi bảng đóng.
