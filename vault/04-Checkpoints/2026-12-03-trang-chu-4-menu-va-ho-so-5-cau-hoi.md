# Checkpoint — 4 Menu Chính, Trang Chủ Chủ Đề, Hồ Sơ 5 Câu Hỏi & Cài Đặt

- **Ngày**: 2026-12-03
- **User Story & Spec**:
  - [trang-chu-4-menu-va-ho-so-5-cau-hoi.md](../06-User-Stories/trang-chu-4-menu-va-ho-so-5-cau-hoi.md)
  - [trang-chu-4-menu-va-ho-so-5-cau-hoi.md](../02-Specs/trang-chu-4-menu-va-ho-so-5-cau-hoi.md)
  - [plan-trang-chu-4-menu-va-ho-so-5-cau-hoi.md](../05-Plans/plan-trang-chu-4-menu-va-ho-so-5-cau-hoi.md)
- **Thay đổi chính**:
  - **4 Menu cố định (`ParentMobileShell` & `parentNavigation`)**: Thanh điều hướng dưới đáy gồm đúng 4 tab: **Trang chủ**, **Góc Học Tập**, **Lịch tập** (tích hợp 3 chế độ xem `Hôm nay` | `Lịch tuần` | `Tiến bộ`), và **Cài đặt**.
  - **Tạo bổ sung & Chỉnh sửa hồ sơ 5 câu hỏi (`ChildProfileEditor`)**: Giữ sẵn Tên bé, Ngày sinh, Tuổi/Nhóm tuổi và Người đồng hành từ bước đăng ký, kèm 5 câu hỏi chọn thẻ gọn nhẹ tập trung cho gia đình có con tự kỷ (Mức độ cần hỗ trợ Mức 1/2/3, Nhóm kỹ năng ưu tiên, Giao tiếp, Hỗ trợ hình ảnh & đồng hành, Mục tiêu ưu tiên & khung giờ). Nút **Chỉnh sửa hồ sơ** đặt trong tab **Cài đặt** (`ParentSettingsView`), và **Góc Học Tập** được khóa cho đến khi hồ sơ 5 câu hỏi được hoàn tất & lưu.
  - **Tối ưu Header (`ParentMobileShell`)**: Bỏ nút SOS đỏ khỏi header để tránh trống lệch hàng; bố trí 1 hàng cân đối gồm mascot, tên app, tên bé + badge nhóm tuổi, số sao và nút vào Góc của con / Hoàn tất hồ sơ. Nút **SOS khẩn cấp** chuyển gọn vào tab **Cài đặt**.
  - **Trang chủ mới (`HomePage`, `HomeGuidanceBanners`, `homeTopics.data.ts`, `homePromptPolicy.ts`)**:
    - Banner `home-guidance-v2` trượt ngang luân phiên chiếm tối đa ~1/3 chiều cao màn hình (`<= 33svh`, tôn trọng `prefers-reduced-motion`).
    - 3 nút chủ đề mở modal chi tiết (_Hiểu hành vi: Nguyên nhân → Hành vi → Hỗ trợ_, _Hỗ trợ giao tiếp chuẩn y khoa kèm link Google Scholar / Google / ASHA_, _Chăm sóc sức khỏe_), cùng phần _Hiểu đúng về phổ tự kỷ (Orientation)_ và _Vì sao chọn App Cầu Vồng_.
    - Theo dõi ẩn cuộn hết trang chủ: hiện popup **"Đồng Hành Cùng Con"** đưa tới Góc Học Tập (tối đa 3 lần) và gợi ý xem nốt các chủ đề chi tiết còn thiếu (tối đa 2 lần, dừng hẳn nếu từ chối).
- **Kiểm chứng**: Sẽ hoàn tất `npm.cmd run format` và `npm.cmd run verify` (`typecheck`, `lint`, `format:check`, toàn bộ unit tests và `vite build`).
