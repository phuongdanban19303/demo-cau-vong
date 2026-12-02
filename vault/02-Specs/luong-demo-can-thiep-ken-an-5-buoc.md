# Spec: Luồng Demo Can thiệp Kén ăn & Đánh giá Hiệu quả 3 Cấp cho Phụ huynh Lần đầu

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-01
- **Tài liệu nguồn**: `docs/nghiên cứu.docx` (Mục 1: _Kén ăn cực độ & Mối liên hệ với táo bón_)
- **Phạm vi**: Tích hợp trọn vẹn luồng mẫu chuyên sâu 5 bước về **Kén ăn theo màu trắng/be & từ chối rau củ** vào bản Demo App Cầu Vồng (bảo toàn dữ liệu gia đình, Góc của con và ví sao khích lệ).

---

## 1. Mục tiêu & Ngữ cảnh

Xây dựng luồng demo khép kín, trực quan cho phụ huynh lần đầu:
**1. Vấn đề của con** → **2. Học liệu & Video** → **3. Kiểm tra hiểu biết (Pass ≥ 4/5)** → **4. Lộ trình & Đánh giá bữa ăn 3 cấp** (`Con chưa ăn` / `Con đã ăn` / `Con thích ăn`) → **5. Phân tích hiệu quả** theo **Ngày / Tuần / Tháng / Năm**.

### Nguyên tắc chuyên môn

- Dựa trên cơ sở khoa học: ~70,4% trẻ tự kỷ có hành vi ăn uống chọn lọc, ~92% thiên về nhóm tinh bột/màu be trắng (_Beige Diet_), nguy cơ táo bón cao gấp 3,9 lần.
- Áp dụng **SOS Approach to Feeding (6 nấc)**, **Food Chaining** (đổi mỗi lần 1 đặc tính), **Khay 80/20 + bát không cảm ơn**, **Tư thế 90–90–90**, tắt màn hình khi ăn và theo dõi **Thang phân Bristol**.
- Không ép ăn, không trừ sao phạt; chọn `Con chưa ăn` vẫn tính 1 lượt tiếp xúc tích cực (nguyên tắc 10–15 lần tiếp xúc) và cộng `+1 sao khích lệ`.
- Nêu rõ ranh giới hỗ trợ giáo dục tại nhà & cờ đỏ y khoa (ăn < 10–15 món, bỏ hẳn 1 nhóm chất, sụt cân, nôn ói, táo bón > 2 tuần).

---

## 2. Tiêu chí nghiệm thu (AC-1 → AC-7)

- **AC-1**: Nhận diện 5 biểu hiện kén ăn, nút chọn nhanh ví dụ _"Chọn nhanh ví dụ: Bé chỉ ăn cơm/mì, kén rau"_, thẻ giải thích giác quan + ranh giới y khoa, chặn sang Bước 2 nếu chưa chọn biểu hiện nào.
- **AC-2**: Bộ 3 học liệu (_SOS 6 nấc & Khay 80/20_, _Food Chaining_, _90–90–90 & Thang Bristol_) có video mô phỏng ~2 phút (Phát/Tạm dừng, thanh tiến độ, mốc chương, thuyết minh tiếng Việt), các bước 1–2–3–4, bảng Nên làm/Cần tránh, thẻ hình trực quan cho bé, tự động đánh dấu `Đã xem X/3`.
- **AC-3**: Bài test 5 câu trắc nghiệm tình huống; đạt `≥ 4/5` mới mở khóa Bước 4; `< 4/5` giữ khóa Bước 4, giải thích câu sai + mở lại học liệu tương ứng + làm lại không giới hạn; có nút phụ _"Mở khóa nhanh (Chế độ Demo)"_ tách biệt rõ.
- **AC-4**: Lộ trình hỗ trợ 3 chế độ: chọn gói mẫu (`1 tuần` / `1 tháng` / `2 tháng`), chỉnh sửa trực tiếp (đổi thứ, buổi ăn `Sáng`/`Trưa`/`Tối`, tên món, phương pháp, thời lượng, xóa), và tự tạo hoạt động riêng (`+ Thêm hoạt động riêng`), lưu bền vững `localStorage`.
- **AC-5**: Bấm hoàn thành/đánh giá bữa ăn mở Form Đánh giá 3 Cấp (`Con chưa ăn` / `Con đã ăn` / `Con thích ăn`) + ngày đánh giá + ghi chú nhanh; lưu bản ghi theo ngày và cộng `+1 sao` (kể cả khi `Con chưa ăn`); có nút _"Tạo dữ liệu mẫu 14 ngày"_.
- **AC-6**: Bộ lọc 4 chu kỳ (`Theo Ngày` / `Theo Tuần` / `Theo Tháng` / `Theo Năm`), hiển thị Impact Metrics (% đúng lịch, % Đã ăn + Thích ăn + chênh lệch, % Thích ăn, tổng lượt tiếp xúc so với mốc 10–15 lần), biểu đồ phân bố 3 cấp + bảng hiệu quả theo phương pháp, và khối kết luận tự động (`Cải thiện rõ rệt` / `Đang tiến triển bước đầu` / `Chưa cải thiện rõ`) + 3 thẻ nhận xét.
- **AC-7**: Khi `localStorage` bị hỏng JSON hoặc trống, tự khôi phục mặc định an toàn không trắng màn hình.
