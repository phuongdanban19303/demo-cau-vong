# Spec: Nâng cấp Chuyển động 2D & Đồng bộ Video – Sách tranh Ca 16 V5

- **Trạng thái**: Implemented
- **Ngày tạo**: 2026-12-07
- **User Stories**: [ca-16-v5-chuyen-dong-va-dong-bo-bai-doc.md](../06-User-Stories/ca-16-v5-chuyen-dong-va-dong-bo-bai-doc.md)
- **Skills áp dụng**: `natural-2d-character-motion`, `remotion-video-storybook-sync`

## 1. Mục tiêu & Ngữ cảnh

Nâng cấp chất lượng chuyển động nhân vật 2D cho gói Ca 16 V5 **“Con thấy thế nào?”** trong `output/pdf/ca-16/v5/` đồng thời xuất lại toàn bộ 8 tranh bài đọc từ cùng mã nguồn Remotion (`ConThayTheNaoV5` + 8 `Still`). Khắc phục triệt để các lỗi trượt chân, đổi hình cứng ở khớp, bóng nhảy vị trí, tay chỉ cứng và hông ngồi lệch mặt ghế, đồng thời xử lý lỗi lint hiện có để `npm run verify` đạt xanh.

### Bảng chẩn đoán bản gốc V5 (Quan sát trực tiếp vs Nguyên nhân đã kiểm chứng trong mã)

