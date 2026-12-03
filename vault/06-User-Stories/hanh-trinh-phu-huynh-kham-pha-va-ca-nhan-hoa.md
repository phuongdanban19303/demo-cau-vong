# User Stories: Khám phá, hiểu con và bắt đầu kế hoạch

- **Trạng thái**: Implemented — Code, Unit/Integration Tests (`53/53` files, `233/233` tests) & Live Chrome DevTools Verification (`360x800`, `390x844`, `768x1024`, `1280x800`) PASS.
- **Ngày tạo**: 2026-12-03
- **Spec liên quan**: [Đặc tả trải nghiệm](../02-Specs/hanh-trinh-phu-huynh-kham-pha-va-ca-nhan-hoa.md)
- **Tài liệu nguồn**: Trao đổi với chủ sản phẩm; `AGENTS.md`; khảo sát code hiện tại.

## 1. Chân dung người dùng

- **Gia đình đang tìm hiểu**: Nhận thấy một số biểu hiện ở con, muốn học và quan sát trước; không bị ép tự kết luận chẩn đoán.
- **Gia đình đã có đánh giá chuyên môn**: Muốn dùng thông tin sẵn có để tìm học liệu và tổ chức hoạt động, không trả lời lại toàn bộ khảo sát.
- **Gia đình chưa rõ bắt đầu đâu**: Được khám phá và chọn lại hành trình sau.
- Mỗi nhóm có thể là khách hoặc đã đăng nhập demo. Trạng thái đăng nhập không quyết định mức độ hiểu biết về con hay mức hoàn thiện hồ sơ.

## 2. User Stories

### US-01: Vào khám phá ngay

- **Là một** khách mới, **tôi muốn** vào Trang chủ với bốn tab, **để** hiểu giá trị app trước khi nhập thông tin.
- **DoD**: Có Trang chủ / Học liệu / Hiểu con / Tài khoản; không mở form hoặc popup ngay lúc vào; không phải đăng nhập.

### US-02: Học trước khi quyết định

- **Là một** phụ huynh chưa đủ hồ sơ, **tôi muốn** học đầy đủ nội dung đang mở, **để** cân nhắc app có đáp ứng nhu cầu gia đình.
- **DoD**: Tìm kiếm, lọc chủ đề, mở bài minh họa, đọc các bước, xem thẻ và làm câu hỏi củng cố; giữ tiến trình trên trình duyệt; không bắt hoàn thiện hồ sơ để học.

### US-03: Chọn đúng hành trình

- **Là một** phụ huynh, **tôi muốn** chọn đang tìm hiểu / đã được đánh giá / chưa rõ, **để** app đưa nội dung và câu hỏi thích hợp.
- **DoD**: Có thể bỏ qua lúc khám phá và sửa lại sau; không tự gắn chẩn đoán; đổi lựa chọn không xóa câu trả lời.

### US-04: Hiểu con từng chút

- **Là một** phụ huynh đang tìm hiểu, **tôi muốn** trả lời từng nhóm ngắn, **để** không bị quá tải hoặc phải điền một lần.
- **DoD**: Lưu nháp, xem phần thiếu, có Chưa rõ, tiếp tục đúng phần đang điền; thông tin chưa đủ vẫn dùng được học liệu.

### US-05: Dùng thông tin đã có

- **Là một** phụ huynh đã đưa con đi đánh giá, **tôi muốn** nhập khả năng, nhu cầu và mục tiêu đã được trao đổi, **để** đi nhanh tới gợi ý.
- **DoD**: Có lối nhập nhanh theo các trường có cấu trúc; tóm tắt chuyên môn là tùy chọn do phụ huynh nhập; chỉ hỏi phần thiếu; không bắt tải giấy khám.

### US-06: Lời mời đúng lúc

- **Là một** người đang học, **tôi muốn** lời mời bổ sung thông tin xuất hiện sau khi học xong, **để** không bị gián đoạn.
- **DoD**: Không chen khi phát bài, làm quiz, điền form hoặc ở Góc con; đóng được; tối đa một lần mỗi phiên, nghỉ 72 giờ sau khi đóng/Để sau.

### US-07: Điền trước, đăng nhập demo sau

- **Là một** khách đã có bản nháp, **tôi muốn** đăng nhập demo mà giữ được thông tin và tiến trình, **để** tiếp tục trải nghiệm.
- **DoD**: Có lựa chọn rõ về dùng bản nháp; không tự ghi đè hồ sơ đã tồn tại; hai tài khoản demo và khách không trộn dữ liệu; UI ghi rõ chỉ lưu trên trình duyệt.

### US-08: Xem trước kế hoạch

- **Là một** phụ huynh đã có đủ thông tin, **tôi muốn** xem học liệu, mục tiêu và lịch dự kiến trước, **để** quyết định có bắt đầu.
- **DoD**: Hiển thị lý do gợi ý; chỉnh mục tiêu/khung giờ; chưa xác nhận thì chưa tạo lịch thật; khách có thể xem trước, đăng nhập demo khi lưu và bắt đầu.

### US-09: Đồng hành hằng ngày

- **Là một** phụ huynh đã xác nhận kế hoạch, **tôi muốn** thấy Hôm nay / Học liệu / Lịch tập / Tiến bộ, **để** sử dụng app theo nhịp hằng ngày.
- **DoD**: Đổi bộ tab khi kích hoạt thành công; hồ sơ và tài khoản mở qua header; vẫn truy cập kiến thức khám phá; không mất lịch sử khi sửa hồ sơ.

### US-10: Giữ dữ liệu cũ và trải nghiệm dịu nhẹ

- **Là một** gia đình đã dùng demo, **tôi muốn** giữ lịch, nhật ký, phần thưởng và bản nháp, **để** nâng cấp không gián đoạn.
- **DoD**: Migration có backup và kiểm thử; IME tiếng Việt hoạt động; UI 2D pastel, chữ ngắn, dùng bàn phím được và tôn trọng reduced motion.

## 3. Luồng tổng quan

1. Trang chủ → Học liệu → học thật trong phạm vi nội dung demo hiện có.
2. Chủ động mở Hiểu con hoặc nhận lời mời sau bài học → chọn hành trình → điền từng nhóm.
3. Đủ dữ liệu → xem gợi ý và lịch nháp → đăng nhập demo nếu còn là khách → xác nhận bắt đầu.
4. Bộ tab đồng hành → thực hiện hoạt động → theo dõi tiến bộ.

## 4. Ràng buộc

- Phạm vi được chủ sản phẩm chọn: frontend demo, tài khoản demo, dữ liệu trình duyệt; không có đăng ký thật hoặc đồng bộ đám mây.
- Việc xem bài, vượt quiz hoặc tự chọn nhãn Đã được đánh giá không chứng minh khả năng của trẻ hay đủ dữ liệu tạo lịch.
- Nhóm đang tìm hiểu cũng được lập kế hoạch hỗ trợ khi đủ thông tin; không yêu cầu phải có chẩn đoán.
