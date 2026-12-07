# Plan — Góc Học Tập 16 bài

- **Trạng thái** — Implemented
- **Ngày lập** — 2026-12-07
- [Spec](../02-Specs/goc-hoc-tap-16-bai.md)

## 1. Mục tiêu

Chạy bài Ca 16 qua luồng ba tab, triển khai danh mục và đối chiếu đủ 16 bài trước khi nghiệm thu.

## 2. Phạm vi file

| File                                                        | Thay đổi                                                  |
| ----------------------------------------------------------- | --------------------------------------------------------- |
| `src/features/solutions/data/studyLessons.ts`               | Mã bài, tuổi, nhóm, phương tiện, bài đọc và câu hỏi       |
| `src/features/solutions/services/studyCatalog.ts`           | Tuổi tròn, điều kiện hiển thị và phép giao bộ lọc         |
| `src/features/solutions/components/StudyCatalog.tsx`        | Danh sách, địa chỉ bài và khôi phục vị trí                |
| `src/features/solutions/components/StudyLessonPage.tsx`     | Tabs, video và bài đọc, phản hồi trắc nghiệm              |
| `src/features/solutions/components/StudyCatalog.module.css` | Bố cục hẹp, tiêu điểm bàn phím, giảm chuyển động          |
| `src/features/solutions/components/SolutionsView.tsx`       | Ghép danh mục vào điểm vào chính, giữ học liệu theo hồ sơ |
| `src/features/demo-shell/components/DemoShell.tsx`          | Cổng hồ sơ và tiến độ tại tài khoản                       |
| `src/App.test.tsx` và test trong solutions                  | Kiểm tra cổng hồ sơ, bộ lọc, tab, tiến độ và làm lại      |

## 3. Thứ tự TDD

1. Viết test danh mục và luồng tích hợp. Chạy Red trước khi triển khai.
2. Kiểm tra ranh giới tuổi, yêu cầu đủ ba phần và một bài qua các tab. Mở đủ bài sau khi đối chiếu nguồn.
3. Rà luồng cũ, responsive, bàn phím, video và giảm chuyển động. Lưu kết quả và ảnh kiểm thử.

## 4. Công việc đối chiếu

- `research` rà mã nguồn, kiểm tra nền và hồi quy.
- Hai agent nguồn đọc trang in trong hai bản scan. `browser` kiểm tra bản build theo checklist.