| Phân cảnh / Mốc khung                                             | Hiện tượng quan sát được trên MP4 & ảnh gốc                                                                                                                                               | Nguyên nhân đã kiểm chứng trong mã                                                                                                                                                                                                                                                    |
| :---------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Đón bóng (`f0–f38`, quanh `f34`)                                  | Bóng bay từ trái sang trong khi An hướng phải và đưa tay sang phải (`catch`), bóng xuyên qua thân rồi nhảy vào ngực lúc `f34`                                                             | `AnRig.tsx` chỉ có 1 đường cong `armMode === 'catch'` vươn sang phải; `VideoV4.tsx` chuyển cứng `armMode` từ `'catch'` sang `'hugBall'` ở `f34` mà không nội suy quỹ đạo đón–gập khuỷu                                                                                                |
| Bước về phía Cô (`f38–f134`, cắt `f106`, `page-1-play.jpg` `f58`) | Hai chân An như thanh thẳng lắc con lắc, giày hếch lên khỏi cát, chân trụ trượt ngang; lúc dừng ở `f134` hai chân bật thẳng trong 1 khung                                                 | `AnRig.tsx` quay chân thẳng theo `±walkSin * 20` không có khớp gối/gót và không ghim chân trụ theo tọa độ sân khấu; `VideoV4.tsx` đặt `anWalkPhase = stopT < 0.99 ? ... : 0` gây bật pha ở `f134`                                                                                     |
| Cô quay sang hỏi (`f88–f161`, `page-2-ask.jpg` `f136`)            | Tay trái Cô bật đột ngột từ buông sang giơ ngang ở `f96` và bật ngược lại ở `f172`; bàn tay hình bầu dục hơi tách khỏi ống tay áo                                                         | `VideoV4.tsx` đổi cứng `tGesture` tại `turn > 0.45` và `f172`; `TeacherRig.tsx` không có chuyển tiếp vai–khuỷu–cổ tay liên tục                                                                                                                                                        |
| Cô mời & chỉ ghế (`f318–f358`)                                    | Tay phải Cô bật lên chỉ vút lên bầu trời bên trên ghế với ống tay thẳng cứng rồi biến mất đột ngột ở `f358`                                                                               | `TeacherRig.tsx` chỉ vẽ tay chỉ khi `gesture === 'pointBench'` với góc xoay `-22 + p*10` hướng lên cao, không có pha hạ tay và đổi cứng sang `'relaxed'` ở `f358`                                                                                                                     |
| Đi tới ghế (`f358–f414`)                                          | Cả hai nhân vật trượt chân trên đường cát; tại `f414` chân bật thẳng và Cô xoay mặt/búi tóc 180° trong 1 khung                                                                            | `anWalkPhase`/`tWalkPhase` tỷ lệ tuyến tính theo `w` (lệch vận tốc `Easing.inOut(sin)`), cuối bước của Cô là `5.2π` rồi reset về `0`; `tFacing` nhảy từ `+0.65` sang `-0.65` ở `f414`                                                                                                 |
| Ngồi xuống & đặt bóng (`f414–f452`, `page-5-rest.jpg` `f476`)     | Chân biến hình đột ngột giữa pha ngồi (`f422`); hông Cô cao ngang thanh tựa lưng ghế; chân An không thấy góc gập gối; ở `f452` bóng nhảy vị trí và tay An bật thẳng lên đùi trong 1 khung | `AnRig.tsx` và `TeacherRig.tsx` rẽ nhánh cứng `seated < 0.5`; `bodyDrop` chưa căn đúng cao độ mặt ghế (`ySeat = 682`); bóng đặt bằng tọa độ local bị xoay theo `torsoLean` không khớp tâm bóng tự do `(1446, 704)` và `armMode` chuyển ngay từ `placeBall` sang `restSeated` ở `f452` |
| Thực hành bước 3 (`practice-3-walkhome.jpg`)                      | An bước với chân thẳng thiếu chân trụ rõ, chiếc lá xanh lơ lửng cạnh hông không có tay cầm; thân trên của Mẹ xoay lệch khỏi hai ống quần và bàn tay đón hơi tách cổ tay                   | `BookStillsV5.tsx` vẽ An với `walkPhase={0.55}` cũ và đặt `<g>` lá tách rời tay; hình Mẹ xoay `-9°` tại `y=-170` tách rời đường hông và ống tay không có khớp khuỷu–cổ tay                                                                                                            |
| Lint hệ thống (`npm run verify`)                                  | `eslint` báo 2 lỗi `no-unused-vars` trong `BookStillsV5.tsx`                                                                                                                              | `StoryIconV4` và `StageSnapshot` được khai báo nhưng không dùng                                                                                                                                                                                                                       |

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] **FR-01 — Hai skill dự án tái sử dụng**: Tạo `.agents/skills/natural-2d-character-motion/SKILL.md` và `.agents/skills/remotion-video-storybook-sync/SKILL.md`, đọc lại và áp dụng trực tiếp trong phiên.
- [ ] **FR-02 — Hệ động học 2D chuẩn khớp & chân trụ bám đất (`motionKinematics.ts`)**:
  - Giải tích 2-bone IK cho chân (`hip → knee → ankle`) và tay (`shoulder → elbow → wrist`), bảo toàn độ dài xương ở mọi khung hình.
  - Bộ lập lịch bước đi bám đất (world-space foot pinning): bàn chân trụ đứng yên trên nền trong pha chống (`|Δx| ≈ 0`), bàn chân vung nhấc gót → co gối qua trụ → tiếp gót ở điểm đặt bước; bước cuối ngắn dần và thu chân về tư thế đứng cân bằng liên tục.
  - Độ dài sải chân và nhịp bước riêng cho An (trẻ 6 tuổi) và Cô giáo (người lớn).
- [ ] **FR-03 — Bắt, ôm và đặt bóng liên tục**:
  - Trước `f34`: An quay/đón bóng đúng hướng từ trái sang (hoặc đón mượt ngay vùng tiếp xúc phía trước–trái), chạm bóng tại `f34`, khuỷu gập hãm lực trong khoảng `f34–f40` rồi đưa bóng về ngực liên tục.
  - Khi ôm bóng bước đi (`f38–f134` và `f358–f414`): vai và khuỷu nương theo bước chân ở biên độ nhỏ; cổ tay bám chặt bề mặt bóng, tâm bóng ổn định so với hai tay.
  - Khi đặt bóng (`f432–f458`): hai tay giữ bóng suốt quỹ đạo hạ xuống cho tới đúng khung bóng chạm sàn (ví dụ `f448`), âm thanh chạm bóng khớp đúng khung tiếp đất, sau đó tay mới mở nhẹ và thu về nghỉ trên đùi (`f449–f460`) mà không làm bóng nhảy vị trí.
