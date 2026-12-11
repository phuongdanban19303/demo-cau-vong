# User Story — Nâng cấp trang Truyện Xã Hội Video & Giao diện Mẹo Bố Mẹ 3D

- **Ngày tạo:** 2026-12-11
- **Tính năng:** `toi-uu-truyen-xa-hoi-video-va-meo-bo-me-3d`
- **Spec liên quan:** [[02-Specs/toi-uu-truyen-xa-hoi-video-va-meo-bo-me-3d]]

---

## US-1: Đồng bộ nội dung & trực quan trang Truyện Xã Hội sang trải nghiệm Video

- **Là** phụ huynh mở mục **Truyện Xã Hội** trong Góc Học Tập,
- **Tôi muốn** đầu trang, nhãn tiến độ, mô tả và các thẻ truyện phản ánh đúng rằng đây là **Video Truyện Xã Hội thực hành tương tác** (không còn chữ cũ “4–5 tranh”, “Đã đọc”, “Đọc trước”), kèm hình khối 3D pastel dịu mắt,
- **Để** tôi nhận biết ngay cách xem và thực hành cùng con trước tình huống mới và thấy hứng thú hơn khi mở cùng bé.

### Tiêu chí chấp nhận

1. Đầu trang hiển thị nhãn **Video Truyện Xã Hội tương tác**, tiến độ **Đã xem X/4 video** kèm thanh tiến độ 3D dịu mắt và mô tả hướng dẫn xem & thực hành trước 15–30 phút.
2. Đầu trang có biểu tượng 3D `ZdogIcon3D` (`social-video-stage`) xoay nhẹ dịu giác quan (tôn trọng `prefers-reduced-motion`).
3. Thẻ từng truyện có giao diện 3D pastel nổi khối, nút Play 3D trên ảnh bìa, dải tóm tắt các nhịp ngôi sao thực hành và 2 nút bấm 3D nổi (`Xem video thực hành` & `Mẹo bố mẹ`).

---

## US-2: Giao diện Mẹo Bố Mẹ 3D đẹp, sinh động và dễ thao tác

- **Là** phụ huynh bấm nút **Mẹo bố mẹ** trên một thẻ Truyện Xã Hội,
- **Tôi muốn** hộp thoại Mẹo thực hành hiển thị trực quan bằng **sân khấu 3D sinh động theo đúng chủ đề truyện**, khung tóm tắt chuẩn bị nổi khối, dải nút ngôi sao tương tác mở nhanh đúng đoạn video và **3 thẻ bước đánh số 3D** thay cho danh sách chấm tròn phẳng,
- **Để** tôi nắm trọn mẹo đồng hành trong vài giây và chạm mở video thực hành cùng con ngay lập tức.

### Tiêu chí chấp nhận

1. Modal **Mẹo thực hành** hiển thị dạng hộp thoại trung tâm 3D (`variant="center"`) mang tông màu pastel tương ứng câu chuyện (`mint`, `lavender`, `sky`, `peach`).
2. Phần đầu modal có sân khấu 3D tương tác Three.js (`ParentTip3DScene`, có fallback SVG 3D khi không có WebGL) dựng hình riêng cho từng truyện (`haircut`, `bedtime`, `loud-noise`, `wait-turn`).
3. Danh sách mẹo trình bày thành các thẻ bước 3D có huy hiệu số nổi (`1`, `2`, `3`), kèm dải nút ngôi sao 3D cho phép chạm để mở thẳng video tại nhịp thực hành tương ứng.
4. Không tràn ngang trên Mobile (`390×844`) và Desktop (`1280×800`), tuân thủ đầy đủ `prefers-reduced-motion`.
