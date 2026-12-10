# Checkpoint — Tính năng 3/3: Bản đồ thành thạo 5 kỹ năng & Đánh giá lại 4 tuần

- **Ngày:** 2026-12-10
- **Spec:** [[02-Specs/ban-do-thanh-thao-5-ky-nang]]
- **Plan:** [[05-Plans/plan-ban-do-thanh-thao-5-ky-nang]]
- **Trạng thái:** Completed & Verified

---

## Những gì đã hoàn thành

1. **Service tính toán 5 kỹ năng cốt lõi & mốc 4 tuần theo dữ liệu thật 100% (`src/features/progress/services/skillMastery.ts`):**
   - Tổng hợp dữ liệu thật từ nhật ký tập (`activityLogs`), lịch tuần đến hạn/hoàn thành (`tasks`), ghi nhanh hằng ngày theo payload lâm sàng (`dailyCheckIns`) và Truyện Xã Hội đã đọc (`completedSocialStoryIds`) vào 5 nhóm kỹ năng: _Giao tiếp & Nhu cầu_, _Giác quan & Điều hòa_, _Tự lập & Sinh hoạt_, _Tương tác & Luân phiên_, _Nề nếp & Giấc ngủ_.
   - So sánh trực tiếp **Mốc đầu (`Tuần 1` / nửa đầu)** với **Hiện tại (`Tuần X` / nửa sau)** theo mốc thời gian thực, hiển thị trung thực cả chiều tăng **`+X%`**, giữ vững **`0%`**, giảm **`-X%`** và trạng thái `Mốc đầu` khi mới có 1 lần ghi nhận (loại bỏ hoàn toàn ước lượng ngược).
   - Tự động tính chu kỳ 28 ngày (Tuần 1 → Tuần 4) từ `roadmapStartDate` và bật trạng thái nhắc **Đánh giá lại 4 tuần** khi tròn 28 ngày.
2. **Giao diện Bản đồ thành thạo Radar 5 kỹ năng & Luồng tab Tiến bộ (`src/features/progress/components/SkillMasteryMap.tsx` + `ProgressView.tsx` + `src/styles/index.css`):**
   - Biểu đồ Radar ngũ giác tương tác so sánh 2 lớp (`Mốc đầu`/`Tuần 1` nét đứt tím vs `Hiện tại`/`Tuần X` xanh ngọc), có animation halo + đồng bộ thanh chi tiết nổi khi rê chuột hoặc chạm vào từng đỉnh / từng dòng lĩnh vực.
   - Danh sách **Chi tiết tiến bộ từng lĩnh vực** dạng thanh progress bar 1 dòng gọn gàng (chống nhảy dòng tuyệt đối trên mobile `390px`).
   - Tối ưu thứ tự luồng tab Tiến bộ: Banner → Bộ lọc thời gian (`Tất cả / Theo tuần / Theo tháng`) → 3 KPI 1 dòng → Radar 5 kỹ năng & Chi tiết lĩnh vực → Chu kỳ 4 tuần → Phân bố 3 mức → Biểu hiện & Nhật ký.
3. **Tích hợp & Kiểm thử:**
   - Tích hợp vào đầu `ProgressView` và truyền dữ liệu thật từ `DemoShell.tsx`.
   - Unit + Component + Integration tests: `skillMastery.test.ts`, `SkillMasteryMap.test.tsx`, `SkillMasteryFlow.test.tsx`.
   - QA trực quan trên Mobile (`390×844`) & Desktop (`1280×800`): PASS, 0 lỗi runtime console, không tràn ngang.
   - Đã chạy `npm run verify` (`typecheck`, `lint`, `format:check`, `test`, `build`).
