# Spec: Thiết kế lại Luồng Trang chủ Lộ trình, Kho Video Cha mẹ & Giao diện Hoạt hình 2D Tối giản Chữ

- **Trạng thái**: Implemented (typecheck, lint, format:check, build PASS; 31/36 test files PASS)
- **Ngày tạo**: 2026-12-02
- **User Stories liên quan**: [home-page-lo-trinh-va-giao-dien-2d.md](../06-User-Stories/home-page-lo-trinh-va-giao-dien-2d.md) (`US-01` → `US-04`)
- **Quy chuẩn áp dụng**: [AGENTS.md](../../AGENTS.md) (Rule 5 — Home-First Landing, Hoạt hình 2D & Tối giản Chữ)

---

## 1. Mục tiêu & Ngữ cảnh

Hiện tại luồng vào app ([DemoShell.tsx](../../src/features/demo-shell/components/DemoShell.tsx) & [RoleGate.tsx](../../src/features/demo-shell/components/RoleGate.tsx)) mới chỉ có 2 thẻ chọn chế độ (`Góc của con` / `Góc bố mẹ`), sau đó đẩy phụ huynh thẳng vào form khảo sát ban đầu `AssessmentFlow`. Nhiều màn hình bên trong còn hiển thị chữ mô tả dài dòng, lặp ý, thiếu hình ảnh minh họa 2D đồng bộ khiến giao diện rối mắt.

Mục tiêu của nâng cấp này:

1. **Đưa Trang chủ (`Home`) thành điểm mở đầu**: Trình bày rõ **lộ trình tính năng của app (4 chặng)** + **Video/Học liệu tham khảo ngay cho cha mẹ** + lối tắt **Góc của con** (thay vì bắt điền form ngay).
2. **Thiết kế lại giao diện theo phong cách Hoạt hình 2D dễ thương, sinh động & dịu giác quan**: Tạo bộ minh họa 2D nhân vật/tính năng đồng bộ (ảnh PNG/SVG hoạt hình 2D dễ thương + animation CSS nhẹ nhàng có `prefers-reduced-motion`).
3. **Loại bỏ text thừa thãi**: Tinh gọn thẻ UI trên `Home`, `ParentMobileShell`, `ParentTodayView`, `SolutionsView`, `RoadmapView`, `ProgressView` theo chuẩn _"1 thẻ = 1 hình 2D + 1 tiêu đề ngắn + 1 nhãn ngắn"_.

---

## 2. Yêu cầu chức năng (Functional Requirements)

- [x] **FR-1 (Trang chủ mở đầu `HomePage` tại `src/features/home/`)**:
  - Khi mở ứng dụng (`activeMode === null` hoặc chọn tab `Trang chủ`), hiển thị `HomePage` gồm 3 khối rõ ràng, thoáng mắt:
    1. **Hero 2D dễ thương**: Hình hoạt hình 2D Linh vật Cầu Vồng đồng hành cùng bé, tiêu đề ngắn (`<= 7` từ), 1 dòng phụ (`<= 12` từ), 2 nút hành động chính:
       - **`Bắt đầu lộ trình của bé`** (hoặc `Tiếp tục lộ trình` nếu đã hoàn tất onboarding → đưa vào `AssessmentFlow` hoặc tab `Hôm nay`).
       - **`Góc của con`** (chuyển ngay sang `ChildHomeView`).
    2. **Bản đồ Lộ trình Tính năng (4 Chặng trực quan)**:
       - `1. Hiểu con` (_Quan sát 8 dấu hiệu_)
       - `2. Học liệu Video` (_Video mẫu 2 phút_)
       - `3. Lịch tập ngắn` (_5–8 phút mỗi ngày_)
       - `4. Tiến bộ của bé` (_Tự làm & ví sao_)
       - Mỗi trạm dùng 1 ảnh/icon hoạt hình 2D riêng, chạm vào xem nhanh mô tả 1 câu hoặc đi tới bước tương ứng (nếu đã onboarding thì nhảy thẳng tab tương ứng, nếu chưa thì mở xem giới thiệu / gợi ý bắt đầu lộ trình).
    3. **Video & Học liệu tham khảo cho Cha mẹ (Preview trên Home)**:
       - Hiển thị 3–4 thẻ video tiêu biểu từ `LEARNING_MATERIALS` (`sol-comm-1`, `sol-gi-2`, `sol-rep-1`, `sol-emo-2`), mỗi thẻ gồm: **ảnh bìa 2D**, **thời lượng** (`02:15`...), **tiêu đề rút gọn**, nút **`Xem video`**.
       - Bấm **`Xem video`** mở modal/bottom-sheet `LearningMaterialDetail` ngay tại Trang chủ (phát/tạm dừng video mô phỏng, mốc chương, nghe thuyết minh, bảng Nên/Tránh) — không ép đăng ký hay điền form trước.
