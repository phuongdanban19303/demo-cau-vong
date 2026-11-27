# Checkpoint: 2026-11-27 — Âm thanh tiếng Việt theo các trường hợp chuẩn

## 1. Đã hoàn thành

- Tạo đặc tả tại [am-thanh-tieng-viet-chuan.md](../02-Specs/am-thanh-tieng-viet-chuan.md).
- Khắc phục triệt để tình trạng Windows chỉ có giọng hệ thống tiếng Anh (`Microsoft David Desktop`, `Microsoft Zira Desktop`) khiến `speechSynthesis` đọc tiếng Việt theo giọng tiếng Anh:
  - Tạo sẵn 107 tệp âm thanh giọng tiếng Việt tự nhiên trong `public/audio/vi/*.mp3` cùng bảng ánh xạ [vietnameseAudioManifest.ts](../../src/utils/vietnameseAudioManifest.ts) cho toàn bộ câu chuẩn của 5 nhóm hoạt động (6 bài tập), nút **Nghe lại**, nghỉ/tiếp tục/hoàn thành và các lời nhắc trước khi hết giờ giải trí.
  - Cập nhật [vietnameseSpeech.ts](../../src/utils/vietnameseSpeech.ts) ưu tiên phát trực tiếp tệp MP3 tiếng Việt qua `Audio`, đồng thời chặn không cho `window.speechSynthesis` đọc bằng giọng tiếng Anh nếu máy không có giọng `vi-VN`.
- Tích hợp vào [ActivitySession.tsx](../../src/features/activities/components/ActivitySession.tsx) và dùng chung trong [EntertainmentAppView.tsx](../../src/features/rewards/components/EntertainmentAppView.tsx).

## 2. Kết quả Verification

- `npx prettier --check` các tệp tạo/sửa: **PASS**.
- `npm run typecheck`, `npm run lint`: **PASS**.
- `npm run test`: **PASS** — **8 tệp test, 51/51 ca kiểm thử đạt** (bao gồm [vietnameseSpeech.test.ts](../../src/utils/vietnameseSpeech.test.ts) với 4 ca kiểm thử và [ActivitySession.test.tsx](../../src/features/activities/components/ActivitySession.test.tsx) với 15 ca kiểm thử).
- `npx vite build --outDir dist-verify`: **PASS** (đã dọn `dist-verify`).
- Kiểm tra trực tiếp trên dev server `http://localhost:5173/audio/vi/vi-1c26ad84a2d1.mp3`: **HTTP 200**.
