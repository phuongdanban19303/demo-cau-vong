# User Stories: Lộ trình Có sẵn Theo Nghiên cứu, Khung giờ Chi tiết & Lọc Tuần/Tháng

- **Trạng thái**: Linked to Spec
- **Ngày tạo**: 2026-12-02
- **Spec liên quan**: [lo-trinh-co-san-nghien-cuu-va-loc-tuan-thang.md](../02-Specs/lo-trinh-co-san-nghien-cuu-va-loc-tuan-thang.md)
- **Tài liệu nguồn**: `docs/nghiên cứu.docx`

---

## 1. Chân dung người dùng (Persona)

- **Vai trò chính**: Cha mẹ / người đồng hành cùng trẻ tự kỷ tại nhà (3–8 phút mỗi phiên, dùng trên điện thoại).
- **Bối cảnh & Nhu cầu cốt lõi**: Cha mẹ cần kho video/bài giảng phủ đủ cả 4 nhóm vấn đề thực tế trong nghiên cứu (kén ăn/táo bón, giấc ngủ/cảm xúc, ồn ào/mạnh tay, tự làm đau), điền được **giờ rảnh cụ thể** (`Sáng`, `Trưa`, `Chiều`, `Tối` kèm giờ bắt đầu–kết thúc), **chọn lộ trình có sẵn** do hệ thống gợi ý theo vấn đề của con thay vì tự tạo rối rắm, xem lịch theo **Tuần / Tháng**, và chỉ **Chỉnh thời gian** hoặc **Xóa** bài cho gọn nhẹ.

---

## 2. Danh sách User Stories

### US-01: Kho video & vấn đề đầy đủ theo `nghiên cứu.docx`

- **Là một** cha mẹ đang tìm hiểu cách hỗ trợ con,
- **Tôi muốn** thấy đầy đủ tất cả các nhóm vấn đề trong nghiên cứu (bao gồm **Hành vi Ồn ào & Mạnh tay**, **Hành vi Tự làm đau**, cùng **Ăn uống & Tiêu hóa**, **Giấc ngủ & Cảm xúc**, **Giao tiếp**, **Lặp lại**, **Giác quan**) kèm bộ video hướng dẫn & bài test 2 câu cho từng video,
- **Để** hiểu đúng bản chất giác quan/y tế và áp dụng biện pháp an toàn ngay tại nhà.
- **Điều kiện hoàn thành (DoD)**:
  - Có đủ 7 miền vấn đề với bộ lọc trên màn hình `Học liệu`.
  - Đạt đủ 22 video bài giảng (mỗi video có kịch bản 2D + 2 câu quiz).

### US-02: Nhập khung giờ rảnh cụ thể (Sáng / Trưa / Chiều / Tối)

- **Là một** phụ huynh bận rộn,
- **Tôi muốn** chọn buổi rảnh (`Sáng`, `Trưa`, `Chiều`, `Tối`) và điền **giờ bắt đầu – giờ kết thúc** cụ thể cho từng buổi,
- **Để** các bài hẹn giờ chơi cùng con nằm đúng khoảng thời gian gia đình có mặt.

### US-03: Chọn Lộ trình Có sẵn theo vấn đề của con (Không tự tạo)

- **Là một** phụ huynh không có chuyên môn trị liệu,
- **Tôi muốn** hệ thống tự đề xuất danh sách **Lộ trình có sẵn (4 tuần)** dựa trên các vấn đề tôi khảo sát ở con, và bỏ hoàn toàn nút `+ Thêm buổi tập` / `+ Tạo bài riêng` / `Tùy chỉnh & thêm lịch`,
- **Để** không bị quá tải hay tạo lịch sai phương pháp; trong `Lịch tập` tôi chỉ cần **Chỉnh thời gian** hoặc **Xóa** bài không phù hợp.

### US-04: Bộ lọc theo Tuần và Tháng

- **Là một** phụ huynh theo dõi hành trình 4 tuần của con,
- **Tôi muốn** chuyển nhanh bộ lọc **Theo tuần** (`Tuần 1`–`Tuần 4` + từng ngày hoặc cả tuần) và **Theo tháng** ngay tại `Lịch tập`, cũng như lọc **Tuần / Tháng** tại `Tiến bộ`,
- **Để** nhìn rõ bức tranh luyện tập ngắn hạn trong tuần và dài hơi cả tháng.
