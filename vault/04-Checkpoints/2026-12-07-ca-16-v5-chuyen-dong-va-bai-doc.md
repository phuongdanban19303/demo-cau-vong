# Checkpoint: 2026-12-07 — Nâng cấp Chuyển động 2D & Đồng bộ Video – Bài đọc Ca 16 V5

## 1. Đã hoàn thành

- Tạo và đọc áp dụng 2 skill cấp dự án:
  - `.agents/skills/natural-2d-character-motion/SKILL.md`
  - `.agents/skills/remotion-video-storybook-sync/SKILL.md`
- Hoàn tất hồ sơ quy trình Story → Spec → Plan trong `vault/`:
  - `vault/06-User-Stories/ca-16-v5-chuyen-dong-va-dong-bo-bai-doc.md`
  - `vault/02-Specs/ca-16-v5-chuyen-dong-va-dong-bo-bai-doc.md` (Implemented)
  - `vault/05-Plans/plan-ca-16-v5-chuyen-dong-va-dong-bo-bai-doc.md` (Implemented)
- Xây dựng bộ động học 2-bone IK + ghim chân trụ theo hệ tọa độ sân khấu (`output/pdf/ca-16/v5/remotion/src/motionKinematics.ts`) và bộ test TDD hồi quy 12 ca (`motionKinematics.test.ts`), tích hợp vào `vitest.config.ts`.
- Nâng cấp `AnRig.tsx`, `TeacherRig.tsx`, `VideoV4.tsx`, `BookStillsV5.tsx`, `timeline.ts`:
  - Chân trụ bám đất khi An & Cô bước/dừng (không trượt cát, không reset `walkPhase = 0` đột ngột qua `f106` và `f134`/`f414`).
  - Đón bóng hướng trái ở `f34`, khuỷu gập hãm lực rồi ôm vào ngực liên tục.
  - Tay Cô quay sang hỏi (`f88–f176`) và chỉ ghế (`f316–f358`) mềm mại theo chuỗi ánh mắt → thân → vai → khuỷu → cổ tay, có khoảng giữ ngắn rồi hạ tay có kiểm soát.
  - Loại bỏ rẽ nhánh cứng `seated < 0.5`; hông An & Cô tựa sát mặt ván ghế (`y ≈ 682`), đọc rõ góc gập gối và bàn chân đúng chiều cao từng nhân vật.
  - Tay An giữ bóng đến đúng khung chạm sàn (`f446`, đồng bộ `sfx-ball-place.wav`) rồi mới mở và thu về đùi (`f446–f460`), không nhảy bóng.
  - Dọn sạch lỗi lint `StoryIconV4` & `StageSnapshot` trong `BookStillsV5.tsx`, nâng cấp `StillPractice3WalkHome` (chân trụ của An, cầm lá gọn trong tay, khớp thân–tay–tóc của Mẹ).
- Chạy đầy đủ vòng rà soát **Prompt 2**, phát hiện và sửa 6 điểm nhìn thấy (khuỷu tay trái Cô bật lên lúc giơ/hạ tay hỏi, khuỷu tay sau của An nhô sau bóng, `page-1-play.jpg` ở `f66` giao chân và `f61` trùng nháy mắt Cô → chốt `f59`, tay An & tóc sau Mẹ ở `practice-3-walkhome.jpg`, độ thẳng gối khi đứng cận cảnh), thêm test chặn bật khuỷu tay và render lại đồng bộ toàn bộ đầu ra từ cùng mã nguồn:
  - `output/pdf/ca-16/v5/video-ca-16-v5.mp4` (`1920×1080`, `30 fps`, `22.02s`, 660 frames, H.264 + AAC 48kHz stereo)
  - 8 ảnh JPEG `1280×720` tại `output/pdf/ca-16/v5/assets/images/`
- Kiểm thử ngoại tuyến `output/pdf/ca-16/v5/bai-doc-v5.html` trên trình duyệt (`file://`): 0 lỗi console, 28/28 tài nguyên nội bộ tải `[200]`, 5 trang truyện + 3 bước thực hành + 20 tệp giọng tiếng Việt nhúng + nút Giảm chuyển động + responsive điện thoại (`390×844`) đều PASS.

## 2. Kết quả Verification (`npm run verify`)