- [ ] **FR-04 — Cử chỉ hỏi & chỉ ghế mềm mại của Cô giáo**:
  - `f88–f161`: ánh mắt và thân dẫn hướng trước khi nâng tay hỏi nhẹ về phía An; không bật trạng thái tay đột ngột ở `f96` hay `f172`.
  - `f316–f358`: Cô nhìn An, gật nhẹ, mắt dẫn sang ghế gỗ bên phải rồi vai → khuỷu → cổ tay nối tiếp đưa bàn tay mở mềm chỉ đúng hướng mặt ghế (không chĩa lên trời), giữ ngắn dễ đọc (~10–12f), rồi hạ tay có kiểm soát trước khi bắt đầu bước ở `f358`.
- [ ] **FR-05 — Ngồi xuống liên tục & đúng mặt ghế (`f414–f432`)**:
  - Loại bỏ hoàn toàn rẽ nhánh `seated < 0.5` trong cả `AnRig` và `TeacherRig`.
  - Nội suy liên tục góc gập hông, đầu gối, hạ trọng tâm đưa mặt dưới hông tựa sát cao độ mặt ghế (`BenchBackV4` seat top ≈ `682`), thấy rõ đùi đưa ra trước và cẳng chân gập xuống với cao độ bàn chân hợp tỷ lệ thật của An (chân ngắn hơn, bàn chân hạ gần mặt đất/nhẹ nhàng trước ghế) và Cô giáo (bàn chân đặt phẳng vững trên nền).
  - Xoay hướng thân Cô giáo mượt trước/trong pha chuẩn bị ngồi (không bật 180° tại 1 khung).
  - Chỉnh thứ tự vẽ (Z-order) giữa ghế, chân, thân, tay và bóng sao cho không xuyên ghế/xuyên bóng.
- [ ] **FR-06 — Đồng bộ lời thoại, phụ đề, foley và thời lượng**:
  - Giữ nguyên 660 frame (22.00s @ 30fps, 1920×1080), giữ nguyên 4 tệp thoại tiếng Việt, phụ đề, 2 thẻ `Hơi mệt` / `Ngồi nghỉ` ở cảnh 3 và 4 thẻ lựa chọn ở cảnh 5.
  - Đồng bộ lại thời điểm bắt đầu/kết thúc âm thanh bước chân và `sfx-ball-place.wav` khớp đúng khung chân bước và khung bóng chạm sàn.
- [ ] **FR-07 — Xuất đồng bộ 8 ảnh JPEG 1280×720 & xác minh bài đọc ngoại tuyến**:
  - Xóa symbol thừa (`StoryIconV4`, `StageSnapshot`) trong `BookStillsV5.tsx` và đảm bảo `npm run verify` PASS.
  - Rà lại các khung lấy ảnh truyện (`58, 136, 208, 286, 476`) và dịch mốc nếu cần để trang 1 có chân trụ rõ, trang 2 đọc rõ cử chỉ hỏi, trang 5 thấy rõ hông tựa ghế–gối–bóng.
  - Nâng cấp ảnh thực hành 3 (`StillPractice3WalkHome`): An bước với chân trụ rõ (tái dùng `AnRig`), tay cầm chiếc lá gọn gàng, chỉnh khớp thân–tay–cổ tay và tư thế đứng của Mẹ tự nhiên; giữ nguyên bố cục bóng & ghế của bước 2 (`StillPractice2YourTurn`).
  - Kiểm tra `bai-doc-v5.html` ngoại tuyến: 8 ảnh mới tải đúng, tiến/lùi trang, nghe lại, các nhánh thực hành, chế độ giảm chuyển động.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **AC-01 (Chân trụ bám đất)**: Given chuỗi bước đi của An (`f38–f134`, `f358–f414`) và Cô (`f358–f414`), When kiểm tra tọa độ `worldX` của bàn chân đang ở pha chống (stance) qua từng khung liên tiếp, Then độ trượt ngang `|Δx|` luôn `<= 1.5 px/frame` và cao độ đế giày bám sát mặt nền `groundY`.
