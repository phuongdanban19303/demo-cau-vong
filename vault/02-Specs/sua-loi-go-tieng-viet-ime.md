# Spec: Sửa lỗi nhảy chữ / lặp ký tự khi gõ dấu tiếng Việt (IME)

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-02

## 1. Mục tiêu & Ngữ cảnh

Khi phụ huynh gõ tiếng Việt có dấu (bằng bộ gõ Unikey/EVKey hoặc IME trình duyệt/điện thoại) vào ô **Tên gọi của con** hoặc các ô nhập văn bản được điều khiển bởi `useFamilyState`, chữ bị lặp/nhảy dấu (ví dụ gõ `Bé Bi` thành `Beé Bií`).

**Nguyên nhân gốc rễ**:

1. `useFamilyState.setState` chờ callback bất đồng bộ từ `updateFamilyStateAtomically` (`navigator.locks.request` / `indexedDB`) mới gọi `setDisplayState`, khiến giá trị controlled `<input value={...}>` bị React hoàn nguyên về giá trị cũ giữa chuỗi phím Backspace + ký tự có dấu của bộ gõ.
2. Các ô nhập văn bản chưa giữ trạng thái cục bộ trong quá trình `compositionstart` → `compositionend` của IME hệ thống.

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] `useFamilyState.setState` phải cập nhật React state (`displayState`) **đồng bộ ngay lập tức** trước khi ghi bất đồng bộ xuống `localStorage` qua `updateFamilyStateAtomically`, và dùng sequence counter để các lần ghi cũ hơn hoàn tất sau không ghi đè lên ký tự mới hơn.
- [ ] Cung cấp component `ImeInput` (`src/components/ui/ImeInput.tsx`) quản lý bản nháp cục bộ khi đang `compositionstart` → `compositionend` và đồng bộ lại khi prop `value` thay đổi từ bên ngoài (như reset dữ liệu).
- [ ] Áp dụng `ImeInput` cho các ô nhập tên bé & người đồng hành trong `AssessmentFlow.tsx` và modal Cài đặt ở `DemoShell.tsx`.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** `navigator.locks` bất đồng bộ đang xử lý ghi trước đó, **When** người dùng gõ liên tiếp chuỗi phím Telex (`Be` → `B` → `Bé`) vào ô `Tên gọi của con`, **Then** giá trị input luôn giữ đúng `"Bé"`, không bị giật về `"Be"` hay thành `"Beé"`.
- [ ] **Given** IME đang trong phiên `compositionstart` → `change` → `compositionend`, **When** giá trị đang tổ hợp, **Then** input giữ đúng chữ đang tổ hợp và chỉ commit ra state cha khi `compositionend` kết thúc.

## 4. Thiết kế kỹ thuật & Ranh giới

- `src/features/demo-shell/hooks/useFamilyState.ts`
- `src/components/ui/ImeInput.tsx` & `src/components/ui/index.ts`
- `src/features/assessment/components/AssessmentFlow.tsx`
- `src/features/demo-shell/components/DemoShell.tsx`
