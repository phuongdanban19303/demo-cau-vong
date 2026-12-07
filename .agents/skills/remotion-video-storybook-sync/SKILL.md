---
name: remotion-video-storybook-sync
description: >-
  Quy trình đồng bộ một nguồn sự thật giữa video hoạt hình Remotion (MP4) và bộ tranh
  tĩnh của sách tranh/bài đọc tương tác HTML ngoại tuyến. Dùng khi cần chọn khung hình
  truyện, xuất lại ảnh từ Remotion Still, kiểm tra HTML ngoại tuyến và đối chiếu MP4 với
  bộ tranh trước khi bàn giao cùng nhau.
---

# Remotion Video & Storybook Sync

Skill này đảm bảo **video hoạt hình 2D** và **sách tranh / bài đọc thực hành HTML ngoại tuyến** luôn đồng nhất tuyệt đối về thiết kế nhân vật, tư thế, đạo cụ, bảng màu và bối cảnh bằng cách xuất cả hai từ cùng một phiên bản mã nguồn Remotion.

## Điều kiện áp dụng

Áp dụng khi:

- Sửa rig nhân vật, chuyển động, đạo cụ hoặc bố cục cảnh trong Remotion và cần cập nhật đồng thời MP4 lẫn bộ ảnh minh họa cho bài đọc.
- Thêm, chỉnh sửa hoặc rà soát các composition `Still` trong `Root.tsx` để xuất tranh trang truyện và tranh thực hành.
- Kiểm thử và bàn giao gói đồng bộ gồm `*.mp4`, `*.html` ngoại tuyến, thư mục `assets/images/` và mã nguồn `remotion/`.

## Quy trình chuẩn

### 1. Một nguồn sự thật (Single Source of Truth)

- **Trang truyện**: Render trực tiếp từ cùng thành phần sân khấu thế giới (`AnimatedWorld` hoặc tương đương) đã chỉnh sửa trong video để nhân vật, biểu cảm, góc máy, ghế, bóng và ánh sáng khớp 100% giữa phim và sách.
- **Trang thực hành / bối cảnh mở rộng**: Tái sử dụng trực tiếp rig nhân vật và đạo cụ của dự án (cùng tỷ lệ, nét vẽ, bảng màu), không vẽ lại bằng bộ asset lệch phong cách.
- **Giữ bản gốc để đối chiếu**: Trước khi ghi đè đầu ra mới, sao lưu bản MP4, HTML và ảnh gốc vào thư mục tạm/scratch để so sánh trực tiếp trước–sau.

### 2. Chọn khung hình đại diện dễ đọc (Readable Keyframe Selection)

Với mỗi trang truyện và ảnh thực hành, kiểm tra khung hình được chọn trên cả màn hình lớn và tỷ lệ điện thoại:

- **Tránh khung chuyển tiếp khó đọc**: Không chốt ảnh ở khoảnh khắc mắt đang nháy, miệng méo chuyển âm, chân đang giữa pha nhấc khó phân biệt trụ/vung, hoặc tay đang ở nửa đường đổi cử chỉ.
- **Đọc rõ hành động trong 1 giây**:
  - Cảnh di chuyển: thấy rõ chân trụ bám đất và chân bước, thân hướng về phía hành động.
  - Cảnh giao tiếp / hỏi / chỉ dẫn: thấy rõ hướng ánh mắt, cử chỉ tay mềm mại và nhân vật đối diện.
  - Cảnh ngồi nghỉ & đạo cụ: thấy rõ hông tựa đúng mặt ghế, góc gập gối tự nhiên và vị trí đạo cụ hợp lý.
- Nếu khung gốc rơi vào tư thế chuyển tiếp khó đọc sau khi nâng cấp chuyển động, **dịch mốc `worldFrame`** trong tệp Still sang khung đọc rõ nhất thuộc cùng phân cảnh.

### 3. Xuất đồng bộ từ cùng phiên bản mã nguồn

1. Chạy lint, typecheck và unit test của dự án trước khi xuất bản chính thức.
2. Render thử các đoạn ngắn quan trọng (ví dụ: đoạn bắt/đi và đoạn đến ghế/ngồi/đặt đạo cụ) để kiểm tra sớm trước khi render toàn bộ video.
3. Sau khi chốt mã nguồn cuối cùng:
   - Render MP4 hoàn chỉnh bằng đúng cấu hình của package Remotion (độ phân giải, fps, số frame, codec).
   - Xuất toàn bộ các `Still` đã đăng ký trong `Root.tsx` bằng CLI của Remotion (ví dụ `npx remotion still src/index.ts <StillId> <output-path> --image-format=jpeg`) đúng kích thước mục tiêu (ví dụ `1280×720`) và ghi đúng vào thư mục `assets/images/` mà HTML đang tải.

### 4. Kiểm tra HTML ngoại tuyến & Đối chiếu chéo MP4 ↔ Tranh

1. **Kiểm tra đường dẫn & tài nguyên trong HTML**:
   - Xác nhận mọi đường dẫn ảnh (`src`, mảng preload, nhánh tương tác thực hành) khớp chính xác với tên tệp trong `assets/images/` và không còn tài nguyên chết hay tham chiếu mạng ngoài bắt buộc.
   - Đảm bảo ảnh bài đọc vẫn là ảnh tĩnh sắc nét, giữ nguyên toàn bộ âm thanh tiếng Việt nhúng, lời thoại, các lựa chọn thực hành và chế độ giảm chuyển động (`prefers-reduced-motion` + nút chuyển đổi).
2. **Kiểm thử trực tiếp ở chế độ ngoại tuyến**:
   - Mở tệp HTML trực tiếp từ thư mục bàn giao (không phụ thuộc internet), xác nhận tất cả ảnh mới hiển thị đúng (`naturalWidth > 0`, kích thước đúng), nút tiến/lùi trang, nghe lại âm thanh, tất cả nhánh phản hồi thực hành và nút **Giảm chuyển động** hoạt động trơn tru.
3. **Đối chiếu MP4 và bộ tranh**:
   - Mở trực tiếp MP4 từ thư mục bàn giao: xem ở tốc độ thường và soi từng khung quanh các mốc hành động trọng yếu.
   - Đặt từng ảnh trang truyện cạnh khung tương ứng của MP4 để xác nhận đồng nhất nhân vật, tư thế, đạo cụ và màu sắc.

## Tiêu chí bàn giao

- [ ] Video MP4, bộ ảnh `assets/images/`, tệp HTML bài đọc và mã nguồn Remotion đều đến từ cùng một phiên bản mã cuối cùng.
- [ ] Không còn lỗi lint/typecheck/test ở mã nguồn Remotion và repo chính (`npm run verify` PASS).
- [ ] Mọi ảnh đều đã được mở xem trực tiếp ở đúng tệp bàn giao, đúng độ phân giải mục tiêu và khớp nội dung trang truyện/bước thực hành.
- [ ] Bài đọc HTML đã được kiểm tra ngoại tuyến với đầy đủ tính năng (ảnh, điều hướng, âm thanh, các nhánh thực hành, giảm chuyển động).
- [ ] Báo cáo bàn giao nêu rõ đường dẫn tệp, các mốc khung đã kiểm tra, bảng đối chiếu trước/sau và kết quả thực tế của từng bước kiểm thử.
