# Plan: Làm mới banner Trang chủ

- **Ngày lập**: 2026-12-03
- **Spec liên quan**: [Làm mới banner Trang chủ](../02-Specs/lam-moi-banner-trang-chu.md)

## 1. Mục tiêu

Đưa năm ảnh minh họa mới và chữ đủ dấu vào banner Trang chủ, với điểm đến tương ứng cho từng ảnh.

## 2. File thay đổi

| File                                                        | Mục đích                                                  |
| :---------------------------------------------------------- | :-------------------------------------------------------- |
| `src/assets/illustrations/home-guidance-v3/`                | Năm ảnh WebP và prompt đã dùng                            |
| `src/features/home/components/HomeGuidanceBanners.tsx`      | Định nghĩa năm ảnh, mô tả và hành động                    |
| `src/features/home/components/HomeGuidanceBanners.test.tsx` | Kiểm tra ảnh mới, mô tả và thao tác với năm banner        |
| `src/features/home/components/HomePage.tsx` và test         | Kết nối và kiểm tra điểm đến trong trang của hai ảnh cuối |

## 3. TDD và xác minh

1. Cập nhật test kiểm tra đường dẫn bộ ảnh mới và mô tả, chạy trước khi đổi component để xác nhận test thất bại.
2. Tích hợp ảnh, đồng bộ mô tả với nội dung chữ và kết nối hai banner cuối với các phần hiện có.
3. Chạy `npm run verify` và kiểm tra năm banner trên điện thoại và desktop.

## 4. Phân công

- `research` đối chiếu nội dung của ba banner đầu với các mục Kiến thức cốt lõi.
- `browser` kiểm tra hiển thị và thao tác ngay trong app.
