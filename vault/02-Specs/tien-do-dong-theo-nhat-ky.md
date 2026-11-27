# Đặc tả: Tiến bộ tự điều chỉnh theo Nhật ký lộ trình, Trò chơi của con và Feedback bố mẹ

## 1. Vấn đề hiện tại

Ở **Bước 4: Biểu đồ Tiến bộ & Tổng kết Lộ trình**, chỉ mới phần **Nhật ký thực hành tại nhà** và **Sao khích lệ** phản ánh dữ liệu thực tế; các KPI phía trên (`Duy trì lộ trình`, `Tăng tương tác`, `Giảm Meltdown`), biểu đồ **Xu hướng cải thiện**, biểu đồ **So sánh Trước vs. Sau lộ trình** và **Nhận xét theo từng nhóm vấn đề** vẫn dùng số liệu tĩnh cố định.

---

## 2. Nguồn dữ liệu đầu vào thực tế

`ProgressView` tổng hợp đồng thời 3 nguồn dữ liệu từ `DemoState`:

1. **Tiến độ Thời khóa biểu Lộ trình**: `completedTasksCount`, `totalTasksCount`.
2. **Nhật ký thực hành & Feedback của bố mẹ (`activityLogs`)**:
   - Mức độ hỗ trợ (`independent` = Con tự làm, `prompted` = Có gợi ý, `not-done` = Chưa thực hiện), nhóm kỹ năng (`groupId`), tóm tắt kết quả (`summaryText`) và ghi chú quan sát của bố mẹ (`note`).
3. **Trò chơi ghép chữ & chọn hình con tự chơi ở Góc của con (`starTransactions`)**:
   - Các giao dịch thắng lượt chơi (`id` bắt đầu bằng `tx-kidgame-`, `kind === 'activity'`) phản ánh mức độ chủ động và tương tác tích cực của con.

---

## 3. Quy tắc tự điều chỉnh số liệu & biểu đồ (`src/features/progress/services/progressCalculator.ts`)

1. **KPI động theo dữ liệu thực tế**:
   - **Duy trì lộ trình (`completionRate`%) & Phiên thực hành (`sessionsCount`)**:
     - Khi chưa có buổi hoàn thành lịch, nhật ký hoặc lượt trò chơi nào → `0%`, `0 phiên tập`.
     - Khi có dữ liệu: `completionRate` tính tỷ lệ thực hành dựa trên `completedTasksCount`, số nhật ký thực hành bổ sung ngoài lịch và lượt trò chơi đạt sao trên tổng lộ trình (`Math.min(100, ...)`). `sessionsCount` tổng hợp số buổi thực hành thực tế và lượt trò chơi hoàn thành.
   - **Tăng tương tác (`+X%`)**:
     - Tăng theo số buổi `Con tự làm` (+5%/buổi), `Có gợi ý` (+3%/buổi), bài lịch đã xong (+2%/bài) và lượt trò chơi con trả lời đúng (+2%/lượt).
   - **Giảm Meltdown (`-Y%`)**:
     - Tăng mức giảm căng thẳng theo các buổi hợp tác tích cực và lượt chơi chủ động; nếu có buổi `Chưa thực hiện` sẽ điều chỉnh giảm tốc độ cải thiện tương ứng.
2. **Xu hướng cải thiện (`ProgressTrendChart`)**:
   - Tính chuỗi điểm theo ngày trong tuần (`T2..CN`), tuần trong tháng (`Tuần 1..4`) hoặc quý (`Q1..Q4`) dựa trên dấu thời gian `completedAt` / `createdAt` thực tế của nhật ký và lượt trò chơi.
   - Đổi nhãn từ `Số liệu minh họa` sang `Theo dữ liệu thực tế` (hoặc `Chưa có nhật ký` khi rỗng).
3. **So sánh Trước vs. Sau & Nhận xét theo nhóm vấn đề (`BeforeAfterChart`)**:
   - Điểm `beforeScore` giữ làm mốc đánh giá ban đầu của từng nhóm vấn đề (`communication`, `repetitive`, `sensory`, `feeding-gi`, `emotion-sleep`).
   - Điểm `afterScore` cộng dồn trực tiếp từ các buổi nhật ký thuộc nhóm kỹ năng tương ứng (`independent` cộng nhiều hơn `prompted`, `not-done` giữ ổn định) và các lượt trò chơi con thắng thuộc nhóm đó.
   - Khi nhóm có nhật ký kèm `summaryText` hoặc `note` của bố mẹ, phần nhận xét hiển thị luôn phản hồi mới nhất từ gia đình.

---

## 4. Tiêu chí nghiệm thu

1. Khi chưa có buổi học hay trò chơi nào (`0/6`, `activityLogs = []`, không có lượt trò chơi), các KPI không hiện số ảo cố định `72% / +22% / -18%` mà về `0%`.
2. Khi bổ sung `activityLogs` (`Con tự làm`, `Có gợi ý`, ghi chú `note`) hoặc thắng các lượt trò chơi kiếm sao (`tx-kidgame-*`), KPI (`Duy trì lộ trình`, `Tăng tương tác`, `Giảm Meltdown`), điểm `afterScore` và nhận xét nhóm tự động tăng/cập nhật tương ứng.
3. Trên [DemoShell.tsx](../../src/features/demo-shell/components/DemoShell.tsx), sau khi trẻ thắng lượt trò chơi hoặc bố mẹ lưu nhật ký, mở Bước 4 (`Tiến bộ`) thấy số liệu và phản hồi thay đổi ngay.
4. `typecheck`, `lint`, Prettier, toàn bộ test và build sản phẩm đều PASS.
