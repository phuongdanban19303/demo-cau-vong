# User Stories — Lộ trình Cây Học Tập 3D cho Góc Bố Mẹ

> **Feature:** `learning-path` (Lộ trình Cây Cầu Vồng 3D)
> **Ngày tạo:** 2026-12-10
> **Liên kết Spec:** [[02-Specs/lo-trinh-cay-hoc-tap-3d]]

---

## US-LP-01: Mở trang Lộ trình Cây Học Tập riêng biệt (Phương án B)

- **Với vai trò:** Phụ huynh đang sử dụng Góc Bố Mẹ.
- **Tôi muốn:** Bấm vào thẻ Lộ trình 3D trên **Trang chủ** hoặc nút lối vào trên **Góc Học Tập** để mở một **trang mới toàn màn hình** chỉ hiển thị bản đồ lộ trình học.
- **Để:** Có không gian thoáng, tập trung nhìn lộ trình học của bé mà không làm tăng số tab điều hướng dưới cùng (giữ nguyên 4 tab).
- **Tiêu chí chấp nhận:**
  - Giữ nguyên 4 tab điều hướng dưới cùng (`Trang chủ`, `Góc Học Tập`, `Lịch học`, `Cài đặt`).
  - Khi mở trang Lộ trình, thanh điều hướng dưới tạm ẩn, có nút quay lại rõ ràng về màn hình trước đó.

## US-LP-02: Tự động sắp xếp cụm & nhánh phù hợp với hồ sơ của bé

- **Với vai trò:** Phụ huynh đã (hoặc chưa) điền hồ sơ của bé.
- **Tôi muốn:** Các cụm kỹ năng và bài học trên cây được tự động sắp xếp từ 24 bài học hiện có (`UNIFIED_LESSONS`), đưa cụm bài bé cần nhất lên đầu.
- **Để:** Không phải tự tìm trong 24 bài xem nên dạy con bài nào trước.
- **Tiêu chí chấp nhận:**
  - Hệ thống tính điểm phù hợp theo độ tuổi, nhóm vấn đề, biểu hiện, mục tiêu, mức độ hỗ trợ và năng lực hiện tại của bé (`evaluateUnifiedLessonSuitability`).
  - Cụm có mức độ ưu tiên cao nhất nằm ở vị trí đầu tiên trên cây; các bài trong cụm sắp từ cốt lõi/phù hợp nhất xuống bổ trợ.
  - Nếu chưa có hồ sơ bé, vẫn hiển thị lộ trình nền tảng mặc định (ưu tiên Giao tiếp → Hiểu lời → Tập nói...) kèm nút nhỏ mở Hồ sơ bé.

## US-LP-03: Giao diện Cây phân cụm tối giản chữ, giàu Nhân vật & Icon 3D

- **Với vai trò:** Phụ huynh bận rộn, dễ mỏi mắt khi đọc nhiều chữ.
- **Tôi muốn:** Nhìn bản đồ lộ trình theo dạng **cây có thân chính và các nhánh nhỏ rẽ trái/phải/song song**, hiển thị **icon 3D nổi khối + hình nhân vật đồng hành** và tối giản chữ hết mức.
- **Để:** Chỉ cần lướt mắt là hiểu ngay mình đang ở cụm nào, đã xong nhánh nào, sắp học bài nào.
- **Tiêu chí chấp nhận:**
  - Tiêu đề mỗi cụm tối đa 2–3 từ kèm icon 3D và chấm tiến độ.
  - Mỗi nút bài học trên cây hiển thị icon 3D nổi khối và nhãn ngắn tối đa 3–4 từ (không hiện đoạn mô tả dài).
  - Nút bài đang học có vòng sáng dịu nhẹ (tôn trọng `prefers-reduced-motion`) và nhân vật đồng hành đứng cạnh.
  - Cuối mỗi cụm có nút Cột mốc sao 3D (`★`).

## US-LP-04: Chạm nút mở Bottom Sheet gọn & Học ngay không khóa cứng

- **Với vai trò:** Phụ huynh muốn xem nhanh bài học hoặc học trước một tình huống đang cần gấp.
- **Tôi muốn:** Chạm vào bất kỳ nút 3D nào (kể cả nhánh sắp tới) sẽ mở một Bottom Sheet gọn hiển thị tên bài đầy đủ, tiến độ Video/Đọc/Quiz và nút **"Học ngay"**.
- **Để:** Bắt đầu bài học trong 1 chạm và khi bấm quay lại vẫn trở về đúng trang Lộ trình Cây với tiến độ đã cập nhật.
