# Spec: Ghi nhanh theo độ tuổi cho bốn hạng mục

- **Trạng thái**: Implemented (cả 4 hạng mục Ăn uống, Giấc ngủ, Đi tiểu, Tâm trạng và phạm vi tuổi 2–8)
- **Ngày tạo**: 2026-12-09
- **User Story**: [ghi-nhanh-an-uong.md](../06-User-Stories/ghi-nhanh-an-uong.md)
- **Kế hoạch bàn giao**: [plan-ghi-nhanh-an-uong.md](../05-Plans/plan-ghi-nhanh-an-uong.md)

---

## 1. Mục tiêu & Ngữ cảnh

Hoàn thiện cả bốn hạng mục trong **Ghi nhanh hôm nay** trên Trang chủ bố mẹ cho trẻ từ đủ 2 tuổi đến trước sinh nhật 9 tuổi (2–8 tuổi tròn):

- Tái sử dụng toàn bộ phần **Ăn uống** (`MealCheckInForm.tsx`, `mealCheckIn.ts`, chuẩn hóa `meal`) và phạm vi hồ sơ 2–8 tuổi đã triển khai.
- Mở rộng payload cấu trúc, gợi ý ưu tiên theo tuổi (`2–3`, `4–5`, `6–8`), mục **Tham khảo theo tuổi** đúng mốc nguồn và tổng hợp **Xem 7 ngày** cho ba hạng mục còn lại: **Giấc ngủ**, **Đi tiểu** và **Tâm trạng**.
- Bảo toàn 100% các bản ghi cũ chỉ có `observation` (bao gồm `food`, `sleep`, `urination`, `bowel`, `mood` cũ), cơ chế lưu nguyên tử theo workspace và thử lại giữ nguyên `id` + `recordedAt`.

---

## 2. Xác nhận quy ước kỹ thuật dùng chung

1. **Tuổi tròn & phạm vi 2–8 tuổi**:
   - Dùng chung hàm `resolveCheckInAgeContext(birthDate, referenceDate)` tính tuổi tròn tại ngày địa phương của `recordedAt`.
   - Ba nhóm giao diện dùng chung: `2–3` (2–3 tuổi), `4–5` (4–5 tuổi), `6–8` (6–8 tuổi).
   - Hồ sơ thiếu hoặc không có ngày sinh hợp lệ: dùng form chung ở cả 4 hạng mục, cho phép lưu bình thường và bỏ gợi ý ưu tiên theo tuổi.
   - Hồ sơ có ngày sinh hợp lệ nhưng tuổi tròn `< 2` hoặc `>= 9`: hiển thị thông báo phạm vi `2–8 tuổi` (ví dụ `Ghi nhận ăn uống dành cho trẻ 2–8 tuổi.`, `Ghi nhận giấc ngủ dành cho trẻ 2–8 tuổi.`, `Ghi nhận đi tiểu dành cho trẻ 2–8 tuổi.`, `Ghi nhận tâm trạng dành cho trẻ 2–8 tuổi.`) và vẫn cho xem **Xem 7 ngày**.
2. **Phân biệt bản ghi mới và bản ghi cũ**:
   - Bản ghi cấu trúc mới mang payload tương ứng (`meal`, `sleep`, `urination`, `mood`) kèm `observation` hiển thị tương thích và `ageYearsAtRecord` (nếu xác định được tuổi trong `2..8` tại `recordedAt`).
   - Bản ghi cũ chỉ có `observation` (không có payload cấu trúc) hiển thị nguyên văn nhãn, ghi chú và thời điểm trong danh sách 7 ngày, và **không** đi vào các phép tính tổng hợp cấu trúc mới.
3. **Thử lại chống trùng**:
   - Lần gửi đầu cố định `id` và `recordedAt`. Nếu lưu lỗi, giữ toàn bộ dữ liệu đang nhập (bao gồm giờ/phút, trường tùy chọn, ghi chú); khi sửa lựa chọn hoặc nhấn **Thử lại** (kể cả qua nửa đêm), gửi lại đúng `id` và `recordedAt` ban đầu.

---

## 3. Mã dữ liệu và Nhãn hiển thị

