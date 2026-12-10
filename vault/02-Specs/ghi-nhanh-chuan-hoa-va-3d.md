# Spec: Chuẩn hóa Ghi nhanh (Gói 1, 2, 3) & Giao diện 3D Responsive

- **Trạng thái**: Implemented
- **Ngày tạo**: 2026-12-10
- **User Story**: [ghi-nhanh-chuan-hoa-va-3d.md](../06-User-Stories/ghi-nhanh-chuan-hoa-va-3d.md)
- **Kế hoạch triển khai**: [plan-ghi-nhanh-chuan-hoa-va-3d.md](../05-Plans/plan-ghi-nhanh-chuan-hoa-va-3d.md)

---

## 1. Mục tiêu & Ngữ cảnh

Nâng cấp toàn diện mô-đun **Ghi nhanh hôm nay** (`src/features/family-records/`) theo đủ 3 gói:

1. **Gói 1 (Chuẩn hóa y khoa 4 hạng mục sinh hoạt)**:
   - **Ăn uống (`food`)**: Minh họa đĩa tròn chia phần trực quan + bổ sung tùy chọn _Uống nước_, _Phản ứng giác quan_, _Thử món mới (SOS 6 nấc)_.
   - **Giấc ngủ (`sleep`)**: Bổ sung _Chống đối giờ ngủ_, _Thời gian vào giấc (SOL <20p / 20–45p / >45p)_, _Ngắt màn hình ≥60 phút_, _Dấu hiệu cần lưu ý_ và dẫn nguồn **AAN 2020** bên cạnh AASM/WHO.
   - **Vệ sinh (`urination` + `bowel`)**: Thẻ **Vệ sinh** trên Trang chủ mở hộp thoại 2 tab nhanh **Đi tiểu | Đi tiêu**. Tab _Đi tiểu_ bổ sung tùy chọn _Màu nước tiểu_ và _Đái dầm đêm_; tab _Đi tiêu_ chuẩn hóa theo **Thang phân Bristol 3 nhóm có minh họa SVG dịu** + tiêu chí **Rome IV** (_Đau/rặn khó_, _Nín nhịn_, _Són phân_).
   - **Tâm trạng (`mood`)**: Gắn màu và biểu cảm 2D pastel theo **4 vùng Zones of Regulation**, bổ sung `Quá tải / Bùng nổ` và `Thu mình / Đơ`, cùng chip chạm 1 nhịp cho _Tác nhân kích hoạt_, _Cách làm dịu_ và _Tốc độ dịu lại_.
2. **Gói 2 (Giao tiếp hằng ngày theo `đánh thức 2.pdf` & Xuất báo cáo chuyên viên)**:
   - Hạng mục **Giao tiếp (`communication`)**: 4 mức biểu đạt (_Ánh mắt/Cử chỉ_, _Từ đơn_, _Cụm 2–3 từ_, _Câu ngắn/Hội thoại_, kèm _Chưa thấy biểu đạt mới_), tính chủ động (_Con tự phát / Được nhắc / Chưa rõ_), nội dung con nói/làm, ngữ cảnh sinh hoạt (_Bữa ăn / Giờ chơi / Tắm–vệ sinh / Giờ học / Đi chơi–Siêu thị_) và môi trường khái quát hóa (_Ở nhà / Ở lớp / Trung tâm trị liệu / Ngoài xã hội_).
   - Nút **Tóm tắt 7 ngày gửi chuyên viên** trong **Xem 7 ngày**: tổng hợp sạch 5 hạng mục trong cửa sổ 7 ngày đang chọn, có xem trước gọn và sao chép 1 chạm.
3. **Gói 3 (Giao diện 3D đẹp, Responsive Mobile + Desktop & Trực quan hóa 7 ngày)**:
   - Bộ 5 tranh minh họa 3D đồng bộ (`src/assets/illustrations/checkin-3d/*.png`) cho 5 thẻ trên Trang chủ.
   - Dải **Nhịp sinh hoạt hôm nay** (5 chấm trạng thái) + **tóm tắt ngắn kết quả gần nhất** ngay trên từng thẻ (tối ưu chiều cao, cắt chữ bằng ellipsis không tràn viền).
   - Bố cục responsive không tràn ngang: Mobile (`< 640px`) lưới 2 cột + thẻ **Giao tiếp** trải ngang 2 cột; Desktop (`>= 760px`) hàng 5 cột cân đối; modal có `max-width` hợp lý trên máy tính.
   - **Biểu đồ mini 7 ngày** (`CheckInSevenDayVisual.tsx`) theo từng bộ lọc (cột thời lượng ngủ trên nền chuẩn AASM, dải vùng cảm xúc Zones, chấm Bristol & bữa ăn, tiến trình bậc giao tiếp & khái quát hóa môi trường) + **Gợi ý dịu nhẹ có căn cứ** (`computeGentleCheckInInsights`).

---

## 2. Mở rộng kiểu dữ liệu & Tương thích ngược

- `DailyCheckInCategory`: `'food' | 'sleep' | 'urination' | 'bowel' | 'mood' | 'communication'`.
- `DailyCheckIn`: bổ sung `bowel?: BowelCheckInPayload` và `communication?: CommunicationCheckInPayload`.
- Mọi trường mới trong `MealCheckInPayload`, `SleepCheckInPayload`, `UrinationCheckInPayload`, `MoodCheckInPayload` đều là tùy chọn (`?`) để **100% bản ghi cũ** trong `localStorage` vẫn hợp lệ qua `normalizeDailyCheckIns` và hiển thị nguyên vẹn.
- Bản ghi `bowel` cũ (chỉ có `observation`, không có `bowel` payload) vẫn mở bằng `CheckInLegacyEditForm` khi chỉnh sửa và giữ nguyên ngoài thống kê cấu trúc mới.

