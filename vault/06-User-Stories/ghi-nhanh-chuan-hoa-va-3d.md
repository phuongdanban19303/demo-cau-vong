# User Stories: Chuẩn hóa Ghi nhanh (Gói 1, 2, 3) & Giao diện 3D Responsive

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-10
- **Spec liên quan**: [ghi-nhanh-chuan-hoa-va-3d.md](../02-Specs/ghi-nhanh-chuan-hoa-va-3d.md)
- **Tài liệu nguồn**: [đánh thức 2.pdf](../../docs/đánh%20thức%202.pdf) (tr. 129, 133, 162–164, 175, 212–216), [nghiên cứu.docx](../../docs/nghiên%20cứu.docx), chuẩn AAN 2020, AASM/WHO, Viện Dinh dưỡng QĐ 640, ICCS & Thang đo phân Bristol / Rome IV, Zones of Regulation & Mazefsky.

---

## 1. Chân dung người dùng (Persona)

- **Vai trò chính**: Phụ huynh có trẻ phổ tự kỷ 2–8 tuổi sử dụng Cầu Vồng Ổn trên điện thoại hằng ngày và thỉnh thoảng xem tổng hợp/xuất báo cáo trên máy tính để trao đổi với bác sĩ nhi hoặc chuyên viên can thiệp.
- **Bối cảnh & Nhu cầu cốt lõi**: Cần ghi nhanh sinh hoạt và giao tiếp của con trong vài giây bằng 1 chạm trực quan (hình minh họa 3D/2D đẹp, dịu mắt, không tràn viền), theo đúng các chỉ dấu lâm sàng quan trọng nhất của trẻ tự kỷ, và xem được bức tranh 7 ngày trực quan để nhận diện xu hướng sớm.

---

## 2. Danh sách User Stories

### US-01: Ghi nhanh chuẩn y khoa cho Ăn uống, Giấc ngủ, Vệ sinh (Tiểu + Tiêu) và Tâm trạng (Gói 1)

- **Là một** phụ huynh,
- **Tôi muốn** các biểu mẫu Ghi nhanh có sẵn các chỉ dấu chuyên biệt cho trẻ phổ tự kỷ (đĩa ăn trực quan + giác quan/nước/SOS, chống đối giờ ngủ & thời gian vào giấc chuẩn AAN 2020, gộp Vệ sinh gồm Đi tiểu + Đi tiêu theo thang phân Bristol/Rome IV, và Tâm trạng theo 4 vùng Zones of Regulation kèm chip tác nhân/cách làm dịu),
- **Để** lưu nhanh mà vẫn có đủ dữ liệu chuẩn y khoa mang đi khám khi cần.
- **Điều kiện hoàn thành (DoD)**:
  - Lưu nhanh chỉ với các trường cốt lõi trong `< 15 giây`; các chỉ dấu mở rộng nằm gọn trong _Thêm chi tiết_ dạng chip chạm 1 nhịp.
  - Khôi phục ghi nhận **Đi tiêu** có cấu trúc (Thang phân Bristol 3 nhóm minh họa + tiêu chí Rome IV) bên trong thẻ **Vệ sinh** (2 tab `Đi tiểu` | `Đi tiêu`), vẫn bảo toàn 100% bản ghi cũ.

### US-02: Ghi nhanh Giao tiếp hằng ngày & Xuất tóm tắt 7 ngày gửi chuyên viên (Gói 2)

- **Là một** phụ huynh đang đồng hành dạy ngôn ngữ cho con theo sách _Đánh thức ngôn ngữ ở trẻ tự kỷ_,
- **Tôi muốn** ghi lại mỗi lần con giao tiếp (mức biểu đạt 4 bậc, tự phát hay được nhắc, ngữ cảnh sinh hoạt, môi trường khái quát hóa) và sao chép bản tóm tắt 7 ngày gửi chuyên viên/bác sĩ,
- **Để** theo dõi khả năng khái quát hóa ngôn ngữ ra ngoài phòng trị liệu và rút ngắn thời gian can thiệp sai hướng.
- **Điều kiện hoàn thành (DoD)**:
  - Có thẻ **Giao tiếp** ngay trong khối Ghi nhanh hôm nay, bám sát 4 mức ngôn ngữ và 4 môi trường khái quát hóa trong `đánh thức 2.pdf`.
  - Trong **Xem 7 ngày**, có nút **Tóm tắt gửi chuyên viên** tạo bản tổng hợp cấu trúc cho cả 5 hạng mục và sao chép 1 chạm.

### US-03: Giao diện 3D đẹp, trực quan 7 ngày và tối ưu responsive Mobile + Desktop (Gói 3)

- **Là một** phụ huynh sử dụng cả điện thoại (`390px`) và máy tính (`1280px`),
- **Tôi muốn** khối Ghi nhanh hôm nay dùng bộ tranh minh họa 3D đồng bộ, hiện nhịp ghi hôm nay + tóm tắt gần nhất ngay trên từng thẻ, có biểu đồ mini 7 ngày + gợi ý dịu nhẹ trong **Xem 7 ngày**, và hiển thị gọn gàng không bao giờ tràn viền,
- **Để** mỗi lần mở ứng dụng đều thấy dịu mắt, dễ hiểu và có động lực ghi đều đặn hằng ngày.
- **Điều kiện hoàn thành (DoD)**:
  - Bộ 5 tranh 3D đồng bộ (phong cách clay/Pixar pastel dịu mắt) hiển thị sắc nét trên 5 thẻ Ghi nhanh.
  - Responsive mượt: Mobile 2 cột + thẻ Giao tiếp ngang toàn chiều rộng; Desktop 5 cột cân đối; modal không tràn ngang.
  - Biểu đồ mini 7 ngày trực quan và gợi ý lâm sàng dịu mắt (không gây lo âu) hiển thị chính xác theo dữ liệu 7 ngày đang chọn.

---

## 3. Ràng buộc & Ghi chú UX

- Bảo toàn 100% tương thích ngược với dữ liệu đã lưu trong `localStorage` (`food`, `sleep`, `urination`, `bowel` cũ, `mood`).
- Tôn trọng `prefers-reduced-motion`, không chữ dài thừa thãi, kiểm thử đầy đủ TDD + trình duyệt di động (`390×844`) và máy tính (`1280×800`).
