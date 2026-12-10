# Đặc tả Tính năng 3/3 — Bản đồ thành thạo 5 kỹ năng & Đánh giá lại 4 tuần

- **Ngày tạo:** 2026-12-10
- **Trạng thái:** Implemented
- **User Stories:** [[06-User-Stories/ban-do-thanh-thao-5-ky-nang]]
- **Kế hoạch triển khai:** [[05-Plans/plan-ban-do-thanh-thao-5-ky-nang]]

---

## 1. Kiến trúc & Dữ liệu đầu vào

Tất cả logic và giao diện nằm gọn trong feature slice `src/features/progress/` (export qua `src/features/progress/index.ts`):

### 1.1 Service tính toán: `src/features/progress/services/skillMastery.ts`

- Đầu vào `SkillMasteryInput`:
  - `activityLogs: ActivitySessionLog[]`
  - `tasks: TimetableTask[]`
  - `dailyCheckIns: DailyCheckIn[]`
  - `completedSocialStoryIds: string[]`
  - `roadmapStartDate?: string`
  - `now?: Date`
- 5 nhóm kỹ năng cốt lõi (`SkillMasteryDomainId`):
  1. `communication` — **Giao tiếp & Nhu cầu**: tổng hợp từ buổi tập nhóm giao tiếp (`communication`, `language`, `speech`, `pecs`, `request`) + ghi nhanh `category === 'communication'`.
  2. `sensory` — **Giác quan & Điều hòa**: tổng hợp từ buổi tập nhóm giác quan/bình tĩnh (`sensory`, `calm`, `emotion`, `meltdown`, `loud`) + ghi nhanh `category === 'mood'`.
  3. `independence` — **Tự lập & Sinh hoạt**: tổng hợp từ buổi tập tự lập (`self-care`, `daily`, `routine`, `independence`, `feeding`, `toilet`) + ghi nhanh `category === 'food' | 'urination' | 'bowel'`.
  4. `social` — **Tương tác & Chơi luân phiên**: tổng hợp từ buổi tập tương tác/luân phiên (`social`, `play`, `turn`, `imitation`, `joint`) + `completedSocialStoryIds.length`.
  5. `routine` — **Nề nếp & Giấc ngủ**: tổng hợp từ buổi tập nề nếp, lịch tập đến hạn/hoàn thành (`tasks`) + ghi nhanh `category === 'sleep'`.
- Công thức tính `%` thành thạo **100% từ dữ liệu thật** (không ước lượng ngược):
  - Mỗi buổi tập (`activityLogs`) chấm theo tỷ lệ đo lường (`calculateMeasurement`) nếu có hoặc theo `supportLevel` (`independent` = `100`, `prompted` = `65`, `not-done` = `30`).
  - Mỗi ghi nhanh hằng ngày (`dailyCheckIns`) chấm trực tiếp từ payload lâm sàng (`communication`, `mood`, `food`, `urination`, `bowel`, `sleep`), phân biệt rõ ngày con hợp tác tốt hay gặp khó khăn.
  - Khi một nhóm kỹ năng chỉ mới có **1** quan sát theo thời gian, chỉ hiển thị `% Hiện tại` (`Mốc đầu`), không tự bịa phần trăm tăng giả.
  - Khi có **từ 2 quan sát trở lên**: tách theo mốc thời gian thực (`Tuần 1` 7 ngày đầu vs `Sau Tuần 1` nếu trải nhiều tuần, hoặc nửa đầu vs nửa sau trong cùng tuần) để tính trung bình thật `Mốc đầu`, `Hiện tại` và chênh lệch **`+X%`** (tăng), **`0%`** (giữ vững) hoặc **`-X%`** (giảm).
  - Nếu tổng bằng chứng (`evidenceCount`) bằng 0: `percent = 0`, `stage = 'not-started'` (_Chưa có dữ liệu_).
  - Phân bậc tích cực & đồng bộ chiều thay đổi:
    - `0%` (chưa có dữ liệu): `Chưa có dữ liệu`
    - Giảm từ `15%` trở lên (`delta <= -15`): `Cần hỗ trợ thêm`
    - Giảm nhẹ (`-14 <= delta < 0`): `Nhịp giảm nhẹ`
    - `1–44%`: `Mới làm quen`
    - `45–74%`: `Đang luyện đều`
    - `75–100%` (có tăng `delta > 0`): `Vững hơn rõ`
    - `75–100%` (giữ nguyên `0%` hoặc mới có `Mốc đầu`): `Ổn định tốt`
- Cột mốc Đánh giá lại 4 tuần (`ReassessmentMilestone`):
  - Chu kỳ `28` ngày từ `roadmapStartDate` (nếu thiếu/không hợp lệ → ngày 1, tuần 1).
  - `daysElapsed` (tối thiểu 1), `daysRemaining` (`Math.max(0, 28 - daysElapsed)`), `currentWeek` (1..4), `progressPercent` (0..100), `isDue` (`daysElapsed >= 28`).

### 1.2 Giao diện: `src/features/progress/components/SkillMasteryMap.tsx` + `.module.css`

- Đặt ở đầu `ProgressView` (ngay sau banner tổng quan và thanh lọc).
- Gồm 2 khối hài hòa:
  1. **Bản đồ thành thạo 5 kỹ năng**: Lưới thẻ pastel (1 cột trên mobile rất nhỏ / 2 cột gọn hoặc danh sách ngang dễ đọc trên `390px`, 3–5 cột trên desktop `1280px`) với vòng tròn SVG Donut sắc nét (`aria-hidden="true"`), số `%`, nhãn bậc tích cực, dòng bằng chứng ngắn và gợi ý bước tiếp theo (`<= 12` từ).
  2. **Thẻ Cột mốc Đánh giá lại 4 tuần**: Thanh 4 chặng (`T1`–`T4`), thông điệp đếm ngược hoặc chúc mừng tròn 4 tuần, và nút **`Đánh giá lại 4 tuần`** (khi `isDue`) hoặc **`Cập nhật hồ sơ`** (trước hạn) gọi `onReassess`.

## 2. Ràng buộc chất lượng

- Không tràn ngang (`scrollWidth <= innerWidth`) trên Mobile (`390×844`) và Desktop (`1280×800`).
- Tôn trọng `prefers-reduced-motion`.
- Unit test cho `skillMastery.ts`, Component test cho `SkillMasteryMap.tsx`, và Integration test trong `DemoShell` (`SkillMasteryFlow.test.tsx`).
- Chạy `npm run verify` đạt 100% trước khi checkpoint.
