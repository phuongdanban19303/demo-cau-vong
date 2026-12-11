# Checkpoint: Hoàn thiện trọn bộ 7 Game 3D — Gương Cảm Xúc 3D (`emotion-mirror`)

- **Ngày**: 2026-12-11
- **Spec**: [game-guong-cam-xuc-3d.md](../02-Specs/game-guong-cam-xuc-3d.md)
- **Plan**: [game-guong-cam-xuc-3d.md](../05-Plans/game-guong-cam-xuc-3d.md)

## Thay đổi chính

- **Bộ 8 hình 3D hoàn toàn mới (tách nền trong suốt PNG)** tại `src/assets/cards/emotions/`:
  - 4 biểu cảm Bạn Mây Sao 3D: `happy.png` (Vui vẻ), `sad.png` (Buồn bã), `surprised.png` (Ngạc nhiên), `worried.png` (Lo lắng).
  - 4 món quà quan tâm 3D: `gift-hug.png` (Ôm ấm áp), `gift-balloon.png` (Tặng bóng bay), `gift-lamp.png` (Bật đèn sao), `gift-tissue.png` (Đưa khăn mềm).
- **2 nền 3D toàn màn hình riêng cho Gương Cảm Xúc 3D theo giới tính**:
  - Bé trai (`boy`): **Căn Phòng Sao Đêm & Lều Đọc Sách Ấm Áp 3D** (`src/assets/illustrations/emotion-backdrop-boy.jpg`).
  - Bé gái (`girl`): **Góc Gương Cổ Tích & Mây Hồng Ấm Áp 3D** (`src/assets/illustrations/emotion-backdrop-girl.jpg`).
- **Gương Cảm Xúc 3D (`EmotionMirrorGame.tsx` + `emotionMirrorEngine.ts`)**:
  - Chiếc gương vàng-tím pastel hiển thị Bạn Mây Sao 3D + câu tình huống ngắn kèm nút nghe lại bằng giọng tiếng Việt.
  - Độ khó theo tuổi (xong trọn ván cộng **`+3 sao`**): `2–4 tuổi` (3 lượt, Vui & Buồn), `4–6 tuổi` (4 lượt, đủ 4 cảm xúc), `6–8 tuổi` (4 lượt 2 bước: chọn cảm xúc đúng → tặng món quà quan tâm phù hợp để Bạn Mây Sao mỉm cười rạng rỡ).
  - Hoàn thiện trọn bộ **7 trò chơi tư duy 3D** chia thành 2 trang lướt ngang trong Khu Game hóa (Trang 1: 4 game, Trang 2: 3 game), tất cả dùng chung `KidGameStageShell`, ẩn nút **"Con cần…"**, giữ sóng Alpha nền và có thế giới 3D riêng biệt theo giới tính.
- **Bổ sung trọn bộ 211 tệp âm thanh MP3 giọng tiếng Việt cho cả 7 game 3D**:
  - Sinh 211 file `.mp3` trong `public/audio/vi/` và cập nhật `src/utils/vietnameseAudioManifest.ts` (tổng 924 mục), phủ 100% lời thoại, tên nhân vật, số đếm, câu tình huống Gương Cảm Xúc 3D và lời chúc hoàn thành trên Windows không cài gói giọng `vi-VN`.
  - Cập nhật `EmotionMirrorGame.tsx` tự đọc câu tình huống khi mở màn/sang lượt (xếp hàng sau lời khen bằng `queue: true`) và cho phép chạm nút loa **Nghe tình huống** phát ngay tức thì.

## Kết quả kiểm chứng

- `npm run verify`: **PASS** (`typecheck`, `lint`, `format:check`, **98 file test / 465 test Vitest** bao gồm test phủ 100% audio MP3 của 7 game, và `vite build`).
