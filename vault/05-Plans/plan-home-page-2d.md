# Plan: Trang chủ Lộ trình, Kho Video Cha mẹ & Giao diện Hoạt hình 2D Tối giản Chữ

- **Trạng thái**: Implemented
- **Ngày lập**: 2026-12-02
- **User Stories liên quan**: [home-page-lo-trinh-va-giao-dien-2d.md](../06-User-Stories/home-page-lo-trinh-va-giao-dien-2d.md)
- **Spec liên quan**: [home-page-lo-trinh-va-giao-dien-2d.md](../02-Specs/home-page-lo-trinh-va-giao-dien-2d.md)
- **Tuân thủ**: `AGENTS.md` (Rules 1–5: Story & Spec-First, TDD Red → Green → Refactor, No-Placeholder, Checkpoint, Home-First & 2D Minimal Text)

---

## 1. Mục tiêu thay đổi

1. **Sinh bộ minh họa hoạt hình 2D dễ thương, đồng bộ (`src/assets/illustrations/`)**: Dùng `image-generator` tạo 5 tranh hoạt hình 2D pastel dịu mắt (`hero-rainbow-2d`, `journey-observe-2d`, `journey-video-2d`, `journey-schedule-2d`, `journey-progress-2d`) và export qua `src/assets/illustrations.ts`.
2. **Xây dựng `HomePage` tại `src/features/home/`**:
   - Hero Hoạt hình 2D (nhân vật chuyển động nổi nhẹ có `prefers-reduced-motion`) + 2 nút chính (`Bắt đầu lộ trình của bé` / `Tiếp tục lộ trình`, `Vào Góc của con`).
   - Lộ trình 4 chặng trực quan (`1. Hiểu con` → `2. Video học liệu` → `3. Lịch chơi 5p` → `4. Tiến bộ của bé`) kèm điều hướng / giải thích nhanh.
   - Khu **Video & Học liệu tham khảo cho Cha mẹ**: hiển thị 4 thẻ tiêu biểu từ `LEARNING_MATERIALS` (`sol-comm-1`, `sol-gi-2`, `sol-rep-1`, `sol-emo-2`), bấm `Xem video` mở `Modal variant="sheet"` chứa `LearningMaterialDetail` ngay tại Trang chủ (chỉ `1 ảnh 2D + tiêu đề <= 7 từ + nhãn <= 12 từ`).
3. **Nối vào `DemoShell`, `ParentMobileShell`, `familyStateStorage` & Tinh gọn chữ thừa**:
   - Màn hình mở đầu (`activeMode === null`) hiển thị `HomePage` thay `RoleGate` thô; hỗ trợ quay lại `Trang chủ` từ header của `ParentMobileShell` mà vẫn giữ nguyên 4 tab bottom-nav (`Hôm nay`, `Học liệu`, `Lịch tập`, `Tiến bộ`) cho phụ huynh đang đồng hành.
   - Rà soát bỏ chữ mô tả dài lặp lại trên card ở `ParentTodayView`, `SolutionsView`, `RoadmapView`, `ProgressView` theo Rule 5 của `AGENTS.md`.
   - Bổ sung CSS `.home-*`, `.cartoon-*` pastel bo tròn dịu giác quan + `@media (prefers-reduced-motion: reduce)` trong `src/styles/index.css`.

---

## 2. Danh sách File dự kiến tạo mới / thay đổi