---

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **AC-1 (5 thẻ 3D & Responsive)**: Trang chủ hiển thị đủ 5 thẻ có tranh 3D (`Ăn uống`, `Giấc ngủ`, `Vệ sinh`, `Tâm trạng`, `Giao tiếp`), dải nhịp hôm nay và tóm tắt ngắn hôm nay; không tràn viền ngang ở cả `390×844` và `1280×800`.
- [ ] **AC-2 (Ăn uống chuẩn ASD + Đĩa trực quan)**: Giữ toàn bộ luồng cũ (`Loại bữa` + `Lượng ăn`, thứ tự theo tuổi `2-3`/`4-5`/`6-8`, mốc QĐ 640); hiển thị đĩa chia phần trực quan; lưu và hiển thị được _Uống nước_, _Phản ứng giác quan_, _Thử món mới (SOS)_.
- [ ] **AC-3 (Giấc ngủ chuẩn AAN 2020)**: Hỗ trợ `Chống đối giờ ngủ`, _Thời gian vào giấc (SOL)_, _Ngắt màn hình ≥60p_, _Dấu hiệu cần lưu ý_; giữ nguyên tính ngủ qua đêm, đối chiếu AASM `n/N` và dẫn nguồn AAN 2020 + AASM + WHO.
- [ ] **AC-4 (Vệ sinh gộp Đi tiểu + Đi tiêu Bristol/Rome IV)**: Bấm thẻ **Vệ sinh** mở modal 2 tab (`Đi tiểu` mặc định | `Đi tiêu`). Tab `Đi tiểu` giữ đầy đủ luồng cũ + thêm _Màu nước tiểu_, _Đái dầm đêm_. Tab `Đi tiêu` lưu `category: 'bowel'` với `bowel` payload (trạng thái, Bristol 3 nhóm `hard_1_2`/`normal_3_4`/`loose_5_7`, đau/nín nhịn/són phân) và tổng hợp được trong **Xem 7 ngày**.
- [ ] **AC-5 (Tâm trạng Zones of Regulation + Chip nhanh)**: Hiển thị 4 vùng màu dịu + biểu cảm 2D, bổ sung `Quá tải / Bùng nổ` và `Thu mình / Đơ`, chip chạm nhanh _Tác nhân_, _Cách dịu_, _Tốc độ dịu lại_ cùng ô nhập tự do cũ.
- [ ] **AC-6 (Giao tiếp theo `đánh thức 2.pdf`)**: Lưu được `category: 'communication'` với mức biểu đạt 4 bậc, tính chủ động, câu/cử chỉ, ngữ cảnh sinh hoạt và môi trường khái quát hóa; tổng hợp số lần, bậc cao nhất và danh sách môi trường trong **Xem 7 ngày**.
- [x] **AC-7 (Trực quan hóa 7 ngày, Bộ lọc gọn & Báo cáo chuyên viên dạng Modal)**: **Xem 7 ngày** gom bộ lọc hạng mục, lọc bữa và tùy chọn _Chỉ hiện ngày có ghi nhanh_ vào 1 nút icon **Lọc** xinh xắn mở hộp thoại lọc cố định gọn đẹp có biểu tượng trực quan; hiển thị biểu đồ mini 7 ngày + gợi ý dịu; khung **Tóm tắt 7 ngày gửi chuyên viên** hiển thị thẻ gọn 1 hàng có nút **Xem** (mở modal phiếu tổng hợp 5 mục đẹp có ảnh 3D, điểm lưu ý, tùy chọn xem chữ thuần và nút sao chép cố định) và nút **Sao chép** nhanh 1 chạm thay vì xổ chữ thuần trực tiếp trong trang lịch sử.
- [ ] **AC-8 (Kiểm thử & Verification)**: Toàn bộ unit/integration tests + `npm run verify` PASS; kiểm thử trực tiếp trên trình duyệt ở cả `390×844` (mobile) và `1280×800` (desktop) đạt 0 lỗi tràn viền và 0 lỗi console.

---

## 4. Ranh giới kỹ thuật

- Feature slice: `src/features/family-records/`
  - Mới: `BowelCheckInForm.tsx`, `CommunicationCheckInForm.tsx`, `CheckInVisualIcons.tsx` (đĩa chia phần, minh họa Bristol, khuôn mặt Zones of Regulation), `CheckInSevenDayVisual.tsx` (biểu đồ mini 7 ngày + gợi ý dịu + xuất chuyên viên), `specialistReport.ts`.
  - Cập nhật: `familyRecords.types.ts`, `dailyCheckIns.ts`, `checkInForms.ts`, `mealCheckIn.ts`, `DailyCheckInCard.tsx`, `DailyCheckInCard.module.css`, `MealCheckInForm.tsx`, `SleepCheckInForm.tsx`, `UrinationCheckInForm.tsx`, `MoodCheckInForm.tsx`.
- Assets 3D: `src/assets/illustrations/checkin-3d/{food,sleep,toileting,mood,communication}.png`, xuất qua `src/assets/illustrations.ts`.
- Không deep-import sang feature khác; tôn trọng `AGENTS.md`.
