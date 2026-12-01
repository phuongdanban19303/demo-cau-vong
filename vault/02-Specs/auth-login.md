# Spec: Tính năng Đăng nhập Đa vai trò — App Cầu Vồng

- **Trạng thái**: Implemented
- **Ngày tạo**: 2026-11-27
- **Phạm vi**: Front-End Demo (`localStorage` + tài khoản mẫu + đăng nhập nhanh 1 chạm)

---

## 1. Mục tiêu & Ngữ cảnh

Bổ sung tính năng **Đăng nhập & Đăng xuất đa vai trò** cho nền tảng **App Cầu Vồng** theo cấu trúc Front-End Demo thuần (không phụ thuộc backend), đồng bộ với phong cách **Sensory-Safe Storybook UI** thân thiện và giữ nguyên khả năng trải nghiệm trực tiếp 4 bước đồng hành ngay khi mở ứng dụng.

### Lựa chọn thiết kế đã chốt

1. **Cơ chế xác thực**: Demo Front-End thuần sử dụng `localStorage`, bộ tài khoản mẫu có sẵn và nút đăng nhập nhanh 1 chạm.
2. **Luồng truy cập**: Mở app vẫn vào thẳng 4 bước (`DemoShell`), đồng thời hiển thị nút **"Đăng nhập"** trên Header để mở Modal đăng nhập bất kỳ lúc nào.
3. **Phạm vi form**: Chỉ gồm form **Đăng nhập** (`Số điện thoại` hoặc `Email` + `Mật khẩu`) và chức năng **Đăng xuất** (không thêm đăng ký/OTP/quên mật khẩu).
4. **Vai trò hỗ trợ**: Cho phép chọn 1 trong 3 vai trò khi đăng nhập: **Phụ huynh** (`parent`), **Giáo viên** (`teacher`), **Chuyên gia** (`specialist`).

---

## 2. Yêu cầu chức năng (Functional Requirements)

- [x] **FR-1 (Header & Trạng thái phiên)**:
  - Khi chưa đăng nhập: Header hiển thị nút **"Đăng nhập"** gọn gàng cạnh huy hiệu Sao và nút Reset.
  - Khi đã đăng nhập: Header hiển thị tên hiển thị + badge vai trò (`Phụ huynh` / `Giáo viên` / `Chuyên gia`) và nút **"Đăng xuất"**.
  - Hiển thị thanh thông tin ngữ cảnh vai trò ngắn gọn dưới Header để người xem demo thấy sự thay đổi góc nhìn theo vai trò (hồ sơ bé, lớp học, hoặc theo dõi lâm sàng) mà không gián đoạn luồng 4 bước.
- [x] **FR-2 (Modal Đăng nhập)**:
  - Sử dụng shared `Modal` (`@/components/ui`) với tiêu đề thân thiện.
  - Bộ chọn vai trò 3 nút pill (`Phụ huynh`, `Giáo viên`, `Chuyên gia`).
  - Ô nhập `Số điện thoại hoặc Email` và ô `Mật khẩu` (có nút bật/tắt hiển thị mật khẩu).
  - Kiểm tra hợp lệ đầu vào (rỗng, sai định dạng SĐT/Email, mật khẩu < 6 ký tự, sai thông tin, hoặc chọn nhầm vai trò của tài khoản) với thông báo lỗi tiếng Việt rõ ràng.
  - Khu vực **"Đăng nhập nhanh Demo (1 chạm)"** cho phép chọn trực tiếp 1 trong 3 tài khoản mẫu (`Phụ huynh`, `Giáo viên`, `Chuyên gia`) để vào ngay, đồng thời hiển thị thông tin SĐT/Email & mật khẩu mẫu để tiện nhập tay kiểm thử.
- [x] **FR-3 (Lưu phiên & Đăng xuất)**:
  - Lưu phiên đăng nhập vào `localStorage` (`app-cau-vong-auth-session-v1`) và tự khôi phục khi tải lại trang.
  - Xử lý an toàn khi `localStorage` bị lỗi hoặc chứa JSON sai cấu trúc.
  - Bấm **"Đăng xuất"** xóa phiên khỏi state và `localStorage`, trả Header về nút **"Đăng nhập"**.

