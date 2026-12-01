# Con cần báo bố mẹ

- Yêu cầu và kế hoạch tại [[../02-Specs/con-can-bao-cho-bo-me]].
- Red tái hiện thiếu luồng báo và lưu nhu cầu cho năm thẻ, thiếu ABC từ yêu cầu.
- Green bổ sung needRequests vào dữ liệu gia đình, sao lưu minh họa và tải dữ liệu cũ. Ghi khi con chọn thẻ. Xác nhận hỗ trợ idempotent, kết quả tùy chọn và lịch sử chỉ ở Góc bố mẹ.
- ABC mở bản nháp từ yêu cầu với ID ổn định. Chỉ lưu khi bố mẹ xác nhận, mở lại chỉnh đúng bản đã lưu.
- npm run verify đạt kiểu, lint không cảnh báo, định dạng, 109 test trong 21 tệp và production build.
- Chrome với hồ sơ thử, màn 390 × 844 xác nhận yêu cầu Đau, thông tin thời gian và bối cảnh, ghi kết quả, tải lại xem lịch sử, mở nháp ABC chưa lưu và ẩn thông tin phụ huynh khi về Góc con. Không có tràn ngang.
- Supermemory chưa kết nối. Dữ liệu dùng trên cùng thiết bị.
