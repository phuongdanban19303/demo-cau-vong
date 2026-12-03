# Spec: 4 Menu Chính, Trang Chủ Chủ Đề, Hồ Sơ 5 Câu Hỏi & Cài Đặt

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-03
- **User Story liên quan**: [trang-chu-4-menu-va-ho-so-5-cau-hoi.md](../06-User-Stories/trang-chu-4-menu-va-ho-so-5-cau-hoi.md)

## 1. Mục tiêu & Ngữ cảnh

Chuẩn hóa trải nghiệm sau khi đăng ký / đăng nhập trên App Cầu Vồng theo kiến trúc 4 tab cố định (`Trang chủ`, `Góc Học Tập`, `Lịch tập`, `Cài đặt`), nâng cấp `Trang chủ` theo bộ banner `home-guidance-v2`, thiết kế màn hình tạo/chỉnh sửa hồ sơ con gọn 5 câu hỏi, đặt lối vào **Chỉnh sửa hồ sơ** trong **Cài đặt**, và khóa **Góc Học Tập** cho đến khi hồ sơ con được hoàn tất & lưu.

## 2. Yêu cầu chức năng (Functional Requirements)

- [x] **4 Menu Chính cố định**:
  - Bottom Navigation gồm 4 tab: **Trang chủ** (`home`), **Góc Học Tập** (`materials`), **Lịch tập** (`schedule`), **Cài đặt** (`settings`).
  - Trong **Lịch tập**, hỗ trợ chuyển nhanh giữa `Hôm nay`, `Lịch tập tuần/ngày`, và `Tiến bộ` để không mất dữ liệu theo dõi của phụ huynh.
- [x] **Trang tạo & chỉnh sửa hồ sơ con (5 câu hỏi ngắn gọn)**:
  - Hiển thị sẵn thông tin từ bước đăng ký (Tên bé, Ngày sinh, Tuổi, Nhóm tuổi `2–4` / `4–6` / `6–8`, Tên bố mẹ) và cho phép cập nhật khi cần.
  - **5 câu hỏi ngắn gọn dạng chọn thẻ**:
    1. Mức độ cần hỗ trợ hiện tại của con (Mức 1 · Hỗ trợ nhẹ / Mức 2 · Hỗ trợ vừa / Mức 3 · Hỗ trợ nhiều).
    2. Nhóm kỹ năng bố mẹ muốn ưu tiên hỗ trợ nhất.
    3. Mức độ giao tiếp hiện tại của con.
    4. Mức độ hỗ trợ hình ảnh & đồng hành của bố mẹ.
    5. Mục tiêu ưu tiên & khung giờ tập mong muốn.
  - Header ứng dụng được tối ưu 1 hàng cân đối (bỏ nút SOS khỏi header chính, chuyển nút SOS khẩn cấp vào tab **Cài đặt** để giữ đầu trang gọn nhẹ, dịu mắt).
  - Sau khi đăng ký / đăng nhập tài khoản chưa hoàn tất hồ sơ, phụ huynh được dẫn vào trang tạo bổ sung hồ sơ này.
  - Lưu hồ sơ sẽ mở khóa **Góc Học Tập** và đồng bộ lịch tập / gợi ý bài học cho con.
- [x] **Tab Cài đặt & Khóa Góc Học Tập**:
  - Tab **Cài đặt** chứa: nút **Chỉnh sửa hồ sơ** (mở trang sửa hồ sơ 5 câu hỏi), thông tin tài khoản & **Đăng xuất**, Quản lý giờ giải trí, Cài đặt thẻ Con cần & In thẻ, Đặt lại dữ liệu.
  - Khi hồ sơ con chưa hoàn tất / chưa từng được lưu xác nhận, mở **Góc Học Tập** sẽ hiển thị trạng thái khóa kèm nút dẫn thẳng sang trang **Chỉnh sửa hồ sơ**.
- [x] **Tab Trang chủ mới**:
  - Banner ngang `home-guidance-v2` (3 ảnh `01-hieu-hanh-vi.png`, `02-ho-tro-giao-tiep.png`, `03-cham-soc-suc-khoe.png`) trượt ngang luân phiên, chiếm tối đa ~1/3 chiều cao màn hình (`<= 33svh`, `object-fit: contain`), hỗ trợ vuốt & chấm chọn.
  - Bên dưới banner là 3 nút chủ đề mở modal chi tiết:
    1. _Nguyên nhân (yếu tố khởi phát) → Hành vi khó khăn → Hướng hỗ trợ_
    2. _Phương pháp can thiệp hỗ trợ giao tiếp chuẩn y khoa_ (kèm link nghiên cứu Google / NICE / ASHA)
    3. _Phương pháp chăm sóc sức khỏe_ (Giấc ngủ, Dinh dưỡng, Khám sức khỏe)
  - Phần dưới là _Orientation & Định hình lại kiến thức về phổ tự kỷ_ và _Lý do nên chọn App Cầu Vồng_ (bố cục ngắn gọn, ít chữ, dễ đọc trên mobile).
  - Theo dõi ẩn cuộn hết Trang chủ (`IntersectionObserver` / scroll):
    - Khi kéo hết trang, hiện popup mượt mà **"Đồng Hành Cùng Con"** dẫn tới **Góc Học Tập** (giới hạn tối đa **3 lần**).
    - Kiểm tra nếu người dùng **chưa xem hết 3 modal chủ đề**, hiện popup mượt mà gợi ý xem các chủ đề còn thiếu; nếu từ chối thì dừng hẳn (giới hạn tối đa **2 lần**).

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **AC-01**: Given người dùng đã đăng nhập When render shell chính Then thanh điều hướng dưới đáy hiển thị đúng 4 nút: `Trang chủ`, `Góc Học Tập`, `Lịch tập`, `Cài đặt`.
- [ ] **AC-02**: Given tài khoản mới đăng ký hoặc chưa hoàn tất 5 câu hỏi hồ sơ When mở `Góc Học Tập` Then hiển thị màn hình yêu cầu hoàn tất/chỉnh sửa hồ sơ cùng nút mở trang sửa hồ sơ, chưa hiển thị danh sách học liệu; When điền đủ 5 câu hỏi và bấm Lưu Then mở khóa `Góc Học Tập`.
- [ ] **AC-03**: Given người dùng mở tab `Cài đặt` Then hiển thị nút `Chỉnh sửa hồ sơ` cùng các chức năng cài đặt (Tài khoản/Đăng xuất, Giờ giải trí, Thẻ Con cần, Đặt lại dữ liệu); bấm `Chỉnh sửa hồ sơ` mở trang chỉnh sửa hồ sơ con.
- [ ] **AC-04**: Given người dùng ở tab `Trang chủ` Then hiển thị banner trượt ngang luân phiên `home-guidance-v2` (chiếm ~1/3 màn hình), 3 nút chủ đề mở modal chi tiết (chủ đề Giao tiếp có link nghiên cứu Google/y khoa), và phần định hình kiến thức phổ tự kỷ + lý do chọn App Cầu Vồng.
- [ ] **AC-05**: Given người dùng kéo hết `Trang chủ` Then hiện popup `Đồng Hành Cùng Con` đưa tới `Góc Học Tập` tối đa 3 lần; nếu chưa xem đủ 3 chủ đề thì hiện popup gợi ý xem (tối đa 2 lần, từ chối không hiện lại).
