# Đặc tả: Bổ sung Trò chơi Tư duy cho trẻ & 10 Hoạt động tương tác với bố mẹ

## 1. Mục tiêu

Phân tách rõ và làm phong phú hai luồng chơi tại nhà:

1. **Trò chơi tự chơi ở Góc của con (gồm ghép chữ, chọn hình & tư duy)**: bổ sung các trò **Tư duy** (quy luật, phân loại, so sánh nhiều/ít, ghép cặp liên hệ), mỗi trò 6 lượt, **không cần bố mẹ ghi nhận**, trả lời đúng ở mỗi lượt được cộng ngay **+1 sao** vào ví dùng chung.
2. **Hoạt động tương tác với bố mẹ (Góc bố mẹ & đồng hành)**: bổ sung thêm **10 hoạt động tương tác thực tế với bố mẹ** (phủ đều 5 nhóm kỹ năng, nâng tổng hoạt động tương tác lên 16 bài). Chỉ các hoạt động tương tác này mới cần bố mẹ **xác nhận & ghi nhận bên Góc bố mẹ**, và mỗi buổi mới được bố mẹ ghi nhận hợp lệ (`supportLevel !== 'not-done'`) sẽ **cộng +1 sao** vào ví sao cho bé (chống cộng trùng khi bấm Lưu nhiều lần).

---

## 2. Trò chơi tư duy mới trong Góc của con (`src/features/kid-games/`)

Bổ sung 4 trò **Tư duy** (nâng tổng số lên **10 trò tự chơi**, mỗi trò 6 lượt = 5–10 lượt):

1. **Tìm quy luật tiếp theo** (`kid-logic-pattern`, badge `Tư duy`): quan sát chuỗi 3 hình lặp quy luật + ô `?`, chọn hình tiếp theo đúng quy luật.
2. **Phân loại cùng nhóm** (`kid-logic-category`, badge `Tư duy`): chọn đồ vật/con vật/hiện tượng thuộc đúng nhóm được hỏi (trái cây, đồ đi chân, sống dưới nước, trên bầu trời, đồ chơi, thực vật).
3. **Nhiều hơn hay ít hơn?** (`kid-logic-compare`, badge `Tư duy`): quan sát hai nhóm hình trực quan (trái / phải) với số lượng khác nhau, chọn bên nhiều hơn hoặc ít hơn theo câu hỏi.
4. **Ghép đồ dùng đúng cặp** (`kid-logic-pair`, badge `Tư duy`): tư duy liên hệ giữa hai vật quen thuộc (tất – giày, sao – trăng, mây – mặt trời, lá – hoa, bóng – ô tô, táo – chuối).

---

## 3. 10 Hoạt động tương tác với bố mẹ mới (`src/features/activities/`)

Thêm 2 hoạt động tương tác mới cho mỗi nhóm kỹ năng (tổng 10 bài mới):

1. **Giao tiếp & ngôn ngữ**:
   - `comm-greet-wave` — _Chào hỏi & Vẫy tay cùng bố mẹ_
   - `comm-point-need` — _Chỉ tay xin món con thích_
2. **Nhận thức**:
   - `cog-sort-two-baskets` — _Phân loại bóng và ô tô vào hai giỏ_
   - `cog-memory-hide` — _Tìm đồ vật giấu dưới khăn_
3. **Vận động tinh & thô**:
   - `motor-fine-pinch` — _Gắp vật nhỏ bỏ vào hộp_ (`Tinh`)
   - `motor-gross-throw-basket` — _Ném bóng mềm vào rổ cùng bố mẹ_ (`Thô`)
4. **Tự lập cá nhân**:
   - `self-care-wash-hands` — _Rửa tay sạch trước khi ăn_ (`3` bước)
   - `self-care-tidy-toys` — _Thu dọn đồ chơi vào giỏ_ (`2` bước)
5. **Chơi cùng nhau**:
   - `social-peekaboo` — _Ú òa cùng bố mẹ_ (`Luân phiên`)
   - `social-build-block` — _Cùng nhau xếp tháp đồ chơi_ (`Luân phiên`)

---

## 4. Quy tắc cộng +1 sao khi bố mẹ ghi nhận

- Trong `DemoShell.tsx` (`handleSaveActivityLog`):
  - Khi lưu một buổi hoạt động mới (`!exists` trong `activityLogs`) với `supportLevel !== 'not-done'`, luôn cộng **+1 sao** (`earnedStar = 1`) vào ví sao chung của bé và ghi giao dịch `Hoàn thành hoạt động tương tác: <tên bài>`, dù hoạt động được mở từ _Kỹ năng_, _Học liệu_, _Lịch tập_ hay _Buổi chờ ghi nhận_ từ Góc của con.
  - Nếu `log.taskId` trỏ tới nhiệm vụ chưa hoàn thành trên Lịch tập, đánh dấu nhiệm vụ đó hoàn thành nhưng **chỉ cộng tổng 1 sao** (không cộng đúp).
  - Nếu bấm **Lưu kết quả** nhiều lần cho cùng một `sessionId`, không cộng thêm sao.
  - Nếu `supportLevel === 'not-done'`, không cộng sao.

---

## 5. Tiêu chí nghiệm thu

1. Góc của con có **10 trò chơi tự chơi** gồm cả các trò **Tư duy** (6 lượt/trò, +1 sao ngay mỗi lượt đúng, không tạo `pendingSessions` bên Góc bố mẹ).
2. Danh mục hoạt động tương tác với bố mẹ (`ACTIVITIES`) có **ít nhất 16 hoạt động** (tăng thêm 10 hoạt động mới phân bổ đều 5 nhóm).
3. Khi bố mẹ hoàn tất và bấm **Lưu kết quả** một hoạt động tương tác bất kỳ (kể cả không gắn lịch tập), số sao của bé tăng đúng **+1 sao** (và không tăng thêm nếu bấm lưu lại lần 2).
4. `typecheck`, `lint`, Prettier, toàn bộ test và build sản phẩm đều PASS.