### 3.1. Ăn uống (`food` — mở rộng chi tiết `Khác`)

- Giữ nguyên `MealCheckInPayload`, `MEAL_TYPE_OPTIONS`, `MEAL_AMOUNT_OPTIONS` (tính trên phần đã dọn, lưu riêng `zero`, `all`, `unknown`, và `hadExtra` trên cùng bản ghi), thứ tự `Thêm chi tiết` theo tuổi, `Tham khảo theo tuổi` (2 tuổi dùng Tài liệu 2–5 tuổi; 3–5 dùng Tháp 3–5 tuổi; 6–8 dùng Tháp 6–11 tuổi) và tổng hợp `n/N` trong `summarizeMealCheckIns`.
- Bổ sung `'other'` (`Khác`) cho `MealFeedingSupport` (`feedingSupport`) và hai trường văn bản tùy chọn `feedingSupportOther?: string`, `locationOther?: string` (`<= 120` ký tự) khi bố mẹ chọn `Khác` ở **Cách trẻ ăn** hoặc **Địa điểm**.

### 3.2. Giấc ngủ (`sleep`)

```ts
export type SleepRecordType = 'night' | 'nap' | 'daily_total';
export type SleepQuality = 'easy' | 'hard_to_fall_asleep' | 'night_waking' | 'unknown';
export type SleepSupport = 'independent' | 'adult_support' | 'routine_cue' | 'other';
export type SleepDaytimeState = 'alert' | 'daytime_sleepy' | 'tired' | 'other';

export interface SleepCheckInPayload {
  recordType: SleepRecordType;
  quality?: SleepQuality;
  durationMinutes?: number; // 1..1440 (integer minutes)
  durationUnknown?: boolean;
  sleepStartTime?: string; // HH:mm
  wakeEndTime?: string; // HH:mm
  sleepSupport?: SleepSupport;
  sleepSupportOther?: string;
  location?: MealLocation; // 'home' | 'school' | 'other'
  locationOther?: string;
  daytimeState?: SleepDaytimeState;
  daytimeStateOther?: string;
  ageYearsAtRecord?: number;
}
```

- **Loại ghi nhận**: `night` (`Giấc đêm`), `nap` (`Giấc ngày`), `daily_total` (`Tổng 24 giờ`).
- **Tình hình giấc ngủ** (bắt buộc khi chọn `night` hoặc `nap`): `easy` (`Ngủ dễ`), `hard_to_fall_asleep` (`Khó vào giấc`), `night_waking` (`Thức giữa giấc`), `unknown` (`Chưa rõ`).
- **Tổng thời gian thực ngủ** (bắt buộc khi chọn `daily_total`): nhập `giờ` và `phút` (quy đổi thành phút nguyên `1..1.440`) HOẶC chọn `Chưa rõ` (`durationUnknown: true`).
- **Thêm chi tiết** (thu gọn mặc định, khả dụng ở mọi nhóm tuổi):
  - `durationMinutes` (`Thời lượng thực ngủ`, giờ/phút tùy chọn cho giấc lẻ)
  - `sleepStartTime` (`Giờ ngủ`, `HH:mm`, hỗ trợ qua đêm như `21:00` → `06:00`)
  - `wakeEndTime` (`Giờ thức`, `HH:mm`)
  - `sleepSupport` (`Cách hỗ trợ vào giấc`: `Tự ngủ`, `Cần người lớn hỗ trợ`, `Nghe nhạc/đọc sách`, `Khác` + ô `sleepSupportOther`)
  - `location` (`Nơi ngủ`: `Ở nhà`, `Ở trường`, `Khác` + ô `locationOther`)
  - `daytimeState` (`Hôm sau con thấy thế nào`: `Tỉnh táo`, `Buồn ngủ ban ngày`, `Mệt mỏi`, `Khác` + ô `daytimeStateOther`)
  - `note` (`Ghi chú (tùy chọn)`, tối đa 160 ký tự)
