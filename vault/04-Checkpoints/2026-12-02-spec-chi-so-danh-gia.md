# Checkpoint: 2026-12-02 — Hoàn tất `/spec` Mở rộng Chỉ số Đánh giá & Nguồn Thu thập Dữ liệu

- **User Stories**: [mo-rong-chi-so-danh-gia-va-thu-du-lieu.md](../06-User-Stories/mo-rong-chi-so-danh-gia-va-thu-du-lieu.md) (`US-01` → `US-08`)
- **Spec**: [mo-rong-chi-so-danh-gia-va-thu-du-lieu.md](../02-Specs/mo-rong-chi-so-danh-gia-va-thu-du-lieu.md) (`FR-1` → `FR-10`, `AC-1` → `AC-8`)
- **MOC**: [00-Index.md](../00-Index.md)

## 1. Đã hoàn thành trong pha `/spec`

- Kiểm toán toàn bộ chỉ số đánh giá hiện có trên codebase sau merge `f92ef74` (`73f3216`): `AssessmentSnapshot`, `SessionMeasurement` (`counts`/`steps`), `GoalProgressSummary`, `WeeklyStageSummary`, `BehaviorObservation`, và module `feeding-demo/feedingAnalytics.ts`.
- Viết User Stories (`US-01` → `US-08`) tách riêng tại `vault/06-User-Stories/mo-rong-chi-so-danh-gia-va-thu-du-lieu.md`.
- Viết đặc tả kỹ thuật chi tiết theo 3 pha triển khai tại `vault/02-Specs/mo-rong-chi-so-danh-gia-va-thu-du-lieu.md`:
  - **Pha 1 (0 thao tác thêm)**: Khai thác dữ liệu đã lưu sẵn (`assessmentHistory`, `modality`, `needRequests`, `playMode`, `stoppedEarly`, `retryCount`, `Now → Next`).
  - **Pha 2 (Ăn uống & Tiêu hóa)**: Liên thông `feedingAnalytics` 3 cấp + bổ sung theo dõi số món an toàn & Thang Bristol 3 nhóm.
  - **Pha 3 (Giấc ngủ & Tiền đề nhanh)**: Check-in giấc ngủ 5 giây buổi sáng (`emotion-sleep`), chip tác nhân 1 chạm + ngày bình an, và bối cảnh người đồng hành.

## 2. Chuyển pha

- **Trạng thái Spec**: `Draft` — chờ người dùng duyệt đặc tả để chuyển sang `/plan`.
- Toàn bộ pha `/spec` chỉ cập nhật tài liệu `vault/`, chưa chỉnh sửa mã nguồn trong `src/`.
