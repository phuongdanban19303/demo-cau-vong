# Spec: Mobile Onboarding 4 Slide, Đăng ký 3 Bước & Đăng nhập SĐT/Mật khẩu

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-03
- **User Story liên quan**: [mobile-onboarding-va-dang-ky-tai-khoan.md](../06-User-Stories/mobile-onboarding-va-dang-ky-tai-khoan.md)

## 1. Mục tiêu & Ngữ cảnh

Chuyển điểm khởi đầu của App Cầu Vồng từ giao diện demo khách sang trải nghiệm ứng dụng di động thực thụ:

- Người dùng mới mở app sẽ xem 4 slide giới thiệu luân phiên (bộ ảnh `src/assets/illustrations/onboarding-cau-vong-v1/`) theo bố cục app Vuihoc.
- Chọn **Bắt đầu ngay** để đăng ký 3 bước (SĐT & Mật khẩu → Thông tin bố mẹ → Thông tin bé + phân loại độ tuổi) rồi mới vào **Tạo hồ sơ cho con (`Hiểu con`)**.
- Chọn **Đã có tài khoản** để đăng nhập bằng SĐT & Mật khẩu, có hiển thị sẵn thông tin SĐT & mật khẩu của 2 tài khoản demo bên dưới để nhập vào form.

## 2. Yêu cầu chức năng (Functional Requirements)

- [x] **Onboarding Carousel 4 slide**:
  - Hiển thị lần lượt 4 ảnh PNG (`01-hieu-pho-tu-ky.png`, `02-giai-phap-dong-hanh.png`, `03-tien-bo-cua-con.png`, `04-lich-tap-va-hoc-lieu.png`) theo tỷ lệ gốc (`width: 100%; height: auto; object-fit: contain`) trên nền `#FFF8ED`.
  - Tự động luân phiên slide mỗi ~4 giây (tạm dừng khi người dùng chạm/vuốt hoặc bật `prefers-reduced-motion`).
  - Hỗ trợ vuốt trái/phải và chấm chỉ báo chuyển slide, có `aria-label` tiếng Việt đầy đủ.
  - Hai nút CTA ở đáy màn hình: **"Bắt đầu ngay"** (nút chính) và **"Đã có tài khoản"** (nút phụ).
- [x] **Đăng ký tài khoản mới (3 bước)**:
  - **Bước 1**: Nhập Số điện thoại (định dạng SĐT Việt Nam 10 số bắt đầu bằng `0`) và Mật khẩu (tối thiểu 6 ký tự). Kiểm tra trùng SĐT với các tài khoản đã có.
  - **Bước 2**: Nhập Tên bố/mẹ và Email (validate định dạng email).
  - **Bước 3**: Nhập Tên bé và Ngày sinh (`YYYY-MM-DD`, không vượt quá ngày hiện tại). Tự động tính tuổi và phân loại theo 3 nhóm:
    - `2-4`: Từ 2 đến dưới 4 tuổi (`2 <= tuổi < 4`)
    - `4-6`: Từ 4 đến dưới 6 tuổi (`4 <= tuổi < 6`)
    - `6-8`: Từ 6 đến dưới 8 tuổi (`6 <= tuổi < 8`)
    - Nếu tuổi `< 2` hoặc `>= 8`, hiển thị thông báo rõ ràng và chưa cho hoàn tất bước 3.
  - Hoàn tất đăng ký: Lưu tài khoản + thông tin phụ huynh/bé vào local storage, tự động đăng nhập và chuyển thẳng sang tab **Hiểu con** (Tạo hồ sơ cho con) với Tên bé, Ngày sinh, Nhóm tuổi và Tên bố mẹ đã điền sẵn.
- [x] **Đăng nhập ("Đã có tài khoản")**:
  - Form nhập **Số điện thoại** và **Mật khẩu** (có nút ẩn/hiện mật khẩu).
  - Hiển thị 2 tài khoản demo bên dưới form (SĐT & Mật khẩu rõ ràng) để người dùng nhập lên ô đăng nhập (kèm nút "Điền nhanh" tùy chọn):
    - Demo 1 (`demo-parent-a`): SĐT `0912345678`, Mật khẩu `123456` — Mẹ Minh Anh · Bé Bông (Nhóm 2–4 tuổi, đã có lộ trình mẫu).
    - Demo 2 (`demo-parent-b`): SĐT `0987654321`, Mật khẩu `123456` — Bố Hoàng Nam · Bé An (Nhóm 4–6 tuổi, chưa hoàn tất hồ sơ).
  - Xác thực được cả 2 tài khoản demo lẫn mọi tài khoản mới đăng ký trên thiết bị.
