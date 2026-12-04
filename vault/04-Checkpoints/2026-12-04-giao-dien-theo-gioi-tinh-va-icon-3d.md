# Checkpoint: Giao diện Theo Giới tính (Bé trai / Bé gái), Icon 3D & Tối ưu Tràn viền

- **Ngày**: 2026-12-04
- **Trạng thái**: Verified (`npm run verify` + Browser Verification Mobile `375×812` & Desktop `1280×800`)
- **Spec**: [giao-dien-theo-gioi-tinh-va-icon-3d.md](../02-Specs/giao-dien-theo-gioi-tinh-va-icon-3d.md)
- **Plan**: [plan-giao-dien-theo-gioi-tinh-va-icon-3d.md](../05-Plans/plan-giao-dien-theo-gioi-tinh-va-icon-3d.md)

## Tóm tắt thay đổi đã triển khai

1. **Giới tính của bé (`ChildGender = 'boy' | 'girl'`) & Lưu trữ bền vững**:
   - Bổ sung `ChildGender` vào `src/types/care.ts` (`ChildProfile.gender`) và đồng bộ qua `auth.types.ts`, `accountRegistry.ts`, `familyStateStorage.ts`, `workspaceTransfer.ts`.
   - Tài khoản demo gắn sẵn: `demo-parent-a` (Bé Bông = `girl`), `demo-parent-b` (Bé An = `boy`).
   - Cho phép chọn/đổi giới tính tại: Đăng ký Bước 3 (`RegisterFlow`, gọn chỉ giữ `Bé trai` / `Bé gái`) và Modal chỉnh sửa thông tin bé (`ChildProfileEditor`); ở `ParentSettingsView` & `DemoAccountView` chỉ hiển thị huy hiệu giới tính gọn, không đặt bộ chuyển đổi ngoài cài đặt.

2. **Thư viện Icon 3D (`zdog`) & Bộ Icon/Giao diện theo Giới tính**:
   - Cài đặt `zdog` (`1.1.3`) và `@types/zdog` (`1.1.7`) kết hợp `three` sẵn có và `framer-motion`.
   - Tạo `ChildGenderProvider` + `ZdogIcon3D` (`boy-robot-cat`, `boy-superhero`, `boy-rocket`, `boy-dino`, `girl-elsa`, `girl-princess`, `girl-unicorn`, `girl-butterfly`, `rainbow-mascot`), `MascotAvatar`, `ChildGenderSelector`.
   - Nâng cấp `PlayfulSticker`, `AnimatedSceneBanner`, `HomePopup3DScene` (Three.js), `ParentMobileShell`, `ChildHomeView`, `KidGamesSection`, `ChildRewardsSection` theo chủ đề Bé trai (Siêu nhân / Mèo máy / Tên lửa, tông xanh dương anh hùng) vs Bé gái (Công chúa Băng giá Elsa / Vương miện / Kỳ lân, tông hồng phấn – oải hương – băng giá), tôn trọng `prefers-reduced-motion`.

3. **Tối ưu bố cục chống tràn viền & làm dịu bảng màu Bé gái**:
   - Sửa lỗi tràn viền phải badge 3D trong `Thư viện Học liệu` (`@media (max-width: 640px)` `.solutions-header__title-wrap` giữ `flex: 1 1 0%; min-width: 0;` thay cho `flex: none;`, gia cố `.parent-scene-3d-badge`, `.today-hero-banner`, `.progress-hero-banner`, `.settings-hero-banner`).
   - Điều chỉnh toàn bộ bảng màu Bé gái sang tông hồng pastel trong trẻo, dịu mắt (`#d96b98`, `#f6a4c5` → `#e07aa5`, `#fff9fc` / `#fdeef5`, viền `#f8d4e3`) tại `index.css`, `HomePage.module.css`, `GenderParentIcons.tsx`, `PlayfulSticker.tsx`, `ZdogIcon3D.tsx`, `HomePopup3DScene.tsx`.
   - Gia cố `overflow-x: clip`, `min-width: 0`, `max-width: 100%` toàn shell và các thẻ trên mobile (`320px–375px`).

## Kết quả xác minh

- `npm run verify`: **Pass 100%**
  - `typecheck`: 0 lỗi
  - `lint`: 0 lỗi, 0 cảnh báo
  - `format:check`: Pass
  - `test`: **66 test files passed, 299 tests passed**
  - `build`: Vite production build thành công (`dist/`)
- **Browser Check (`375×812`)**:
  - Kiểm tra cả 2 luồng **Bé trai** và **Bé gái** trên `Trang chủ`, `Thư viện Học liệu`, `Lịch tập`, `Cài đặt`, `Góc của con`: không tràn viền ngang (`scrollWidth <= 375.2px`), huy hiệu 3D nằm gọn trong thẻ `Thư viện Học liệu` không bị cắt viền phải, và bảng màu hồng pastel Bé gái hiển thị dịu mắt, rõ chữ.
