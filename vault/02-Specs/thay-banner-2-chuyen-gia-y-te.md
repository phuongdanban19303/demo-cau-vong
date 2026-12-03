# Spec: Thay banner số 2 trong app

Yêu cầu đã được người dùng xác nhận trực tiếp: gắn banner chuyên gia y tế vào vị trí số 2 ngay trong app.

## Thay đổi

- `src/assets/illustrations.ts`: Dùng `onboarding-cau-vong-v2/02-chuyen-gia-y-te.png` cho slide 2; cập nhật title và alt phù hợp nội dung ảnh.
- Giữ slide 1, 3, 4 và cơ chế điều hướng hiện có.
- Không thay đổi kiến trúc; không cần ADR.

## Tiêu chí chấp nhận

- Given màn giới thiệu, When chuyển tới slide số 2, Then ảnh sử dụng file `02-chuyen-gia-y-te.png` và có mô tả “Chuyên gia y tế đồng hành”.
- Given carousel hiện tại, When chuyển qua cả 4 slide, Then thứ tự và điều hướng vẫn hoạt động.

## Kế hoạch kiểm chứng

1. Cập nhật test điều hướng đang có để kiểm tra ảnh chuyên gia, chạy thấy thất bại trước khi sửa dữ liệu.
2. Thay đường dẫn, title và alt của slide 2.
3. Chạy `npm.cmd run verify`, ghi checkpoint kết quả.
