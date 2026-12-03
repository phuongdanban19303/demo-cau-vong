# Plan: Triển khai 4 Menu, Trang Chủ Chủ Đề, Hồ Sơ 5 Câu Hỏi & Cài Đặt

- **Trạng thái**: Approved
- **Ngày lập**: 2026-12-03
- **Spec liên quan**: [trang-chu-4-menu-va-ho-so-5-cau-hoi.md](../02-Specs/trang-chu-4-menu-va-ho-so-5-cau-hoi.md)
- **Tuân thủ**: `AGENTS.md` (TDD Red → Green → Refactor, Feature Isolation, No-Placeholder, Checkpoint)

---

## 1. Mục tiêu thay đổi

Cập nhật navigation thành 4 tab (`Trang chủ`, `Góc Học Tập`, `Lịch tập`, `Cài đặt`), triển khai Trang chủ mới với banner trượt luân phiên `home-guidance-v2`, 3 modal chủ đề, phần định hình kiến thức và logic popup ẩn có giới hạn tần suất; triển khai trang Hồ sơ con 5 câu hỏi gọn nhẹ, đưa nút `Chỉnh sửa hồ sơ` vào tab `Cài đặt`, và khóa `Góc Học Tập` cho đến khi hồ sơ được hoàn tất & lưu.

## 2. Danh sách File dự kiến thay đổi

| File                                                               | Mục đích                                                                                 |
| :----------------------------------------------------------------- | :--------------------------------------------------------------------------------------- |
| `src/features/demo-shell/types/familyState.types.ts`               | Cập nhật `ParentTab` & trạng thái `homeGuidancePrompts`, `profileSavedAt`                |
| `src/features/demo-shell/services/parentNavigation.ts`             | Chuẩn hóa 4 tab (`home`, `materials`, `schedule`, `settings`)                            |
| `src/features/demo-shell/services/familyStateStorage.ts`           | Lưu/migrate `viewedHomeTopics`, prompt counters, `profileConfirmedAt`                    |
| `src/features/home/data/homeTopics.data.ts`                        | Dữ liệu chi tiết cho 3 chủ đề (Hành vi, Giao tiếp + link Google, Sức khỏe) & Orientation |
| `src/features/home/services/homePromptPolicy.ts`                   | Logic theo dõi đã xem 3 chủ đề & giới hạn hiển thị popup (1–3 lần / 1–2 lần)             |
| `src/features/home/components/HomeGuidanceBanners.tsx`             | Hỗ trợ trượt ngang luân phiên + tạm dừng khi tương tác/`prefers-reduced-motion`          |
| `src/features/home/components/HomePage.tsx`                        | Trang chủ mới với 3 nút chủ đề, modal chi tiết, Orientation, scroll tracker & popup      |
| `src/features/parent-onboarding/components/ChildProfileEditor.tsx` | Trang tạo/chỉnh sửa hồ sơ con gọn 5 câu hỏi + thông tin đăng ký sẵn có                   |
| `src/features/demo-shell/components/ParentSettingsView.tsx`        | Tab Cài đặt chứa nút Chỉnh sửa hồ sơ + các cài đặt hiện có                               |
| `src/features/demo-shell/components/ParentMobileShell.tsx`         | Bottom nav 4 tab: Trang chủ, Góc Học Tập, Lịch tập, Cài đặt                              |
| `src/features/demo-shell/components/DemoShell.tsx`                 | Nối luồng tạo/sửa hồ sơ, khóa Góc Học Tập, 4 tab & Lịch tập tích hợp Hôm nay/Tiến bộ     |

## 3. Thứ tự TDD (Red → Green → Refactor)

1. **Pha Red**:
   - `src/features/home/services/homePromptPolicy.test.ts` (giới hạn 1–3 lần popup Đồng hành, 1–2 lần popup gợi ý 3 chủ đề, dừng khi từ chối hoặc đã xem đủ 3).
   - `src/features/parent-onboarding/components/ChildProfileEditor.test.tsx` (hiển thị sẵn tên/ngày sinh/nhóm tuổi từ đăng ký, 5 câu hỏi ngắn gọn, nút lưu mở khóa học liệu).
   - Cập nhật `HomePage.test.tsx`, `ParentMobileShell.test.tsx`, `parentNavigation.test.ts`, `App.test.tsx`.
2. **Pha Green**:
   - Triển khai `homeTopics.data.ts`, `homePromptPolicy.ts`, `HomeGuidanceBanners.tsx`, `HomePage.tsx`, `ChildProfileEditor.tsx`, `ParentSettingsView.tsx`, `ParentMobileShell.tsx`, `DemoShell.tsx`.
3. **Pha Refactor & `/test`**:
   - Kiểm tra no-placeholder, strict TypeScript, chạy `npm run format && npm run verify`.
