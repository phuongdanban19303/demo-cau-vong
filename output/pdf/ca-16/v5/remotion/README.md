# Con thấy thế nào? — Gói đồng bộ Video 2D & Sách tranh Thực hành V5 (Ca 16)

Bản **V5** nâng cấp đồng thời **video hoạt hình 2D** và **bài đọc sách tranh 5 trang + thực hành 3 bước**, dùng chung 100% cùng một thiết kế nhân vật (An & cô giáo), bảng màu sách tranh dịu mắt, hai giọng tiếng Việt tự nhiên và bộ 5 icon cảm giác – nhu cầu.

## Thành phần bàn giao trong `output/pdf/ca-16/v5/`

- `video-ca-16-v5.mp4`: Video hoạt hình 2D 1080p (16:9, 30 fps, 22 giây), có hai giọng Việt liền mạch, phụ đề đồng bộ và thẻ biểu tượng `Hơi mệt`, `Ngồi nghỉ` hiện đúng nhịp từ khóa.
- `bai-doc-v5.html`: Sách tranh 5 trang + bài thực hành 3 bước (_Nhớ lại chuyện của An_ → _Đến lượt con_ → _Thử nói cùng ba mẹ_), nhúng sẵn toàn bộ 20 tệp giọng tiếng Việt để mở ngoại tuyến ngay từ máy.
- `assets/images/`: 8 tranh 16:9 xuất trực tiếp từ cùng rig nhân vật V5 (`page-1-play.jpg` .. `page-5-rest.jpg`, `practice-1-recall.jpg`, `practice-2-yourturn.jpg`, `practice-3-walkhome.jpg`).
- `assets/characters/`: Bảng nhân vật mẫu chính diện – 3/4, bảng tư thế/biểu cảm và nền sân trường V5.
- `remotion/`: Mã nguồn Remotion đầy đủ (`AnRig.tsx`, `TeacherRig.tsx`, `PropsAndIcons.tsx`, `BookStillsV5.tsx`, `VideoV4.tsx`, `timeline.ts`).

## Lệnh render lại video V5

```bash
npm install
npm run render
```
