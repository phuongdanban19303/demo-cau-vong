# Checkpoint: 2026-12-03 — Modal popup bay lên khi Chỉnh sửa thông tin bé & Cố định dấu tích khung câu hỏi

## 1. Đã hoàn thành

- Cập nhật [ChildProfileEditor.tsx](../../src/features/parent-onboarding/components/ChildProfileEditor.tsx):
  - Khi bấm nút **Chỉnh sửa** (`Chỉnh sửa thông tin bé`) trên dải thông tin bé, mở `Modal` (`variant="center"`, `className="profile-identity-modal"`) hiệu ứng spring bay lên giữa màn hình từ Framer Motion để sửa **Tên gọi của bé**, **Ngày sinh của bé**, **Người đồng hành** với 2 nút **Hủy** và **Cập nhật** (kèm validate rõ ràng, không đẩy trang xuống dưới).
  - Tách component `QuestionHeader` dùng chung cho cả 5 bước `Câu 1/5` → `Câu 5/5`: đưa badge trạng thái (`Đã chọn` có dấu tích xanh / `Chưa chọn`) lên hàng trên cùng bên phải, ngang hàng với nhãn `Câu X/5`, tách khỏi tiêu đề câu hỏi bên dưới để dấu tích không bao giờ nhảy xuống dòng lệch vị trí.
- Bổ sung CSS trong [index.css](../../src/styles/index.css) cho `.profile-editor-q-head`, `.profile-editor-q-head__top`, `.profile-editor-q-status`, `.profile-editor-q-title` và `.profile-identity-modal`.
- Cập nhật test trong [ChildProfileEditor.test.tsx](../../src/features/parent-onboarding/components/ChildProfileEditor.test.tsx) và xác nhận tích hợp cùng [ParentPlanActivation.test.tsx](../../src/features/demo-shell/components/ParentPlanActivation.test.tsx).
