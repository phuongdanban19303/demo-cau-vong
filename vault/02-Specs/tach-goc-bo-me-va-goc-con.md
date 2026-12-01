# Đặc tả: Tách rạch ròi Góc bố mẹ (Theo dõi & Đánh giá) và Góc của con (Tất cả trò chơi)

## 1. Mục tiêu

Loại bỏ sự chồng chéo hai phần cùng mang tiêu đề “Bước 1” bên trong Góc bố mẹ:

1. **Góc bố mẹ** chỉ tập trung vào 4 công việc theo dõi & thiết lập của phụ huynh:
   - **Đánh giá** (Tab 1, thay thế nhãn `Kỹ năng`): chọn nhóm vấn đề con cần hỗ trợ (`ProblemSelector`), theo dõi `Lịch hôm nay` và xác nhận `Buổi chờ ghi nhận` khi con chơi xong trò tương tác. Không đặt danh mục trò chơi `SkillGroupsCatalog` ở trang này nữa.
   - **Học liệu** (Tab 2): xem các học liệu 2 phút hướng dẫn phụ huynh.
   - **Lịch tập** (Tab 3): thời khóa biểu đồng hành và xếp lịch cho hôm nay.
   - **Tiến bộ** (Tab 4): KPI động, biểu đồ, tóm tắt Nhật ký và mở trang Nhật ký đầy đủ (`step = 6`), cùng **Quản lý giờ giải trí** ở thanh trên cùng.
2. **Góc của con (`ChildHomeView`)** chứa toàn bộ các trò chơi:
   - **Hôm nay con muốn chơi gì?**: gợi ý tối đa 3 hoạt động từ lịch hôm nay.
   - **Chơi tương tác cùng bố mẹ**: chọn theo 5 nhóm kỹ năng (đủ **16 hoạt động tương tác cùng bố mẹ**). Khi con chơi xong trên màn hình trẻ, buổi chơi gửi sang **Buổi chờ ghi nhận** bên Góc bố mẹ để bố mẹ xác nhận và cộng **+1 sao** cho bé.
   - **Trò chơi kiếm sao & Tư duy**: **10 trò chơi** tự chơi (ghép chữ, chọn hình, đếm số, tư duy), đúng mỗi lượt cộng ngay **+1 sao** không cần bố mẹ ghi nhận.
   - **Giờ giải trí**: đổi sao lấy thời gian vẽ tranh, nghe nhạc, xem hoạt hình.

---

## 2. Tiêu chí nghiệm thu

1. Bên **Góc bố mẹ** (Tab **Đánh giá**), chỉ hiển thị phần đánh giá vấn đề của bé (`Bước 1: Bé đang cần hỗ trợ ở nhóm nào?`), `Lịch hôm nay` và `Buổi chờ ghi nhận`; không còn hiển thị `Bước 1: Chọn hoạt động tương tác cùng con`.
2. Menu điều hướng chính của Góc bố mẹ gồm 4 mục: **Đánh giá**, **Học liệu**, **Lịch tập**, **Tiến bộ**.
3. Bên **Góc của con**, hiển thị khu **Chơi tương tác cùng bố mẹ** với đầy đủ 5 nhóm và 16 hoạt động tương tác (chuyển nhóm qua tab gọn gàng), cùng khu **Trò chơi kiếm sao & Tư duy** (10 trò tự chơi) và **Giờ giải trí**.
4. Khi mở hoạt động tương tác từ Góc của con và kết thúc lượt chơi, Góc bố mẹ nhận được trong `Buổi chờ ghi nhận`, xác nhận lưu sẽ cộng **+1 sao** cho bé.
5. `typecheck`, `lint`, Prettier, toàn bộ unit/E2E test và production build đều PASS.
