# Checkpoint: 2026-12-09 — Ghi nhanh và tiêu chuẩn Ăn uống

## 1. Đã hoàn thành

### Pha 1 — Story và Đặc tả

- Tạo User Story tại `vault/06-User-Stories/ghi-nhanh-an-uong.md` và đặc tả kỹ thuật tại `vault/02-Specs/ghi-nhanh-an-uong.md`, cập nhật `vault/00-Index.md`.
- Xác nhận quy ước `urination` cho **Đi tiểu**, giữ `bowel` (`Đi tiêu`) và 3 nhãn Ăn uống cũ trong lịch sử, chuẩn hóa `MealCheckInPayload` và phạm vi hồ sơ 2–8 tuổi (đến trước sinh nhật 9 tuổi).

### Pha 2 — Dữ liệu và Hồ sơ (TDD)

- Mở rộng `DailyCheckInCategory`, `MealCheckInPayload`, `MealSummary` trong `src/features/family-records/types/familyRecords.types.ts` và chuẩn hóa trong `src/features/family-records/services/dailyCheckIns.ts` (`normalizeDailyCheckIns`, `summarizeMealCheckIns`).
- Mở rộng phạm vi tuổi 2–8 trong `src/features/auth/services/childAge.ts` (giữ nguyên `classifyAgeGroup` cho lộ trình luyện tập), đặt `RegisteredAccountRecord['child']['ageGroup']` tùy chọn trong `src/features/auth/types/auth.types.ts`, cập nhật `accountRegistry.ts`, `RegisterFlow.tsx`, và `ChildProfileEditor.tsx`.

### Pha 3 & Pha 4 — Giao diện Ghi nhanh, Tham khảo theo tuổi & Xem 7 ngày (TDD)

- Bổ sung icon 3D `checkin-urination` trong `src/components/ui/ZdogIcon3D.tsx`.
- Tạo `src/features/family-records/services/mealCheckIn.ts` và `src/features/family-records/components/MealCheckInForm.tsx` cho form Ăn uống theo luồng **Loại bữa → Lượng đã ăn → Lưu ghi nhận**, `Thêm chi tiết` sắp xếp theo nhóm tuổi (`2–3`, `4–5`, `6–8`) và `Tham khảo theo tuổi` chuyển sang `Tháp 3–5 tuổi` từ sinh nhật 3 tuổi.
- Cập nhật `DailyCheckInCard.tsx` & `DailyCheckInCard.module.css`: 4 ô Trang chủ (`Ăn uống`, `Giấc ngủ`, `Đi tiểu`, `Tâm trạng`), thử lại giữ nguyên `id` và `recordedAt` (kể cả qua nửa đêm), bộ lọc **Xem 7 ngày** (`Tất cả`, `Ăn uống`, `Giấc ngủ`, `Đi tiểu`, `Tâm trạng`), lọc theo bữa và thống kê `n/N` + đếm riêng `Chưa rõ`.
- Nối `childBirthDate` qua `DemoShell.tsx` → `HomePage` → `DailyCheckInCard`.
- Kiểm tra trên viewport điện thoại (`390×844`): xác nhận bố cục, thao tác lưu **Ăn uống** (`Trưa · Khoảng ½`, `Cách ăn: Có hỗ trợ`), lưu **Đi tiểu** (`Đã đi tiểu`), bộ lọc & tổng hợp **Xem 7 ngày** (`1/1 bữa trưa ghi nhận ăn khoảng ½ phần`), và lưu giữ sau tải lại trang.

### Pha 1 (Mở rộng 4 hạng mục) — Đặc tả bổ sung

- Cập nhật User Story tại `vault/06-User-Stories/ghi-nhanh-an-uong.md` (US-01..US-06) và đặc tả tại `vault/02-Specs/ghi-nhanh-an-uong.md` (`Trạng thái: Implemented`) cho **Giấc ngủ**, **Đi tiểu** và **Tâm trạng** (tái sử dụng **Ăn uống** và phạm vi tuổi 2–8 đã có).
- Chốt payload cấu trúc (`SleepCheckInPayload`, `UrinationCheckInPayload`, `MoodCheckInPayload`), nhãn wireframe, mốc tham khảo AASM/WHO, AAP/RCH, CDC/AAP, quy tắc tổng hợp 7 ngày và tiêu chí nghiệm thu AC-1..AC-9.

