# Kế hoạch Ghi nhanh theo độ tuổi cho bốn hạng mục

- **Ngày lập** 2026-12-09
- **Trạng thái** Bàn giao cho Antigravity. Phạm vi 2–8 tuổi và yêu cầu chuẩn hóa cả bốn hạng mục đã được xác nhận. Phần Ăn uống đã có mã trong workspace. Chi tiết của ba mục bổ sung dưới đây là **đề xuất triển khai**.
- **Đặc tả hiện có** [Ghi nhanh hôm nay](../02-Specs/ghi-nhanh-hom-nay.md)
- **Quy trình triển khai** [AGENTS.md](../../AGENTS.md), User Story và đặc tả trước mã, TDD Red → Green → Refactor, `npm run verify` và checkpoint trước khi chuyển pha.

## 1. Mục tiêu và phạm vi đã chốt

Phụ huynh ghi nhanh việc ăn uống, giấc ngủ, đi tiểu và tâm trạng của con. Mỗi hạng mục có trường ghi nhận rõ nghĩa, gợi ý phù hợp với tuổi, mục tham khảo có nguồn và cách xem lại dữ liệu trong bảy ngày gần nhất.

- Phạm vi phục vụ là trẻ **từ sinh nhật 2 tuổi đến hết ngày trước sinh nhật 9 tuổi**. Dùng số năm tròn tại ngày ghi nhận, tính từ ngày sinh theo lịch địa phương. Ba nhóm gợi ý trên form là **2–3**, **4–5** và **6–8**.
- Thẻ **Ghi nhanh hôm nay** trên Trang chủ bố mẹ có bốn ô **Ăn uống**, **Giấc ngủ**, **Đi tiểu**, **Tâm trạng**. Ô Đi tiểu có loại bản ghi riêng. Lịch sử giữ các bản ghi **Đi tiêu** đã lưu.
- Cả bốn form dùng chung ba nhóm tuổi để ưu tiên gợi ý. Mốc của tài liệu chuyên môn được giữ nguyên trong **Tham khảo theo tuổi**. Điều chỉnh gợi ý theo quan sát hoặc cách giao tiếp thực tế của trẻ, gồm cả sử dụng bỉm, cần nhắc hoặc dùng thẻ hình.
- Hai trường bắt buộc của Ăn uống là **Loại bữa** và **Lượng đã ăn**. Chi tiết tùy chọn nằm trong **Thêm chi tiết**. Hướng dẫn khẩu phần nằm trong **Tham khảo theo tuổi** và giữ nguyên mốc tuổi của nguồn.
- Lượng ăn tính trên phần đã dọn. **0%** biểu thị bữa đã được dọn và trẻ không ăn. **Chưa rõ** được lưu như một trạng thái riêng. Mẫu số ở **Xem 7 ngày** là số bản ghi có lượng ăn xác định của loại bữa đang xem.

## 2. Hiện trạng đã kiểm tra và tệp sẽ sửa

**Khi nhận bàn giao, bắt đầu từ mục 5.** Workspace đã có [đặc tả Ăn uống](../02-Specs/ghi-nhanh-an-uong.md), [MealCheckInForm.tsx](../../src/features/family-records/components/MealCheckInForm.tsx) và [mealCheckIn.ts](../../src/features/family-records/services/mealCheckIn.ts). Tái sử dụng form, chuẩn hóa payload và quy tắc đọc tuổi ở đó. [DailyCheckInCard.tsx](../../src/features/family-records/components/DailyCheckInCard.tsx) vẫn ghi Giấc ngủ, Đi tiểu và Tâm trạng bằng `observation` và ghi chú. Ba mục này cần payload cấu trúc, gợi ý theo tuổi và tổng hợp riêng. Bảng dưới ghi cả nền triển khai ban đầu để tra cứu khi rà soát.

