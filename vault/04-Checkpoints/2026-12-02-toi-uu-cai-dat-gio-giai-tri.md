# Checkpoint: 2026-12-02 — Tối ưu Quản lý giờ giải trí thành 1 nút bấm & Rút gọn trang Cài đặt

## 1. Đã hoàn thành

- Tạo đặc tả [toi-uu-cai-dat-gio-giai-tri.md](../02-Specs/toi-uu-cai-dat-gio-giai-tri.md) và kế hoạch [plan-toi-uu-cai-dat-gio-giai-tri.md](../05-Plans/plan-toi-uu-cai-dat-gio-giai-tri.md).
- Rút gọn mục **Quản lý giờ giải trí** trong [ParentRewardsManager.tsx](../../src/features/rewards/components/ParentRewardsManager.tsx) thành thẻ tóm tắt gọn với **1 nút bấm duy nhất** (**Cấu hình giờ giải trí**), kèm số dư sao hiện tại và tóm tắt nhanh trạng thái 3 hình thức.
- Khi bấm **Cấu hình giờ giải trí**, mở giao diện cấu hình riêng gồm:
  - Thanh ví sao dùng chung gọn + nút **Nạp 5 sao demo**.
  - Bộ chọn 3 hình thức giải trí (`role="tablist"`): **Xem hoạt hình**, **Nghe nhạc**, **Vẽ tranh** — chọn hình thức nào chỉ hiển thị form cấu hình của hình thức đó, giữ nguyên bản nháp giữa các tab.
  - Phần **Lịch sử đổi giờ giải trí** và **Lịch sử ví sao** thu gọn sau nút bật/tắt **Xem lịch sử đổi giờ & ví sao**.
- Cập nhật [DemoShell.tsx](../../src/features/demo-shell/components/DemoShell.tsx) để chuyển view mượt (`main` ↔ `rewards`) ngay trong modal Cài đặt (có nút **Quay lại cài đặt** và **Đóng**, không xếp chồng 2 backdrop), đồng thời xếp gọn 2 trường thông tin ban đầu của bé qua lưới `.settings-profile-grid`.
- Bổ sung CSS responsive trong [index.css](../../src/styles/index.css) cho thẻ rút gọn và bộ chọn tab 3 hình thức trên màn hình mobile.
- Cập nhật và chạy TDD test trong [rewards.test.tsx](../../src/features/rewards/rewards.test.tsx) và [App.test.tsx](../../src/App.test.tsx).

## 2. Kết quả Verification

- `npm run typecheck`: PASS (`exit 0`)
- `npm run lint`: PASS (`exit 0`)
- `npx prettier --check` trên toàn bộ tệp đã tạo/sửa (`ParentRewardsManager.tsx`, `DemoShell.tsx`, `rewards.test.tsx`, `App.test.tsx`, `index.css`, `toi-uu-cai-dat-gio-giai-tri.md`, `plan-toi-uu-cai-dat-gio-giai-tri.md`): PASS (`exit 0`); `npm run format:check` toàn repo chỉ còn cảnh báo 1 tệp cũ không liên quan (`vault/02-Specs/luong-demo-can-thiep-ken-an-5-buoc.md`).
- `npm run test`: **31 / 36 test files passed (159 / 180 tests passed)** — toàn bộ test liên quan (`rewards.test.tsx`: 19/19, `App.test.tsx`: 18/18, `ParentMobileShell.test.tsx`: 2/2) PASS; 5 file test legacy v3 thất bại sẵn từ trước (`demoShowcaseIntegration.test.tsx`, `nowNextFlow.test.tsx`, `needRequests.test.tsx`, `FamilyPrivacy.test.tsx`, `JournalState.test.tsx`).
- `npm run build` (`tsc -b && vite build`): PASS (`exit 0`)

## 3. Ghi chú vào Supermemory

- Quyết định quan trọng: Tách hiển thị `ParentRewardsManager` thành 2 chế độ (`compact` 1 nút bấm trong Cài đặt và `configurator` chọn từng hình thức theo tab), chuyển view trong `DemoShell` để không chồng 2 backdrop modal trên mobile, đồng thời giữ chế độ tự mở `Modal` khi render độc lập.
- Vấn đề cần lưu ý cho phiên sau: 5 file test legacy v3 và 1 file spec cũ (`luong-demo-can-thiep-ken-an-5-buoc.md`) vẫn tồn tại từ các phiên trước.
