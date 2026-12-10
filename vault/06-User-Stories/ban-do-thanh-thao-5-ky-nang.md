# User Stories — Tính năng 3/3: Bản đồ thành thạo 5 kỹ năng & Đánh giá lại 4 tuần

- **Ngày tạo:** 2026-12-10
- **Trạng thái:** Approved
- **Liên kết Spec:** [[02-Specs/ban-do-thanh-thao-5-ky-nang]]
- **Liên kết Plan:** [[05-Plans/plan-ban-do-thanh-thao-5-ky-nang]]

---

## US-01: Phụ huynh nhìn thấy bức tranh thành thạo 5 nhóm kỹ năng cốt lõi của con

- **Là** phụ huynh đồng hành cùng con hằng ngày,
- **Tôi muốn** xem **Bản đồ thành thạo 5 kỹ năng** (_Giao tiếp & Nhu cầu_, _Giác quan & Điều hòa_, _Tự lập & Sinh hoạt_, _Tương tác & Chơi luân phiên_, _Nề nếp & Giấc ngủ_) bằng vòng tròn tiến độ dịu mắt ngay trong tab **Lịch học → Tiến bộ**,
- **Để** thấy rõ con đang vững dần ở kỹ năng nào và kỹ năng nào cần thêm sự đồng hành nhẹ nhàng, thay vì bị áp lực bởi điểm số thi cử.

### Tiêu chí chấp nhận

1. Hiển thị 5 vòng tròn tiến độ (SVG Donut pastel) kèm mức độ tích cực (_Chưa có dữ liệu_ / _Mới làm quen_ / _Đang luyện đều_ / _Vững hơn rõ_) và số liệu thật từ nhật ký tập, ghi nhanh hằng ngày và truyện xã hội đã đọc.
2. Không sử dụng ngôn từ phán xét hay nhãn tiêu cực (_yếu_, _kém_, _trượt_).
3. Khi chạm vào từng kỹ năng (hoặc xem trên thẻ), phụ huynh thấy minh chứng ngắn và 1 gợi ý thực hành tiếp theo súc tích (`<= 12` từ).

---

## US-02: Nhắc mốc Đánh giá lại sau 4 tuần đồng hành

- **Là** phụ huynh theo dõi lộ trình 4 tuần của con,
- **Tôi muốn** thấy thanh chu kỳ 4 tuần (28 ngày) kể từ ngày bắt đầu lộ trình và nút **Đánh giá lại 4 tuần** khi đến hạn (hoặc cập nhật sớm khi cần),
- **Để** điều chỉnh kịp thời hồ sơ năng lực và lịch tập phù hợp với bước tiến mới của con.

### Tiêu chí chấp nhận

1. Tự động tính số ngày đồng hành từ `roadmapStartDate` trên chu kỳ 28 ngày (`Tuần 1` → `Tuần 4`).
2. Trước ngày thứ 28: hiển thị số ngày còn lại kèm nút phụ `Cập nhật hồ sơ`.
3. Từ ngày thứ 28 trở đi: nổi bật trạng thái **Đã tròn 4 tuần đồng hành!** kèm nút chính **`Đánh giá lại 4 tuần`** mở thẳng màn hình cập nhật hồ sơ (`onReassess`).
