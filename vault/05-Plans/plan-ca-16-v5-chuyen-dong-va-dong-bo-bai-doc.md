# Plan: Nâng cấp Chuyển động 2D & Đồng bộ Bài đọc Ca 16 V5

- **Trạng thái**: Implemented
- **Ngày lập**: 2026-12-07
- **Spec liên quan**: [ca-16-v5-chuyen-dong-va-dong-bo-bai-doc.md](../02-Specs/ca-16-v5-chuyen-dong-va-dong-bo-bai-doc.md)
- **Tuân thủ**: `AGENTS.md` (Story → Spec → Plan → TDD Red → Green → Refactor, No-Placeholder, Checkpoint)

---

## 1. Mục tiêu thay đổi

Xây dựng bộ động học 2D chuẩn khớp (`motionKinematics.ts`) với 2-bone IK và chân trụ bám đất trong hệ tọa độ sân khấu, áp dụng vào `AnRig.tsx`, `TeacherRig.tsx`, `VideoV4.tsx`, `BookStillsV5.tsx`, `timeline.ts`, rồi render thử → kiểm tra → render đồng bộ `video-ca-16-v5.mp4` + 8 ảnh JPEG 1280×720 → chạy quy trình rà soát Prompt 2 và kiểm thử ngoại tuyến `bai-doc-v5.html`.

## 2. Danh sách File dự kiến thay đổi

