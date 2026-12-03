# ADR-002: Tách hành trình phụ huynh và workspace dữ liệu cục bộ

- **Trạng thái**: Accepted — Đã triển khai theo yêu cầu Tasks 0–8.
- **Ngày**: 2026-12-03
- **Spec**: [Hai hành trình phụ huynh](../02-Specs/hanh-trinh-phu-huynh-kham-pha-va-ca-nhan-hoa.md)

## Bối cảnh

`onboardingState.completed` hiện chỉ xác nhận bước nhập nhanh, nhưng đang quyết định quyền mở thư viện và bộ tab. Dữ liệu gia đình dùng một khóa trình duyệt, chưa có auth. Yêu cầu mới cần khách học trước, hai hành trình cung cấp thông tin và tài khoản demo có dữ liệu riêng.

## Quyết định đề xuất

1. Tách session, stage của gia đình, readiness được suy ra từ dữ liệu và activation được phụ huynh xác nhận; không dùng login/quiz/completed thay cho readiness.
2. Giữ hai bộ tab theo việc có kế hoạch đã kích hoạt, không theo có kết quả khám.
3. Tạo `parent-onboarding` cho logic thu thập/readiness; dùng lại `home`, `solutions`, `roadmap`; shell chỉ phối hợp.
4. Mỗi guest/demo account có một `FamilyState` schema 5 đầy đủ; scoped cả rewards/session/logs. Mọi writer dùng chung coordinator/lock `app-cau-vong-family-write-v5` để bảo vệ cả thao tác nhiều key; không khóa lồng nhau. Chuyển bản nháp dùng journal prepared/committed, rollback/redo idempotent khi lỗi/crash.
5. Giữ một bản nháp duy nhất trong `onboardingState`; thêm `parentJourney` cho stage/xác nhận/activation/prompt, không nhân đôi profile/capabilities.
6. Migration dữ liệu cũ sang guest có backup; giữ quyền dùng kế hoạch legacy thực sự có lịch sử, không tự gán dữ liệu cho tài khoản demo.
7. Đăng nhập demo không phải bảo mật hay đồng bộ đám mây. Backend/auth thật sẽ cần ADR và contract riêng.
8. Góc con trước activation là sandbox bộ nhớ, không ghi mẫu vào lịch sử thật. Reset workspace bằng record trống để không tái nhập legacy. Kế hoạch mới có bốn tuần hiển thị đầy đủ, dựng và commit cùng một danh sách theo goal, giữ nguyên horizon legacy.

## Phương án không chọn

- Một khóa chung cho mọi tài khoản: làm lộ hoặc trộn thông tin giữa các phiên demo.
- Dựng bản app khách riêng và copy thư viện: tạo hai nguồn tiến trình và chi phí bảo trì.
- Dùng cờ completed hoặc click quiz để đổi shell: chuyển giao diện dù chưa có dữ liệu và kế hoạch hợp lệ.
- Tự gộp hồ sơ guest/account: có thể ghép dữ liệu của hai bé khác nhau.

## Hệ quả và kiểm chứng

Thay đổi storage/hook có rủi ro cao hơn thay UI; cần migration, rollback backup, IME, storage-error, account-switch và concurrent reward tests. Không thêm dependency/backend trong đợt demo. Tính sẵn sàng là quy tắc sản phẩm demo, không phải xác nhận chuyên môn.