| Module        | File                                                                              | Mục đích                                                                   |
| :------------ | :-------------------------------------------------------------------------------- | :------------------------------------------------------------------------- |
| `assets`      | `src/assets/illustrations/*-2d.*`, `src/assets/illustrations.ts`                  | Lưu 5 tranh hoạt hình 2D mới & export `HOME_ILLUSTRATIONS`                 |
| `home`        | `src/features/home/data/homeRoadmap.data.ts`                                      | Cấu hình 4 chặng lộ trình & 4 ID video/học liệu nổi bật cho cha mẹ         |
| `home`        | `src/features/home/components/HomePage.tsx` & `.test.tsx`                         | Component Trang chủ Hoạt hình 2D tối giản chữ + unit/component tests TDD   |
| `home`        | `src/features/home/index.ts`                                                      | Barrel export `HomePage`, `HOME_ROADMAP_STEPS`                             |
| `demo-shell`  | `src/features/demo-shell/types/familyState.types.ts`                              | Cho phép `ParentTab` hỗ trợ `'home'` nếu mở Trang chủ từ trong Góc bố mẹ   |
| `demo-shell`  | `src/features/demo-shell/services/familyStateStorage.ts`                          | Hỗ trợ chuẩn hóa `parentTab: 'home'` an toàn với `localStorage` cũ         |
| `demo-shell`  | `src/features/demo-shell/components/ParentMobileShell.tsx`                        | Thêm nút quay về `Trang chủ` gọn trên header (giữ nguyên 4 tab bottom nav) |
| `demo-shell`  | `src/features/demo-shell/components/DemoShell.tsx`                                | Render `HomePage` khi `activeMode === null` hoặc `parentTab === 'home'`    |
| `ui` / `text` | `ParentTodayView.tsx`, `SolutionsView.tsx`, `RoadmapView.tsx`, `ProgressView.tsx` | Rà soát bỏ đoạn văn thừa trên màn hình chính theo Rule 5                   |
| `styles`      | `src/styles/index.css`                                                            | Style Trang chủ 2D, chuyển động nổi nhẹ có `prefers-reduced-motion`        |
| Root tests    | `src/App.test.tsx`, `ParentMobileShell.test.tsx`                                  | Cập nhật test luồng mở đầu `HomePage` mới & nút quay lại `Trang chủ`       |

---

## 3. Thứ tự TDD (Red → Green → Refactor)

1. **Tạo tài nguyên ảnh 2D**: Sinh 5 minh họa 2D đồng bộ bằng `image-generator` → đưa vào `src/assets/illustrations/`.
2. **Pha Red**:
   - Tạo `src/features/home/components/HomePage.test.tsx`: kiểm chứng AC-1 (Hero 2D, 4 chặng lộ trình, kho video tham khảo, nút `Bắt đầu lộ trình` & `Góc của con`), AC-2 (bấm `Xem video` mở modal chi tiết có Phát/Tạm dừng & Nên/Tránh), AC-3 (bấm từng chặng/nút gọi callback đúng), AC-4 (chỉ hiển thị mô tả súc tích không văn bản dài).
   - Cập nhật `src/features/demo-shell/components/ParentMobileShell.test.tsx` & `src/App.test.tsx`: kiểm chứng AC-1/AC-3 (mở app thấy `HomePage`, bấm `Góc của con` vào `ChildHomeView`, bấm `Bắt đầu lộ trình` vào `AssessmentFlow` hoặc `Hôm nay`, bấm `Trang chủ` từ header quay về `HomePage`).
   - Chạy Vitest trên các test này để xác nhận FAIL đúng kỳ vọng (Red).
3. **Pha Green**:
   - Export `HOME_ILLUSTRATIONS` ở `src/assets/illustrations.ts`.
   - Xây dựng `homeRoadmap.data.ts`, `HomePage.tsx`, `home/index.ts`.
   - Cập nhật `familyState.types.ts`, `familyStateStorage.ts`, `ParentMobileShell.tsx`, `DemoShell.tsx`.
   - Tinh gọn câu chữ dài thừa trên `SolutionsView.tsx`, `ParentTodayView.tsx`, `ProgressView.tsx`, `RoadmapView.tsx` (giữ test labels ổn định).
   - Bổ sung CSS `.home-*` + `@media (prefers-reduced-motion: reduce)` trong `src/styles/index.css`.
4. **Pha Refactor & `/test` (`/review`)**:
   - Rà soát placeholder (`TODO`, `FIXME`, `console.log`, `: any`), kiểm tra deep-import `@/features/*`, chạy `npm run format`, `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test`, `npm run build` và ghi checkpoint `/build`.

---

## 4. Phân công Subagent

- `image-generator` (5 tác vụ song song): sinh bộ 5 tranh hoạt hình 2D pastel đồng bộ cho Hero và 4 chặng lộ trình.
- `browser`: nếu môi trường cho phép chạy dev server ngoài sandbox, kiểm tra giao diện Trang chủ 2D trên trình duyệt; nếu bị chặn quyền mạng/port, báo cáo rõ phạm vi kiểm tra.
