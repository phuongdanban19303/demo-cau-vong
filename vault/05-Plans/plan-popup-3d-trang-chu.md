# Plan: Popup Trung tâm 3D (Three.js + Framer Motion) & Không trùng lặp

- **Trạng thái**: Implemented
- **Ngày lập**: 2026-12-03
- **Spec liên quan**: [popup-3d-trang-chu.md](../02-Specs/popup-3d-trang-chu.md)
- **Tuân thủ**: `AGENTS.md` (TDD Red → Green → Refactor, Feature Isolation, No-Placeholder, Checkpoint)

---

## 1. Mục tiêu thay đổi

Cài đặt `three`, `@types/three`, `framer-motion`; nâng cấp `Modal` trung tâm có spring animation; xây dựng `HomePopup3DScene` với 2 cảnh 3D khác nhau; cập nhật chính sách `selectNextHomeBottomPopup` để đảm bảo mỗi lần chỉ hiện tối đa 1 popup (không trùng/nối tiếp trong 1 lần).

## 2. Danh sách File dự kiến thay đổi

| File                                                  | Mục đích                                                                   |
| :---------------------------------------------------- | :------------------------------------------------------------------------- |
| `package.json`                                        | Thêm `three`, `@types/three`, `framer-motion`                              |
| `src/features/home/services/homePromptPolicy.test.ts` | Test policy chọn tối đa 1 popup mỗi lần & luân phiên không trùng           |
| `src/features/home/components/HomePage.test.tsx`      | Test popup center animation, 2 scene khác nhau, không bật nối tiếp 2 popup |
| `src/components/ui/Modal.tsx`                         | Bổ sung Framer Motion spring entrance cho `variant="center"` & `className` |
| `src/features/home/components/HomePopup3DScene.tsx`   | Component Three.js 3D pastel dịu giác quan (`companion` vs `topics`)       |
| `src/features/home/services/homePromptPolicy.ts`      | Thêm `selectNextHomeBottomPopup` chống trùng lặp trong 1 lần               |
| `src/features/home/components/HomePage.tsx`           | Dùng `variant="center"`, `HomePopup3DScene`, và chính sách 1 popup / 1 lần |
| `src/styles/index.css`                                | CSS tối ưu cho popup trung tâm 3D mobile-first & `prefers-reduced-motion`  |

## 3. Thứ tự TDD (Red → Green → Refactor)

1. **Pha Red**: Cập nhật `homePromptPolicy.test.ts` và `HomePage.test.tsx` cho quy tắc 1 popup/lần, hiển thị center modal và 2 scene khác nhau.
2. **Pha Green**: Cài thư viện, triển khai `Modal.tsx`, `HomePopup3DScene.tsx`, `homePromptPolicy.ts`, `HomePage.tsx`, và `index.css`.
3. **Pha Refactor & `/test`**: Format, chạy `npm run verify` / build và lưu checkpoint vào `vault/04-Checkpoints/`.
