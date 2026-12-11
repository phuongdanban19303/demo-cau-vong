# User Stories: Khu Game hóa & Game Lật Thẻ Nông Trại 3D

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-11
- **Spec liên quan**: [game-hoa-lat-the-3d.md](../02-Specs/game-hoa-lat-the-3d.md)
- **Tài liệu nguồn**: Yêu cầu thiết kế Game Lật Thẻ 3D lấp lánh (cảm hứng Enspire) & âm thanh nền sóng Alpha êm dịu cho Góc của con.

---

## 1. Chân dung người dùng (Persona)

- **Vai trò chính**: Trẻ nhỏ (2–8 tuổi) đang dùng **Góc của con** và phụ huynh đồng hành.
- **Bối cảnh & Nhu cầu cốt lõi**:
  - Bé cần một khu **Game hóa** tập trung, trực quan, ít chữ, hình ảnh 3D đất sét pastel dịu mắt và chuyển động mượt mà để rèn trí nhớ thị giác và nhận diện con vật mà không bị quá tải giác quan.
  - Bố mẹ muốn độ khó tự động điều chỉnh theo độ tuổi của con (`2–4`, `4–6`, `6–8` tuổi), âm thanh êm dịu có thể bật/tắt ngay, và bé được thưởng sao rõ ràng khi hoàn thành trọn ván.

---

## 2. Danh sách User Stories

### US-01: Khám phá Khu Game hóa tập trung ngay trong Góc của con

- **Là một** bé (hoặc phụ huynh mở Góc của con),
- **Tôi muốn** thấy một mục **Game hóa** gọn gàng, chỉ chứa các trò chơi được thiết kế chuyên biệt (bỏ 10 trò trắc nghiệm cũ), với **Lật Thẻ Nông Trại 3D** là trò đầu tiên,
- **Để** bé chạm vào chơi ngay mà không bị rối mắt hay phải chuyển nhiều màn hình.
- **Điều kiện hoàn thành (DoD)**:
  - Thay thế trực tiếp khu trò chơi cũ bằng mục **Game hóa** ngay trong `ChildHomeView`.
  - Không còn hiển thị 10 trò chơi trắc nghiệm cũ.
  - Thẻ vào game **Lật Thẻ Nông Trại 3D** có hình minh họa 3D dễ thương, nhãn độ tuổi gợi ý và nhãn thưởng `+3 sao/ván`.

### US-02: Chơi Game Lật Thẻ 3D Lấp Lánh thích ứng độ tuổi

- **Là một** bé ở nhóm tuổi `2–4`, `4–6`, hoặc `6–8`,
- **Tôi muốn** số thẻ tự động phù hợp với tuổi của mình (`2×2` cho 2–4 tuổi có nhìn lướt 2 giây đầu, `4×2` cho 4–6 tuổi, `4×3` cho 6–8 tuổi), thẻ lật 3D mượt có ánh lấp lánh dịu mắt và nhân vật nông trại 3D đáng yêu,
- **Để** tôi hào hứng luyện ghi nhớ mà không bị quá khó hay quá chói mắt.
- **Điều kiện hoàn thành (DoD)**:
  - Tự động chọn mức lưới theo `practiceLevel` (mặc định `4–6` tuổi = 8 thẻ nếu chưa có tuổi).
  - Có thanh chọn nhanh 3 mức tuổi ngay trong màn chơi để đổi lưới bất cứ lúc nào.
  - Mức `2–4` tuổi có pha nhìn lướt 2 giây đầu rồi tự úp mượt.
  - Hiệu ứng lật 3D lò xo, ánh sáng lướt chéo, bung sao pastel khi ghép đúng và tôn trọng `prefers-reduced-motion`.

### US-03: Nhận +3 sao khi hoàn thành trọn ván & chơi lại ván mới

- **Là một** bé chơi game lật thẻ,
- **Tôi muốn** khi ghép hết tất cả các cặp trong ván thì thấy màn chúc mừng sao bay và nhận đúng `+3 sao` vào tổng sao của mình,
- **Để** cảm thấy tự hào và có động lực chơi tiếp ván mới hoặc đổi sao giải trí.
- **Điều kiện hoàn thành (DoD)**:
  - Hoàn thành toàn bộ cặp trong 1 ván cộng đúng `+3 sao` (chống cộng đúp trong cùng ván).
  - Bấm **Chơi ván mới** sẽ xáo lại bộ thẻ ngẫu nhiên từ 8 nhân vật nông trại và cho phép kiếm tiếp `+3 sao` khi hoàn thành ván mới.

### US-04: Nghe âm thanh nền sóng Alpha êm dịu và âm thanh tương tác có nút tắt/bật

- **Là một** bé và phụ huynh quan tâm trải nghiệm giác quan,
- **Tôi muốn** Góc của con có âm thanh nền sóng âm / sóng Alpha dịu êm (mặc định bật, có nút tắt ngay) và game lật thẻ có tiếng _pop/ting_ kèm giọng Việt đọc tên con vật (mặc định bật, có nút Loa góc trên phải),
- **Để** tạo cảm giác thư giãn, tập trung nhưng vẫn tắt ngay lập tức nếu bé cần yên tĩnh.
- **Điều kiện hoàn thành (DoD)**:
  - Có nút bật/tắt âm thanh nền sóng Alpha ngay thanh đầu **Góc của con** (mặc định bật, tự tắt khi bé chọn chế độ _Yên tĩnh_ `remindersMuted`).
  - Trong game lật thẻ có nút Loa 3D góc trên phải (mặc định bật) để tắt/bật hiệu ứng âm thanh + giọng đọc tiếng Việt.

---

## 3. Luồng trải nghiệm tổng quan

1. Mở **Góc của con** → âm thanh nền sóng Alpha êm dịu ở trạng thái bật sẵn (kích hoạt êm từ chạm đầu tiên, có nút tắt ngay trên topbar).
2. Chạm thẻ **Lật Thẻ Nông Trại 3D** trong mục **Game hóa**.
3. Màn chơi mở lên với nền nông trại cầu vồng pastel, HUD tối giản (Quay lại, Tổng sao, Chọn mức tuổi, Loa).
4. Bé lật từng cặp thẻ 3D lấp lánh → ghép đúng bung sao + đọc tên con vật → ghép chưa khớp lắc dịu rồi úp lại.
5. Ghép xong tất cả cặp → màn chúc mừng sao bay + cộng `+3 sao` → chọn **Chơi ván mới** hoặc **Về Góc của con**.

---

## 4. Ràng buộc & Ghi chú UX

- Tuyệt đối không dùng nhấp nháy gắt hay dấu X đỏ báo lỗi gây giật mình.
- Tối giản chữ trên thẻ và màn chơi, ưu tiên hình ảnh 3D pastel bo tròn.
- Tôn trọng `prefers-reduced-motion` và chế độ Yên tĩnh (`remindersMuted`).
