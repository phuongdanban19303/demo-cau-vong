# Spec — Ghi nhanh hôm nay

- **Ngày tạo** 2026-12-04
- **Trạng thái** Đã triển khai
- **User story** [Ghi nhanh hôm nay](../06-User-Stories/ghi-nhanh-hom-nay.md)

## Mục tiêu

Đưa thao tác ghi sinh hoạt hằng ngày trong slide giới thiệu Cầu Vồng vào Trang chủ bố mẹ.

## Yêu cầu chức năng

- Thẻ Trang chủ có bốn nút Ăn uống, Giấc ngủ, Đi tiêu và Tâm trạng. Mỗi nút mở bảng dưới màn hình với vài lựa chọn quan sát ngắn và ghi chú tùy chọn tối đa 160 ký tự.
- Lưu từng lần ghi kèm thời điểm, hỗ trợ nhiều ghi nhận trong cùng ngày. Nếu lưu lỗi, giữ lựa chọn và ghi chú để thử lại. Một lần lưu hoặc thử lại tạo tối đa một bản ghi.
- Lịch sử gồm hôm nay và sáu ngày trước theo lịch địa phương, mới nhất trước và nhóm theo ngày. Hiện trạng thái rỗng khi chưa có ghi nhận trong khoảng này.
- Dữ liệu theo workspace hiện tại và đi qua cơ chế lưu đồng bộ của repo. Workspace cũ mở với nhật ký rỗng. Tính năng dành cho luồng bố mẹ.

## Tiêu chí nghiệm thu

1. Bố mẹ mở mục Giấc ngủ, chọn một quan sát, thêm ghi chú và lưu. Mở lịch sử thấy nội dung mới, tải lại vẫn thấy.
2. Lịch sử nhận bản ghi ở ngày thứ sáu trước hôm nay, loại ngày thứ bảy và ngày tương lai. Bản ghi cùng ngày xếp theo thời điểm.
3. Lưu lỗi giữ dữ liệu đang nhập và cho thử lại. Bấm lặp trong cùng lần lưu tạo một bản ghi.
4. Workspace cũ và workspace mới có lịch sử rỗng cho tới khi bố mẹ ghi nhận.
