# Spec: Lịch tập ngắn mỗi ngày (5–8 phút) đủ mọi dấu hiệu & Minh họa cải thiện Kén ăn

## 1. Bối cảnh & Vấn đề

- Hiện tại `getRoadmapStageForWeek` đang gắn cứng nhãn `(Khay 80/20)` và `(Food Chaining)` cho toàn bộ lộ trình dù bé có nhiều nhóm dấu hiệu khác (giao tiếp, giác quan, lặp lại, giấc ngủ).
- `generatePersonalizedSchedule` chỉ xếp 1 buổi/ngày cho tối đa 2 mục tiêu ưu tiên (10–15 phút) và bỏ sót các nhóm dấu hiệu khác phụ huynh đã chọn ở Bước 1, khiến lịch tập vừa thưa theo từng kỹ năng vừa thiếu đầy đủ.
- Cần giữ cân bằng: cá nhân hóa đủ tất cả các dấu hiệu của bé theo nhịp **luyện ngắn 5–8 phút mỗi ngày (7/7 ngày)** để con quen dần, đồng thời vẫn chứng minh rõ hiệu quả cải thiện của **1 dấu hiệu cụ thể là Kén ăn** qua 4 tuần / 3 giai đoạn.

## 2. Yêu cầu cải tiến

1. **Nhãn giai đoạn lộ trình cá nhân hóa tổng quát (`roadmaps.data.ts`)**:
   - `getRoadmapStageForWeek(weekNumber)`:
     - Tuần 1: `Giai đoạn 1: Làm quen & Tạo nếp ngắn mỗi ngày (5–8p)`
     - Tuần 2–3: `Giai đoạn 2: Luyện đều mỗi ngày & Mở rộng kỹ năng`
     - Tuần 4+: `Giai đoạn 3: Duy trì tự lập & Ứng dụng tự nhiên`
2. **Lịch tập ngắn mỗi ngày (5–8 phút/buổi), đủ tất cả các dấu hiệu (`generatePersonalizedSchedule`)**:
   - Xếp đủ **7/7 ngày mỗi tuần** (`dayIndex` 0..6).
   - Mỗi buổi ngắn **5–8 phút** để trẻ dễ hợp tác mỗi ngày.
   - Kết hợp 2 buổi ngắn/ngày khi bé có nhiều dấu hiệu/mục tiêu:
     - Buổi 1 (ưu tiên): xoay vòng mục tiêu ưu tiên mỗi ngày (với `feeding-gi` vẫn tiến hóa rõ Tuần 1 `Khay 80/20` → Tuần 2–3 `Food Chaining` → Tuần 4 `Mở rộng đa dạng`).
     - Buổi 2 (đầy đủ dấu hiệu): xoay vòng đầy đủ tất cả các nhóm dấu hiệu khác phụ huynh đã chọn trong `selectedProblemIds` (giao tiếp, lặp lại, giác quan, ăn uống, cảm xúc/giấc ngủ).
3. **Minh họa chứng minh cải thiện dấu hiệu Kén ăn qua 4 tuần (`ProgressView` & `progressCalculator.ts`)**:
   - Khi bấm `Xem minh họa 4 tuần` trong `Tiến bộ`, hiển thị rõ mẫu minh họa tiến triển của **dấu hiệu Kén ăn (luyện ngắn 5–8p/ngày)** từ Tuần 1 (`Khay 80/20`, 25%) → Tuần 2–3 (`Food Chaining`, 50% → 75%) → Tuần 4 (`Mở rộng đa dạng`, 100%, dấu hiệu né tránh giảm về 0), kèm nút `Quay lại tiến độ thật`.

## 3. Tiêu chí nghiệm thu

- `generatePersonalizedSchedule` phủ đủ 7/7 ngày/tuần, mỗi buổi 5–8 phút, chứa đủ tất cả `selectedProblemIds`.
- `getRoadmapStageForWeek` không ép nhãn `Khay 80/20` lên các bé không tập trung kén ăn.
- `ProgressView` minh họa rõ cải thiện Kén ăn qua 4 tuần và quay lại tiến độ thật an toàn.
- `typecheck`, `lint`, `format:check`, unit tests và `build` pass 100%.
