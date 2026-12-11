# Review — Video Hoạt Hình Tương Tác 2 Chiều “Chờ đến lượt chơi” (`cho-den-luot-choi`)

- **Thời lượng:** `149.04s` (`2 phút 29 giây`), `1920×1080`, `30 fps`.
- **Tốc độ giọng nói:** `1.2x` tiếng Việt đa vai (Kể chuyện, Mẹ, Bố, Bé An, Bạn nhỏ, Hướng dẫn chơi), chuẩn hóa `-16 LUFS`, nhạc nền sân chơi pastel tự động giảm âm khi thoại và bộ SFX dịu giác quan (`sfx-practice-chime`, `sfx-slide-whoosh`, `sfx-count-pop`, `sfx-highfive`, `sfx-celebrate`).

## Kết quả `hyperframes check --json`

- **Tổng thể:** `ok: true` — **0 lỗi** trên toàn bộ 6 cổng kiểm tra:
  - `lint`: 0 errors
  - `runtime`: 0 errors, 0 warnings
  - `layout`: 0 errors, 0 warnings
  - `contrast`: 0 errors, 0 warnings
  - `audio`: 0 errors, 0 warnings
  - `craft`: 0 errors (đã khắc phục triệt để cảnh báo cỡ chữ bằng cách nâng `.play-hint` và `.cd-ready` lên `29px`)

## Kết quả kiểm duyệt Snapshot (14 khung hình + 3 khung xác minh sau tinh chỉnh)

1. **Bố cục & Đầu nhân vật:** Khung phim 16:9 (`1776×999`) nằm gọn hoàn toàn bên dưới dải HUD 4 ngôi sao (`0..76px`) — không che đầu bất kỳ nhân vật nào.
2. **Dải HUD 4 ngôi sao:** `🛝 Quan sát` → `👣 Đứng chờ` → `🖐️ Đếm 1-2-3` → `🎉 Đến lượt`; bỏ hoàn toàn từ chuyên môn (“Xã hội”) và pill lặp “Bước X”; xong mỗi bước tự chuyển sang ngôi sao vàng `★`.
3. **Đồng bộ nhân vật & bối cảnh 3D Pixar:** Tái sử dụng nhất quán Bé An, Bé gái, Bố, Mẹ trên nền “Sân chơi nắng dịu” (`bg-san-choi-cau-truot.jpg`) có cầu trượt gỗ pastel bo tròn và chấm tròn xanh mint rõ ràng.
4. **4 vòng tương tác 2 chiều (Bố mẹ ↔ Con):** Nhịp dừng 5–6 giây/bước có gợi ý rõ vai Bố mẹ – vai Con và nhắc bấm Tạm dừng để tập thêm; Bước 3 hiển thị 3 quả bóng pastel `1 – 2 – 3` sáng lần lượt khớp chính xác mốc giọng Bố (`1.96s / 3.13s / 4.29s`).
5. **Tinh chỉnh từ vòng duyệt đầu:**
   - Dời cụm sao lấp lánh ở cảnh High-five và Outro lên vùng trời thoáng trên cầu trượt (không chạm mặt Bố).
   - Giữ dải chúc mừng cuối `★ ★ ★ ★ An gom đủ 4 ngôi sao chờ đến lượt rồi!` hiển thị trọn tới khung hình cuối (`149.04s`), bật lên sau khi phụ đề cuối tắt hoàn toàn (không chồng 2 banner).