| File                                                        | Mục đích                                                                                                                                                                           |
| :---------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.agents/skills/natural-2d-character-motion/SKILL.md`       | Skill chuẩn thiết kế & kiểm tra chuyển động nhân vật 2D tự nhiên                                                                                                                   |
| `.agents/skills/remotion-video-storybook-sync/SKILL.md`     | Skill đồng bộ video Remotion & sách tranh HTML ngoại tuyến                                                                                                                         |
| `output/pdf/ca-16/v5/remotion/src/motionKinematics.ts`      | Bộ giải 2-bone IK, kế hoạch bước bám đất (world-space pinning), quỹ đạo bắt–ôm–đặt–thả bóng, cử chỉ nối tiếp vai–khuỷu–cổ tay, và tư thế đứng–ngồi liên tục cho An & Cô            |
| `output/pdf/ca-16/v5/remotion/src/motionKinematics.test.ts` | Test TDD hồi quy cho AC-01..AC-06 (chân trụ bám đất, bảo toàn chiều dài chi, liên tục đi–dừng, đứng–ngồi, giữ–thả bóng, cử chỉ Cô)                                                 |
| `output/pdf/ca-16/v5/remotion/src/AnRig.tsx`                | Vẽ chân & tay phân đoạn theo khớp (đùi–gối–cẳng chân–giày; cánh tay–khuỷu–cẳng tay–bàn tay), bỏ nhánh `seated < 0.5`, nối liền bóng khi cầm/đặt                                    |
| `output/pdf/ca-16/v5/remotion/src/TeacherRig.tsx`           | Vẽ chân & tay phân đoạn theo khớp, bỏ nhánh `seated < 0.5`, cử chỉ hỏi & chỉ ghế mềm mại nối tiếp vai–khuỷu–cổ tay                                                                 |
| `output/pdf/ca-16/v5/remotion/src/VideoV4.tsx`              | Kết nối `motionKinematics.ts` vào `AnimatedWorldV4`, căn cao độ ghế–hông–bóng chuẩn xác, tinh chỉnh foley bước chân & chạm bóng                                                    |
| `output/pdf/ca-16/v5/remotion/src/BookStillsV5.tsx`         | Xóa `StoryIconV4`/`StageSnapshot` chưa dùng (sửa lint), tối ưu mốc khung 5 trang truyện, nâng cấp `StillPractice3WalkHome` (chân trụ của An, tay cầm lá, khớp vai–tay–hông của Mẹ) |
| `output/pdf/ca-16/v5/remotion/src/timeline.ts`              | Thêm mốc phụ rõ ràng cho `ballTouchFloorFrame` / `retractEnd` nếu cần đồng bộ đặt–thả bóng và foley, giữ nguyên 660f và các mốc thoại/phụ đề/icon                                  |
| `vitest.config.ts`                                          | Thêm pattern test trong `output/pdf/ca-16/v5/remotion/src/**/*.test.ts` vào `npm run test`                                                                                         |
| `output/pdf/ca-16/v5/video-ca-16-v5.mp4`                    | Bản video MP4 1920×1080, 30fps, 660 frame xuất mới                                                                                                                                 |
| `output/pdf/ca-16/v5/assets/images/*.jpg`                   | 8 ảnh JPEG 1280×720 xuất mới từ cùng mã nguồn Remotion                                                                                                                             |

## 3. Thứ tự TDD & Thực thi (Red → Green → Refactor → Render → Prompt 2 Audit)

1. **Pha Red**: Cập nhật `vitest.config.ts` và viết `motionKinematics.test.ts` kiểm tra toàn bộ AC-01..AC-06 (chân trụ bám đất, bảo toàn chiều dài chi, liên tục tại mọi mốc chuyển, chạm ghế, giữ–thả bóng). Chạy `npm run test` xác nhận test FAIL trước khi viết cài đặt.
2. **Pha Green**: Triển khai `motionKinematics.ts` với toán học 2-bone IK + world-space step planner chính xác đến khi tất cả test PASS.
3. **Tích hợp Rig & Scene**: Cập nhật `AnRig.tsx`, `TeacherRig.tsx`, `timeline.ts`, `VideoV4.tsx`, `BookStillsV5.tsx` (bao gồm xử lý lỗi lint). Chạy `npm run verify` và `tsc --noEmit` trong `remotion/`.
4. **Render thử & Soi khung hình**:
   - Render đoạn thử 1 (`f0–f145`: bắt bóng → ôm → bước về phía Cô → dừng qua `f106`).
   - Render đoạn thử 2 (`f306–f480`: Cô chỉ ghế → hai cô trò đi tới ghế → ngồi xuống → đặt bóng → mở tay nghỉ).
   - Trích xuất khung hình chính và so sánh trực tiếp trước/sau với bản gốc đã sao lưu.
5. **Render hoàn chỉnh đồng bộ**:
   - Render `video-ca-16-v5.mp4` (1920×1080, 30fps, 660f).
   - Render cả 8 Still (`1280×720` JPEG) vào `output/pdf/ca-16/v5/assets/images/`.
6. **Chạy Prompt 2 (Rà soát & Sửa vòng cuối)**:
   - Xem MP4 mới ở tốc độ thường và trích xuất khung liên tiếp quanh `f34`, `f106`, `f134`, `f318–f358`, `f358–f414`, `f414–f430`, `f432–f458`.
   - Đối chiếu 8 ảnh mới với video và kiểm tra trực tiếp `bai-doc-v5.html` ở chế độ ngoại tuyến (dùng subagent `browser` để kiểm thử 8 ảnh, tiến/lùi, nghe đọc, các nhánh thực hành, nút Giảm chuyển động).
   - Nếu phát hiện bất kỳ lỗi nào trên hình, ghi rõ lỗi → sửa tại rig/timeline/Still → render lại đồng bộ → kiểm tra lại.
7. **Checkpoint & Bàn giao**: Chạy `npm run verify`, cập nhật trạng thái Spec thành `Implemented`, ghi checkpoint tại `vault/04-Checkpoints/`.

## 4. Phân công Subagent

- `browser`: Mở trực tiếp `bai-doc-v5.html` ngoại tuyến (`file:///...`) để kiểm tra tải 8 ảnh mới, tiến/lùi trang, các nhánh thực hành, âm thanh nhúng và nút Giảm chuyển động ở cả kích thước máy tính và điện thoại.
