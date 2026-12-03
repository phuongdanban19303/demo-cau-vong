# Plan: Góc Học Tập phù hợp dấu hiệu bé, Tab lọc riêng & Tối ưu giao diện toàn diện

- **Trạng thái**: Implemented
- **Ngày lập**: 2026-12-03
- **Spec liên quan**: [goc-hoc-tap-phu-hop-dau-hieu-be.md](../02-Specs/goc-hoc-tap-phu-hop-dau-hieu-be.md)
- **Tuân thủ**: `AGENTS.md` (TDD Red → Green → Refactor, Feature Isolation, No-Placeholder, Checkpoint)

---

## 1. Mục tiêu thay đổi

Nâng cấp Góc Học Tập để cá nhân hóa theo đầy đủ dấu hiệu và hồ sơ của bé, thêm tab lọc riêng **Phù hợp với <tên bé>**, hiển thị chữ giải thích lý do phù hợp bên dưới từng khóa học và trong trang chi tiết, đồng thời tối ưu giao diện toàn bộ các màn hình thuộc Góc Học Tập.

## 2. Danh sách File dự kiến thay đổi

| File                                                           | Mục đích                                                                           |
| :------------------------------------------------------------- | :--------------------------------------------------------------------------------- |
| `src/features/solutions/services/materialSuitability.test.ts`  | Unit test chấm điểm & sinh giải thích phù hợp theo dấu hiệu/hồ sơ bé               |
| `src/features/solutions/components/SolutionsView.test.tsx`     | Test tab `Phù hợp với <tên bé>`, chữ giải thích bên dưới & chi tiết bài học        |
| `src/features/solutions/services/materialSuitability.ts`       | Logic đánh giá mức độ phù hợp & lý do hiển thị cho từng học liệu                   |
| `src/features/solutions/components/SolutionsView.tsx`          | Tab lọc riêng, dải tóm tắt dấu hiệu bé, thẻ phù hợp & tối ưu UI thư viện           |
| `src/features/solutions/components/LearningMaterialDetail.tsx` | Banner lý do phù hợp & tối ưu bố cục chi tiết bài học                              |
| `src/features/solutions/components/DemoVideoStage.tsx`         | Tối ưu UI trình phát bài minh họa mobile-first                                     |
| `src/features/demo-shell/components/DemoShell.tsx`             | Truyền đủ `selectedGoalIds`, `childAgeGroup`, `autismSupportLevel`, `capabilities` |
| `src/styles/index.css`                                         | CSS đồng bộ cho tất cả trang trong Góc Học Tập                                     |

## 3. Thứ tự TDD (Red → Green → Refactor)

1. **Pha Red**: Viết `materialSuitability.test.ts` và bổ sung test trong `SolutionsView.test.tsx`. Chạy Vitest xác nhận fail.
2. **Pha Green**: Triển khai `materialSuitability.ts`, `SolutionsView.tsx`, `LearningMaterialDetail.tsx`, `DemoVideoStage.tsx`, `DemoShell.tsx` và `index.css`. Chạy Vitest xác nhận pass.
3. **Pha Refactor & `/test`**: Format, kiểm tra lint/tests/typecheck và lưu checkpoint vào `vault/04-Checkpoints/`.
