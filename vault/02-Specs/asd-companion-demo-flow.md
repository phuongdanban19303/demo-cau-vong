# Spec: Luồng Demo Tổng Thể — Nền tảng Đồng hành Can thiệp Trẻ Phổ Tự kỷ (App Cầu Vồng)

- **Trạng thái**: Implemented (v2 — Web App, Thời khóa biểu & Biểu đồ trực quan)
- **Ngày tạo**: 2026-11-27
- **Phạm vi**: Front-End Demo (ReactJS + TypeScript + Vite, sử dụng mock data có cấu trúc để trình diễn trọn vẹn luồng nghiệp vụ)

---

## 1. Mục tiêu & Ngữ cảnh

Xây dựng phiên bản **Front-End Demo** hoàn chỉnh luồng trải nghiệm dành cho **Phụ huynh** đồng hành cùng trẻ có dấu hiệu/rối loạn phổ tự kỷ (ASD), giúp người xem demo (nhà đầu tư, chuyên gia, phụ huynh) thấy rõ **vấn đề → giải pháp/học liệu → lộ trình rèn luyện → đánh giá hiệu quả cải thiện**.

### Ranh giới chuyên môn & Đạo đức (Theo Báo cáo tổng thể & `AGENTS.md`)

- Ứng dụng đóng vai trò **công cụ giáo dục & hỗ trợ can thiệp tại nhà**, **không** chẩn đoán y khoa, **không** kê đơn thuốc, **không** tuyên bố chữa khỏi tự kỷ.
- Áp dụng cơ chế khích lệ tích cực (**Token Economy** chỉ tích sao, **tuyệt đối không trừ sao phạt**).
- Dữ liệu demo chạy hoàn toàn trên client (local state / `localStorage` để giữ trạng thái tương tác khi demo, kèm nút Reset Demo).

---

## 2. Năm Nhóm Vấn đề Cốt lõi (5 Core Problem Domains)

Hệ thống quản lý danh mục 5 nhóm biểu hiện thực tế mà phụ huynh thường gặp ở trẻ:

| Mã              | Nhóm vấn đề                               | Biểu hiện nhận diện (Cờ đỏ / Hành vi điển hình)                                                                                                               | Hướng giải pháp trọng tâm                                                                                           |
| :-------------- | :---------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------ |
| `communication` | **Hạn chế giao tiếp & tương tác xã hội**  | Gọi tên ít phản hồi, né tránh giao tiếp mắt, chậm nói hoặc hay nhại lời, ít dùng cử chỉ (chỉ tay, vẫy tay), khó chia sẻ cảm xúc, thường chơi một mình.        | Can thiệp tự nhiên (NDBIs/ESDM), khoảng dừng 1–3s, Quick-AAC/PECS cơ bản, trò chơi luân phiên 1-1.                  |
| `repetitive`    | **Hành vi lặp lại & cứng nhắc thói quen** | Động tác định hình (vẫy tay, xoay tròn, nhón chân), chơi rập khuôn (xếp hàng dài, xoay bánh xe), bám chặt lịch trình cũ, phản ứng dữ dội khi có thay đổi nhỏ. | Lịch trình trực quan (TEACCH), Đồng hồ đếm ngược (Visual Timer 5p/1p), Truyện xã hội chuẩn bị trước khi đổi lịch.   |
| `sensory`       | **Rối loạn xử lý giác quan**              | Quá nhạy cảm (bịt tai vì tiếng ồn bình thường, khó chịu mác/vải quần áo) hoặc kém nhạy cảm (ít cảm giác đau, thích nhìn chằm chằm ánh đèn, quạt quay).        | Sensory Diet (bài tập điều hòa giác quan tại nhà), thiết kế Góc yên tĩnh (Calm Corner), giảm kích thích môi trường. |
| `feeding-gi`    | **Vấn đề ăn uống & tiêu hóa**             | Kén ăn chọn lọc cực độ (theo kết cấu, màu sắc, mùi vị); hay gặp táo bón mạn tính, đầy hơi, đau bụng, trào ngược nhưng khó nói ra → cáu gắt hoặc tỳ bụng.      | Nhật ký Tiêu hóa (thang Bristol) & Kén ăn, Cờ đỏ Y khoa khuyến nghị khám tiêu hóa, làm quen thức ăn từng bước nhỏ.  |
| `emotion-sleep` | **Bất ổn tâm lý, cảm xúc & giấc ngủ**     | Dễ lo âu khi đổi môi trường, khó kiểm soát cảm xúc dẫn đến cơn bùng nổ (Meltdown) hoặc thu mình (Shutdown), khó vào giấc hoặc hay thức giấc giữa đêm.         | Quy trình hạ nhiệt Meltdown SOS 4 bước, nhật ký tiền đề A-B-C đơn giản, thiết lập vệ sinh giấc ngủ cố định.         |

