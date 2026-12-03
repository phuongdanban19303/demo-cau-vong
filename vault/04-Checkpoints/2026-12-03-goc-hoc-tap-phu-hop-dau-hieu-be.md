# Checkpoint: 2026-12-03 — Góc Học Tập phù hợp dấu hiệu bé, Tab lọc riêng & Tối ưu giao diện toàn diện

## 1. Đã hoàn thành

- Tạo User Story [goc-hoc-tap-phu-hop-dau-hieu-be.md](../06-User-Stories/goc-hoc-tap-phu-hop-dau-hieu-be.md), Spec [goc-hoc-tap-phu-hop-dau-hieu-be.md](../02-Specs/goc-hoc-tap-phu-hop-dau-hieu-be.md) và Plan [plan-goc-hoc-tap-phu-hop-dau-hieu-be.md](../05-Plans/plan-goc-hoc-tap-phu-hop-dau-hieu-be.md).
- Tạo [materialSuitability.ts](../../src/features/solutions/services/materialSuitability.ts) đánh giá và sắp xếp mức độ phù hợp của từng học liệu dựa trên đầy đủ dấu hiệu (`observedSymptoms`), nhóm kỹ năng (`selectedProblemIds`), mục tiêu (`selectedGoalIds`), khả năng giao tiếp/hình ảnh (`capabilities`), mức hỗ trợ (`autismSupportLevel`), nhóm tuổi (`childAgeGroup`) và phản hồi phụ huynh (`materialFeedback`).
- Cập nhật [SolutionsView.tsx](../../src/features/solutions/components/SolutionsView.tsx):
  - Thêm tab lọc riêng **Phù hợp với <tên bé> (N)** ở đầu thanh lọc (mặc định kích hoạt khi ở chế độ `personalized` và có bài phù hợp).
  - Thêm dải tóm tắt dấu hiệu/hồ sơ đang dùng để lọc kèm nút **Điều chỉnh hồ sơ**.
  - Hiển thị khung chữ giải thích lý do phù hợp bên dưới từng thẻ bài học (`.solution-card__suitability`).
  - Chuẩn hóa giao diện thẻ thư viện (`.solutions-hero-card`), trạng thái rỗng, CTA lộ trình cuối trang và phần câu hỏi củng cố.
- Cập nhật [LearningMaterialDetail.tsx](../../src/features/solutions/components/LearningMaterialDetail.tsx) và [DemoVideoStage.tsx](../../src/features/solutions/components/DemoVideoStage.tsx):
  - Hiển thị banner **Vì sao phù hợp với <tên bé>** ngay trong chi tiết bài học.
  - Chuẩn hóa CSS cho phần tóm tắt, trọng tâm, các bước thực hành, Nên làm / Cần tránh, thẻ trực quan và trình phát bài minh họa trên mobile.
- Cập nhật [DemoShell.tsx](../../src/features/demo-shell/components/DemoShell.tsx) truyền đầy đủ `selectedGoalIds`, `childAgeGroup`, `autismSupportLevel` và `capabilities` xuống `SolutionsView`.
- Bổ sung & cập nhật tests trong [materialSuitability.test.ts](../../src/features/solutions/services/materialSuitability.test.ts) và [SolutionsView.test.tsx](../../src/features/solutions/components/SolutionsView.test.tsx).