- **Ưu tiên hiển thị theo tuổi**:
  - `2–3`: ưu tiên `sleepSupport` (ví dụ `Cần người lớn hỗ trợ`) và `durationMinutes` lên đầu; gợi ý thêm nếu ghi `Giấc ngày`.
  - `4–5`: ưu tiên `sleepSupport`, `location` (`Ở nhà` / `Ở trường`) và `sleepStartTime`/`wakeEndTime`.
  - `6–8`: ưu tiên `sleepStartTime`/`wakeEndTime` và `daytimeState` (`Buồn ngủ ban ngày`...).
- **Tham khảo theo tuổi** (`Thời lượng ngủ tham khảo trong 24 giờ`, gắn link AASM & WHO):
  - `years === 2` (mốc nguồn **1–2 tuổi**): **11–14 giờ**, gồm giấc ngày (`660–840` phút).
  - `3 <= years <= 5` (mốc nguồn **3–5 tuổi**): **10–13 giờ**, gồm giấc ngày (`600–780` phút).
  - `6 <= years <= 8` (mốc nguồn **6–12 tuổi**): **9–12 giờ** (`540–720` phút).

### 3.3. Đi tiểu (`urination`)

```ts
export type UrinationStatus = 'urinated' | 'not_urinated' | 'unknown';
export type UrinationKnowSource =
  'observed_urinating' | 'wet_diaper' | 'child_told' | 'caregiver_reported' | 'other';
export type UrinationMethod = 'diaper' | 'potty' | 'toilet' | 'other';
export type UrinationSupport = 'self_initiated' | 'prompted' | 'assisted' | 'other';

export interface UrinationCheckInPayload {
  status: UrinationStatus;
  observedDurationMinutes?: number; // required (> 0, <= 1440) when status === 'not_urinated'
  knowSource?: UrinationKnowSource;
  knowSourceOther?: string;
  observedTime?: string; // HH:mm
  method?: UrinationMethod;
  methodOther?: string;
  support?: UrinationSupport;
  supportOther?: string;
  wetClothes?: boolean;
  location?: MealLocation; // 'home' | 'school' | 'other'
  locationOther?: string;
  ageYearsAtRecord?: number;
}
```

- **Trạng thái bắt buộc**: `urinated` (`Đã đi tiểu`), `not_urinated` (`Chưa đi tiểu trong khoảng quan sát`), `unknown` (`Chưa rõ`).
- **Đã theo dõi trong bao lâu**: hiển thị và bắt buộc (giờ/phút dương, quy đổi thành `1..1.440` phút) khi chọn `Chưa đi tiểu trong khoảng quan sát`.
- **Thêm chi tiết** (thu gọn mặc định):
  - `knowSource` (`Cách biết`: `Thấy con đi tiểu`, `Thấy bỉm ướt`, `Con kể`, `Người chăm sóc báo`, `Khác` + ô `knowSourceOther`)
  - `observedTime` (`Giờ quan sát`, `HH:mm`)
  - `method` (`Hình thức`: `Bỉm`, `Bô`, `Bồn cầu`, `Khác` + ô `methodOther`)
  - `support` (`Mức chủ động/hỗ trợ`: `Con tự báo`, `Được nhắc`, `Có hỗ trợ`, `Khác` + ô `supportOther`)
  - `wetClothes` (`Ướt quần`: `Có`, `Không`)
  - `location` (`Địa điểm`: `Ở nhà`, `Ở trường`, `Khác` + ô `locationOther`)
  - `note` (`Ghi chú (tùy chọn)`, tối đa 160 ký tự)
- **Ưu tiên hiển thị theo tuổi**:
  - `2–3`: ưu tiên `method` (`Bỉm / Bô / Bồn cầu`), `support` và `knowSource`.
  - `4–5`: ưu tiên `support` (`Con tự báo` / `Được nhắc`), `wetClothes` và `method`.
  - `6–8`: ưu tiên `observedTime`, `location` (`Ở nhà / Ở trường`) và `knowSource` (`Con kể / Người chăm sóc báo`).
- **Tham khảo theo tuổi**:
  - `2–5`: Gợi ý sẵn sàng tập đi vệ sinh (AAP), một lần thấy bỉm ướt chỉ tính một quan sát.
  - `6–8`: Gợi ý nhật ký giờ và biểu hiện đi tiểu ở trẻ tuổi đi học (Royal Children’s Hospital).