### Pha 2–4 (Mở rộng 4 hạng mục) — Triển khai & Kiểm thử (TDD)

- Thêm `Sleep*`, `Urination*`, `Mood*` types và các summary types trong `src/features/family-records/types/familyRecords.types.ts`.
- Tách hàm tính tuổi & mốc giấc ngủ dùng chung sang `src/features/family-records/services/checkInAge.ts` (`resolveCheckInAgeContext`, `getSleepReferenceBracketForYears`, `isSleepDurationInReferenceRange`) và tái sử dụng trong `mealCheckIn.ts`.
- Mở rộng `normalizeDailyCheckIns` và bổ sung `summarizeSleepCheckIns`, `summarizeUrinationCheckIns`, `summarizeMoodCheckIns` trong `src/features/family-records/services/dailyCheckIns.ts`, export qua `src/features/family-records/index.ts`.
- Bổ sung `src/features/family-records/services/checkInForms.ts` (options, thứ tự ưu tiên theo tuổi `2–3`/`4–5`/`6–8`, tham khảo AASM/WHO, AAP/RCH, CDC/AAP, format chi tiết, format tổng hợp, và `parseHoursMinutesInput`), các phần form dùng chung `src/features/family-records/components/CheckInFormParts.tsx`, cùng ba form `SleepCheckInForm.tsx`, `UrinationCheckInForm.tsx`, `MoodCheckInForm.tsx`.
- Tích hợp cả 4 hạng mục vào `DailyCheckInCard.tsx` & `DailyCheckInCard.module.css` (bao gồm tổng hợp **Xem 7 ngày** cho từng hạng mục, ghi chú `Chưa ghi tổng 24 giờ` cho ngày chỉ có giấc lẻ, giữ nguyên lịch sử `observation`-only cũ và thử lại giữ nguyên `id` + `recordedAt`).
- Bổ sung test trong `dailyCheckIns.test.ts`, `DailyCheckInCard.test.tsx`, `DailyCheckInFlow.test.tsx`.
- Bổ sung tùy chọn `Khác` và ô nhập chữ **Ý kiến khác** (hiển thị ngay dưới nhóm lựa chọn khi chọn `Khác`, tối đa 120 ký tự, chỉ lưu vào payload `*Other` khi giá trị trường là `other` và giữ nguyên qua tải lại/Thử lại) cho tất cả 11 nhóm lựa chọn chi tiết & nguồn thông tin ở cả 4 biểu mẫu (**Ăn uống**: `Cách trẻ ăn`, `Địa điểm`; **Giấc ngủ**: `Cách hỗ trợ vào giấc`, `Nơi ngủ`, `Hôm sau con thấy thế nào`; **Đi tiểu**: `Cách biết`, `Bỉm / Bô / Bồn cầu`, `Con báo / Được nhắc / Có hỗ trợ`, `Địa điểm`; **Tâm trạng**: `Bố mẹ biết qua`, `Bối cảnh`), tái sử dụng `CheckInChoiceField` & `CheckInOtherTextInput` và cập nhật US-07, FR-5, AC-10.
- Bổ sung thẻ **Vừa ghi hôm nay** trên Trang chủ và nút **Chỉnh sửa** / **Xóa** trong **Xem 7 ngày** cùng modal chỉnh sửa riêng (`Chỉnh sửa <hạng mục>` với banner `Đang chỉnh sửa bản ghi`, tự mở **Thêm chi tiết** nếu có dữ liệu chi tiết, `Lưu thay đổi` giữ nguyên `id` + `recordedAt`, hỗ trợ cả bản ghi cũ `CheckInLegacyEditForm`) và hộp thoại xác nhận xóa (`Xóa ghi nhận này?` + **Hủy** / **Xác nhận xóa**, nối `handleDeleteDailyCheckIn` qua `DemoShell.tsx`), cập nhật US-08, FR-6, AC-11, AC-12.
- Bổ sung điều hướng lịch sử 7 ngày (**‹ 7 ngày trước**, **7 ngày sau ›**) và bộ chọn lịch (`Chọn ngày`, `HistoryCalendarPicker` Thứ Hai → Chủ nhật chỉ cho chọn đến hôm nay) trong **Xem 7 ngày** và các hàm cửa sổ thời gian tại `dailyCheckIns.ts` (`resolveDefaultTrailingWindow`, `resolveWeekWindowForDate`, `shiftHistoryWindow`, `buildCalendarMonthGrid`, `formatHistoryDateRange`): mặc định mở 7 ngày trượt gần nhất, chọn ngày từ lịch nhảy đúng tuần Thứ Hai → Chủ nhật, đánh dấu nhẹ `Ngày đã chọn`, hiển thị `Chưa có ghi nhận` / `Chưa đến ngày này`, vô hiệu hóa **7 ngày sau ›** ở khoảng mới nhất, giữ nguyên bộ lọc hạng mục/bữa và cập nhật tổng hợp 4 hạng mục + `Đi tiêu` cũ theo đúng 7 ngày đang xem; cập nhật US-09, FR-7, AC-13, AC-14.
- Kiểm tra trình duyệt trên viewport điện thoại (`390×844`): xác nhận đủ 4 biểu mẫu, luồng `"Khác" → "Ý kiến khác"`, thẻ **Vừa ghi hôm nay**, modal chỉnh sửa riêng, hộp thoại xác nhận xóa, điều hướng lùi/tiến 7 ngày trượt, bộ chọn lịch `Chọn ngày` (`03/12/2026` → `30/11–06/12/2026`, hôm nay `09/12/2026` → `07/12–13/12/2026` kèm `Chưa đến ngày này`, tuần trống `23/11–29/11/2026`), giữ bộ lọc khi chuyển tuần và 0 console error/warn của ứng dụng.
- Tối ưu bố cục gọn 2D/3D trên **Xem 7 ngày** (`FR-8`, `AC-15`): cố định chiều cao sheet modal (`height: min(86dvh, 720px)`), chuyển bộ chọn lịch `Chọn ngày` sang lớp nổi (`position: absolute` trên thanh lịch sử) để không đẩy/co giãn chiều cao modal khi bấm icon lịch, tinh gọn tiêu đề ngày chế độ tuần (`Thứ 2 • 07/12`), thẻ bản ghi kèm viền trái màu theo hạng mục, icon 3D phủ ánh nhẹ (`data-category`), hiệu ứng chuyển tuần mượt mà (hỗ trợ `prefers-reduced-motion`), và bổ sung checkbox **Chỉ hiện ngày có ghi nhanh** (ẩn ngày trống/tương lai, giữ qua chuyển tuần, hiển thị thông báo rỗng gọn khi không có ngày khớp). Kiểm tra lại trên viewport di động (`390×844`): chiều cao modal ổn định (~`718px`, không nhấp nháy hay co giãn khi bật lịch `351.2px × 274.86px`), không tràn ngang, checkbox hoạt động đúng và 0 lỗi console ứng dụng.
- Cố định kích thước đồng nhất & khớp bố cục 2 modal **Ghi nhận** và **Chỉnh sửa**, sửa mặc định **Xem 7 ngày** (`FR-9`, `AC-16`): đưa `height: min(88dvh, 740px); max-height: 90dvh;` lên `.sheetModal` dùng chung cho cả 3 sheet modal (**Ghi nhận**, **Chỉnh sửa**, **Xem 7 ngày**), bổ sung dải `.sheetHero` 3D đồng bộ (`ZdogIcon3D size={38}`) ở đầu form **Ghi nhanh**, bọc nội dung cuộn `.formScrollArea` (`display: flex; flex-direction: column;` kết hợp `.formScrollArea > * { flex-shrink: 0; }` và bỏ `overflow: hidden` trên `.accordionBlock` để không bị CSS Grid ép dẹt hoặc cắt xén khi mở nhiều mục) cho cả 4 form (`MealCheckInForm`, `SleepCheckInForm`, `UrinationCheckInForm`, `MoodCheckInForm`) cùng `CheckInLegacyEditForm` và ghim cố định `.formFooter` (`padding: 0.55rem 0 0.35rem`) chứa nút lưu dưới đáy; đồng thời chuyển `.history` sang Flex dọc và thống nhất **Xem 7 ngày** hiển thị đủ 7 ngày trong khoảng đang xem ở cả chế độ mặc định 7 ngày trượt lẫn chế độ tuần khi chưa tích **Chỉ hiện ngày có ghi nhanh** (chỉ giữ hộp chào trống khi chưa có dữ liệu nào). Kiểm tra trực tiếp trên viewport `390×844`: cả 4 biểu mẫu (**Ăn uống**, **Đi tiểu**, **Giấc ngủ**, **Tâm trạng**), modal **Chỉnh sửa** và **Xem 7 ngày** đều hiển thị đầy đủ các nút **Thêm chi tiết** / **Tham khảo theo tuổi**, ấn xổ mượt không khuất/bẹt, cuộn tới đáy sạch sẽ, giữ chiều cao modal ổn định và 0 lỗi JS console của ứng dụng.
- Bổ sung hiệu ứng xổ và tự động cuộn mượt tới phần **Thêm chi tiết** / **Tham khảo theo tuổi** trong [CheckInFormParts.tsx](src/features/family-records/components/CheckInFormParts.tsx) (`useRevealExpandedAccordion`, `<motion.div>` trên `.accordionPanel`, highlight tiêu đề khi `aria-expanded='true'`), chỉ kích hoạt khi người dùng chạm mở (không tự cuộn khi đóng hoặc khi mở modal chỉnh sửa có chi tiết sẵn, hỗ trợ `prefers-reduced-motion`). Kiểm tra trực tiếp trên viewport `390×844` ở cả **Giấc ngủ** và **Đi tiểu** xác nhận cuộn mượt đưa trọn phần vừa mở vào vùng nhìn, `0` lỗi JS console.

