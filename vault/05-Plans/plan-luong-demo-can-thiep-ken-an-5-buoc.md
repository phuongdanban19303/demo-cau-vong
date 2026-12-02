# Plan: Tích hợp Luồng Demo Can thiệp Kén ăn 5 Bước (`src/features/feeding-demo/`)

- **Spec tham chiếu**: `vault/02-Specs/luong-demo-can-thiep-ken-an-5-buoc.md`
- **Ngày lập**: 2026-12-01

## Kiến trúc Feature Slice

Tạo feature độc lập `src/features/feeding-demo/` (chỉ xuất qua `index.ts`, dùng `@/` alias, strict TS):

1. `types/feedingDemo.types.ts` — Kiểu dữ liệu biểu hiện, học liệu video mô phỏng, câu hỏi quiz, hoạt động bữa ăn (`morning` | `noon` | `evening`), bản ghi đánh giá 3 cấp (`not-eaten` | `eaten` | `liked`), chu kỳ phân tích (`day` | `week` | `month` | `year`), và kết luận tổng quan.
2. `data/feedingDemo.data.ts` — 5 biểu hiện kén ăn, 3 bài học chuẩn nghiên cứu (`SOS 6 nấc`, `Food Chaining`, `90-90-90 & Bristol`), 5 câu hỏi tình huống có giải thích & liên kết bài học, bộ sinh lịch mẫu (`1w`/`1m`/`2m`) và bộ tạo dữ liệu mẫu tiến triển 14 ngày.
3. `services/feedingStorage.ts` & `hooks/useFeedingDemoState.ts` — Lưu/đọc `localStorage` (`app-cau-vong-feeding-demo-v1`) với runtime guard chống lỗi JSON (AC-7).
4. `services/feedingAnalytics.ts` — Tính toán Impact Metrics, chuỗi biểu đồ 3 cấp độ theo Ngày/Tuần/Tháng/Năm, bảng hiệu quả phương pháp và kết luận `Cải thiện rõ rệt` / `Đang tiến triển bước đầu` / `Chưa cải thiện rõ`.
5. `components/`:
   - `FeedingStep1Assessment.tsx`
   - `FeedingStep2Materials.tsx` (kèm trình mô phỏng video ~2 phút có chương, phụ đề và giọng đọc tiếng Việt)
   - `FeedingStep3Quiz.tsx`
   - `FeedingStep4Roadmap.tsx` (kèm Modal đánh giá 3 cấp & chỉnh sửa/tạo mới hoạt động)
   - `FeedingStep5Analytics.tsx`
   - `FeedingDemoFlow.tsx` (thanh tiến trình 5 bước có khóa Bước 4 khi chưa Pass Step 3)
6. Tích hợp vào `DemoShell.tsx`, `ParentTodayView.tsx` và `RoleGate.tsx` (mở 1 chạm, đồng bộ `+1 sao` vào ví sao gia đình, không làm mất dữ liệu hiện có).

## Các bước TDD

1. Viết `src/features/feeding-demo/feedingDemo.test.tsx` kiểm tra toàn bộ AC-1 → AC-7 (Red).
2. Triển khai types, data, storage, analytics, components và barrel `index.ts` (Green).
3. Đấu nối vào `DemoShell`, `ParentTodayView`, `RoleGate` + bổ sung CSS thoáng, dễ dùng trên mobile.
4. Chạy Prettier, `typecheck`, `lint`, `vitest` và ghi checkpoint tại `vault/04-Checkpoints/`.