### 3.4. Tâm trạng (`mood`)

```ts
export type MoodEmotion = 'happy' | 'calm' | 'sad' | 'anxious' | 'upset' | 'unknown';
export type MoodSource = 'child_expressed' | 'adult_observed' | 'unknown' | 'other';
export type MoodContextLocation = 'home' | 'school' | 'peers' | 'other';

export interface MoodCheckInPayload {
  emotion: MoodEmotion;
  source?: MoodSource;
  sourceOther?: string;
  situation?: string;
  childSignal?: string;
  calmingHelp?: string;
  context?: MoodContextLocation;
  contextOther?: string;
  ageYearsAtRecord?: number;
}
```

- **Nhãn cảm xúc bắt buộc**: `happy` (`Vui vẻ`), `calm` (`Bình tĩnh`), `sad` (`Buồn`), `anxious` (`Lo lắng`), `upset` (`Khó chịu`), `unknown` (`Chưa rõ`).
- **Bố mẹ biết qua** (hiển thị ngay trên form, tùy chọn): `child_expressed` (`Con nói/chọn thẻ`), `adult_observed` (`Người lớn quan sát`), `unknown` (`Chưa rõ`), `other` (`Khác` — mở ô `sourceOther`).
- **Thêm chi tiết** (thu gọn mặc định):
  - `situation` (`Chuyện vừa xảy ra`, chuỗi ngắn <= 120 ký tự)
  - `childSignal` (`Lời hoặc dấu hiệu của con`, chuỗi ngắn <= 120 ký tự)
  - `calmingHelp` (`Điều giúp con dịu lại`, chuỗi ngắn <= 120 ký tự)
  - `context` (`Bối cảnh`: `Ở nhà`, `Ở trường`, `Bạn bè`, `Khác` — mở ô `contextOther`)
  - `note` (`Ghi chú (tùy chọn)`, tối đa 160 ký tự)
- **Ưu tiên hiển thị theo tuổi**:
  - `2–3`: ưu tiên `situation` (điều bố mẹ thấy) và `calmingHelp` (điều giúp con dịu lại).
  - `4–5`: ưu tiên `childSignal` (con gọi tên/chọn thẻ cảm xúc) và `situation`.
  - `6–8`: ưu tiên `childSignal` (lời/cách con tự biểu đạt) và `context` (`Ở nhà / Ở trường / Bạn bè`).
- **Tham khảo theo tuổi**:
  - `2`: Mốc phát triển xã hội và cảm xúc 2 tuổi (CDC).
  - `3–5`: Gợi ý phát triển cảm xúc đến 5 tuổi (AAP).
  - `6–8`: Gợi ý trò chuyện với trẻ 6–8 tuổi (CDC).

---

## 4. Quy tắc tổng hợp Xem 7 ngày cho từng hạng mục

- **Ăn uống**: giữ nguyên `summarizeMealCheckIns` (`n/N <bữa> ghi nhận ...`, đếm `Chưa rõ` riêng, thông báo chữ khi `N = 0`).
- **Giấc ngủ**:
  - Đếm số `Giấc đêm`, `Giấc ngày` và số quan sát theo từng tình hình (`Ngủ dễ`, `Khó vào giấc`, `Thức giữa giấc`, `Chưa rõ`).
  - Đối chiếu **Tổng 24 giờ**: mỗi ngày địa phương lấy tối đa **một** bản tổng `daily_total` mới nhất theo `recordedAt`.
    - `N` = số ngày có bản tổng mới nhất với `durationMinutes` đã biết và có `ageYearsAtRecord` trong `2..8`.
    - `n` = số ngày trong `N` có `durationMinutes` nằm trong khoảng AASM của `ageYearsAtRecord`.
    - Nếu `N > 0`: hiển thị `${n}/${N} ngày có tổng 24 giờ trong khoảng tham khảo`.
    - Nếu có ngày chọn `Tổng 24 giờ · Chưa rõ`: hiển thị `${unknownDays} ngày chưa rõ tổng thời gian ngủ`.
    - Bản tổng thiếu tuổi vẫn hiển thị thời lượng ở danh sách ngày nhưng bỏ đối chiếu `n/N`.
    - Khi lọc **Giấc ngủ**, mỗi ngày chỉ có giấc lẻ (chưa có bản `daily_total`) hiển thị ghi chú `Chưa ghi tổng 24 giờ`.