- [x] **FR-2 (Bộ ảnh Hoạt hình 2D dễ thương & Chuyển động dịu giác quan)**:
  - Chuẩn hóa hệ thống minh họa 2D đồng bộ phong cách hoạt hình phẳng/pastel dễ thương tại `src/assets/`:
    - Tạo mới bộ tranh 2D bằng `image-generator` (hoặc SVG 2D trau chuốt) cho: Hero Cầu Vồng & Gia đình, 4 chặng lộ trình (Quan sát, Video Học liệu, Lịch chơi cùng con, Biểu đồ Sao tiến bộ), và ảnh bìa 2D thay thế các `.jpg` nặng/chưa đồng bộ.
  - Bổ sung chuyển động CSS nhẹ nhàng (`.cartoon-float`, `.cartoon-pop`, `.cartoon-card:hover`), thời gian dài êm ái (`3s–5s ease-in-out`) và **tự tắt hoàn toàn khi `@media (prefers-reduced-motion: reduce)`**.
- [x] **FR-3 (Điều hướng mượt giữa Trang chủ ↔ Góc bố mẹ ↔ Góc của con)**:
  - Trong `ParentMobileShell`: thêm tab/nút **`Trang chủ`** (`home`) trên thanh điều hướng dưới cùng (hoặc nút Trang chủ cố định trên header) để bố mẹ quay lại xem lộ trình & kho video bất cứ lúc nào.
  - Bảo toàn nút `SOS khẩn cấp`, nút `Cài đặt` và nút chuyển sang `Góc của con`.
- [x] **FR-4 (Tối giản chữ & dọn rối mắt trên toàn app)**:
  - Áp dụng giới hạn text theo Rule 5 của `AGENTS.md`:
    - Loại bỏ các đoạn văn giải thích 2–3 dòng đặt cố định trên header hoặc dưới tiêu đề card ở `HomePage`, `ParentTodayView`, `SolutionsView`, `RoadmapView`, `ProgressView`.
    - Thay thẻ chứa nhiều gạch đầu dòng bằng **nhãn chip ngắn** + **ảnh hoạt hình 2D**; phần chi tiết chuyên sâu chỉ hiển thị trong Modal / Bottom-Sheet (`Modal variant="sheet"`) khi người dùng bấm mở.
- [x] **FR-5 (Tương thích dữ liệu & Giữ nguyên nghiệp vụ cốt lõi)**:
  - Dữ liệu `FamilyState` trong `localStorage` vẫn tương thích 100% (`normalizeParentTab` hỗ trợ `'home' | 'today' | 'materials' | 'schedule' | 'progress'`, mặc định vẫn giữ an toàn khi tải state cũ).
  - Các chỉ số đo lường, lịch tập, QuickNeed, Now → Next, Ví sao khích lệ và Góc của con vẫn giữ nguyên chức năng.

---

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [x] **AC-1 (Hiển thị Trang chủ làm màn hình đầu tiên)**:
  - **Given** người dùng mới mở ứng dụng (`activeMode === null`), **When** giao diện render, **Then** nhìn thấy ngay **Hero Hoạt hình 2D**, **4 bước lộ trình tính năng**, **Video học liệu tham khảo cho cha mẹ**, và nút **`Bắt đầu lộ trình`** + **`Góc của con`** (không bị ép vào form điền thông tin ngay).