---

## 3. Luồng Trải nghiệm Người dùng (4 Giai đoạn Khép kín)

### Giai đoạn 1: Chọn Vấn đề & Đánh giá Ban đầu (`/problems` hoặc Step 1)

- Hiển thị trực quan **5 thẻ nhóm vấn đề** kèm danh sách biểu hiện cụ thể để phụ huynh đối chiếu.
- Phụ huynh có thể:
  - Tick chọn **1 hoặc nhiều vấn đề** con đang gặp (và mức độ quan sát ban đầu: _Nhẹ / Trung bình / Cần ưu tiên_).
  - Bấm **"Xem Giải pháp & Học liệu"** để chuyển sang Giai đoạn 2.
- Hiển thị thanh thông báo ranh giới chuyên môn (Disclaimer) rõ ràng, nhẹ nhàng.

### Giai đoạn 2: Giải pháp & Kho Học liệu Hỗ trợ (Step 2)

- Lọc và hiển thị **Giải pháp tương ứng** cho các vấn đề phụ huynh đã chọn ở Bước 1 (có bộ lọc nhanh theo từng vấn đề).
- Mỗi vấn đề gồm **2–3 học liệu chuyên sâu** (tổng 10–12 học liệu), mỗi học liệu đi kèm **3 định dạng trực quan**:
  1. **Video hướng dẫn ngắn (Interactive Video Preview 2 phút)**: Có nút Play/Pause mô phỏng, thanh tiến độ và **mốc thời gian (Chapters)**.
  2. **Hướng dẫn từng bước & Bảng Nên làm / Cần tránh**: Các bước ngắn gọn, súc tích, dễ áp dụng tại nhà.
  3. **Hình ảnh / Thẻ trực quan (Visual Cards)**: Thẻ minh họa có icon lớn và câu lệnh ngắn 2–3 từ cho trẻ.
- Phụ huynh có thể xem chi tiết học liệu (modal), đánh dấu _"Đã xem"_, và bấm **"Tạo Lộ trình Đồng hành"**.

### Giai đoạn 3: Lộ trình Đồng hành dạng Thời khóa biểu (Step 3)

- Phụ huynh chọn **Thời lượng lộ trình**:
  - **1 Tuần (7 ngày)** — Làm quen & thiết lập nhịp sinh hoạt nền
  - **1 Tháng (4 tuần)** — Hình thành thói quen & phản xạ tương tác
  - **2 Tháng (8 tuần)** — Củng cố kỹ năng & mở rộng bối cảnh
- Giao diện hiển thị dạng **Thời khóa biểu tuần (`Thứ 2` → `Chủ Nhật`)** chia theo **3 khung giờ (`Sáng` / `Chiều` / `Tối`)**:
  - Các cột ngày trong tuần có độ rộng cân đối (`table-layout: fixed`), phân bổ hoạt động đều trong tuần.
  - Có bộ chuyển tuần (`Tuần 1`, `Tuần 2`...) tương ứng với gói 1 tuần / 1 tháng / 2 tháng.
  - Mỗi ô thời khóa biểu là 1 thẻ gọn gồm: icon vấn đề, tên bài tập ngắn, thời lượng (10–15p), nút xem hướng dẫn/chi tiết khi nhấn vào thẻ, và nút tick **"Hoàn thành"**.
  - **Liên kết Học liệu hỗ trợ**: Khi phụ huynh nhấn vào một nhiệm vụ trên thời khóa biểu, mở modal **Chi tiết nhiệm vụ & Cách thực hiện** kéo thẳng học liệu từ Bước 2 (Video mô phỏng, các bước thực hành, Nên làm/Cần tránh, Thẻ trực quan) kèm nút đánh dấu hoàn thành ngay trong modal.
  - **Token Economy**: Mỗi bài hoàn thành cộng **+1 Sao** (tuyệt đối không trừ sao).
  - Nút **"SOS Hạ nhiệt Meltdown (4 bước)"** truy cập nhanh trên thanh công cụ.

### Giai đoạn 4: Đánh giá Tiến bộ bằng Biểu đồ & Báo cáo Tổng quan (Step 4)

