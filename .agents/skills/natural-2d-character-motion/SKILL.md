---
name: natural-2d-character-motion
description: >-
  Quy chuẩn thiết kế, chỉnh sửa và kiểm tra chuyển động nhân vật 2D tự nhiên (đi, dừng,
  với tay, nắm/giữ/thả đạo cụ, chỉ dẫn, ngồi xuống) với chân trụ bám đất, khớp nối liền
  mạch, bảo toàn chiều dài chi và trọng lượng dịu mắt cho trẻ. Dùng khi chỉnh rig SVG/2D
  hoặc kiểm duyệt khung hình nhân vật.
---

# Natural 2D Character Motion

Skill này hướng dẫn cách xây dựng và tinh chỉnh chuyển động nhân vật hoạt hình 2D sao cho có **trọng lượng thật, khớp nối liền mạch, không trượt chân, không nhảy tư thế** mà vẫn giữ phong cách sách tranh dịu giác quan, dễ hiểu cho trẻ nhỏ.

## Điều kiện áp dụng

Áp dụng khi thực hiện hoặc rà soát bất kỳ thay đổi nào liên quan đến:

- Nhân vật 2D đi bộ, giảm tốc, dừng lại hoặc đổi hướng.
- Cử chỉ tay: với đón, ôm giữ, trao/đặt đạo cụ, chỉ dẫn bằng bàn tay mở.
- Chuyển tư thế toàn thân: đứng ↔ ngồi trên ghế, cúi nhẹ, thả lỏng vai để biểu đạt trạng thái cơ thể/cảm xúc.
- Rà soát lỗi chuyển động khung-theo-khung (trượt chân trụ, bật khớp, xuyên đạo cụ, hông lơ lửng).

## Quy trình chuẩn

### 1. Chẩn đoán bản gốc trước khi sửa

1. Xem video ở tốc độ thường để cảm nhận nhịp, trọng lượng và độ rõ ý đồ hành động.
2. Kiểm tra từng khung quanh các mốc chuyển trạng thái: bắt đầu đi, dừng bước, đổi cử chỉ tay, bắt/thả đạo cụ, đứng ↔ ngồi, chuyển góc máy.
3. Tách rõ **hiện tượng quan sát được trên hình** (ví dụ: bàn chân trượt trên cát, đầu gối đổi hình đột ngột, bóng nhảy tọa độ) với **nguyên nhân trong mã cần kiểm chứng** (ví dụ: góc chân quay theo sóng sin độc lập với vận tốc `x`, reset `walkPhase = 0` khi dừng, rẽ nhánh `seated < 0.5`, chuyển `armMode` rời rạc).

### 2. Chọn tư thế chính (Key Poses) & Thứ tự dẫn động

- **Đi bộ & Dừng**:
  - Xác định rõ 4 pha cơ bản của mỗi bước: **Tiếp gót (Contact) → Hạ trọng tâm (Down) → Qua trụ (Passing) → Đẩy mũi (Up/Push-off)**.
  - Bước cuối khi giảm tốc phải **ngắn dần biên độ**, chân vung đặt xuống gần chân trụ, thân cân bằng trên hai chân trước khi đứng yên hoàn toàn — **tuyệt đối không** reset pha bước đột ngột về `0`.
  - Mỗi nhân vật (trẻ nhỏ vs người lớn) có **độ dài sải chân và nhịp bước riêng** phù hợp chiều cao cơ thể.
- **Đón, ôm và đặt đạo cụ**:
  - **Đón**: Bàn tay mở đúng hướng đạo cụ đi tới, chạm đúng điểm tiếp xúc, **khuỷu tay gập nhẹ để hãm lực**, rồi đưa đạo cụ về gần ngực theo một quỹ đạo liên tục.
  - **Ôm khi đi**: Vai và khuỷu tay nương nhẹ theo nhịp bước ở biên độ nhỏ; cổ tay bám ổn định trên bề mặt đạo cụ, giữ vị trí tương đối giữa đạo cụ và hai tay.
  - **Đặt xuống**: Bàn tay giữ nguyên tiếp xúc cho tới đúng khung đạo cụ chạm mặt đất/mặt tựa; chỉ **mở tay và thu tay về tư thế nghỉ** sau thời điểm chạm.
