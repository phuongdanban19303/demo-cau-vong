# Checkpoint: 2026-12-03 — Popup Trung tâm 3D (Three.js + Framer Motion) & Không trùng lặp

## 1. Đã hoàn thành

- Tạo User Story [popup-3d-trang-chu.md](../06-User-Stories/popup-3d-trang-chu.md), Spec [popup-3d-trang-chu.md](../02-Specs/popup-3d-trang-chu.md) và Plan [plan-popup-3d-trang-chu.md](../05-Plans/plan-popup-3d-trang-chu.md).
- Cài đặt `three`, `@types/three` và `framer-motion` vào [package.json](../../package.json).
- Nâng cấp [Modal.tsx](../../src/components/ui/Modal.tsx) sử dụng `MotionConfig reducedMotion="user"` và `motion.div` (spring animation nổi vào giữa màn hình khi `variant="center"`, hỗ trợ thêm prop `className`).
- Tạo [HomePopup3DScene.tsx](../../src/features/home/components/HomePopup3DScene.tsx) với 2 cảnh 3D pastel Three.js khác biệt nhau (kèm fallback SVG mượt cho môi trường không có WebGL và dọn dẹp tài nguyên WebGL đầy đủ):
  - `variant="companion"` cho **Đồng Hành Cùng Con**: cầu vồng 3D 4 lớp, mây 3D và các ngôi sao quay quanh nhẹ nhàng.
  - `variant="topics"` cho **Còn chủ đề hữu ích bố mẹ chưa xem**: khối lăng trụ tri thức 3D kèm vòng quỹ đạo và 3 vệ tinh chủ đề.
- Cập nhật [homePromptPolicy.ts](../../src/features/home/services/homePromptPolicy.ts) và [HomePage.tsx](../../src/features/home/components/HomePage.tsx):
  - Thêm `selectNextHomeBottomPopup` giới hạn tối đa **1 popup trong 1 lần truy cập/cuộn** (`shownBottomPopupThisVisitRef`), luân phiên giữa 2 popup qua các lần truy cập khác nhau.
  - Loại bỏ việc tự bật nối tiếp **Còn chủ đề hữu ích bố mẹ chưa xem** ngay sau khi đóng **Đồng Hành Cùng Con**.
  - Chuyển cả 2 popup sang `variant="center"` với hiệu ứng xuất hiện đồng bộ từ Framer Motion + Three.js và style mobile-first trong [index.css](../../src/styles/index.css).
- Cập nhật TDD tests tại [homePromptPolicy.test.ts](../../src/features/home/services/homePromptPolicy.test.ts) và [HomePage.test.tsx](../../src/features/home/components/HomePage.test.tsx).