- **Theo dõi theo chu kỳ**: Bộ lọc chuyển đổi **Tuần / Tháng / Năm** với:
  - **KPI Cards có Icon & Con số nổi bật**: Tỷ lệ duy trì (%), Số phiên đồng hành, Tăng tương tác (+%), Giảm Meltdown (-%), Tổng sao tích lũy.
  - **Biểu đồ Xu hướng (SVG Trend Chart)**: Đường biểu diễn song song mức tăng kỹ năng tương tác và mức giảm hành vi thách thức qua các mốc (T2–CN / Tuần 1–4 / T1–T12).
  - **Biểu đồ So sánh Trước vs. Sau (SVG Grouped Bar Chart)**: So sánh điểm từng nhóm vấn đề đã chọn kèm con số % cải thiện rõ ràng.
- **Đánh giá Tổng quan Kết thúc Lộ trình**:
  - Nhận xét trực quan ngắn gọn (badge + con số + điểm nổi bật) về **tác dụng cho trẻ**, **lợi ích cho phụ huynh**, và **gợi ý chặng tiếp theo**.

---

## 4. Tiêu chí Nghiệm thu (Acceptance Criteria / TDD Cases)

### AC-1: Nhận diện Vấn đề

- **Given** người dùng mở ứng dụng lần đầu, **When** xem màn hình Bước 1, **Then** hiển thị đủ 5 nhóm vấn đề kèm icon, chip triệu chứng ngắn gọn và thông báo ranh giới y khoa.
- **Given** người dùng chưa chọn vấn đề nào, **When** bấm nút chuyển sang Bước 2, **Then** hệ thống hiển thị nhắc nhở chọn ít nhất 1 vấn đề (không cho chuyển tiếp rỗng).

### AC-2: Giải pháp & Học liệu

- **Given** người dùng đã chọn 1 hoặc nhiều vấn đề, **When** sang Bước 2, **Then** hiển thị danh sách học liệu mở rộng (ít nhất 2 học liệu cho mỗi vấn đề) và bộ lọc theo vấn đề.
- **Given** người dùng mở chi tiết 1 học liệu, **When** xem modal, **Then** thấy nút Play/Pause mô phỏng video + các mốc Chapters, quy trình + mục Nên làm/Cần tránh, và thẻ trực quan.

### AC-3: Lộ trình Thời khóa biểu & Thực hành

- **Given** người dùng ở Bước 3, **When** xem lộ trình, **Then** hiển thị bảng **Thời khóa biểu theo Thứ 2 – Chủ Nhật và khung giờ Sáng / Chiều / Tối**, cùng bộ chọn gói **1 tuần / 1 tháng / 2 tháng**.
- **Given** người dùng tick hoàn thành 1 ô bài tập trên thời khóa biểu, **When** cập nhật trạng thái, **Then** tiến độ tăng lên và bộ đếm Sao tăng thêm (không bao giờ giảm).

### AC-4: Đánh giá Tiến bộ (Biểu đồ & Con số)

- **Given** người dùng ở Bước 4, **When** chuyển đổi bộ lọc **Tuần / Tháng / Năm**, **Then** các KPI con số và **Biểu đồ Xu hướng SVG** cập nhật tương ứng theo khung thời gian.
- **Given** người dùng xem mục Tổng kết Lộ trình, **When** kiểm tra **Biểu đồ So sánh Trước vs. Sau**, **Then** hiển thị trực quan cột điểm Trước/Sau, mức tăng trưởng (`+... điểm`) và nhận xét lợi ích tổng thể.

---

## 5. Thiết kế Kiến trúc Front-End (Feature-Based)

Áp dụng đúng chuẩn `AGENTS.md`:

- `src/features/assessment/` — Bước 1: Danh mục 5 vấn đề, chọn biểu hiện & mức độ ưu tiên.
- `src/features/solutions/` — Bước 2: Kho giải pháp & học liệu đa phương tiện (Video/Text/Visual).
- `src/features/roadmap/` — Bước 3: Trình tạo lộ trình (1 tuần / 1 tháng / 2 tháng), checklist hằng ngày, Token Economy & SOS Meltdown modal.
- `src/features/progress/` — Bước 4: Dashboard đánh giá theo Tuần/Tháng/Năm & Báo cáo Tổng kết Lộ trình.
- `src/features/demo-shell/` — Thanh điều hướng 4 bước (Stepper), quản lý state tổng thể phiên demo (`localStorage` + nút Reset/Simulate Data).
- `src/components/ui/` — Shared UI (`Button`, `Card`, `Badge`, `Modal`, `Tabs`, `ProgressBar`).
