# Plan: Giao diện Theo Giới tính (Bé trai / Bé gái), Icon 3D & Tối ưu Bố cục

- **Trạng thái**: Approved (Triển khai ngay theo `/build` TDD)
- **Ngày lập**: 2026-12-04
- **Spec liên quan**: [giao-dien-theo-gioi-tinh-va-icon-3d.md](../02-Specs/giao-dien-theo-gioi-tinh-va-icon-3d.md)
- **Tuân thủ**: `AGENTS.md` (TDD Red → Green → Refactor, Feature Isolation, No-Placeholder, Checkpoint)

---

## 1. Mục tiêu thay đổi

Triển khai đầy đủ lựa chọn giới tính của bé (`boy` | `girl`), hệ thống icon 3D sinh động theo giới tính (sử dụng `zdog`, `three`, `framer-motion` và SVG 3D clay), phân tách 2 theme giao diện dịu giác quan cho bé trai & bé gái, đồng thời tối ưu CSS chống tràn viền / xuống dòng vỡ bố cục trên toàn bộ ứng dụng.

## 2. Danh sách File dự kiến thay đổi

| File                                                               | Mục đích                                                                                                                                                                                      |
| :----------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `package.json`                                                     | Thêm `zdog` và `@types/zdog` cho icon 3D vector/clay tương tác                                                                                                                                |
| `src/types/care.ts`                                                | Thêm `ChildGender = 'boy' \| 'girl'` và `ChildProfile.gender`                                                                                                                                 |
| `src/components/ui/ChildGenderContext.tsx`                         | Context + hook `useChildGender` + helper `getChildGenderLabel`                                                                                                                                |
| `src/components/ui/ZdogIcon3D.tsx`                                 | Component dựng icon 3D thật bằng thư viện Zdog (`boy-robot-cat`, `boy-superhero`, `boy-rocket`, `boy-dino`, `girl-elsa`, `girl-princess`, `girl-unicorn`, `girl-butterfly`, `rainbow-mascot`) |
| `src/components/ui/MascotAvatar.tsx`                               | Avatar mascot 3D theo giới tính dùng cho header & góc của con                                                                                                                                 |
| `src/components/ui/PlayfulSticker.tsx`                             | Nâng cấp hiệu ứng 3D clay & biến thể icon theo giới tính                                                                                                                                      |
| `src/components/ui/AnimatedSceneBanner.tsx`                        | Cảnh minh họa theo giới tính cho bé trai & bé gái                                                                                                                                             |
| `src/components/ui/index.ts`                                       | Export public API UI mới                                                                                                                                                                      |
| `src/features/auth/*`                                              | Thêm `childGender` vào `auth.types.ts`, `demoAccounts.data.ts`, `accountRegistry.ts`, `RegisterFlow.tsx`, `DemoAccountView.tsx`                                                               |
| `src/features/parent-onboarding/components/ChildProfileEditor.tsx` | Hiển thị & chỉnh sửa giới tính bé trong hồ sơ + modal                                                                                                                                         |
| `src/features/home/components/HomePopup3DScene.tsx`                | Biến thể Three.js 3D theo giới tính (Hero Shield vs Ice Crystal Crown)                                                                                                                        |
| `src/features/activities/components/ChildHomeView.tsx`             | Chủ đề & mascot 3D Góc của con theo giới tính                                                                                                                                                 |
| `src/features/demo-shell/*`                                        | Lưu/migrate `gender` (`familyStateStorage.ts`, `workspaceTransfer.ts`), `ParentMobileShell.tsx`, `ParentSettingsView.tsx`, `DemoShell.tsx`                                                    |
| `src/styles/index.css`                                             | Theme `[data-child-gender='boy']` & `[data-child-gender='girl']`, style cho bộ chọn giới tính, khung 3D, và fix tràn viền/xuống dòng                                                          |

## 3. Thứ tự TDD (Red → Green → Refactor)

1. **Pha Red**: Viết tests cho:
   - `src/components/ui/ZdogIcon3D.test.tsx` (kiểm tra render các icon 3D bé trai/bé gái, context giới tính, reduced-motion)
   - `src/features/auth/components/MobileWelcomeFlow.test.tsx` (chọn giới tính Bé trai / Bé gái ở Bước 3 Đăng ký)
   - `src/features/parent-onboarding/components/ChildProfileEditor.test.tsx` (hiển thị & sửa giới tính trong modal thông tin bé)
   - `src/features/demo-shell/components/ParentSettingsView.test.tsx` (chuyển nhanh giới tính bé trai/bé gái trong Cài đặt)
   - `src/features/demo-shell/components/ParentMobileShell.test.tsx` (phân biệt `data-child-gender` & mascot theo giới tính cho Bé Bông / Bé An)
   - `src/features/activities/components/ChildHomeView.test.tsx` (hiển thị chủ đề & icon 3D Siêu nhân/Mèo máy vs Công chúa/Elsa trong Góc của con)
2. **Pha Green**: Cài đặt `zdog`, implement types, context, 3D icons, gender selectors, shell wiring, và CSS theme + layout fixes.
3. **Pha Refactor & `/test`**: Chạy `npm run format && npm run verify`, kiểm tra giao diện thực tế qua `browser` subagent ở mobile & desktop, và ghi checkpoint vào `vault/04-Checkpoints/`.

## 4. Phân công Subagent

- `browser`: Mở app trên dev server ở viewport mobile (375×812) và desktop (1280×800) để kiểm tra giao diện Bé trai vs Bé gái, icon 3D, và xác nhận không có tràn viền hay xuống dòng lỗi.