- `typecheck`: PASS
- `lint`: PASS (0 errors, 2 cảnh báo `react-refresh` cũ ở `PropsAndIcons.tsx`)
- `format:check`: PASS
- `test`:
  - `motionKinematics.test.ts` (Ca 16 V5): **12/12 PASS**
  - Toàn bộ repo (`vitest run`): **69/70 test files PASS (326/327 tests khi chạy `App.test.tsx` riêng)**; còn 1 test có sẵn không nằm trong phạm vi sửa là `src/App.test.tsx:208` (`Buổi Sáng.*Cất giày`, phụ thuộc khung giờ/lịch sẵn trong ứng dụng chính, không sửa `src/` theo giới hạn phạm vi)
- `build`: PASS (`✓ built in 7.35s`)
- Remotion `npx tsc --noEmit`: PASS

## 3. Ghi chú kỹ thuật quan trọng

- **Pole-Vector vs Fixed-Sign 2-Bone IK cho cánh tay**: Với cử chỉ giơ tay ngang hỏi/chỉ rồi hạ xuống buông dọc thân, giữ dấu gập khuỷu nhất quán theo hướng giải phẫu (`bendDir`) cho pha đứng/cử chỉ và chỉ đổi sang gập ra ngoài khi tay ở vị trí gần thẳng trước khi ngồi giúp triệt tiêu hoàn toàn hiện tượng khuỷu tay bật ngược (`chicken-wing flip`).
- **Inverted-Pendulum Hip Lowering**: Hạ nhẹ hông theo đúng công thức tam giác vuông `sqrt(reach² - dx²)` khi sải chân rộng giữ cho chân trụ bám sàn với độ trượt `0 px` mà vẫn giữ được dáng gối thẳng tự nhiên khi đứng yên.
- **Một nguồn sự thật Remotion**: Mọi điều chỉnh rig và mốc chọn khung (tránh khung nháy mắt `f60–63` của Cô ở trang 1) đều được phản ánh đồng nhất giữa MP4 và 8 ảnh JPEG bài đọc.

## 4. Nâng cấp 3D Pixar + 5 Clip Chuyển động Tương tác (Hailuo AI Free)

- **Thư viện nhân vật 3D dùng chung (`output/shared/characters-3d/`)**:
  - Đã tạo: `an-nam-6tuoi.jpg`, `co-giao.jpg`, `me.jpg`, `bg-san-truong.jpg`, kèm `characters.json` và `README.md`.
  - Đang chờ reset quota công cụ `image-generator` (~20:00): `bac-si-chuyen-gia.jpg` (Bác sĩ/chuyên gia) và `be-gai-6tuoi.jpg` (Bé gái 6 tuổi).
- **Ghép 5 clip I2V miễn phí (`output/pdf/ca-16/v5/remotion/public/videos/clip1.mp4`..`clip5.mp4`)**:
  - `clip1.mp4` (`5.875s`): An ôm bóng bước tới gần Cô giáo (`f0..f106`).
  - `clip2.mp4` (`5.875s`): Cô cúi nhẹ tay mở hỏi An, An ngước nhìn gật nhẹ (`f106..f172`).
  - `clip3.mp4` (`5.875s`): An cúi nhìn bóng suy nghĩ rồi ngước lên trả lời (`f172..f306`).
  - `clip4.mp4` (`5.167s`, `playbackRate=0.97`): Cô chỉ về ghế gỗ, hai cô trò bước đến ngồi xuống và An đặt bóng chạm cát ở `f435` (`sfx-ball-place.wav`) (`f306..f462`).
  - `clip5.mp4` (`5.875s`, `playbackRate=0.87`): Hai cô trò ngồi thở đều, mỉm cười bên nhau cùng 4 thẻ lựa chọn ở bầu trời bên trái (`f462..f660`).
- **Kết quả xuất & kiểm chứng sau chỉnh cuối**:
  - `output/pdf/ca-16/v5/video-ca-16-v5.mp4`: `1920×1080`, `30 fps`, `22.00s` video / `22.016s` audio (`660` frames, `6,889,263` bytes), H.264 + AAC; đã kiểm tra trực quan qua `read_file` và khung chuyển cảnh `ffmpeg`.
  - `npm run typecheck`, `npm run lint` (0 errors, 2 warnings có sẵn ở `PropsAndIcons.tsx`), `npm run format:check`, và `npx vitest run output/pdf/ca-16/v5/remotion/src/motionKinematics.test.ts` (12/12 PASS) đều thoát mã `0`.