- **Cử chỉ giao tiếp (hỏi, mời, chỉ hướng)**:
  - Tuân theo chuỗi dẫn động tự nhiên: **Ánh mắt → Đầu → Thân → Vai → Khuỷu → Cổ tay → Bàn tay**.
  - Bàn tay thả mềm (tránh ống tay thẳng cứng hoặc ngón chỉ gắt), có **khoảng giữ ngắn** để trẻ đọc rõ hướng chỉ, rồi hạ tay xuống có kiểm soát.
- **Đứng → Ngồi xuống ghế**:
  - Đặt chân ổn định trước ghế → gập hông và đầu gối liên tục → hạ trọng tâm đưa **hông tựa đúng mặt ghế** → thả lỏng vai và tay.
  - **Không** dùng rẽ nhánh đổi hình cứng tại một ngưỡng (như `seated < 0.5`); phải nội suy khớp hông – gối – cổ chân liên tục để đọc rõ đùi đưa ra trước, góc gập gối và bàn chân ở đúng cao độ theo chiều cao thật của từng nhân vật.

### 3. Thiết lập điểm neo khớp & Chân trụ bám đất (World-Space Pinning)

1. **Chuỗi phân cấp điểm neo (Joint Hierarchy)**:
   - Chân: `Hông (Hip) → Đầu gối (Knee) → Cổ chân (Ankle) → Gót / Mũi giày (Heel / Toe)`.
   - Tay: `Vai (Shoulder) → Khuỷu tay (Elbow) → Cổ tay (Wrist) → Bàn tay (Hand)`.
   - Dùng giải tích **2-bone IK** hoặc FK gắn chặt vào khớp cha để **bảo toàn chiều dài xương đùi, cẳng chân, cánh tay, cẳng tay** ở mọi khung hình (không bị kéo giãn hay tách rời khỏi thân).
2. **Ghim chân trụ trong hệ tọa độ sân khấu (World-Space Foot Pinning)**:
   - Xây dựng kế hoạch bước (step plan) gắn trực tiếp với quãng di chuyển thực tế của nhân vật trên sân khấu (`startX → endX`).
   - Trong suốt pha chống (stance), tọa độ `worldX` của bàn chân trụ **đứng yên trên nền** (`|ΔfootWorldX| ≈ 0`), còn thân nhân vật tiến qua phía trên chân trụ.
   - Chân vung (swing) nhấc gót trước, co nhẹ gối ở pha giữa bước (passing) để mũi giày không quệt đất, rồi duỗi nhẹ tiếp gót ở vị trí đặt bước kế tiếp.
3. **Thứ tự lớp (Z-Order) nhất quán**:
   - Đảm bảo thứ tự trước–sau hợp lý giữa: lưng ghế / mặt ghế, chân sau, thân, đùi & cẳng chân ngồi, tay sau, đạo cụ, tay trước. Không để hông hay bàn chân xuyên mặt ghế hoặc xuyên bóng.

### 4. Kiểm tra đường đi & Hồi quy (Trajectory & Regression Audit)

Trước khi chốt bản render, kiểm tra cả bằng **test tự động** và **soi khung hình trực quan**:

- **Chân trụ bám đất**: Trong pha chống của bước đi, độ trượt ngang của chân trụ trên nền nhỏ hơn ngưỡng dung sai (ví dụ `<= 1.5 px/frame`).
- **Bảo toàn chiều dài chi**: Chiều dài từng đoạn đùi/cẳng chân và cánh tay/cẳng tay không đổi quá `±2%` xuyên suốt các pha đi, dừng, ngồi, đặt đạo cụ.
- **Tính liên tục tại mốc chuyển tiếp**: Giữa khung `f - 1` và `f` quanh mọi điểm chuyển (`đi → dừng`, `đứng → ngồi`, `bắt → ôm`, `ôm → đặt → thả bóng`, `nghe → chỉ ghế → đi`), không có bước nhảy đột ngột của bàn chân, cổ tay, hông hay tâm đạo cụ.
- **Chạm ghế & Chạm đất**: Khi `seated = 1`, mặt dưới hông tựa sát cao độ mặt ghế; khi đặt đạo cụ, tâm đạo cụ chuyển giao liên tục sang vị trí nằm trên nền và tay chỉ rời sau khung tiếp đất.
- **Dịu giác quan cho trẻ**: Biên độ vừa phải, chuyển động mượt đều, không giật rung hoặc nhấp nháy gắt; âm thanh foley (tiếng bước, tiếng chạm bóng) khớp khung hình.