- **Đi tiểu**:
  - Đếm bản ghi cấu trúc `urination` trong 7 ngày và hiển thị: `${urinatedCount} quan sát có đi tiểu · ${notUrinatedCount} khoảng theo dõi chưa đi tiểu · ${unknownCount} chưa rõ`.
- **Tâm trạng**:
  - Đếm bản ghi cấu trúc `mood` trong 7 ngày theo từng nhãn cảm xúc (gộp các nhãn đã xuất hiện, ví dụ `2 ghi nhận Bình tĩnh · 1 ghi nhận Lo lắng · 1 chưa rõ`). Danh sách ngày hiển thị chip nguồn (`Con nói/chọn thẻ` / `Người lớn quan sát` / `Chưa rõ`) và bối cảnh nếu có.

### 4.1. Điều hướng cửa sổ 7 ngày & Bộ chọn lịch (`Xem 7 ngày`)

- **Mặc định khi mở**: hiển thị 7 ngày trượt gần nhất `[hôm nay - 6 ngày .. hôm nay]` theo giờ địa phương.
- **Thanh đầu bảng**: khoảng ngày hiện tại (`dd/MM–dd/MM/yyyy` hoặc `dd/MM/yyyy–dd/MM/yyyy` khi giao năm), nút **‹ 7 ngày trước**, nút **7 ngày sau ›**, và nút biểu tượng lịch có `aria-label="Chọn ngày"`.
- **Bộ chọn lịch (`Chọn ngày`)**: chỉ cho phép chọn từ quá khứ đến `hôm nay` (ngày tương lai vô hiệu hóa). Chọn một ngày đóng ngay bộ chọn và chuyển sang hiển thị tuần Thứ Hai → Chủ nhật chứa ngày đó (ví dụ chọn `03/12/2026` hiển thị tuần `30/11–06/12/2026`).
- **Điều hướng sau khi chọn tuần**: hai nút **‹ 7 ngày trước** và **7 ngày sau ›** bước theo từng tuần liền trước / liền sau; vô hiệu hóa **7 ngày sau ›** khi đang ở khoảng/tuần mới nhất; vẫn giữ nguyên điều hướng khi khoảng cũ trống nhưng còn dữ liệu xa hơn.
- **Hiển thị 7 ngày trong tuần được chọn**: đánh dấu nhẹ ngày đã chọn; ngày đã qua chưa có bản ghi hiện `"Chưa có ghi nhận"`; ngày tương lai trong tuần hiện tại hiện `"Chưa đến ngày này"`.
- **Checkbox "Chỉ hiện ngày có ghi nhanh" & Modal ổn định chiều cao**: mặc định khi mở **Xem 7 ngày** (cả 7 ngày trượt lẫn tuần Thứ Hai → Chủ nhật), checkbox **Chỉ hiện ngày có ghi nhanh** ở trạng thái chưa chọn nên hiển thị đủ 7 ngày (ngày trống hiện `"Chưa có ghi nhận"`, giữ trạng thái chào trống chỉ khi chưa có dữ liệu nào ở cửa sổ mặc định mới mở); chỉ khi phụ huynh tích chọn checkbox mới ẩn các ngày trống/tương lai (giữ nguyên qua chuyển tuần/chuyển khoảng và đổi bộ lọc). Tất cả sheet modal (`Ghi nhận ...`, `Chỉnh sửa ...`, `Xem 7 ngày`) dùng chung chiều cao cố định (`height: min(86dvh, 720px)`) không co giãn khi mở/đóng **Thêm chi tiết**, **Tham khảo theo tuổi**, hay lớp lịch nổi.
- **Bảo toàn bộ lọc & cập nhật thống kê**: giữ nguyên `historyFilter` (hạng mục) và `mealFilter` (loại bữa) khi chuyển tuần/chọn ngày, cập nhật đồng bộ danh sách, bộ đếm pill và toàn bộ hàm tổng hợp (`Ăn uống`, `Giấc ngủ`, `Đi tiểu`, `Tâm trạng`) theo đúng 7 ngày đang hiển thị; giữ nguyên bản ghi `Đi tiêu` cũ trong `Tất cả`.

