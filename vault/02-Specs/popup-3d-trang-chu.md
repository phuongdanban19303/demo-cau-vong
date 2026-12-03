# Spec: Popup Trung tâm 3D (Three.js + Framer Motion) & Không trùng lặp trong 1 lần

- **Trạng thái**: Implemented
- **Ngày tạo**: 2026-12-03

## 1. Mục tiêu & Ngữ cảnh

Hai popup cuối Trang chủ (`Đồng Hành Cùng Con` và `Còn chủ đề hữu ích bố mẹ chưa xem`) hiện dùng bottom-sheet phẳng ở mép dưới màn hình, chưa có hiệu ứng xuất hiện trung tâm ấn tượng và đang bật nối tiếp popup thứ 2 ngay khi người dùng vừa đóng popup thứ 1 trong cùng một lần cuộn.

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] **Hiển thị giữa màn hình + animation hiện đại**: Sử dụng `framer-motion` trong `Modal` (`variant="center"`) để popup bật nảy mượt (`spring`) vào chính giữa màn hình cùng nền mờ backdrop dịu mắt; tự động tôn trọng `prefers-reduced-motion`.
- [ ] **Trang trí 3D Three.js riêng biệt cho 2 popup**: Tạo `HomePopup3DScene` dùng `three` (`THREE.WebGLRenderer`) render scene 3D pastel dịu giác quan:
  - `variant="companion"` cho popup **Đồng Hành Cùng Con**: dải cầu vồng 3D và các ngôi sao/hạt sáng xoay nhẹ.
  - `variant="topics"` cho popup **Còn chủ đề hữu ích bố mẹ chưa xem**: khối lăng trụ tri thức 3D và 3 vệ tinh chủ đề xoay quanh quỹ đạo.
  - Có fallback SVG/Motion khi trình duyệt/môi trường test (jsdom) không có WebGL, và dọn dẹp đầy đủ tài nguyên WebGL khi unmount.
- [ ] **Không trùng / không nối tiếp 2 popup trong 1 lần**:
  - Mỗi lần truy cập/cuộn xuống cuối Trang chủ (`shownBottomPopupThisVisit`) chỉ hiển thị tối đa **1 popup**.
  - Đóng popup **Đồng Hành Cùng Con** không bật ngay popup **Còn chủ đề hữu ích bố mẹ chưa xem** trong cùng một lần.
  - Giữa các lần truy cập khác nhau, `selectNextHomeBottomPopup` luân phiên chọn hợp lệ theo số lần đã hiển thị (`HOME_COMPANION_POPUP_MAX = 3`, `HOME_TOPICS_POPUP_MAX = 2`, `topicsPopupDismissed`, và số chủ đề còn thiếu).

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **AC-1**: Given người dùng cuộn hết Trang chủ lần đầu (`companion=0, topics=0`), When chạm vùng cuối trang, Then chỉ popup **Đồng Hành Cùng Con** hiển thị ở giữa màn hình (`ui-modal` trung tâm, không phải `ui-modal--sheet`), kèm scene 3D (`companion`).
- [ ] **AC-2**: Given popup **Đồng Hành Cùng Con** đang mở, When người dùng bấm **Để sau** hoặc **Đóng**, Then hộp thoại đóng lại sạch sẽ và popup **Còn chủ đề hữu ích bố mẹ chưa xem** KHÔNG bật lên trong cùng lần đó.
- [ ] **AC-3**: Given người dùng quay lại ở lần khác (`companion=1, topics=0`, còn chủ đề chưa xem), When cuộn hết Trang chủ, Then chỉ popup **Còn chủ đề hữu ích bố mẹ chưa xem** hiển thị ở giữa màn hình với scene 3D (`topics`) khác biệt.
- [ ] **AC-4**: Given người dùng chuyển banner xuống phần cuối qua nút `Tìm hiểu: Đồng hành cùng con`, When sentinel kích hoạt ngay tại điểm nhảy, Then không tự mở popup ngoài ý muốn; chỉ mở khi người dùng cuộn tiếp.

## 4. Thiết kế kỹ thuật & Ranh giới

- Dependencies mới: `three`, `@types/three`, `framer-motion`.
- Shared UI: `src/components/ui/Modal.tsx` (hỗ trợ animation Framer Motion khi `variant="center"` và prop `className`).
- Feature slice `src/features/home/`:
  - `components/HomePopup3DScene.tsx`
  - `components/HomePage.tsx`
  - `services/homePromptPolicy.ts`
  - `services/homePromptPolicy.test.ts`
  - `components/HomePage.test.tsx`