---

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [x] **AC-1 (Luồng mở app & Modal)**: Given người dùng chưa đăng nhập mở app, When quan sát trang chủ, Then vẫn thao tác được luồng 4 bước bình thường và thấy nút `"Đăng nhập"` trên Header; When bấm `"Đăng nhập"`, Then Modal đăng nhập mở ra với đủ 3 vai trò, 2 ô nhập liệu và 3 nút đăng nhập nhanh 1 chạm.
- [x] **AC-2 (Kiểm tra hợp lệ & thông báo lỗi)**: Given Modal đăng nhập đang mở, When nhập thiếu trường, sai định dạng SĐT/Email, mật khẩu ngắn hơn 6 ký tự, sai mật khẩu hoặc chọn nhầm vai trò, Then hiển thị thông báo lỗi cụ thể bằng tiếng Việt và không đóng Modal.
- [x] **AC-3 (Đăng nhập qua form theo từng vai trò)**: Given người dùng chọn vai trò (`Phụ huynh` / `Giáo viên` / `Chuyên gia`) và nhập đúng SĐT hoặc Email + mật khẩu của tài khoản mẫu, When bấm `"Đăng nhập"`, Then Modal đóng, Header hiển thị tên + badge vai trò + nút `"Đăng xuất"`, và phiên được lưu vào `localStorage`.
- [x] **AC-4 (Đăng nhập nhanh 1 chạm & Khôi phục phiên)**: Given người dùng bấm nút đăng nhập nhanh 1 chạm của một vai trò bất kỳ, When kích hoạt, Then đăng nhập thành công ngay với vai trò đó và lưu phiên; Given `localStorage` đã có phiên hợp lệ, When render lại app, Then giữ nguyên trạng thái đã đăng nhập.
- [x] **AC-5 (Đăng xuất & Chịu lỗi dữ liệu hỏng)**: Given người dùng đang đăng nhập, When bấm `"Đăng xuất"`, Then phiên bị xóa khỏi `localStorage` và Header hiện lại nút `"Đăng nhập"`; Given `localStorage` chứa dữ liệu hỏng/không hợp lệ, When khởi tạo app, Then app vẫn khởi động an toàn ở trạng thái chưa đăng nhập.

---

## 4. Thiết kế kỹ thuật & Ranh giới

- Feature slice mới: `src/features/auth/`
  - `types/auth.types.ts`: `UserRole`, `AuthUser`, `AuthSession`, `DemoAccount`, `LoginCredentials`, `AuthResult`, `RoleMeta`.
  - `data/accounts.data.ts`: Danh sách tài khoản mẫu và metadata 3 vai trò (`Phụ huynh`, `Giáo viên`, `Chuyên gia`).
  - `services/authService.ts`: Validate SĐT/Email & mật khẩu, xác thực tài khoản mẫu, đăng nhập nhanh theo vai trò, đọc/ghi/xóa session trong `localStorage` an toàn.
  - `hooks/authContext.ts`, `hooks/AuthProvider.tsx`, `hooks/useAuth.ts`: Quản lý trạng thái xác thực toàn app (có guard tránh lồng provider khi test `<App />` trực tiếp).
  - `components/RoleIcon.tsx` & `components/LoginModal.tsx`: Icon vai trò dùng chung và Modal đăng nhập đa vai trò + ẩn/hiện mật khẩu + đăng nhập nhanh 1 chạm.
  - `index.ts`: Chỉ export public API của feature `auth`.
- Tích hợp:
  - `src/app/providers.tsx` & `src/App.tsx`: Bọc `AuthProvider`.
  - `src/features/demo-shell/components/DemoShell.tsx`: Tích hợp nút Đăng nhập, badge tài khoản & vai trò, thanh ngữ cảnh vai trò, nút Đăng xuất và `LoginModal`.
  - `src/styles/index.css`: Bổ sung style cho Header actions, role context bar, modal đăng nhập và thẻ đăng nhập nhanh 1 chạm.
