# Đặc tả: Trò chơi ghép chữ & chọn hình kiếm sao ngay trong Góc của con

## 1. Mục tiêu

Bổ sung khu **“Trò chơi kiếm sao”** ngay bên trong **Góc của con** với đa dạng trò chơi ngắn, trực quan phù hợp trẻ nhỏ (ghép chữ, điền chữ cái, chọn hình theo gợi ý, tìm hình khác biệt, đếm đồ vật, màu sắc & hình khối). Ở mỗi lượt chơi, ngay khi con **ghép chữ hoặc chọn hình đúng**, hệ thống cộng ngay **+1 sao** vào ví sao dùng chung toàn ứng dụng.

---

## 2. Danh mục trò chơi (6 trò, mỗi trò 6 lượt = trong khoảng 5–10 lượt)

Mỗi trò chơi gồm **6 lượt** (tối đa 6 sao/trò nếu hoàn thành đủ 6 lượt):

1. **Ghép chữ theo hình** (`kid-word-match`): Xem hình đồ vật/con vật quen thuộc, chọn đúng từ tiếng Việt tương ứng (3 thẻ chữ lớn).
2. **Điền chữ còn thiếu** (`kid-fill-letter`): Xem hình + từ khuyết một chữ cái (ví dụ `_ ÓNG`), chọn chữ cái đúng để ghép thành từ hoàn chỉnh (`BÓNG`).
3. **Chọn hình theo gợi ý** (`kid-pick-picture`): Nghe/đọc câu gợi ý ngắn (ví dụ `Con tìm quả táo đỏ nhé`) và chạm đúng hình trong 3 lựa chọn.
4. **Tìm hình khác biệt** (`kid-find-different`): Quan sát 3 hình, tìm 1 hình khác nhóm với 2 hình còn lại.
5. **Đếm số đồ vật** (`kid-count-items`): Đếm số lượng hình hiển thị (1–5) và chạm chọn chữ số đúng.
6. **Chọn màu & hình khối** (`kid-color-shape`): Chọn đúng hình theo màu sắc/hình dạng quen thuộc (tròn đỏ, vuông xanh, sao cam...).

---

## 3. Cơ chế chơi & Cộng sao tức thì

1. **Hiển thị số sao ở Góc của con**:
   - Thanh trên cùng của [ChildHomeView.tsx](../../src/features/activities/components/ChildHomeView.tsx) và màn chơi [KidGameSession.tsx](../../src/features/kid-games/components/KidGameSession.tsx) hiển thị số dư sao hiện tại (`stars`).
2. **Màn hình từng lượt chơi**:
   - Chỉ hiển thị **1 yêu cầu lớn**, **hình ảnh minh họa rõ nét** và **3 thẻ lựa chọn to dễ chạm**.
   - Thanh tiến trình lượt `Lượt X / 6` và `Đã nhận +Y sao`.
   - Có nút **“Con muốn nghỉ” / “Về Góc của con”** dễ tìm và nút **Âm thanh** tiếng Việt (mặc định tắt, khi bật đọc câu hỏi, phản hồi đúng/sai bằng tiếng Việt chuẩn).
3. **Cộng +1 sao ngay khi đúng lượt**:
   - Khi trẻ chọn/ghép đúng đáp án của lượt `r`:
     - Cộng ngay **+1 sao** vào `state.stars` và thêm bản ghi `StarTransaction` (`kind: 'activity'`) vào lịch sử ví sao dùng chung.
     - Đánh dấu lượt `r` đã trao sao (`awardedRoundIndexes`) để **tuyệt đối không cộng trùng** nếu bấm nhiều lần trong cùng lượt.
     - Hiển thị huy hiệu khen `+1 sao` ngay trong thẻ chúc mừng ngắn và nút **“Lượt tiếp theo”** (hoặc **“Xem kết quả”** ở lượt cuối).
   - Khi trẻ chọn chưa đúng:
     - Nhắc nhẹ thân thiện (`Gần đúng rồi! Con nhìn kỹ và chọn lại nhé.`), giữ nguyên lượt và không trừ sao để con thử lại tới khi làm đúng.
4. **Tích hợp ví sao đổi giờ giải trí**:
   - Sao kiếm được từ các trò chơi này dùng chung với `ChildRewardsSection` (trẻ chơi đúng 2–3 lượt đủ sao là đổi được _Vẽ tranh_ / _Nghe nhạc_ / _Xem hoạt hình_ ngay).

---

## 4. Tiêu chí nghiệm thu

1. Góc của con hiển thị khu **Trò chơi kiếm sao** với 6 trò chơi đa dạng, mỗi trò hiển thị rõ số lượt (`6 lượt`) và phần thưởng (`+1 sao/lượt`).
2. Mỗi trò có số lượt từ 5–10 (cụ thể 6 lượt/trò).
3. Khi con chọn/ghép đúng ở lượt 1 và lượt 2, số sao ở ví dùng chung tăng ngay lên `+1`, rồi `+2` ngay trong lúc chơi (không cần chờ hết trò và không cộng trùng nếu bấm lặp lại trong cùng lượt).
4. Khi chọn sai, không cộng sao và cho phép thử lại ngay trong lượt đó.
5. `typecheck`, `lint`, Prettier (tệp sửa), unit/component/E2E test và production build đều PASS.
