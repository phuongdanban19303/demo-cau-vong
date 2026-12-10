# User Stories: Dashboard Tuần này của Nhà mình, Nhiệm vụ nhỏ 5 phút & Nghỉ thở 1 phút

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-10
- **Spec liên quan**: [dashboard-tuan-va-nhiem-vu-nho.md](../02-Specs/dashboard-tuan-va-nhiem-vu-nho.md)
- **Tài liệu nguồn**: Đối chiếu VioEdu Smart Hub + bộ lọc cảm giác/tâm lý cho phụ huynh trẻ phổ tự kỷ (Cầu Vồng Ổn)

---

## 1. Chân dung người dùng (Persona)

- **Vai trò chính**: Bố mẹ / người chăm sóc trẻ phổ tự kỷ (2–8 tuổi) đang dùng **Cầu Vồng Ổn** hằng ngày.
- **Bối cảnh & Nhu cầu cốt lõi**:
  - Dữ liệu hiện nằm rải rác giữa _Ghi nhanh hôm nay_, _Lịch học_, _Góc Học Tập_ và _Tiến bộ_; bố mẹ cần nhìn một cái là biết tuần qua nhà mình đã nỗ lực tới đâu để thấy vững tâm.
  - Phụ huynh dễ áp lực khi thấy bảng điểm hoặc mục tiêu dài; cần những **nhiệm vụ nhỏ 5 phút** không phạt điểm, không mất chuỗi và có lối **nghỉ thở 1 phút** khi mệt.

---

## 2. Danh sách User Stories

### US-01: Xem Dashboard “Tuần này của nhà mình” theo dữ liệu thật

- **Là một** phụ huynh,
- **Tôi muốn** xem nhanh 4 chỉ số tổng quan trong 7 ngày gần nhất ngay trên Trang chủ (số buổi chơi/lịch tập, số ngày ghi nhanh, tỷ lệ/lượt con tự làm, nhịp giao tiếp & sinh hoạt êm),
- **Để** nhìn thấy nỗ lực thực tế của gia đình mà không phải mở nhiều màn hình.
- **Điều kiện hoàn thành (DoD)**:
  - 4 thẻ chỉ số tính hoàn toàn từ dữ liệu thật trong `FamilyState`, có trạng thái nhẹ nhàng khi chưa có dữ liệu (không bịa số).
  - Bấm vào thẻ phù hợp dẫn thẳng tới phần tương ứng (_Lịch học / Tiến bộ / Ghi nhanh_).

### US-02: Đánh dấu hoàn thành 3 “Nhiệm vụ nhỏ hôm nay (5 phút)”

- **Là một** phụ huynh bận rộn,
- **Tôi muốn** có tối đa 3 việc nhỏ dễ làm trong ngày (gồm tự động nhận diện từ _Ghi nhanh_ / _Hoạt động_ và tự đánh dấu),
- **Để** có động lực từng bước nhỏ và giữ trạng thái hoàn thành trong ngày ngay cả khi tải lại trang.
- **Điều kiện hoàn thành (DoD)**:
  - Tự động ghi nhận hoàn thành khi đã có ghi nhanh hoặc học/chơi trong ngày, đồng thời cho phép chạm bật/tắt linh hoạt.
  - Trạng thái theo ngày lưu bền vững trong `FamilyState` theo `localStorage` của từng tài khoản.
  - Hoàn thành 3/3 hiển thị lời khích lệ dịu pastel, tuyệt đối không phạt hay trừ sao khi bỏ dở.

### US-03: Mở góc “Nghỉ thở 1 phút” ngay trên Trang chủ

- **Là một** bố mẹ đang căng thẳng khi chăm con,
- **Tôi muốn** bấm 1 nút để hít thở nhịp 4-4-4 êm dịu trong 60 giây kèm lời ghi nhận nỗ lực thực tế trong tuần,
- **Để** lấy lại bình tĩnh trước khi tiếp tục đồng hành cùng con.
- **Điều kiện hoàn thành (DoD)**:
  - Nhịp thở êm (tự động tôn trọng `prefers-reduced-motion`).
  - Lời động viên chèn đúng số liệu thật trong tuần + tên của bé (nếu có).

---

## 3. Luồng trải nghiệm tổng quan

1. Mở **Trang chủ (`home`)** → ngay dưới khối **Ghi nhanh hôm nay** thấy thẻ **Tuần này của nhà mình**.
2. Xem 4 thẻ chỉ số định lượng dạng lưới `2×2` (Mobile) / `4 cột` (Desktop), tích chọn **Nhiệm vụ nhỏ hôm nay**, hoặc chạm **Nghỉ thở 1 phút** khi cần thư giãn.

---

## 4. Ràng buộc & Ghi chú UX

- Tuân thủ `AGENTS.md`: màu pastel dịu mắt, ít chữ (`<= 7` từ tiêu đề, `<= 12` từ mô tả), hỗ trợ `prefers-reduced-motion`, **không bảng xếp hạng / không thi đua / không phạt streak**, không tràn viền ở `390×844` và `1280×800`.