- [ ] **AC-02 (Bảo toàn chiều dài chi)**: Given bất kỳ khung `f` nào từ `0` đến `659`, When tính khoảng cách `|hip - knee|`, `|knee - ankle|`, `|shoulder - elbow|`, `|elbow - wrist|` của An và Cô, Then sai lệch so với chiều dài thiết kế không vượt quá `2%`.
- [ ] **AC-03 (Liên tục đi–dừng)**: Given mốc dừng bước của An (`f106–f136`) và cả hai nhân vật trước ghế (`f408–f416`), When so sánh tọa độ hai bàn chân và hông giữa hai khung liên tiếp `f-1` và `f`, Then không có bước nhảy vị trí chân hoặc góc khớp vượt ngưỡng liên tục (`<= 14 px/frame`).
- [ ] **AC-04 (Liên tục đứng–ngồi & tựa đúng mặt ghế)**: Given pha ngồi `f414–f432`, When kiểm tra tất cả khung lân cận `seated = 0.5` và khung kết thúc `seated = 1`, Then không có nhảy hình ở hông/gối/bàn chân (`<= 12 px/frame`) và ở `seated = 1` mặt dưới hông của An và Cô nằm trong phạm vi `±8 px` so với mặt trên ván ghế (`y = 682`).
- [ ] **AC-05 (Liên tục bắt–ôm–đặt–thả bóng)**: Given mốc bắt bóng (`f32–f42`) và mốc đặt–thả bóng (`f432–f462`), When đo tọa độ tâm bóng và cổ tay An, Then tâm bóng không nhảy quá `6 px` tại khung chuyển giao `ballCatchFrame` và khung chạm sàn; cổ tay An giữ tiếp xúc bóng cho tới đúng khung bóng chạm sàn rồi mới mở và thu về đùi ở các khung sau.
- [ ] **AC-06 (Liên tục cử chỉ Cô giáo)**: Given mốc quay sang hỏi (`f88–f175`) và chỉ ghế (`f314–f362`), When đo tọa độ bàn tay Cô giữa các khung liên tiếp, Then bàn tay không dịch chuyển nhảy vọt (`<= 16 px/frame`) và tại đỉnh động tác chỉ ghế bàn tay hướng về vùng ghế gỗ (không cao quá vai).
- [ ] **AC-07 (Harness & Deliverables)**: `npm run verify` PASS hoàn toàn; `video-ca-16-v5.mp4` (1920×1080, 30fps, 660f) và 8 JPEG (1280×720) xuất từ cùng mã nguồn, mở kiểm tra trực tiếp không còn lỗi nhìn thấy ở vòng rà soát Prompt 2; `bai-doc-v5.html` hoạt động đầy đủ ngoại tuyến.

## 4. Thiết kế kỹ thuật & Ranh giới

- Phạm vi mã nguồn:
  - `output/pdf/ca-16/v5/remotion/src/motionKinematics.ts` (mới — thuần TypeScript, không phụ thuộc DOM, dùng 2-bone IK + world-space foot stepping + gesture/ball trajectory solvers)
  - `output/pdf/ca-16/v5/remotion/src/motionKinematics.test.ts` (mới — bộ test hồi quy Vitest kiểm chứng AC-01..AC-06)
  - `output/pdf/ca-16/v5/remotion/src/AnRig.tsx` (nâng cấp khớp hông–gối–cổ chân, vai–khuỷu–cổ tay, chuyển đổi ngồi liên tục)
  - `output/pdf/ca-16/v5/remotion/src/TeacherRig.tsx` (nâng cấp khớp chân–tay–ngồi liên tục, cử chỉ hỏi & chỉ ghế nối tiếp vai–khuỷu–cổ tay)
  - `output/pdf/ca-16/v5/remotion/src/VideoV4.tsx` (cập nhật đường đi, bước bám đất, bắt/đặt bóng, đồng bộ foley)
  - `output/pdf/ca-16/v5/remotion/src/BookStillsV5.tsx` (dọn lint, rà mốc khung 5 trang truyện, chỉnh `StillPractice3WalkHome`)
  - `output/pdf/ca-16/v5/remotion/src/timeline.ts` (tinh chỉnh mốc đặt/chạm bóng & foley nếu cần, giữ nguyên 660f và thoại/phụ đề)
  - `vitest.config.ts` (mở rộng `include` chạy kèm `output/pdf/ca-16/v5/remotion/src/**/*.{test,spec}.{ts,tsx}` trong `npm run verify`)
- Không thay đổi mã nguồn ứng dụng web chính trong `src/` ngoài cấu hình test harness tối thiểu.