---

## 5. Yêu cầu chức năng (Functional Requirements)

- [x] **FR-1**: Phạm vi hồ sơ & đăng ký 2–8 tuổi (tới trước sinh nhật 9 tuổi) và giữ nguyên `classifyAgeGroup` của lộ trình luyện tập.
- [x] **FR-2**: Chuẩn hóa `DailyCheckIn` cho `food` (đã có) và mở rộng thêm payload cấu trúc `sleep`, `urination`, `mood`, giữ nguyên bản ghi `observation`-only cũ.
- [x] **FR-3**: Hoàn thiện `SleepCheckInForm.tsx`, `UrinationCheckInForm.tsx`, `MoodCheckInForm.tsx` (tái sử dụng khung `MealCheckInForm.tsx`) theo đúng wireframe và ưu tiên tuổi `2–3`, `4–5`, `6–8`.
- [x] **FR-4**: Cập nhật **Xem 7 ngày** với hàm tổng hợp và UI riêng cho `Giấc ngủ`, `Đi tiểu`, `Tâm trạng` bên cạnh `Ăn uống` và `Tất cả`.
- [x] **FR-5**: Bổ sung tùy chọn `Khác` + ô nhập chữ **Ý kiến khác** (hiển thị khi chọn `Khác`, tối đa 120 ký tự, chỉ lưu khi trường tương ứng là `other`, giữ nguyên bản nháp khi lưu lỗi và hiển thị trong **Xem 7 ngày**) cho tất cả các nhóm lựa chọn chi tiết và nguồn thông tin ở cả 4 biểu mẫu.
- [x] **FR-6**: Bổ sung thao tác **Chỉnh sửa** (mở modal chỉnh sửa riêng nạp sẵn dữ liệu, giữ nguyên `id` và `recordedAt`, tự mở **Thêm chi tiết** nếu đã có chi tiết) và **Xóa** (mở hộp thoại xác nhận hiển thị thông tin bản ghi trước khi xóa bền vững khỏi workspace) cho bản ghi gần nhất hôm nay trên Trang chủ và mọi bản ghi trong **Xem 7 ngày**.
- [x] **FR-7**: Bổ sung điều hướng khoảng 7 ngày (**‹ 7 ngày trước**, **7 ngày sau ›**) và bộ chọn lịch (**Chọn ngày**) trong **Xem 7 ngày**, hỗ trợ chuyển giữa khoảng trượt gần nhất và tuần Thứ Hai → Chủ nhật, đánh dấu ngày đã chọn, trạng thái ngày trống/tương lai và giữ bộ lọc khi đổi khoảng ngày.
- [x] **FR-8**: Tối ưu bố cục gọn 2D/3D trên **Xem 7 ngày** (modal chiều cao ổn định, bộ chọn lịch dạng nổi không làm co giãn modal, thẻ ngày/bản ghi tinh gọn) và bổ sung checkbox **Chỉ hiện ngày có ghi nhanh**.
- [x] **FR-9**: Cố định chiều cao đồng nhất cho hai sheet modal **Ghi nhận** và **Chỉnh sửa** (không co giãn khi đóng/mở **Thêm chi tiết** hay **Tham khảo theo tuổi**), đồng bộ dải tiêu đề 3D/2D + vùng cuộn + thanh nút lưu ghim dưới đáy, và hiển thị đủ 7 ngày trong **Xem 7 ngày** khi checkbox **Chỉ hiện ngày có ghi nhanh** chưa tích.

---

