# Spec: Gương Cảm Xúc 3D (`emotion-mirror`)

- **Trạng thái**: Implemented
- **Ngày tạo**: 2026-12-11
- **User Stories**: [game-guong-cam-xuc-3d.md](../06-User-Stories/game-guong-cam-xuc-3d.md)

## 1. Mục tiêu & Ngữ cảnh

Triển khai trò chơi thứ 7 hoàn thiện bộ **7 trò chơi tư duy 3D** trong Khu Game hóa: **Gương Cảm Xúc 3D** rèn nhận diện biểu cảm và ứng xử xã hội dịu dàng cho trẻ `2–8 tuổi`, với dàn **Bạn Mây Sao 3D 4 biểu cảm**, **4 món quà quan tâm 3D** và **2 nền phòng ấm áp 3D riêng cho bé trai & bé gái**.

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] **Bộ 8 hình 3D hoàn toàn mới (tách nền trong suốt PNG)** tại `src/assets/cards/emotions/`:
  - 4 biểu cảm Bạn Mây Sao 3D: `happy.png` (Vui vẻ), `sad.png` (Buồn bã), `surprised.png` (Ngạc nhiên), `worried.png` (Lo lắng).
  - 4 món quà quan tâm 3D: `gift-hug.png` (Ôm bạn ấm áp), `gift-balloon.png` (Tặng bóng bay), `gift-lamp.png` (Bật đèn sao ấm), `gift-tissue.png` (Đưa khăn mềm).
- [ ] **2 nền 3D toàn màn hình riêng cho Gương Cảm Xúc 3D theo giới tính**:
  - `boy`: **Căn Phòng Sao Đêm & Góc Đọc Sách Ấm Áp 3D** (`src/assets/illustrations/emotion-backdrop-boy.jpg`).
  - `girl`: **Góc Gương Cổ Tích & Mây Hồng Ấm Áp 3D** (`src/assets/illustrations/emotion-backdrop-girl.jpg`).
- [ ] **Độ khó thích ứng độ tuổi (`2–4`, `4–6`, `6–8`)**:
  - `2–4 tuổi`: 3 lượt/ván, 2 biểu cảm (_Vui vẻ_, _Buồn bã_), 2 đáp án/lượt.
  - `4–6 tuổi` _(mặc định)_: 4 lượt/ván, đủ 4 biểu cảm, 3 đáp án/lượt.
  - `6–8 tuổi`: 4 lượt/ván, 2 bước mỗi lượt (Bước 1: chọn đúng cảm xúc trong 3 đáp án → Bước 2: chọn món quà quan tâm phù hợp trong 3 đáp án để bạn Mây Sao mỉm cười rạng rỡ).
- [ ] **Chiếc Gương Phép Thuật 3D & Phản hồi dịu giác quan**:
  - Gương khung vàng-tím pastel hiển thị Bạn Mây Sao 3D + câu tình huống ngắn + nút nghe lại câu chuyện.
  - Chọn đúng cảm xúc (và món quà ở mức `6–8`): bung sao `MemorySparkleBurst`, gương chuyển sang nụ cười rạng rỡ, tiếng _ting_ + lời khen ấm áp.
  - Chọn sai: lắc ngang dịu nhẹ + gợi ý êm (không báo lỗi đỏ).
  - Dùng chung `KidGameStageShell`: ẩn nút **"Con cần…"**, chọn nhanh 3 mức tuổi, nút Loa bật/tắt, sóng Alpha nền, hoàn thành trọn ván cộng đúng `+3 sao` (chống cộng đúp).

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** bé mở Khu Game hóa, **When** xem danh sách trò chơi, **Then** có đủ **7 trò chơi 3D** chia thành 2 trang lướt ngang (Trang 1: 4 game, Trang 2: 3 game gồm **Gương cảm xúc 3D**).
- [ ] **Given** bé vào **Gương cảm xúc 3D** ở mức `2–4`, `4–6`, `6–8`, **When** bắt đầu ván, **Then** số lượt, số đáp án và chế độ 2 bước (`6–8`) khớp đúng từng độ tuổi.
- [ ] **Given** bé chọn sai biểu cảm hoặc món quà, **When** kiểm tra, **Then** không chuyển lượt và không cộng sao.
- [ ] **Given** bé hoàn thành toàn bộ các lượt trong ván, **When** xong lượt cuối, **Then** gọi `onEarnStar` đúng 1 lần với `starsEarned: 3`, hiện màn chúc mừng; bấm **Chơi ván mới** và thắng ván 2 cộng tiếp `+3 sao`.
- [ ] **Given** bé trai hoặc bé gái vào Gương Cảm Xúc 3D, **When** kiểm tra nền 3D, **Then** `data-scene-world` là `emotion-mirror-boy` hoặc `emotion-mirror-girl`.

## 4. Thiết kế kỹ thuật & Ranh giới

- Feature slice: `src/features/kid-games/`
  - `data/emotions.data.ts`
  - `services/emotionMirrorEngine.ts` + `emotionMirrorEngine.test.ts`
  - `components/EmotionMirrorGame.tsx` + `EmotionMirrorGame.test.tsx`
  - Cập nhật `kidGame.types.ts`, `kidGames.data.ts`, `KidGameSession.tsx`, `KidGamesSection.tsx`, `MemoryFlipSceneBackdrop.tsx`, `index.ts`.