- [x] **Quản lý tài khoản trong app**:
  - Tab/màn hình **Tài khoản** hiển thị thông tin phụ huynh (tên, SĐT, email), thông tin bé (tên, ngày sinh, tuổi, nhóm tuổi), nút mở **Hiểu con**, nút **Đăng xuất** (quay về 4 slide onboarding) và nút **Xóa dữ liệu tài khoản**.
  - Lưu trữ `birthDate` và `ageGroup` trong `ChildProfile` & `ProfileSectionForm` phần 1 (`Hiểu con`).

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **AC-01**: Given người dùng mới mở app (`localStorage` trống) When render `<App />` Then hiển thị 4 slide onboarding bắt đầu từ slide 1, có chấm chỉ báo và 2 nút "Bắt đầu ngay", "Đã có tài khoản", không hiển thị menu tab phụ huynh.
- [ ] **AC-02**: Given carousel đang hiển thị (không bật `prefers-reduced-motion`) When thời gian trôi qua 1 chu kỳ Then slide tự động chuyển luân phiên `1 → 2 → 3 → 4 → 1`; When người dùng chọn chấm slide 3 hoặc vuốt Then slide chuyển đúng chỉ số và tạm dừng auto-rotate theo thao tác.
- [ ] **AC-03**: Given hàm phân loại độ tuổi nhận ngày sinh tương ứng 3 tuổi, 5 tuổi, 7 tuổi When tính toán Then trả về đúng `'2-4'`, `'4-6'`, `'6-8'` cùng nhãn tiếng Việt tương ứng; Given tuổi `< 2` hoặc `>= 8` Then trả về `ageGroup: null` và `isSupportedAge: false`.
- [ ] **AC-04**: Given người dùng bấm "Bắt đầu ngay" When điền đủ Bước 1 (SĐT + mật khẩu) → Bước 2 (Tên bố mẹ + Email) → Bước 3 (Tên bé + Ngày sinh hợp lệ) và xác nhận Then lưu tài khoản, tự động đăng nhập và mở thẳng màn hình **Hiểu con** với Tên bé, Ngày sinh, Nhóm tuổi và Tên bố mẹ đã điền sẵn.
- [ ] **AC-05**: Given người dùng bấm "Đã có tài khoản" When màn hình đăng nhập mở Then hiển thị ô nhập SĐT, ô nhập Mật khẩu và 2 tài khoản demo (`0912345678 / 123456`, `0987654321 / 123456`) bên dưới; When nhập đúng SĐT & mật khẩu Then đăng nhập vào đúng workspace của tài khoản đó; When nhập sai Then hiện thông báo lỗi.
- [ ] **AC-06**: Given người dùng đã đăng nhập When mở **Tài khoản** và bấm **Đăng xuất** Then quay lại màn hình 4 slide onboarding mà vẫn giữ dữ liệu tài khoản để đăng nhập lại.
- [ ] **AC-07 (Edge case)**: Người dùng legacy có dữ liệu `schemaVersion: 4` đã kích hoạt lộ trình vẫn mở được app bình thường không bị mất dữ liệu.

## 4. Thiết kế kỹ thuật & Ranh giới

- **Assets**: `src/assets/illustrations.ts` (`ONBOARDING_SLIDES`).
- **Types**: `src/types/care.ts` (`ChildAgeGroup`, `birthDate`, `ageGroup`), `src/features/auth/types/auth.types.ts` (`RegisteredAccount`, `ParentAccountProfile`, `DemoSession`).
- **Services**:
  - `src/features/auth/services/childAge.ts` (tính tuổi & phân loại 3 nhóm `2-4`, `4-6`, `6-8`).
  - `src/features/auth/services/accountRegistry.ts` (2 tài khoản demo SĐT+pass, đăng ký, đăng nhập, seed workspace demo).
  - `src/features/auth/services/demoSession.ts` (hỗ trợ cả `demo-parent-*` và tài khoản đăng ký mới).
- **Components**:
  - `src/features/auth/components/OnboardingCarousel.tsx`
  - `src/features/auth/components/RegisterFlow.tsx`
  - `src/features/auth/components/LoginView.tsx`
  - `src/features/auth/components/MobileWelcomeFlow.tsx`
  - `src/features/auth/components/DemoAccountView.tsx` (cập nhật giao diện tài khoản mobile thật)
- **Tích hợp**: `src/features/parent-onboarding/components/ProfileSectionForm.tsx`, `src/features/demo-shell/components/DemoShell.tsx`, `src/features/demo-shell/services/familyStateStorage.ts`.
