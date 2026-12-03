# Banner ngang đồng hành Implementation Plan

> **For agentic workers:** Dùng superpowers:executing-plans cho thay đổi gọn này. Các bước theo TDD; thực thi trực tiếp trong workspace hiện có để giữ các chỉnh sửa đang diễn ra.

**Goal:** Ba banner ngang gọn trong đầu Trang chủ, nội dung và tương tác rõ trên điện thoại.
**Architecture:** Một component nội bộ home sở hữu trạng thái ảnh đang chọn và CSS module; HomePage truyền ba callback hiện có.
**Tech Stack:** React 19, TypeScript, Vitest, CSS module, ảnh PNG sinh bằng image_gen.
**Spec:** [banner-ngang-dong-hanh.md](../02-Specs/banner-ngang-dong-hanh.md).

## Global Constraints

- Tiêu đề tối đa 7 từ; mô tả tối đa 12 từ; vùng banner tối đa 33svh.
- Không tự chạy carousel, không thêm bài dài; giữ các section bên dưới.
- Alias @/, strict TypeScript, không thêm dependency, không commit thay đổi đang có của người dùng.

## Review Focus

- Ảnh và chữ không chồng lấn ở màn hình 360 px.
- Vuốt dọc không đổi chủ đề; vuốt ngang và touch cancel không kích hoạt nhầm.
- Bấm chọn chủ đề không gọi callback nội dung; chạm banner gọi đúng callback.
- Nội dung đọc được và có trạng thái chọn cho trình đọc màn hình.
- Hero và nút hiện có vẫn hoạt động; không tác động màn đăng nhập.

## Task 1: Tài nguyên và baseline

- [x] Sinh ba ảnh ngang 5:2 có chữ tiếng Việt trong ảnh theo yêu cầu bổ sung; lưu prompt và nguồn.
- [x] Chạy npm.cmd run verify và ghi checkpoint trước triển khai.

## Task 2: Component và tích hợp

- Create: src/features/home/components/HomeGuidanceBanners.tsx, HomeGuidanceBanners.module.css, HomeGuidanceBanners.test.tsx.
- Modify: src/features/home/components/HomePage.tsx, HomePage.test.tsx.
- Interface: HomeGuidanceBanners({ onUnderstand, onCommunication, onHealth }: callbacks bắt buộc void).
- [x] Red: Test chọn ba chủ đề, callback, vuốt ngang/dọc/cancel, và tích hợp Trang chủ.
- [x] Green: Component nút banner + ba nút chọn; không interval; CSS chiều cao 33svh và tranh object-fit contain.
- [x] Thay khối tranh hero, giữ h1/phụ đề và hai nút mở học liệu/Hiểu con.
- [x] Chạy test liên quan; sau đó npm.cmd run verify.
- [x] Rà soát diff, thử công cụ xem trước; công cụ trình duyệt chưa kết nối, xác nhận dev server HTTP 200, cập nhật checkpoint và bàn giao ảnh.
