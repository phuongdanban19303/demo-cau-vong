# Spec: Giao diện Phân biệt Giới tính (Bé trai / Bé gái), Icon 3D & Tối ưu Tràn viền

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-04
- **User Stories**: [giao-dien-theo-gioi-tinh-va-icon-3d.md](../06-User-Stories/giao-dien-theo-gioi-tinh-va-icon-3d.md)

## 1. Mục tiêu & Ngữ cảnh

Cho phép phụ huynh chọn giới tính của bé (**Bé trai** hoặc **Bé gái**) để ứng dụng tự động phân biệt 2 giao diện (màu sắc pastel dịu mắt + nhân vật/biểu tượng 3D vui nhộn theo sở thích giới tính). Bổ sung thư viện tạo hình 3D `zdog` (`+ @types/zdog`) kết hợp `three` sẵn có và SVG 3D claymorphism, đồng thời rà soát tối ưu toàn bộ CSS để loại bỏ tràn viền và xuống dòng lỗi trên mọi kích thước màn hình mà không làm thay đổi các phần chức năng khác không liên quan.

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] **Kiểu dữ liệu & Lưu trữ Giới tính (`ChildGender`)**:
  - Thêm `ChildGender = 'boy' | 'girl'` vào `src/types/care.ts` và trường `gender?: ChildGender` vào `ChildProfile`.
  - Bổ sung `childGender?: ChildGender` vào `DemoAccountProfile`, `RegisterAccountInput`, `RegisteredAccountRecord.child.gender`.
  - Cập nhật `DEMO_ACCOUNTS`: Bé Bông (`demo-parent-a`) là `'girl'`, Bé An (`demo-parent-b`) là `'boy'`.
  - Chuẩn hóa và lưu bền vững `gender` trong `familyStateStorage.ts`, `accountRegistry.ts`, và `workspaceTransfer.ts`.
- [x] **Điểm chọn & chỉnh sửa Giới tính**:
  - **Đăng ký Bước 3 (`RegisterFlow.tsx`)**: Thêm bộ chọn 2 thẻ gọn `Bé trai` / `Bé gái` với nhãn `Giới tính của bé`.
  - **Hồ sơ bé (`ChildProfileEditor.tsx`)**: Hiển thị huy hiệu giới tính trên thẻ thông tin bé và cho phép đổi `Bé trai` / `Bé gái` trong modal chỉnh sửa thông tin bé.
  - **Cài đặt (`ParentSettingsView.tsx`)**: Chỉ hiển thị huy hiệu giới tính ở thẻ Hồ sơ của bé; việc thay đổi giới tính thực hiện qua nút **Chỉnh sửa hồ sơ** (trong modal hồ sơ).
  - **Tài khoản (`DemoAccountView.tsx`)**: Hiển thị huy hiệu giới tính của bé.
- [ ] **Thư viện 3D & Bộ Icon 3D theo Giới tính**:
  - Cài đặt `zdog` và `@types/zdog` trong `package.json`.
  - Tạo `ChildGenderContext` (`src/components/ui/ChildGenderContext.tsx`) cung cấp `gender` cho toàn cây UI, kết hợp thuộc tính `data-child-gender="boy" | "girl"` trên shell cha/con và màn hình auth/onboarding.
  - Tạo `ZdogIcon3D` (`src/components/ui/ZdogIcon3D.tsx`) dựng các nhân vật/icon 3D có thể xoay chạm nhẹ (`dragRotate`) & tôn trọng `prefers-reduced-motion`:
    - Bé trai: `boy-robot-cat` (Mèo máy 3D cảm hứng Doraemon), `boy-superhero` (Siêu nhân 3D), `boy-rocket` (Tên lửa 3D), `boy-dino` (Khủng long 3D).
    - Bé gái: `girl-elsa` (Công chúa băng giá 3D cảm hứng Elsa), `girl-princess` (Vương miện công chúa 3D), `girl-unicorn` (Kỳ lân 3D), `girl-butterfly` (Bướm tiên 3D).
    - Trung tính: `rainbow-mascot` (Linh vật Cầu Vồng 3D).
  - Tạo `MascotAvatar3D` / cập nhật `PlayfulSticker`, `AnimatedSceneBanner`, `HomePopup3DScene` (Three.js), `ChildHomeView`, `ParentMobileShell` để tự động đổi hình tượng & icon 3D theo `gender`:
    - Bé trai: Siêu nhân, Mèo máy, Tên lửa, Khủng long, Khiên sao anh hùng.
    - Bé gái: Công chúa băng giá, Vương miện, Bông tuyết phép thuật, Kỳ lân, Bướm tiên, Sao pha lê.
