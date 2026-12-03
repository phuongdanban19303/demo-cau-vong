# Spec: Rút gọn luồng Hoàn tất hồ sơ 5 bước, Confirm Đặt lại dữ liệu & Giữ thông tin đăng ký

- **Trạng thái**: Implemented
- **Ngày tạo**: 2026-12-03

## 1. Mục tiêu & Ngữ cảnh

1. `ChildProfileEditor` hiện hiển thị toàn bộ phần nhập thông tin bé + 5 câu hỏi dài theo chiều dọc gây cuộn rất dài trên màn hình mobile.
2. Nút **Đặt lại dữ liệu ban đầu** trong `ParentSettingsView` gọi reset ngay không có hộp thoại xác nhận.
3. Khi reset dữ liệu hoặc khi state draft chưa có dữ liệu tài khoản, `ChildProfileEditor` làm mất tên gọi ở nhà, ngày sinh và tên phụ huynh đã đăng ký.

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] **Hoàn tất hồ sơ dạng Wizard 5 bước gọn**:
  - Thông tin bé & gia đình khi đã đầy đủ (`name`, `birthDate`, `companionName`) hiển thị thành dải tóm tắt gọn kèm nút **Chỉnh sửa** (chỉ mở form 3 ô nhập khi người dùng bấm Chỉnh sửa hoặc khi thiếu thông tin).
  - Mỗi bước chỉ hiển thị **1 câu hỏi** (`Câu 1/5` → `Câu 5/5`) kèm thanh tiến độ + 5 nút bước bấm chuyển nhanh ở đầu trang và nút **Bước trước** / **Tiếp theo** ở chân thẻ; bước 5 (hoặc khi chỉnh sửa hồ sơ đã đủ 5 câu) có nút **Lưu hồ sơ & Mở Góc Học Tập** / **Lưu thay đổi hồ sơ**.
- [ ] **Confirm khi Đặt lại dữ liệu ban đầu**:
  - Bấm **Đặt lại dữ liệu ban đầu** trong `ParentSettingsView` mở `Modal` xác nhận (`Xác nhận đặt lại dữ liệu`) với 2 nút **Hủy** và **Đặt lại dữ liệu**; chỉ gọi `onResetFamilyData` khi xác nhận.
- [ ] **Giữ và đồng bộ thông tin đăng ký của bé & phụ huynh**:
  - `DemoShell` ưu tiên điền fallback từ `state.childProfile`, `state.parentProfile` và `accountRecord` (`child.name`, `child.birthDate`, `parent.name`) vào `initialInput` của `ChildProfileEditor` kèm `key` đồng bộ.
  - `handleResetFamilyData` khi reset cho tài khoản đã đăng nhập sẽ khôi phục lại trạng thái khởi tạo có sẵn thông tin bé & phụ huynh đã đăng ký qua `initializeAccountWorkspace` thay vì xóa trắng thành trống.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **AC-1**: Given `ChildProfileEditor` nhận `initialInput` có sẵn tên bé và ngày sinh, When render lần đầu, Then hiển thị dải tóm tắt gọn (kèm nút **Chỉnh sửa**) và chỉ hiển thị **Câu 1/5** (không hiển thị đồng thời Câu 2–5 gây dài trang).
- [ ] **AC-2**: Given người dùng trả lời từng câu và bấm **Tiếp theo** qua Câu 1 → 5, When hoàn thành Câu 5, Then nút lưu được bật và gọi `onSave` với đủ `confirmedSections` và đáp án.
- [ ] **AC-3**: Given người dùng bấm **Đặt lại dữ liệu ban đầu** trong `ParentSettingsView`, When hộp thoại xác nhận mở, Then bấm **Hủy** không gọi `onResetFamilyData`; bấm **Đặt lại dữ liệu** mới gọi `onResetFamilyData`.
- [ ] **AC-4**: Given tài khoản đã đăng ký tên bé (`Bé Bí`) và ngày sinh (`2024-01-03`), When người dùng reset dữ liệu rồi mở lại **Hoàn tất hồ sơ**, Then tên gọi ở nhà (`Bé Bí`), ngày sinh (`2024-01-03`) và người đồng hành (`Bố Trung`) vẫn hiển thị đầy đủ.

## 4. Thiết kế kỹ thuật & Ranh giới

- `src/features/parent-onboarding/components/ChildProfileEditor.tsx`
- `src/features/demo-shell/components/ParentSettingsView.tsx`
- `src/features/demo-shell/components/DemoShell.tsx`
- `src/styles/index.css`