- [x] **AC-2 (Xem Video Học liệu tham khảo ngay từ Trang chủ)**:
  - **Given** đang ở Trang chủ (chưa làm onboarding), **When** bấm nút **`Xem video`** ở 1 thẻ học liệu tham khảo, **Then** mở modal/sheet video hướng dẫn kèm Phát/Tạm dừng, mốc chương và bảng Nên/Tránh.
- [x] **AC-3 (Điều hướng 2 chiều mượt mà)**:
  - **Given** đang ở Trang chủ, **When** bấm **`Góc của con`**, **Then** mở `ChildHomeView`; **When** bấm **`Bắt đầu lộ trình`**, **Then** chuyển sang `AssessmentFlow` (nếu chưa onboarding) hoặc tab **`Hôm nay`** (nếu đã hoàn tất onboarding); **When** đang trong `ParentMobileShell` và bấm tab **`Trang chủ`**, **Then** quay lại `HomePage`.
- [x] **AC-4 (Mật độ chữ tối giản & Chuẩn 2D dịu mắt)**:
  - **Given** trang chủ và các thẻ tổng quan chính, **When** kiểm tra nội dung render và CSS, **Then** mỗi thẻ lộ trình/tính năng đều có ảnh 2D + tiêu đề ngắn (không xuất hiện khối văn bản hướng dẫn dài quá 2 câu trực tiếp trên card màn hình chính), và CSS animation được bọc `@media (prefers-reduced-motion: reduce)`.
- [ ] **AC-5 (Tương thích `localStorage` & kiểm thử tích hợp)**:
  - **Given** `localStorage` cũ đang lưu `parentTab` hợp lệ hoặc thiếu, **When** tải ứng dụng, **Then** không lỗi runtime, không trắng màn hình (`typecheck`, `lint`, `format:check`, `build` PASS; `npx vitest run` đạt `31/36` files / `166/187` tests PASS — `5` file test cũ từ nền `27caea8` lỗi sẵn trước khi thay đổi vẫn còn, chưa xóa khỏi repo).

---

## 4. Thiết kế kỹ thuật & Ranh giới

- **Assets 2D (`src/assets/`)**:
  - Sinh và tổ chức bộ ảnh hoạt hình 2D dễ thương (`hero-rainbow-2d.*`, `journey-observe-2d.*`, `journey-video-2d.*`, `journey-schedule-2d.*`, `journey-progress-2d.*`, và ảnh domain 2D đồng bộ) vào `src/assets/illustrations.ts`.
- **`src/features/home/` (Mở rộng feature slice sẵn có thay vì tạo slice trùng)**:
  - `src/features/home/components/HomePage.tsx` (Hero 2D + Lộ trình 4 chặng + Kho Video tham khảo cho cha mẹ + Modal xem video).
  - `src/features/home/data/homeRoadmap.data.ts` (dữ liệu 4 chặng lộ trình & danh sách ID video nổi bật).
  - `src/features/home/index.ts` (barrel export `HomePage`).
- **`src/features/demo-shell/`**:
  - Cập nhật `ParentTab` (`'home' | 'today' | 'materials' | 'schedule' | 'progress'`), `ParentMobileShell.tsx`, `familyStateStorage.ts`, và `DemoShell.tsx` để đặt `HomePage` làm màn hình mở đầu thân thiện thay cho form/RoleGate thô trước đây (hoặc giữ `RoleGate` như fallback test cũ nếu cần qua `/plan` quyết định phương án chuyển tiếp test).
- **`src/styles/index.css`**:
  - Bộ style cho `.home-hero-2d`, `.home-roadmap-track`, `.home-video-grid`, hiệu ứng hoạt hình 2D mượt nhẹ + `@media (prefers-reduced-motion: reduce)`, và tinh gọn padding/typography giảm mật độ chữ toàn app.
- **Lưu ý rà soát test hiện hữu ở pha `/plan`**:
  - Lưu ý 5 file test cũ từ nền `27caea8` đang sẵn lỗi ở repo hiện tại (`FamilyPrivacy.test.tsx`, `JournalState.test.tsx`, `demoShowcaseIntegration.test.tsx`, `nowNextFlow.test.tsx`, `needRequests.test.tsx`) và `App.test.tsx` / `ParentMobileShell.test.tsx` cần được lập kế hoạch cập nhật đồng bộ với luồng Trang chủ mới ở pha `/plan`.