| Khu vực                             | Tệp đã xác minh                                                                                                                                                                                                                                                                                                                                                                                                     | Thay đổi dự kiến                                                                                                                                                                                                                                                                                                                     |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Thẻ trên Trang chủ, form và lịch sử | [HomePage.tsx](../../src/features/home/components/HomePage.tsx), [DailyCheckInCard.tsx](../../src/features/family-records/components/DailyCheckInCard.tsx), [DailyCheckInCard.module.css](../../src/features/family-records/components/DailyCheckInCard.module.css)                                                                                                                                                 | Dùng điểm vào Trang chủ hiện có. Cập nhật lưới, điểm vào form Ăn uống, mục Đi tiểu và tổng hợp lịch sử. Tái sử dụng [Modal dạng bảng dưới màn hình](../../src/components/ui/Modal.tsx) và [ImeInput](../../src/components/ui/ImeInput.tsx).                                                                                          |
| Kiểu và chuẩn hóa bản ghi           | [familyRecords.types.ts](../../src/features/family-records/types/familyRecords.types.ts), [dailyCheckIns.ts](../../src/features/family-records/services/dailyCheckIns.ts), [index.ts](../../src/features/family-records/index.ts)                                                                                                                                                                                   | Hiện mỗi bản ghi có `id`, `category`, `observation`, `note`, `recordedAt`. Mở rộng kiểu và hàm chuẩn hóa cùng lúc để dữ liệu bữa ăn còn nguyên khi tải lại. Dùng barrel khi cần xuất kiểu cho feature khác.                                                                                                                          |
| Ghi và đọc workspace                | [DemoShell.tsx](../../src/features/demo-shell/components/DemoShell.tsx), [useFamilyState.ts](../../src/features/demo-shell/hooks/useFamilyState.ts), [familyStateStorage.ts](../../src/features/demo-shell/services/familyStateStorage.ts), [recordsHelpers.ts](../../src/features/family-records/services/recordsHelpers.ts)                                                                                       | `handleSaveDailyCheckIn` gọi `commitState` và cập nhật theo ID. Giữ luồng lưu nguyên tử, tách workspace và cơ chế thử lại. Kiểm tra cả đường nạp state và chuyển workspace khi có dữ liệu.                                                                                                                                           |
| Hồ sơ và đăng ký                    | [childAge.ts](../../src/features/auth/services/childAge.ts), [RegisterFlow.tsx](../../src/features/auth/components/RegisterFlow.tsx), [accountRegistry.ts](../../src/features/auth/services/accountRegistry.ts), [auth.types.ts](../../src/features/auth/types/auth.types.ts), [ChildProfileEditor.tsx](../../src/features/parent-onboarding/components/ChildProfileEditor.tsx), [care.ts](../../src/types/care.ts) | Hàm tuổi đã nhận ngày tham chiếu và trả `years`. Hiện cả giao diện lẫn `registerParentAccount` từ chối tuổi 8 vì dùng điều kiện lộ trình. Kiểm tra kiểu tài khoản đang yêu cầu `child.ageGroup`, các chỗ đọc nhóm này và hồ sơ được khởi tạo từ [workspaceTransfer.ts](../../src/features/demo-shell/services/workspaceTransfer.ts). |
| API và backend                      | [apiClient.ts](../../src/services/apiClient.ts), [familyWorkspace.ts](../../src/services/familyWorkspace.ts), [ADR workspace cục bộ](../03-Decisions/ADR-002-Parent-Journey-And-Local-Workspaces.md)                                                                                                                                                                                                                | Ghi nhanh hiện dùng `localStorage` theo workspace. Giữ kiến trúc lưu hiện có trong đợt này.                                                                                                                                                                                                                                          |

**Tệp hiện có và tệp mới đề xuất cho Antigravity**

- `vault/06-User-Stories/ghi-nhanh-an-uong.md` và `vault/02-Specs/ghi-nhanh-an-uong.md` đã có. Cập nhật hoặc bổ sung User Story và đặc tả cho ba mục mở rộng trước khi sửa mã.
- `MealCheckInForm.tsx` và `mealCheckIn.ts` đã có. Dùng lại khung chung. Đặt kiểm thử theo hành vi ở `DailyCheckInCard.test.tsx` và `DailyCheckInFlow.test.tsx` hiện có.
- **Tệp mới đề xuất** `SleepCheckInForm.tsx`, `UrinationCheckInForm.tsx` và `MoodCheckInForm.tsx` trong `src/features/family-records/components/` nếu cần tách nội dung từng form. Ghi kết quả tiếp theo vào checkpoint theo quy trình repo.

## 3. Tiêu chuẩn ghi nhận và dữ liệu

### Loại bữa và lượng đã ăn

Một bản ghi tương ứng một lần ghi nhận bữa. Các lựa chọn bữa theo thứ tự **Sáng**, **Trưa**, **Tối**, **Bữa phụ**. Một ngày có thể có nhiều bản ghi cùng loại bữa, ví dụ hai bữa phụ. ID của lần gửi xác định bản ghi để thử lại.

| Lựa chọn            | Cách hiểu                                                                                            | Ví dụ mã lưu đề xuất   |
| ------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------- |
| **0%**              | Bữa đã dọn và trẻ không ăn. Hiện gợi ý **Chọn 0% khi bữa đã dọn và con không ăn.** khi chọn mức này. | `zero`                 |
| **Vài miếng đến ¼** | Đã ăn một ít, đến khoảng 25% phần dọn.                                                               | `up_to_quarter`        |
| **Khoảng ½**        | Ước lượng khoảng 50%.                                                                                | `about_half`           |
| **Khoảng ¾**        | Ước lượng khoảng 75%.                                                                                | `about_three_quarters` |
| **Gần hết**         | Chỉ còn một ít. Mốc gợi nhớ đề xuất là khoảng 90%.                                                   | `nearly_all`           |
| **Hết**             | Ăn trọn 100% phần dọn ban đầu.                                                                       | `all`                  |
| **Chưa rõ**         | Có ghi nhận bữa, chưa biết lượng ăn.                                                                 | `unknown`              |

Dọn **½ bát cơm**, trẻ ăn **¼ bát** thì ghi **Khoảng ½** cho phần cơm, tương đương **50%**. Nếu phần dọn gồm nhiều món, trường chính ghi ước lượng cho cả phần, còn từng món có thể ghi trong **Thêm chi tiết**. Nếu trẻ ăn hết phần ban đầu rồi ăn thêm, ghi **Hết** và **Ăn thêm: Có**. Phần ăn thêm được lưu trên cùng bản ghi.

