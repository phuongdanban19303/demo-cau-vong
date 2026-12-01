# Plan: Web App Hoàn Chỉnh — Giao diện Icon, Tinh gọn chữ, Học liệu Chuyên sâu, Thời khóa biểu & Biểu đồ Trực quan

- **Trạng thái**: Implemented
- **Ngày lập**: 2026-11-27
- **Spec liên quan**: [asd-companion-demo-flow.md](../02-Specs/asd-companion-demo-flow.md) (v2)
- **Tuân thủ**: `AGENTS.md` (TDD Red → Green → Refactor, Feature Isolation, No-Placeholder, Checkpoint)

---

## 1. Mục tiêu nâng cấp toàn diện Web App

1. **Bố cục Web App chuyên nghiệp, nhiều Icon, ít chữ rườm rà**:
   - Cài đặt `lucide-react` để dùng bộ icon vector đồng nhất cho toàn bộ app (thương hiệu App Cầu Vồng, 4 bước Stepper, 5 nhóm vấn đề, thẻ học liệu, thời khóa biểu, KPI & biểu đồ).
   - Thiết kế Web App shell gọn gàng (Top Navigation Bar + Stepper trực quan + Footer điều hướng + Quick SOS button), rút gọn đoạn văn dài thành **chip triệu chứng**, **badge số liệu**, và **icon dẫn hướng**.
2. **Bước 2 — Kho Học liệu Chuyên sâu (không còn ngắn sơ sài)**:
   - Mở rộng lên **2–3 học liệu cho mỗi vấn đề** (12 học liệu tổng cho 5 nhóm vấn đề).
   - Có **bộ lọc nhanh theo vấn đề** (Tất cả / từng vấn đề đã chọn).
   - Modal chi tiết học liệu giàu tương tác:
     - **Video Player mô phỏng**: Nút Play/Pause, thanh tiến độ thực chạy/tua, danh sách **Chapters theo mốc thời gian** (`00:00`, `00:35`, `01:15`...).
     - **Hướng dẫn thực hành + Bảng Nên làm / Cần tránh**: Trình bày trực quan theo cột Do / Don't với icon check xanh / X đỏ.
     - **Bộ thẻ hình ảnh trực quan (Visual Cards)**: Thẻ minh họa có icon lớn, màu nhận diện dịu mắt và cụm từ 2–3 chữ dùng giao tiếp cùng trẻ.
3. **Bước 3 — Lộ trình dạng THỜI KHÓA BIỂU (Weekly Timetable Grid)**:
   - Chuyển đổi gói thời lượng **1 tuần (1 tuần)**, **1 tháng (4 tuần)**, **2 tháng (8 tuần)**.
   - Có thanh **chọn Tuần đang xem** (`Tuần 1`, `Tuần 2`, ..., `Tuần 8` tùy gói) và nút **"Hoàn thành mẫu tuần này"** để trình diễn demo nhanh.
   - Hiển thị **Bảng Thời khóa biểu (Timetable)**:
     - Cột: **Thứ 2, Thứ 3, Thứ 4, Thứ 5, Thứ 6, Thứ 7, Chủ Nhật** (responsive cuộn ngang mượt trên màn hình nhỏ).
     - Hàng: **3 Khung giờ trong ngày (`Sáng`, `Chiều`, `Tối`)**.
     - Mỗi ô lịch là thẻ nhỏ gọn có: Icon vấn đề, tên bài tập ngắn (5–7 chữ), badge thời lượng (`10p`/`15p`), nút tick hoàn thành (`+1 ⭐`).
   - Giữ thanh tổng hợp tiến độ + bộ đếm Sao Token Economy (chỉ cộng, không trừ) + nút **SOS Hạ nhiệt Meltdown (4 bước)**.
4. **Bước 4 — Đánh giá Tiến độ & Mức độ Cải thiện bằng Biểu đồ & Con số Trực quan**:
   - Bộ lọc chu kỳ: **Theo Tuần / Theo Tháng / Theo Năm**.
   - **4 KPI Cards có Icon & Con số lớn**: Tỷ lệ duy trì (`%`), Số phiên đồng hành, Tăng tương tác (`+%`), Giảm Meltdown (`-%`).
   - **Biểu đồ Xu hướng (SVG Trend Chart — `ProgressTrendChart.tsx`)**:
     - Vẽ 2 đường SVG trực quan có điểm dữ liệu (data points) và nhãn số: **Đường Tương tác & Tự chủ** (tăng dần) vs **Đường Hành vi thách thức / Meltdown** (giảm dần) theo mốc thời gian (T2–CN / Tuần 1–4 / Q1–Q4).
   - **Biểu đồ So sánh Trước vs. Sau (SVG Grouped Bar Chart — `BeforeAfterChart.tsx`)**:
     - Cột đôi Trước lộ trình vs. Sau lộ trình (thang 0–100) cho từng vấn đề phụ huynh đã chọn, hiển thị con số chênh lệch (`+42 điểm`) trực tiếp trên biểu đồ.
   - **Khối Nhận xét & Giá trị tổng kết ngắn gọn**: Trình bày dạng 3 thẻ icon ngắn (Lợi ích cho Trẻ, Lợi ích cho Phụ huynh, Gợi ý chặng tiếp theo).

