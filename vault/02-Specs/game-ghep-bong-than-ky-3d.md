# Spec: Game #2 — Ghép Bóng Thần Kỳ 3D (`shadow-match`)

- **Trạng thái**: Implemented
- **Ngày tạo**: 2026-12-11
- **User Stories**: [game-ghep-bong-than-ky-3d.md](../06-User-Stories/game-ghep-bong-than-ky-3d.md)

## 1. Mục tiêu & Ngữ cảnh

Triển khai Chặng 1 trong lộ trình 6 trò chơi tư duy 3D của **Khu Game hóa**:

1. Tách lớp khung dùng chung `KidGameStageShell` (nền 3D toàn màn hình theo giới tính, HUD 3D, chọn mức tuổi `2–4 / 4–6 / 6–8`, nút Loa + sóng Alpha nền, màn chúc mừng `+3 sao/ván`, không hiển thị nút **"Con cần…"**).
2. Xây dựng **Game #2: Ghép bóng thần kỳ 3D** với bộ **8 nhân vật 3D đất sét hoàn toàn mới** tách nền trong suốt để dựng bóng chuẩn dáng thật.

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] **Khung dùng chung `KidGameStageShell`**:
  - Dùng chung cho cả Game #1 (`memory-flip`) và Game #2 (`shadow-match`), bảo toàn 100% hành vi & test của Game #1.
- [ ] **Bộ 8 nhân vật 3D đất sét mới (tách nền trong suốt PNG)** tại `src/assets/cards/shadow-wonderland/`:
  - Khủng long xanh (`dino`), Voi con (`elephant`), Hươu cao cổ (`giraffe`), Kỳ lân cầu vồng (`unicorn`), Cá voi xanh (`whale`), Gấu trúc (`panda`), Bướm cầu vồng (`butterfly`), Tên lửa sao (`rocket`).
- [ ] **Độ khó thích ứng độ tuổi (`2–4`, `4–6`, `6–8`)**:
  - `2–4 tuổi`: 2 lượt × 2 bóng/lượt (tổng 4 bóng/ván).
  - `4–6 tuổi` _(mặc định)_: 2 lượt × 3 bóng/lượt (tổng 6 bóng/ván).
  - `6–8 tuổi`: 2 lượt × 4 bóng/lượt (tổng 8 bóng/ván, bóng nghiêng nhẹ `±12°` tăng quan sát).
  - Có thanh chọn nhanh 3 mức tuổi ngay trên HUD.
- [ ] **Tương tác kép mượt mà & dịu giác quan**:
  - Hỗ trợ **chạm chọn** (chạm nhân vật → chạm bóng, hoặc chạm bóng → chạm nhân vật) và **kéo – thả** (drag & drop với độ nhạy cao + hút vào bóng khi thả gần).
  - Ghép đúng: nhân vật nhảy khớp vào bóng, hiện đủ màu 3D, bung sao `MemorySparkleBurst`, phát tiếng _ting_ + đọc tên nhân vật tiếng Việt.
  - Ghép chưa đúng: lắc ngang dịu nhẹ + gợi ý êm (không báo lỗi đỏ gắt).
  - Xong tất cả bóng của lượt 1 tự chuyển mượt sang lượt 2; xong lượt cuối cộng đúng `+3 sao` (chống cộng đúp), hiện màn chúc mừng + nút **Chơi ván mới** và **Về Góc của con**.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** bé mở Khu Game hóa, **When** xem danh sách trò chơi, **Then** thấy 2 trò chơi (**Lật thẻ nông trại 3D** và **Ghép bóng thần kỳ 3D**) với nhãn độ tuổi phù hợp và `+3 sao/ván`.
- [ ] **Given** bé vào **Ghép bóng thần kỳ 3D** ở mức `2–4`, `4–6`, `6–8`, **When** bắt đầu ván, **Then** số bóng mỗi lượt tương ứng là `2`, `3`, `4` (đủ 2 lượt/ván) và đổi mức tuổi trên HUD sẽ tạo ván mới đúng số bóng.
- [ ] **Given** bé chạm chọn 1 nhân vật và chạm vào bóng khác hình, **When** kiểm tra khớp, **Then** bóng không chuyển thành đã ghép và không cộng sao.
- [ ] **Given** bé ghép đúng hết toàn bộ bóng của cả 2 lượt, **When** ghép xong bóng cuối, **Then** gọi `onEarnStar` đúng 1 lần với `starsEarned: 3`, hiện màn chúc mừng; bấm **Chơi ván mới** và thắng ván 2 cộng tiếp `+3 sao`.
- [ ] **Given** bé đang chơi **Ghép bóng thần kỳ 3D**, **When** kiểm tra giao diện, **Then** nút **"Con cần…"** không hiển thị và nền 3D toàn màn hình đổi đúng theo giới tính (`boy` / `girl` / `farm`).

## 4. Thiết kế kỹ thuật & Ranh giới

- Feature slice: `src/features/kid-games/`
  - `components/KidGameStageShell.tsx`
  - `data/shadowWonderland.data.ts`
  - `services/shadowMatchEngine.ts` + `shadowMatchEngine.test.ts`
  - `components/ShadowMatchGame.tsx` + `ShadowMatchGame.test.tsx`
  - Cập nhật `kidGame.types.ts`, `kidGames.data.ts`, `KidGameSession.tsx`, `KidGamesSection.tsx`, `index.ts`.
