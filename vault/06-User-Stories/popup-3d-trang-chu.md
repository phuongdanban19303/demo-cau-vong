# User Stories: Popup Trung tâm 3D (Three.js + Animation) & Không trùng lặp trên Trang chủ

- **Trạng thái**: Linked to Spec
- **Ngày tạo**: 2026-12-03
- **Spec liên quan**: [popup-3d-trang-chu.md](../02-Specs/popup-3d-trang-chu.md)

---

## 1. Chân dung người dùng (Persona)

- **Vai trò chính**: Phụ huynh sử dụng App Cầu Vồng trên điện thoại di động.
- **Bối cảnh & Nhu cầu cốt lõi**: Khi cuộn hết Trang chủ, phụ huynh muốn nhận được một hộp thoại gợi ý nổi bật ở giữa màn hình với hiệu ứng chuyển động mượt mà, dịu giác quan (3D pastel từ Three.js kết hợp Framer Motion), và không bị 2 popup bật nối tiếp nhau trong cùng 1 lần xem.

---

## 2. Danh sách User Stories

### US-01: Popup hiển thị giữa màn hình với animation & Three.js

- **Là một** phụ huynh,
- **Tôi muốn** popup **Đồng Hành Cùng Con** và popup **Còn chủ đề hữu ích bố mẹ chưa xem** cùng hiển thị nổi lên ở chính giữa màn hình với hiệu ứng spring mượt và hình khối 3D pastel dịu mắt (Three.js),
- **Để** trải nghiệm ứng dụng sinh động, hiện đại nhưng vẫn nhẹ nhàng, thân thiện và không bị cắt sát mép dưới.
- **Điều kiện hoàn thành (DoD)**:
  - Cả 2 popup dùng `variant="center"` kết hợp Framer Motion spring entrance vào giữa màn hình.
  - Mỗi popup có một scene 3D Three.js riêng (cầu vồng & sao cho **Đồng Hành Cùng Con**; khối ngọc tri thức & 3 quỹ đạo chủ đề cho **Còn chủ đề hữu ích bố mẹ chưa xem**), hỗ trợ fallback khi thiếu WebGL và tôn trọng `prefers-reduced-motion`.

### US-02: Không xuất hiện trùng / nối tiếp 2 popup trong cùng 1 lần

- **Là một** phụ huynh,
- **Tôi muốn** mỗi lần cuộn xuống cuối Trang chủ chỉ xuất hiện tối đa 1 popup (không tự động bật popup thứ 2 ngay sau khi đóng popup thứ 1 trong cùng 1 lần),
- **Để** không bị làm phiền bởi nhiều hộp thoại chồng nối nhau liên tiếp.
- **Điều kiện hoàn thành (DoD)**:
  - Đóng **Đồng Hành Cùng Con** không tự kích hoạt **Còn chủ đề hữu ích bố mẹ chưa xem** trong cùng một lần truy cập/cuộn.
  - Chính sách `selectNextHomeBottomPopup` luân phiên chọn tối đa 1 popup cho mỗi lần truy cập, tôn trọng giới hạn tối đa (`3` lần cho Đồng Hành Cùng Con, `2` lần cho Gợi ý chủ đề và trạng thái từ chối).
