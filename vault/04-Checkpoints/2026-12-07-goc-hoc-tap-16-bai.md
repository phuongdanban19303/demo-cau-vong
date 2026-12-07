# Checkpoint — Góc Học Tập 16 bài

## /spec

- Xác nhận checkout ở ổ D. Đã đọc kế hoạch và bảng 16 bài, tìm thấy hai PDF trong `docs/`.
- Tạo User Story và Spec. Nhóm tuổi lấy theo ca minh họa của từng bài trong Sheet.
- `npm run verify` trên mã nguồn ban đầu qua typecheck, lint và Prettier. Vitest có 326 test đạt, 1 test Lịch học phụ thuộc ngày chạy thất bại, nên build chưa chạy.

## /plan

- Đã duyệt cách gắn tuổi theo các ca minh họa đã đối chiếu. Bản scan tập 2 thiếu trang in 142–143, nên CA36 chỉ dùng nội dung đọc được ở trang 144–145.
- [Kế hoạch trong vault](../05-Plans/plan-goc-hoc-tap-16-bai.md)
- [Nhật ký kiểm tra pha đặc tả](../../output/qa/goc-hoc-tap/verify-spec.log) · [Nhật ký kiểm tra pha kế hoạch](../../output/qa/goc-hoc-tap/verify-plan.log)
- `npm run verify` của pha kế hoạch chạy lại sau khi định dạng. Kết quả như pha đặc tả. Thêm ngày cố định vào dữ liệu của test Lịch học khi viết test hồi quy.

## /build

- Hoàn thiện 16 bài thuộc sáu nhóm. Mỗi bài có Video demo dùng chung từ Ca 16 V5, bài đọc và hai câu hỏi có đáp án, giải thích và trang in. [Bảng đối chiếu hai tập](../../output/qa/goc-hoc-tap/doi-chieu-hoc-lieu.md)
- Giữ khóa hồ sơ và luồng Lịch học. Bài có địa chỉ theo mã, tiến độ theo workspace và danh mục khôi phục khi quay lại bằng nút hoặc lịch sử. Hồ sơ chỉ có năm sinh dùng bộ lọc “Tất cả”.
- [Red ban đầu](../../output/qa/goc-hoc-tap/verify-red.log) · [Green ban đầu](../../output/qa/goc-hoc-tap/verify-green.log) · [Red khôi phục và hồ sơ](../../output/qa/goc-hoc-tap/verify-red-recovery.log) · [Green khôi phục và hồ sơ](../../output/qa/goc-hoc-tap/verify-green-recovery.log)
- [Kiểm tra pha build](../../output/qa/goc-hoc-tap/verify-build.log) hoàn tất typecheck, lint, Prettier, 341/341 test và build. Pha test chạy lại sau khi bổ sung hồi quy cho hồ sơ chỉ có năm sinh, chuyển hồ sơ và tải lại trang bài.

## /test

- `npm run verify` thoát mã 0. Typecheck, lint, Prettier, 342/342 test trong 71 tệp và production build đều đạt. Log vẫn ghi cảnh báo Fast Refresh ở Remotion, cảnh báo `act` trong Vitest và cảnh báo kích thước chunk của Vite. [Nhật ký verify cuối](../../output/qa/goc-hoc-tap/verify.log)
- Kiểm tra Chrome 158 trên cùng tệp ứng dụng `index-C0-G_RFU.js` ở 320, 360, 390, 430 và 768 CSS px. Zoom trình duyệt 200% cho vùng nội dung 424 CSS px và DPR 2. Độ rộng cuộn bằng độ rộng vùng hiển thị. Vùng bấm đo được đạt từ 44 CSS px. Chrome dùng phông hệ thống dự phòng trong môi trường kiểm thử. [Số đo và kết quả](../../output/qa/goc-hoc-tap/browser-checks.log)
- Kiểm đủ 16 địa chỉ bài, tranh 2D, sáu icon pastel, bộ lọc kết hợp và danh mục trống. Đã thử chạm, bàn phím, phát video theo yêu cầu, dừng khi rời tab, đáp án đúng và sai, làm lại, tiến độ qua hai nhóm tuổi, tải lại và khôi phục bộ lọc, cuộn và tiêu điểm.
- [37 ảnh các trạng thái](../../output/qa/goc-hoc-tap/screenshots) · [Video chuyển động thường](../../output/qa/goc-hoc-tap/flow-normal-motion.mp4) · [Video giảm chuyển động](../../output/qa/goc-hoc-tap/flow-reduced-motion.mp4)

## /review và /ship

- Đã rà các cổng truy cập, tiến độ theo hồ sơ, hành vi quay lại, bộ lọc tuổi, dữ liệu có nguồn và ranh giới feature. Kiểm tra diff không phát hiện lỗi whitespace hoặc mẫu placeholder trong phần triển khai mới.
- Hai PDF nguồn giữ ở `docs/`. Bản build dùng bài đọc và bài tập đã biên tập cùng video demo có sẵn.
- Phiên này chưa kết nối Supermemory MCP. Kết quả và quyết định đã lưu trong vault và thư mục kiểm thử.
