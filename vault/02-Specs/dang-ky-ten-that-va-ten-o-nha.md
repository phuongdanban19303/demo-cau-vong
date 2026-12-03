# Spec: Đăng ký tên thật và tên gọi ở nhà

- **Trạng thái**: Implemented.
- **Ngày tạo**: 2026-12-03.

## 1. Mục tiêu

Thêm ô “Tên thật của con” và đổi nhãn hiện có thành “Tên gọi ở nhà của bé” ở bước 3 đăng ký.

## 2. Yêu cầu

- Tên thật và tên gọi ở nhà đều bắt buộc với đăng ký mới, loại khoảng trắng đầu/cuối khi lưu.
- Dùng ImeInput, không giới hạn ký tự chữ theo biểu thức chính quy.
- RegisterAccountInput thêm childFullName: string; RegisteredAccountRecord.child thêm fullName?: string để đọc tài khoản cũ.
- Giữ child.name là tên ở nhà; ChildProfile thêm fullName?: string.
- Khởi tạo hồ sơ gia đình và bản nháp từ tài khoản phải mang cả hai tên; tải lại giữ fullName.
- Không yêu cầu tài khoản cũ hoặc demo bổ sung tên thật; không đổi schema cho trường tùy chọn tương thích ngược.

## 3. Tiêu chí nghiệm thu

- Given bước 3, When người dùng nhập hai tên và ngày sinh hợp lệ, Then callback/tài khoản lưu hai tên riêng.
- Given tên thật chỉ gồm khoảng trắng, When hoàn tất, Then báo “Vui lòng nhập tên thật của con.” và không lưu tài khoản.
- Given tên ở nhà rỗng, When hoàn tất, Then báo “Vui lòng nhập tên gọi ở nhà của bé.”.
- Given tài khoản vừa đăng ký, When đăng nhập lại và khởi tạo/tải hồ sơ, Then tên thật và tên ở nhà còn nguyên.
- Given tài khoản cũ không có fullName, Then luồng đăng nhập và hồ sơ vẫn đọc bình thường.

## 4. Ranh giới

Feature auth và cầu nối hồ sơ demo-shell; kiểu dùng chung ChildProfile. Không sửa luồng banner hoặc các mục nhập ngoài đăng ký. Không thay kiến trúc, không cần ADR.
