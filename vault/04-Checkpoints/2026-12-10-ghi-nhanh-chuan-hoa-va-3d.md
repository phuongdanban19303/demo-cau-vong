# Checkpoint: Chuẩn hóa Ghi nhanh (Gói 1, 2, 3) & Giao diện 3D Responsive

- **Ngày**: 2026-12-10
- **Phạm vi**: Nâng cấp trọn bộ Gói 1, 2, 3 cho mô-đun **Ghi nhanh hôm nay** (`src/features/family-records/`) theo tiêu chuẩn sách _Đánh thức ngôn ngữ ở trẻ tự kỷ_ (`docs/đánh thức 2.pdf`), `docs/nghiên cứu.docx` và các hướng dẫn lâm sàng quốc tế (Viện Dinh dưỡng QĐ 640, SOS Approach, AASM/WHO + AAN 2020, ICCS + Bristol Stool Scale + Rome IV, Zones of Regulation + Mazefsky).
- **Tài liệu liên quan**:
  - User Story: `vault/06-User-Stories/ghi-nhanh-chuan-hoa-va-3d.md`
  - Spec: `vault/02-Specs/ghi-nhanh-chuan-hoa-va-3d.md`
  - Plan: `vault/05-Plans/plan-ghi-nhanh-chuan-hoa-va-3d.md`

---

## 1. Những gì đã hoàn thành

### Gói 1 — Chuẩn hóa lâm sàng & trực quan 1 chạm

- **Ăn uống (`food`)**: Minh họa đĩa tròn chia phần trực quan (`MealFractionPlate`) + tùy chọn đặc thù trẻ tự kỷ (_Uống nước_, _Phản ứng giác quan khi ăn_, _Làm quen món mới_ theo 5 nấc SOS).
- **Giấc ngủ (`sleep`)**: Bổ sung _Chống đối giờ ngủ_, _Thời gian vào giấc (SOL)_, _Ngắt màn hình trước ngủ_, _Biểu hiện khi ngủ cần lưu ý_ và dẫn nguồn **AAN (2020)** bên cạnh AASM/WHO.
- **Vệ sinh (`urination` + `bowel`)**: Hợp nhất thẻ Trang chủ **Vệ sinh** mở hộp thoại 2 tab (`Đi tiểu` mặc định | `Đi tiêu (Bristol)`).
  - `Đi tiểu`: bổ sung _Màu nước tiểu_ và _Đái dầm ban đêm_.
  - `Đi tiêu`: bổ sung `BowelCheckInPayload` có cấu trúc với 3 thẻ minh họa **Thang phân Bristol** (`BristolStoolIllustration`: 1–2 cứng, 3–4 mềm vừa, 5–7 nhão/lỏng) và dấu hiệu **Rome IV** (_Đau/rặn khó_, _Nín nhịn_, _Són phân_). Giữ tương thích tuyệt đối bản ghi `bowel` cũ (legacy).
- **Tâm trạng (`mood`)**: 4 vùng **Zones of Regulation** kèm khuôn mặt pastel (`MoodZoneFace`), bổ sung _Quá tải / Bùng nổ_ và _Thu mình / Đơ_, cùng chip 1 chạm cho _Tác nhân gợi ý_, _Cách làm dịu hiệu quả_ và _Thời gian con dịu lại_.

### Gói 2 — Hạng mục Giao tiếp (4 bậc) & Báo cáo 7 ngày gửi chuyên viên

- **Giao tiếp (`communication`)**: Thẻ thứ 5 mới theo khung _Đánh thức ngôn ngữ ở trẻ tự kỷ_ (tr. 129, 162–164, 175, 212–216): 4 mức biểu đạt (Ánh mắt/Cử chỉ → Từ đơn → Cụm 2–3 từ → Câu ngắn/Hội thoại), _Tính chủ động_, _Từ/cụm con dùng_, _Ngữ cảnh sinh hoạt_, _Môi trường khái quát hóa_ và _Giao tiếp cùng ai_.
- **Tóm tắt 7 ngày gửi chuyên viên** (`specialistReport.ts`): Sinh bản tóm tắt cấu trúc 5 mục + gợi ý lâm sàng ngay trong _Xem 7 ngày_, hỗ trợ xem trước và sao chép 1 chạm.

### Gói 3 — Tranh minh họa 3D Pixar/Clay, Biểu đồ 7 ngày & Responsive Mobile + Desktop