- [ ] **Phân biệt 2 Giao diện & Tối ưu Tràn viền / Xuống dòng**:
  - CSS theme pastel dịu mắt riêng cho `[data-child-gender="boy"]` (xanh da trời anh hùng & vàng sao nhẹ) và `[data-child-gender="girl"]` (hồng phấn & tím oải hương/băng giá dịu nhẹ).
  - Rà soát CSS toàn app: ngăn tràn viền ngang (`overflow-x: clip`, `min-width: 0`, `max-width: 100%`), ngăn xuống dòng xấu trên nút header pill, tab bottom nav 4 mục trên màn hình 320px–375px, tab con (`Hôm nay` / `Lịch tuần` / `Tiến bộ`), thẻ tài khoản demo, badge trạng thái và modal.
  - Không thay đổi logic nghiệp vụ, nội dung học tập, câu hỏi đánh giá, lịch tập, SOS hay các chức năng không liên quan.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **AC-01**: Given phụ huynh ở Bước 3 Đăng ký, When chọn "Bé gái" (hoặc "Bé trai") và hoàn tất đăng ký, Then `RegisteredAccountRecord.child.gender` và `FamilyState.childProfile.gender` lưu đúng giá trị đã chọn.
- [ ] **AC-02**: Given tài khoản Demo 1 (Bé Bông) hoặc Demo 2 (Bé An), When đăng nhập, Then Bé Bông có `gender = 'girl'` và Bé An có `gender = 'boy'`, giao diện shell gắn `data-child-gender` tương ứng.
- [ ] **AC-03**: Given đang ở `ParentSettingsView` hoặc `ChildProfileEditor`, When phụ huynh chuyển giới tính từ `Bé trai` sang `Bé gái` (hoặc ngược lại), Then callback cập nhật được gọi đúng, UI cập nhật tức thì sang chủ đề & icon 3D mới.
- [ ] **AC-04**: Given `ChildGenderProvider` với `gender="boy"` vs `gender="girl"`, When render `ZdogIcon3D`, `PlayfulSticker`, `AnimatedSceneBanner`, `HomePopup3DScene`, `ParentMobileShell`, và `ChildHomeView`, Then icon/mascot 3D hiển thị đúng chủ đề bé trai (Siêu nhân / Mèo máy) vs bé gái (Elsa / Công chúa) và vẫn render an toàn khi `prefers-reduced-motion: reduce`.
- [ ] **AC-05**: Given các màn hình chính (`ParentMobileShell`, `ChildHomeView`, `RegisterFlow`, `LoginView`, `ParentSettingsView`, `RoadmapView`), When render trên viewport hẹp (mobile 360px) và desktop, Then toàn bộ thẻ, nút, bottom nav và header không có tràn ngang hoặc nhãn nút điều hướng bị bẻ dòng lỗi, và toàn bộ 292+ unit tests hiện có tiếp tục pass 100%.

## 4. Thiết kế kỹ thuật & Ranh giới

- **Shared UI (`src/components/ui/`)**:
  - `ChildGenderContext.tsx` (`ChildGenderProvider`, `useChildGender`, `getGenderLabel`)
  - `ZdogIcon3D.tsx` (`ZdogIcon3D`, `ZdogIconName`, `resolveGenderMascotIcon`)
  - `MascotAvatar.tsx` (hiển thị mascot 3D theo giới tính thay thế ảnh tĩnh đơn điệu ở header/child hero/session)
  - Cập nhật `PlayfulSticker.tsx` (thêm gradient 3D clay + biến thể theo giới tính) & `AnimatedSceneBanner.tsx` (biến thể cảnh 2D/3D theo giới tính)
- **Types & Storage**:
  - `src/types/care.ts`, `src/features/auth/`, `src/features/demo-shell/services/familyStateStorage.ts`, `workspaceTransfer.ts`
- **Shell & Views**:
  - `RegisterFlow.tsx`, `DemoAccountView.tsx`, `ChildProfileEditor.tsx`, `ParentSettingsView.tsx`, `ParentMobileShell.tsx`, `ChildHomeView.tsx`, `HomePopup3DScene.tsx`, `DemoShell.tsx`
- **Dependencies mới**:
  - `zdog` (dependencies), `@types/zdog` (devDependencies)
