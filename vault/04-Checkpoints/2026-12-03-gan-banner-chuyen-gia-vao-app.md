# Checkpoint: Đã gắn banner chuyên gia vào app

- Người dùng yêu cầu thay trực tiếp banner thứ 2 trong ứng dụng bằng hình chuyên gia y tế đã tạo.
- Đã đổi import ảnh số 2 trong `src/assets/illustrations.ts` sang `onboarding-cau-vong-v2/02-chuyen-gia-y-te.png`, cập nhật title và alt cùng nội dung “Chuyên gia y tế đồng hành”.
- Slide 1, 3, 4 và điều hướng giữ nguyên. Không sửa các thay đổi khác đang có trong workspace.
- Story và spec: `thay-banner-2-chuyen-gia-y-te.md` trong thư mục tương ứng của vault.
- TDD: Cập nhật test điều hướng hiện có để yêu cầu ảnh chuyên gia, xác nhận thất bại vì thiếu ảnh/mô tả mới trước khi sửa dữ liệu. Test kiểm tra cả alt và đường dẫn ảnh.
- `npm.cmd run verify` exit 0: typecheck, lint, format, toàn bộ test và production build đạt. Build đã xuất `02-chuyen-gia-y-te-Bl85bg9V.png`. Log: `output/verify-banner-2-integrated.log`. Cảnh báo React act và chunk size không làm thất bại harness.
- Không có công cụ Supermemory trong phiên; lưu checkpoint cục bộ.