## 2. Kết quả Verification (`npm run verify`)

- `typecheck`: PASS
- `lint`: PASS (0 errors; 2 warnings có sẵn tại `output/pdf/ca-16/v5/remotion/src/PropsAndIcons.tsx`)
- `format:check`: PASS
- `test`: PASS (73 file test, 382 tests)
- `build`: PASS (`dist/index.html`)

## 3. Lưu ý & Mục chưa xác minh tự động bằng script

- Trong phiên kiểm tra trình duyệt (`390×844`), `evaluate_script` bị chặn bởi quy tắc MCP nên không đo số học `scrollWidth <= innerWidth` qua JS; đã rà soát trực quan qua ảnh chụp trên từng modal, form và màn **Xem 7 ngày** không thấy tràn ngang hay cắt chữ.
- Các bản ghi cũ chỉ có `observation` (ví dụ `Đã đi tiểu` từ bản trước khi có payload cấu trúc hoặc `Ngủ dễ` / `Bình tĩnh` / `Đi tiêu` cũ) vẫn hiển thị trong danh sách **Xem 7 ngày** và cố ý không cộng vào số đếm có cấu trúc mới.
- Toast `"Đã lưu ghi nhận."` tự ẩn sau `3000ms` được xác minh pass bằng fake timers trong `DailyCheckInCard.test.tsx`; khi thao tác qua MCP trên trình duyệt thật, bộ đếm ngày (`Hôm nay đã ghi ... lần`) và **Xem 7 ngày** cập nhật ngay nhưng toast 3s tự ẩn nhanh.
- Supermemory MCP chưa cấu hình trong phiên hiện tại nên chưa ghi đồng bộ ngoài vault.