- **5 tranh 3D đồng bộ** (`512×512` WebP, 7–11 KB/ảnh tại `src/assets/illustrations/checkin-3d/`): `food.webp`, `sleep.webp`, `toileting.webp`, `mood.webp`, `communication.webp`.
- **Giao diện Trang chủ tối ưu Responsive không tràn viền**:
  - **Mobile (`390×844`)**: Lưới 2×2 (4 mục sinh hoạt) + 1 thẻ ngang toàn chiều rộng cho **Giao tiếp**, kèm chấm tiến độ nhịp sinh hoạt ngày và dòng tóm tắt gần nhất.
  - **Desktop (`1280×800`)**: 5 thẻ 3D xếp gọn trên **1 hàng 5 cột đồng đều**; các hộp thoại căn giữa với bề rộng tối đa `640px`, bo tròn 4 góc và ẩn thanh kéo mobile.
- **Biểu đồ trực quan 7 ngày & Gợi ý dịu** (`CheckInSevenDayVisual.tsx`): Đổi trực quan theo từng mục lọc (nhịp sinh hoạt 7 ngày, cột lượng ăn, cột ngủ kèm dải AASM, chấm vùng cảm xúc, chỉ báo Bristol, bậc giao tiếp) + thẻ gợi ý dịu không gây lo âu (`computeGentleCheckInInsights`).
- **Tối ưu Modal Xem 7 ngày (Nút Lọc gọn + Phiếu chuyên viên dạng Modal)**:
  - Gom toàn bộ bộ lọc hạng mục, lọc bữa ăn và công tắc _Chỉ hiện ngày có ghi nhanh_ vào nút icon **Lọc** xinh xắn trên thanh công cụ 2 dòng, mở hộp thoại cố định **Lọc ghi nhận** (`CheckInHistoryFilterModal.tsx`, rộng tối đa `420px`) với lưới 2×3 biểu tượng 3D/pastel sắc nét, kèm chip lọc đang bật xóa nhanh 1 chạm.
  - Thay khung chữ thuần xổ xuống bằng thẻ 1 hàng gọn đẹp **Tóm tắt 7 ngày gửi chuyên viên** có nút **Sao chép** nhanh và mở modal **Tóm tắt gửi chuyên viên** (`CheckInSpecialistReportModal.tsx`, rộng tối đa `540px`) hiển thị 5 thẻ cấu trúc có tranh 3D, điểm lưu ý lâm sàng, tùy chọn xem chữ thuần và nút sao chép cố định ở đáy.
  - Chuẩn hóa trạng thái disabled cho nút `Lưu ghi nhận` ở **Đi tiêu (Bristol)** & **Giao tiếp** (màu xám tím đồng nhất khi chưa chọn) và đặt nút pill **Mở tất cả / Thu gọn ngày** có icon về hàng tiêu đề _Nhật ký theo ngày_ (`dayListHeaderRow`) với `white-space: nowrap` để tránh rớt dòng thanh công cụ trên Mobile.
  - Chuẩn hóa trạng thái disabled cho nút `Lưu ghi nhận` ở **Đi tiêu (Bristol)** & **Giao tiếp** (màu xám tím đồng nhất khi chưa chọn) và đặt nút pill **Mở tất cả / Thu gọn ngày** có icon về hàng tiêu đề _Nhật ký theo ngày_ (`dayListHeaderRow`) với `white-space: nowrap` để tránh rớt dòng thanh công cụ trên Mobile.

---

## 2. Kết quả kiểm thử

- **Unit & Integration Tests (Vitest)**:
  - `src/features/family-records/services/dailyCheckIns.test.ts` (9/9 pass)
  - `src/features/family-records/components/DailyCheckInCard.test.tsx` (17/17 pass)
  - `src/features/demo-shell/components/DailyCheckInFlow.test.tsx` (5/5 pass)
  - Toàn bộ bộ test trong `npm run verify`: **PASS**.
- **Kiểm thử trình duyệt thực (Chrome DevTools — Mobile `390×844` & Desktop `1280×800`)**:
  - Xác nhận 5/5 ảnh 3D tải `HTTP 200`, 0 lỗi JS console, 0 tràn viền ngang ở cả Mobile và Desktop.
  - Phát hiện và sửa ngay 3 lỗi bố cục thực tế trong quá trình QA trực tiếp:
    1. Xóa rule cũ `@media (min-width: 40rem)` gây rớt 4+1 cột trên Desktop → hiển thị chuẩn 5 cột 1 hàng.
    2. Tăng độ ưu tiên CSS cho `.sheetModal`/`.historySheetModal` trên Desktop (`>= 720px`) để hộp thoại căn giữa tối đa `640px` thay vì kéo tràn toàn màn hình.
    3. Thêm `flex-shrink: 0` cho `.optionCheck` để vòng chọn bên cạnh _“Vài miếng đến ¼”_ tròn đều trên Mobile `390px`.
- **Verification Harness**: `npm run verify` (`typecheck` + `lint` + `format:check` + `test` + `build`) chạy thành công (exit code `0`).