**Đề xuất cho `Thêm chi tiết`**

- **Cách trẻ ăn** với các lựa chọn **Tự ăn**, **Có hỗ trợ**, **Được đút**.
- **Món đã ăn** và **Món để lại** nhập bằng văn bản ngắn.
- **Ăn thêm** với **Có** hoặc **Không**. Trường để trống nếu phụ huynh bỏ qua.
- **Địa điểm** với **Ở nhà**, **Ở trường**, **Khác**.
- **Ghi chú** tối đa 160 ký tự, dùng lại cách nhập tiếng Việt hiện có.

### Nhóm tuổi và nội dung tham khảo

| Tuổi tròn | Hiện trước trong Thêm chi tiết                                 | Hướng dẫn tham khảo và mốc tuổi gốc                                                                                                                                                                                                                                                                                                                                                                                            |
| --------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **2–3**   | **Cách trẻ ăn**, ví dụ **Có hỗ trợ**.                          | Với trẻ 2 tuổi, tài liệu **2–5 tuổi** gợi ý 3 bữa chính, 2 bữa phụ và dùng bát riêng để dễ quan sát. Từ sinh nhật 3 tuổi, hiển thị tháp **3–5 tuổi**. [Tài liệu 2–5 tuổi, Tranh 8](https://viendinhduong.vn/storage/app/uploads/public/2025/03/28/tlt5g0001nd_tre_so_sinh_va_tre_nho2011.pdf#page=16) · [Tháp 3–5 tuổi](https://viendinhduong.vn/storage/app/uploads/public/2026/08/17/y2026_dich_el_7_thap_dd_v01.pdf#page=1) |
| **4–5**   | **Món đã ăn** và **Món để lại**, ví dụ **Ăn cơm, để lại rau**. | Tháp **3–5 tuổi** nêu trung bình 5–6 đơn vị ngũ cốc, khoai củ mỗi ngày. Một đơn vị quy đổi, ví dụ, là ½ bát con cơm trắng khoảng 50 g. [Tháp 3–5 tuổi](https://viendinhduong.vn/storage/app/uploads/public/2026/08/17/y2026_dich_el_7_thap_dd_v01.pdf#page=1)                                                                                                                                                                  |
| **6–8**   | **Địa điểm**, ví dụ **Ở trường** khi ghi bữa trưa.             | Tháp **6–11 tuổi** nêu trung bình 8–13 đơn vị ngũ cốc, khoai củ mỗi ngày. Một đơn vị quy đổi, ví dụ, là ½ bát con cơm trắng khoảng 50 g. [Tháp 6–11 tuổi](https://viendinhduong.vn/storage/app/uploads/public/2026/08/17/y2026_dich_el_7_thap_dd_v01.pdf#page=2)                                                                                                                                                               |

Mục **Tham khảo theo tuổi** ghi rõ **Mức tham khảo theo ngày** và gắn link nguồn tương ứng. Các con số này dùng để đọc thêm về khẩu phần hằng ngày. Phần trăm của bản ghi lấy từ phần ăn thực tế đã dọn. [Giới thiệu bộ tháp theo Quyết định 640/QĐ-VDD](https://viendinhduong.vn/vi/article/tin-tuc/mot-so-nhan-dinh-ve-huong-dan-dinh-duong-cho-nguoi-my-giai-doan-2025---2030-va-thap-dinh-duong-cho-nguoi-viet-nam-697977e31d149757620b7ae3)

### Ngày sinh, thời điểm và tương thích ngược

- **Đề xuất lấy ngày sinh** theo thứ tự hồ sơ, bản nháp, tài khoản như `DemoShell` đang làm. Kiểm tra `valid` và `years` từ hàm tính tuổi. Tách điều kiện hồ sơ **2–8 tuổi** khỏi phân nhóm lộ trình. Trẻ đủ 8 tuổi cần lưu được ngày sinh khi đăng ký hoặc chỉnh hồ sơ. Nếu lộ trình thiếu nhóm ở tuổi 8, cho phép tài khoản biểu diễn trường nhóm lộ trình chưa có giá trị và kiểm tra các chỗ sử dụng.
- **Đề xuất với hồ sơ cũ thiếu ngày sinh hợp lệ** dùng form chung, cho lưu và bỏ gợi ý theo tuổi. Khi ngày sinh cho thấy trẻ ngoài phạm vi, phần Ăn uống có thể hiển thị **Ghi nhận ăn uống dành cho trẻ 2–8 tuổi.** và cho xem lịch sử đã lưu. Ghi nhận mới lấy `recordedAt` tại lần gửi đầu. Tính tuổi theo ngày địa phương của thời điểm đó. Nếu lưu tuổi tại lúc ghi, giữ giá trị đó khi mở lịch sử.
- **Đề xuất hợp đồng lưu** mở rộng `DailyCheckIn` cho bản ghi `food` có payload cấu trúc gồm `mealType`, `amount`, chi tiết tùy chọn và `ageYearsAtRecord` khi xác định được. Phân biệt bản ghi mới với bản ghi dùng `observation` cũ. Nối kiểm tra hợp lệ vào `normalizeDailyCheckIns` để dữ liệu cấu trúc còn nguyên sau khi nạp workspace. Lưu `unknown` tường minh. Giữ `recordedAt` và ID khi nhấn **Thử lại**, kể cả qua nửa đêm. Cho phép sửa lựa chọn sau lỗi và gửi lại cùng ID.
- **Tương thích dữ liệu cũ** giữ nguyên ID, thời điểm, nhãn và ghi chú. Các nhãn cũ **Ăn như thường**, **Ăn ít hơn**, **Từ chối ăn** hiển thị nguyên văn trong lịch sử. Các bản ghi này thiếu loại bữa hoặc tỷ lệ xác định nên nằm ngoài thống kê định lượng. Dữ liệu `bowel` tiếp tục mang nhãn **Đi tiêu**. Bản ghi Đi tiểu mới dùng loại riêng, đề xuất `urination`. Duy trì mặc định danh sách rỗng cho workspace cũ thiếu trường `dailyCheckIns`.

### Giấc ngủ, Đi tiểu và Tâm trạng theo tuổi

Các bảng dưới đây là **đề xuất triển khai**. Cả ba form có **Thêm chi tiết** và **Tham khảo theo tuổi** thu gọn mặc định. Mục tham khảo dùng một câu ngắn và liên kết nguồn. Cùng một bộ trường khả dụng ở mọi nhóm. Tuổi thay đổi ví dụ và trường ưu tiên, còn phụ huynh có thể chọn cách ghi phù hợp với con. Với hồ sơ thiếu ngày sinh hợp lệ, dùng form chung và bỏ gợi ý theo tuổi. Với tuổi đã xác định nằm ngoài 2–8, vẫn cho xem lịch sử đã lưu.

| Nhóm giao diện | Ăn uống                                           | Giấc ngủ                                                                                                                                 | Đi tiểu                                                                                                      | Tâm trạng                                                                                                                   |
| -------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| **2–3**        | Ưu tiên **Cách trẻ ăn**.                          | Gợi ý **Giấc ngày** và **Cách con vào giấc**. Ví dụ **Cần người lớn hỗ trợ**. Trẻ 2 và 3 xem hai khoảng thời lượng khác nhau theo nguồn. | Gợi ý **Bỉm / Bô / Bồn cầu** và **Con báo / Được nhắc / Có hỗ trợ**. Ví dụ **Thấy bỉm ướt** khi thay bỉm.    | Gợi ý **Điều bố mẹ thấy** và **Điều giúp con dịu lại**. Ví dụ **Khóc khi chuyển hoạt động, dịu khi có người ngồi cạnh**.    |
| **4–5**        | Ưu tiên **Món đã ăn** và **Món để lại**.          | Gợi ý **Vào giấc** và **Thức giữa giấc**. Có thể ghi giấc ở trường nếu bố mẹ có thông tin.                                               | Gợi ý **Con tự báo hay được nhắc** và **Ướt quần** nếu quan sát được. Vẫn có lựa chọn bỉm và hỗ trợ.         | Gợi ý **Con gọi tên/chọn thẻ cảm xúc** và **Chuyện vừa xảy ra**. Ví dụ **Con chọn thẻ Buồn sau khi bạn về**.                |
| **6–8**        | Ưu tiên **Địa điểm**, ví dụ **Ở nhà / Ở trường**. | Gợi ý **Giờ ngủ / Giờ thức** và **Hôm sau con thấy thế nào**. Ví dụ **Buồn ngủ ban ngày** nếu trẻ nói hoặc bố mẹ quan sát được.          | Gợi ý **Giờ và nơi đi tiểu**, **Ở nhà / Ở trường**, và nguồn thông tin **Con kể / Người chăm sóc quan sát**. | Ưu tiên **Lời hoặc cách con tự biểu đạt** và bối cảnh **Ở nhà / Ở trường / Bạn bè**. Ghi lại lời, cử chỉ hoặc thẻ trẻ chọn. |

**Giấc ngủ.** Chọn **Loại ghi nhận** `[Giấc đêm] [Giấc ngày] [Tổng 24 giờ]`. Với một giấc, chọn **Tình hình giấc ngủ** `[Ngủ dễ] [Khó vào giấc] [Thức giữa giấc] [Chưa rõ]`. Nếu có nhiều tình huống, chọn điều muốn ghi nhất và thêm phần còn lại trong chi tiết. Có thể ghi thời lượng thực ngủ, giờ ngủ/thức, cách hỗ trợ và ghi chú. Với **Tổng 24 giờ**, nhập **Tổng thời gian thực ngủ** gồm các giấc ban ngày nếu có, hoặc chọn **Chưa rõ**. Một giấc riêng vẫn có giá trị để xem lại. Chỉ đối chiếu con số với khoảng theo tuổi khi người chăm sóc đã ghi tổng 24 giờ. Dùng phút nguyên, lớn hơn 0 và tối đa 1.440 cho tổng đã biết. Giờ ngủ tối và giờ thức sáng hôm sau phải biểu diễn được giấc qua đêm.

| Tuổi tròn trong ứng dụng | Mốc của nguồn AASM | Tham khảo thời lượng mỗi 24 giờ |
| ------------------------ | ------------------ | ------------------------------- |
| 2 tuổi                   | **1–2 tuổi**       | **11–14 giờ**, gồm giấc ngày.   |
| 3–5 tuổi                 | **3–5 tuổi**       | **10–13 giờ**, gồm giấc ngày.   |
| 6–8 tuổi                 | **6–12 tuổi**      | **9–12 giờ**.                   |

Trong **Tham khảo theo tuổi**, ghi đúng nhóm tuổi và **Thời lượng ngủ tham khảo trong 24 giờ**. Tuổi ở ngày ghi nhận quyết định khoảng hiển thị. [Đồng thuận về thời lượng ngủ của AASM](https://pmc.ncbi.nlm.nih.gov/articles/PMC4877308/) · [Hướng dẫn hoạt động và giấc ngủ trẻ dưới 5 tuổi của WHO](https://iris.who.int/bitstream/handle/10665/325147/WHO-NMH-PND-2019.4-eng.pdf#page=3)

**Đi tiểu.** Mỗi bản ghi mô tả một **quan sát**. Chọn `[Đã đi tiểu] [Chưa đi tiểu trong khoảng quan sát] [Chưa rõ]`. Khi chọn **Chưa đi tiểu trong khoảng quan sát**, nhập **Đã theo dõi trong bao lâu** bằng giờ/phút dương và chỉ dùng khi người chăm sóc có thông tin cho cả khoảng đó. Ví dụ theo dõi 1 giờ khi ở nhà. Nếu trẻ ở trường và bố mẹ chưa có thông tin, dùng **Chưa rõ**. Trong **Thêm chi tiết**, có thể lưu **Cách biết** `[Thấy con đi tiểu] [Thấy bỉm ướt] [Con kể] [Người chăm sóc báo]`, giờ quan sát, địa điểm, bỉm/bô/bồn cầu, nhắc/hỗ trợ, ướt quần và ghi chú. Một lần thấy bỉm ướt chỉ xác nhận một quan sát. Các gợi ý tập vệ sinh đi theo mức sẵn sàng của trẻ. Nguồn cho tuổi đi học ưu tiên nhật ký giờ và biểu hiện để mô tả điều đã xảy ra. [AAP về mức sẵn sàng tập đi vệ sinh](https://www.healthychildren.org/English/ages-stages/toddler/toilet-training/Pages/the-right-age-to-toilet-train.aspx?form=HealthyChildren) · [Royal Children’s Hospital về nhật ký đi tiểu ở trẻ tuổi đi học](https://www.rch.org.au/clinicalguide/guideline_index/Urinary_incontinence/)

**Tâm trạng.** Ghi một quan sát tại một thời điểm hoặc tình huống. Chọn một nhãn `[Vui vẻ] [Bình tĩnh] [Buồn] [Lo lắng] [Khó chịu] [Chưa rõ]`. Đề xuất ghi kèm **Bố mẹ biết qua** `[Con nói/chọn thẻ] [Người lớn quan sát] [Chưa rõ]` và để **Chuyện vừa xảy ra**, **Lời hoặc dấu hiệu của con**, **Điều giúp con dịu lại** trong **Thêm chi tiết**. Đặt câu hỏi theo khả năng giao tiếp, cho phép trẻ nói, chỉ thẻ hoặc dùng cử chỉ. Dùng nhãn trung tính và mô tả điều đã thấy hoặc phần trẻ tự chia sẻ. Tổng hợp bằng số lần ghi nhận từng nhãn và bối cảnh, với **Chưa rõ** đếm riêng. [CDC mốc phát triển xã hội và cảm xúc 2 tuổi](https://www.cdc.gov/act-early/milestones/2-years.html) · [AAP gợi ý phát triển cảm xúc đến 5 tuổi](https://www.aap.org/en/patient-care/early-childhood/milestone-timeline/) · [CDC gợi ý trò chuyện với trẻ 6–8 tuổi](https://stacks.cdc.gov/view/cdc/155268/cdc_155268_DS1.pdf#page=1)

**Chuẩn dùng chung.** Chỉ Giấc ngủ có khoảng thời lượng để đối chiếu theo nguồn ở trên. Thang của Ăn uống mô tả phần đã ăn. Đi tiểu và Tâm trạng dùng chuẩn ghi quan sát và gợi ý theo tuổi. Các nhãn dùng để xem lại dữ liệu, giữ giao diện trung tính và tránh xếp loại sức khỏe từ nhật ký thiếu dữ liệu.

## 4. Wireframe và hành vi giao diện

### Trang chủ bố mẹ

```text
Ghi nhanh hôm nay          [Xem 7 ngày]
Hôm nay đã ghi 2 lần

[     Ăn uống     ]      [    Giấc ngủ    ]
[     Đi tiểu     ]      [    Tâm trạng   ]
```

Lưới 2 × 2 dùng một biểu tượng và một tên ngắn cho mỗi ô. Cả ô là vùng chạm. Bốn form mở cùng kiểu bảng từ đáy màn hình, bố trí **Đóng**, **Thêm chi tiết**, **Tham khảo theo tuổi** và **Lưu ghi nhận** nhất quán. Dùng màu pastel, chữ và dấu chọn để thể hiện trạng thái, hỗ trợ `prefers-reduced-motion` và phục hồi focus khi đóng bảng.

### Form Giấc ngủ, Đi tiểu và Tâm trạng

```text
Ghi nhận giấc ngủ                     [Đóng]
Loại ghi nhận  [Giấc đêm] [Giấc ngày] [Tổng 24 giờ]
Tình hình giấc ngủ
[Ngủ dễ] [Khó vào giấc] [Thức giữa giấc] [Chưa rõ]
[Thêm chi tiết ▾] [Tham khảo theo tuổi ▾]
[Lưu ghi nhận]

Ghi nhận đi tiểu                      [Đóng]
[Đã đi tiểu] [Chưa đi tiểu trong khoảng quan sát] [Chưa rõ]
Đã theo dõi trong bao lâu  [giờ] [phút]  (khi chọn Chưa đi tiểu)
[Thêm chi tiết ▾] [Tham khảo theo tuổi ▾]
[Lưu ghi nhận]

Ghi nhận tâm trạng                    [Đóng]
[Vui vẻ] [Bình tĩnh] [Buồn] [Lo lắng] [Khó chịu] [Chưa rõ]
Bố mẹ biết qua  [Con nói/chọn thẻ] [Người lớn quan sát] [Chưa rõ]
[Thêm chi tiết ▾] [Tham khảo theo tuổi ▾]
[Lưu ghi nhận]
```

Khi chọn **Tổng 24 giờ**, thay dòng **Tình hình giấc ngủ** bằng **Tổng thời gian thực ngủ** `[giờ] [phút]` hoặc `[Chưa rõ]`. Nút lưu chỉ bật khi đủ thông tin của chế độ đang chọn. Đi tiểu yêu cầu một trạng thái và chỉ yêu cầu thời lượng khi chọn **Chưa đi tiểu trong khoảng quan sát**. Tâm trạng yêu cầu một nhãn. **Bố mẹ biết qua** là trường tùy chọn để có thể ghi nhanh chỉ với một lần chọn. Các trạng thái đang lưu, lỗi lưu và thử lại dùng chung với Ăn uống.

### Form Ăn uống

```text
Ghi nhận ăn uống                    [Đóng]

Loại bữa
[Sáng] [✓ Trưa] [Tối] [Bữa phụ]

Lượng đã ăn
Ước lượng theo phần đã dọn.
[0%]                   [Vài miếng đến ¼]
[✓ Khoảng ½]           [Khoảng ¾]
[Gần hết]              [Hết]
[Chưa rõ]

[Thêm chi tiết ▾]
[Tham khảo theo tuổi ▾]

             [Lưu ghi nhận]
```

Hai mục mở rộng mặc định thu gọn. Giữ nút lưu dễ chạm ở cuối màn hình và cho phép cuộn nội dung khi cần. Mỗi trường bắt buộc là một nhóm chọn đơn. Ban đầu cả hai nhóm để trống.

| Trạng thái                             | Nội dung và hành vi                                                                                    |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Chưa chọn đủ                           | **Lưu ghi nhận** chưa bật. Hiện **Chọn loại bữa và lượng đã ăn để lưu.**                               |
| Đang lưu                               | Nút hiện **Đang lưu…**. Khóa gửi lặp và đóng bảng trong khi ghi.                                       |
| Lưu thành công                         | Đóng form, cập nhật số ghi nhận hôm nay, hiện **Đã lưu ghi nhận.** và cho xem bản ghi ở lịch sử.       |
| Lỗi lưu                                | Giữ toàn bộ dữ liệu đang nhập. Hiện **Chưa lưu được ghi nhận. Bố mẹ thử lại nhé.** và nút **Thử lại**. |
| Lịch sử rỗng                           | Hiện **Chưa có ghi nhận trong 7 ngày qua.**                                                            |
| Loại bữa đã lọc chỉ có bản ghi Chưa rõ | Ví dụ **Chưa có bữa trưa biết lượng đã ăn.** Vẫn hiện các bản ghi và số bữa chưa rõ.                   |

### Xem 7 ngày

```text
Xem 7 ngày                          [Đóng]
03/12–09/12/2026

[Tất cả] [✓ Ăn uống] [Giấc ngủ]
[Đi tiểu] [Tâm trạng]

Bữa  [Sáng] [✓ Trưa] [Tối] [Bữa phụ]
3/5 bữa trưa ghi nhận ăn khoảng ½ phần
1 bữa trưa chưa rõ lượng ăn

Hôm nay · 09/12                       [▾]
12:10  Trưa · Khoảng ½
Hôm qua · 08/12                        [▾]
11:45  Trưa · Chưa rõ
```

Cửa sổ gồm hôm nay và sáu ngày trước theo lịch địa phương, mới nhất trước, có thể mở từng ngày. Khi chọn Ăn uống, cho lọc thêm loại bữa. Giữ bản ghi Ăn uống cũ trong danh sách theo ngày khi xem toàn bộ ghi nhận Ăn uống. Bộ lọc **Tất cả** vẫn hiển thị Đi tiêu cũ. Nếu thẻ trang chủ hiển thị số cạnh **Xem 7 ngày**, dùng đúng số bản ghi trong khoảng thời gian đó.

Mỗi dòng tổng hợp dạng `n/N` lấy `N` từ số bản ghi của loại bữa đang xem có lượng ăn xác định, kể cả **0%** và **Hết**. `n` là số bản ghi chọn đúng mức đang hiển thị. Ví dụ ba bữa **Khoảng ½**, một bữa **0%**, một bữa **Hết** và một bữa **Chưa rõ** cho kết quả **3/5**. Dòng **Chưa rõ** đếm riêng. Ngày hoặc bữa bỏ trống và bản ghi cũ thiếu thông tin nằm ngoài mẫu số. Khi `N = 0` hiển thị thông báo bằng chữ.

Khi lọc ba hạng mục mới, giữ cùng cửa sổ ngày và danh sách từng bản ghi. Dùng các quy ước tổng hợp dưới đây.

| Hạng mục      | Tóm tắt hiển thị                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Giấc ngủ**  | Hiện số giấc đêm/giấc ngày được ghi và số quan sát từng tình hình. Mỗi ngày địa phương có tối đa một tổng 24 giờ được dùng để trình bày, lấy bản tổng mới nhất của ngày đó theo thời điểm ghi. Hiện ví dụ **2/4 ngày có tổng 24 giờ trong khoảng tham khảo** và **1 ngày chưa rõ tổng thời gian ngủ** nếu có. Chỉ dùng tổng đã biết và có tuổi xác định tại ngày ghi để tính `n/N`. Với bản tổng thiếu tuổi, vẫn hiện thời lượng, bỏ đối chiếu. Ngày chỉ có giấc lẻ hoặc chưa có tổng hiển thị **Chưa ghi tổng 24 giờ** khi xem ngày đó. |
| **Đi tiểu**   | Ví dụ **3 quan sát có đi tiểu · 1 khoảng theo dõi chưa đi tiểu · 2 chưa rõ**. Đơn vị là quan sát. Bỉm ướt, báo lại và khoảng theo dõi rời rạc đều dùng để xem bối cảnh.                                                                                                                                                                                                                                                                                                                                                                  |
| **Tâm trạng** | Ví dụ **2 ghi nhận Bình tĩnh · 1 ghi nhận Lo lắng · 1 chưa rõ**. Danh sách ngày cho thấy nguồn ghi nhận **Con nói/chọn thẻ** hay **Người lớn quan sát** nếu có.                                                                                                                                                                                                                                                                                                                                                                          |

## 5. Các pha mở rộng cho Antigravity

1. **Đặc tả bổ sung.** Đọc đặc tả Ăn uống và rà diff đang có. Cập nhật hoặc bổ sung User Story và đặc tả theo mẫu vault cho Giấc ngủ, Đi tiểu và Tâm trạng. Chốt kiểu bản ghi, nhãn, tham khảo theo tuổi, quy tắc báo cáo và tiêu chí nghiệm thu bên dưới. Chạy `npm run verify` và ghi checkpoint theo repo.
2. **Mở rộng dữ liệu và tuổi dùng chung.** Viết Red trong `dailyCheckIns.test.ts` và `familyStateStorage.test.ts` cho payload cấu trúc theo loại, giá trị **Chưa rõ**, giới hạn thời lượng, dữ liệu cũ và workspace. Giữ nguyên `meal` và đường tải bản ghi cũ. Đề xuất payload `sleep`, `urination` và `mood` với mã ổn định, `ageYearsAtRecord` khi xác định được, giữ `observation` hiển thị tương thích. Tái sử dụng tính tuổi từ ngày sinh và `recordedAt`, tách nhóm giao diện chung khỏi mốc tham khảo từng hạng mục. Các bản ghi chỉ có `observation` hiện nguyên văn trong lịch sử và không đi vào các tổng hợp cấu trúc mới. Dùng lại cơ chế lưu cục bộ, ID và thời điểm lần gửi đầu.
3. **Ba form bổ sung.** Viết Red trong `DailyCheckInCard.test.tsx` cho trường bắt buộc, **Chưa rõ**, điều kiện hiển thị và ưu tiên gợi ý theo tuổi. Triển khai theo wireframe ở mục 4. Kiểm tra các nhóm 2–3, 4–5, 6–8 trên điện thoại với chuỗi nhập tiếng Việt, bàn phím và chế độ giảm chuyển động. Chạy lại các ca Ăn uống hiện có.
4. **Xem 7 ngày và kiểm thử tích hợp.** Viết Red cho mỗi hàng tổng hợp mới và `DailyCheckInFlow.test.tsx` cho đường đi từ Trang chủ qua lưu rồi tải lại. Kiểm tra ngày đổi tuổi, ngày đổi lúc thử lại, giấc qua đêm, nhiều quan sát trong ngày, dữ liệu thiếu, bản ghi cũ và chuyển workspace. Chạy `npm run verify`, review diff và ghi checkpoint.

## 6. Tiêu chí nghiệm thu

| Ca kiểm tra                     | Kết quả quan sát được                                                                                                                                                                                                                                                                       |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hai trường bắt buộc             | Chọn đủ một loại bữa và một lượng ăn thì bật nút lưu. Chọn **Chưa rõ** tính là đã chọn lượng ăn. Có thể lưu với toàn bộ chi tiết để trống.                                                                                                                                                  |
| 0% và Chưa rõ                   | Cả hai trạng thái còn nguyên sau khi tải lại. **0%** vào mẫu số của đúng loại bữa. **Chưa rõ** hiện trong lịch sử, có số đếm riêng.                                                                                                                                                         |
| ½ bát dọn, ¼ bát ăn             | Bố mẹ chọn **Khoảng ½** cho phần cơm. Mục tham khảo theo ngày dùng nguồn đúng độ tuổi và độc lập với lựa chọn này.                                                                                                                                                                          |
| Hết và ăn thêm                  | Cùng một bản ghi hiện **Hết** và **Ăn thêm: Có**. Mức Hết tương ứng 100% phần ban đầu.                                                                                                                                                                                                      |
| Đổi nhóm tuổi                   | Kiểm tra một ngày trước và đúng sinh nhật 2, 4, 6, 8 và 9. Đúng sinh nhật 3, mục tham khảo chuyển sang nguồn 3–5 còn gợi ý UI theo nhóm 2–3. Đăng ký và chỉnh hồ sơ chấp nhận tuổi 8, lưu ngày sinh và mở được Ghi nhanh.                                                                   |
| Lỗi lưu hoặc nhấn liên tiếp     | Bản nháp còn nguyên sau lỗi. Thử lại giữ ID và thời điểm lần gửi đầu. Tải lại sau thành công thấy đúng một bản ghi. Hai lần ghi chủ động cùng ngày với hai ID vẫn tạo được hai bản ghi.                                                                                                     |
| Lịch sử 7 ngày thiếu dữ liệu    | Ba bữa trưa Khoảng ½, một 0%, một Hết và một Chưa rõ cho đúng **3/5**. Chấp nhận ngày thứ sáu trước hôm nay, loại ngày thứ bảy và ngày tương lai. Khi mọi lượng đều Chưa rõ hoặc lịch sử rỗng, hiển thị đúng trạng thái tương ứng.                                                          |
| Dữ liệu trước nâng cấp          | Ba nhãn Ăn uống cũ và các ghi nhận Đi tiêu cũ hiển thị đúng nội dung, ghi chú và thời điểm. Đi tiểu mới có loại riêng. Workspace khác chỉ thấy dữ liệu thuộc workspace đó.                                                                                                                  |
| Cả bốn mục có gợi ý theo tuổi   | Thử hồ sơ 2, 3, 4, 6, 8 tuổi. Mỗi form hiện đúng trường ưu tiên và nguồn của độ tuổi tương ứng. Một hồ sơ thiếu ngày sinh vẫn ghi được bằng form chung. Bản ghi trước sinh nhật giữ tuổi đã ghi.                                                                                            |
| Giấc ngủ qua đêm và tổng 24 giờ | Giấc 21:00 đến 06:00 hôm sau với 9 giờ ngủ thực tế hiện đủ hai thời điểm và 9 giờ sau khi tải lại. Tuổi 2 hiện 11–14 giờ, đúng sinh nhật 3 hiện 10–13 giờ. Giấc lẻ, tổng Chưa rõ và ngày trống nằm ngoài mẫu số đối chiếu. Nếu ghi hai bản tổng cùng ngày, dòng tổng hợp dùng bản mới nhất. |
| Đi tiểu và khoảng theo dõi      | Bỉm ướt hiện trong lịch sử như một quan sát. Trạng thái chưa đi tiểu yêu cầu khoảng theo dõi hợp lệ. Trẻ ở trường chưa có thông tin ghi được **Chưa rõ**. Lịch sử đếm ba trạng thái riêng.                                                                                                  |
| Tâm trạng và nguồn quan sát     | Trẻ chọn thẻ **Buồn** và người lớn quan sát **Khó chịu** tạo hai bản ghi có nguồn tương ứng. **Chưa rõ** được ghi và đếm riêng. Mức hoặc cách giao tiếp khác nhau vẫn dùng được cùng bộ trường.                                                                                             |
| Dữ liệu hỗn hợp                 | Các nhãn cũ về Giấc ngủ, Đi tiểu và Tâm trạng vẫn đọc được sau khi triển khai payload mới. Thử lại bản ghi của từng loại dùng cùng ID và thời điểm, chỉ tạo một bản ghi.                                                                                                                    |

> **Lệnh bàn giao cho Antigravity** Đọc `AGENTS.md` và kế hoạch này. Bắt đầu từ mục 5 và triển khai tuần tự theo TDD. Tái sử dụng phần Ăn uống đã có. Hoàn thiện tiêu chuẩn, giao diện và lịch sử theo tuổi cho cả bốn mục. Dùng đúng nhãn trong wireframe và nghiệm thu theo mục 6.

**Kiểm tra lúc cập nhật kế hoạch.** Typecheck, lint và định dạng đã qua. `npm run verify` dừng ở test với 6 ca hết thời gian chờ và 1 ca thiếu tab **Trắc nghiệm**. Chạy lại riêng 7 ca với tối đa 2 worker và giới hạn 20 giây thì cả 7 đều đạt. Lần chạy toàn bộ dừng trước bước build.