---

## 2. Danh sách File & Ranh giới Feature

| Module       | File tạo mới / chỉnh sửa                                                                                                               | Trách nhiệm                                                                                                    |
| :----------- | :------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------- |
| Root         | `package.json`                                                                                                                         | Thêm `lucide-react`                                                                                            |
| Shared UI    | `src/components/ui/ProblemIcon.tsx`, `src/components/ui/index.ts`                                                                      | Helper map `ProblemId` → icon `lucide-react` thống nhất (tránh lặp logic)                                      |
| Styles       | `src/styles/index.css`                                                                                                                 | CSS Web App layout, Timetable grid 7 ngày × 3 buổi, SVG chart styles, Do/Don't grid, Video player UI           |
| `assessment` | `problems.data.ts`, `ProblemSelector.tsx`, `ProblemSelector.test.tsx`                                                                  | Rút gọn text thành chip triệu chứng + icon từng nhóm vấn đề                                                    |
| `solutions`  | `solution.types.ts`, `solutions.data.ts`, `SolutionsView.tsx`, `SolutionsView.test.tsx`                                                | 12 học liệu chi tiết, bộ lọc vấn đề, Video player + Chapters, Do/Don't, Visual Cards                           |
| `roadmap`    | `roadmap.types.ts`, `roadmaps.data.ts`, `RoadmapView.tsx`, `RoadmapView.test.tsx`                                                      | Bộ sinh thời khóa biểu 7 ngày × 3 buổi (`Sáng`/`Chiều`/`Tối`) theo tuần & gói 1w/1m/2m, tick hoàn thành ô lịch |
| `progress`   | `progress.types.ts`, `progress.data.ts`, `ProgressTrendChart.tsx`, `BeforeAfterChart.tsx`, `ProgressView.tsx`, `ProgressView.test.tsx` | Biểu đồ xu hướng SVG theo Tuần/Tháng/Năm, Biểu đồ cột Trước–Sau SVG, KPI Cards & nhận xét ngắn gọn             |
| `demo-shell` | `DemoShell.tsx`, `App.test.tsx`                                                                                                        | Header Web App, Stepper có icon, đồng bộ state gói lộ trình & thời khóa biểu                                   |

---

## 3. Thứ tự triển khai TDD (Red → Green → Refactor)

1. **Cài đặt thư viện icon**: `npm install lucide-react`.
2. **Pha Red — Viết/cập nhật toàn bộ test trước khi sửa code UI**:
   - `ProblemSelector.test.tsx`: Test đủ 5 nhóm vấn đề, có SVG icon, chip ngắn gọn.
   - `SolutionsView.test.tsx`: Test hiển thị >= 2 học liệu/vấn đề, bộ lọc theo vấn đề hoạt động, modal có Video Play/Pause + Chapters + mục Nên làm/Cần tránh + Visual Cards.
   - `RoadmapView.test.tsx`: Test hiển thị bảng **Thời khóa biểu** có đủ cột `Thứ 2`..`Chủ Nhật` và 3 buổi `Sáng` / `Chiều` / `Tối`, chuyển tuần (`Tuần 1`, `Tuần 2`...) khi chọn gói `1m`/`2m`, tick hoàn thành bài tập trên thời khóa biểu tăng sao Token Economy.
   - `ProgressView.test.tsx`: Test render **Biểu đồ Xu hướng SVG** (`aria-label` / `<svg>`) cập nhật theo nút **Theo Tuần / Theo Tháng / Theo Năm**, và **Biểu đồ So sánh Trước vs. Sau SVG** hiển thị điểm Trước/Sau + mức tăng (`+... điểm`).
   - `App.test.tsx`: Test luồng xuyên suốt 4 bước với Thời khóa biểu và Biểu đồ.
   - Chạy `npm run test` xác nhận các test mới **FAIL (Red)**.
3. **Pha Green — Triển khai code**:
   - Xây dựng types, data và components cho từng feature slice (`assessment`, `solutions`, `roadmap`, `progress`, `demo-shell`) để pass toàn bộ tests.
4. **Pha Refactor & `/test` (`/review`)**:
   - Kiểm tra không lặp logic icon/chart, không `any`, không `TODO`/`console.log`, chỉ import qua `index.ts`.
   - Chạy `npm run format && npm run verify` đến khi exit code 0.
5. **Kiểm tra trực quan trên trình duyệt (`browser` subagent)**:
   - Chạy dev server (`BypassSandbox: true` nếu cần cho user/browser truy cập) và giao `browser` subagent đi hết 4 bước kiểm tra layout Thời khóa biểu, Modal Học liệu, và Biểu đồ SVG.

---

## 4. Điều kiện chuyển sang `/build`

- Người dùng duyệt bản Plan v2 này.
- Ghi checkpoint cho bản Plan v2 vào `vault/04-Checkpoints/`.