## 6. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [x] **AC-1 (Ăn uống — Hai trường bắt buộc & chi tiết trống)**: Chọn đủ Loại bữa + Lượng ăn (kể cả `Chưa rõ`) bật lưu; chi tiết để trống vẫn lưu thành công.
- [x] **AC-2 (Ăn uống — 0%, Chưa rõ, ½ phần, Hết + Ăn thêm)**: Lưu và hiển thị đúng sau tải lại; `Hết` + `Ăn thêm: Có` nằm trên cùng bản ghi.
- [x] **AC-3 (Đổi nhóm tuổi & Tuổi 8)**: Kiểm tra trước/đúng sinh nhật 2, 3, 4, 6, 8, 9; đăng ký và chỉnh hồ sơ chấp nhận tuổi 8; mở được 4 form Ghi nhanh với đúng trường ưu tiên & mốc nguồn theo tuổi tại ngày ghi nhận.
- [x] **AC-4 (Lỗi lưu & Thử lại chống trùng cho cả 4 loại)**: Giữ toàn bộ bản nháp sau lỗi; thử lại giữ nguyên `id` và `recordedAt` (kể cả qua nửa đêm) và tạo đúng 1 bản ghi.
- [x] **AC-5 (Ăn uống — Lịch sử 7 ngày & Dữ liệu cũ & Workspace)**: Mẫu số `3/5`, đếm riêng `Chưa rõ`, giữ nguyên `bowel` (`Đi tiêu`) và nhãn ăn uống cũ, tách biệt giữa các workspace.
- [x] **AC-6 (Giấc ngủ qua đêm & Tổng 24 giờ)**: Giấc `21:00` → `06:00` với `9 giờ` thực ngủ giữ nguyên sau tải lại; tuổi 2 hiện `11–14 giờ`, đúng sinh nhật 3 chuyển `10–13 giờ`, tuổi 6–8 hiện `9–12 giờ`; giấc lẻ, tổng `Chưa rõ`, tổng thiếu tuổi và ngày trống nằm ngoài mẫu số `n/N`; hai bản tổng cùng ngày dùng bản mới nhất; ngày chỉ có giấc lẻ hiện `Chưa ghi tổng 24 giờ`.
- [x] **AC-7 (Đi tiểu & Khoảng theo dõi)**: Bỉm ướt hiển thị như một quan sát; chọn `Chưa đi tiểu trong khoảng quan sát` bắt buộc nhập thời lượng hợp lệ (`> 0` phút); trẻ ở trường ghi được `Chưa rõ`; lịch sử đếm ba trạng thái riêng.
- [x] **AC-8 (Tâm trạng & Nguồn quan sát)**: `Con nói/chọn thẻ` (ví dụ `Buồn`) và `Người lớn quan sát` (ví dụ `Khó chịu`) lưu và hiện đúng nguồn; lưu được chỉ với 1 nhãn cảm xúc; `Chưa rõ` được ghi và đếm riêng.
- [x] **AC-9 (Dữ liệu hỗn hợp cả 4 hạng mục)**: Bản ghi cũ chỉ có `observation` của Ăn uống, Giấc ngủ, Đi tiểu, Đi tiêu, Tâm trạng vẫn hiển thị đúng nội dung và nằm ngoài các tổng hợp cấu trúc mới.
- [x] **AC-10 (Nhập Ý kiến khác ở các trường lựa chọn)**: Chạm `Khác` mở ô nhập chữ bên dưới ở từng nhóm lựa chọn chi tiết/nguồn của cả 4 form; bỏ chọn `Khác` thì không lưu `*Other`; giữ nguyên dữ liệu sau tải lại trang, giữ nguyên bản nháp khi Thử lại và hiển thị nội dung tùy chọn ở **Xem 7 ngày**.
- [x] **AC-11 (Chỉnh sửa bản ghi qua modal riêng)**: Chạm **Chỉnh sửa** (trên Trang chủ sau khi ghi hoặc trong **Xem 7 ngày**) mở modal `Chỉnh sửa <hạng mục>` với đầy đủ lựa chọn/chi tiết cũ; sửa và bấm **Lưu thay đổi** ghi đè đúng bản ghi cùng `id` và `recordedAt`, cập nhật tổng hợp 7 ngày và giữ nguyên sau tải lại trang; giữ nguyên bản nháp nếu lưu lỗi.
- [x] **AC-12 (Xóa bản ghi có hộp thoại xác nhận)**: Chạm **Xóa** mở modal `Xóa ghi nhận này?`; bấm **Hủy** giữ nguyên bản ghi; bấm **Xác nhận xóa** xóa bản ghi khỏi danh sách, cập nhật tổng hợp 7 ngày và giữ nguyên sau tải lại trang.
- [x] **AC-13 (Điều hướng lịch sử & bộ chọn lịch Thứ Hai–Chủ nhật)**: Mở `Xem 7 ngày` hiện 7 ngày trượt gần nhất; chọn ngày giữa tuần (ví dụ `03/12/2026`), Chủ nhật hoặc ngày tuần giao tháng/năm đóng bộ chọn và mở đúng tuần `Thứ Hai → Chủ nhật`; ngày tương lai bị khóa trong lịch; **7 ngày sau ›** vô hiệu hóa ở khoảng mới nhất; giữ nguyên điều hướng khi khoảng cũ trống.
- [x] **AC-14 (Ngày trống, ngày tương lai & đồng bộ bộ lọc/tổng hợp)**: Trong tuần chọn, đánh dấu nhẹ ngày đã chọn, hiện `Chưa có ghi nhận` cho ngày đã qua trống và `Chưa đến ngày này` cho ngày tương lai thuộc tuần hiện tại; giữ bộ lọc hạng mục và loại bữa khi đổi tuần và cập nhật chính xác số đếm + tổng hợp cả 4 hạng mục cùng `Đi tiêu` cũ trong `Tất cả`.
- [x] **AC-15 (Lọc Chỉ hiện ngày có ghi nhanh & Bộ chọn lịch nổi)**: Bật checkbox **Chỉ hiện ngày có ghi nhanh** trong tuần đang xem ẩn các ngày trống và ngày tương lai, chỉ giữ các ngày có bản ghi phù hợp bộ lọc (và hiện trạng thái rỗng gọn khi không có ngày nào khớp); tắt checkbox khôi phục đủ 7 ngày; mở **Chọn ngày** hiển thị bảng lịch nổi không đẩy giãn thanh điều hướng hay thay đổi chiều cao modal.
- [x] **AC-16 (Modal Ghi nhanh / Chỉnh sửa cố định kích thước & Xem 7 ngày không lọc sẵn)**: Cả modal **Ghi nhận** và **Chỉnh sửa** có chiều cao sheet cố định đồng bộ, cùng cấu trúc tiêu đề 3D + phần cuộn + chân modal ghim nút **Lưu ghi nhận / Lưu thay đổi** không nhảy vị trí khi đóng/mở **Thêm chi tiết**; khi người dùng chạm mở **Thêm chi tiết** hoặc **Tham khảo theo tuổi**, khung cuộn mượt mà kéo phần vừa xổ vào vùng nhìn (tôn trọng `prefers-reduced-motion`, không tự cuộn ngoài ý muốn khi mở form sửa có chi tiết sẵn); khi mở **Xem 7 ngày** (chưa tích **Chỉ hiện ngày có ghi nhanh**) có dữ liệu sẽ hiển thị đủ cả 7 ngày trong khoảng đang xem thay vì tự ẩn ngày trống.

---

## 7. Thiết kế kỹ thuật & Ranh giới

- `src/features/family-records/types/familyRecords.types.ts`: bổ sung `SleepCheckInPayload`, `UrinationCheckInPayload`, `MoodCheckInPayload` và các kiểu tổng hợp (`SleepSummary`, `UrinationSummary`, `MoodSummary`).
- `src/features/family-records/services/checkInAge.ts` (hoặc mở rộng `mealCheckIn.ts` dùng chung): `resolveCheckInAgeContext` dùng chung cho 4 hạng mục.
- `src/features/family-records/services/dailyCheckIns.ts`: mở rộng `normalizeDailyCheckIns` và bổ sung `summarizeSleepCheckIns`, `summarizeUrinationCheckIns`, `summarizeMoodCheckIns`.
- `src/features/family-records/components/`: `SleepCheckInForm.tsx`, `UrinationCheckInForm.tsx`, `MoodCheckInForm.tsx`, cập nhật `DailyCheckInCard.tsx` và `DailyCheckInCard.module.css`.
