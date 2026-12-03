# Checkpoint: Hoàn tất ba banner ngang có chữ

- Yêu cầu cuối: Ba banner ngang tóm tắt về yếu tố khởi phát/hành vi/nhu cầu, hỗ trợ giao tiếp và chăm sóc sức khỏe; nằm trong khoảng 1/3 đầu giao diện, phần nội dung chi tiết bên dưới giữ nguyên; chữ trực tiếp trong ảnh.
- Ảnh cuối: `src/assets/illustrations/home-guidance-v2/`, 3 PNG 1983 × 793 px. Tiêu đề: “Hiểu hành vi của con”, “Hỗ trợ giao tiếp”, “Chăm sóc sức khỏe”. Có README nguồn NICE/ASHA và prompt đầy đủ. Gói tải: `output/cau-vong-3-banner-ngang-co-chu.zip`.
- Tích hợp: Component `HomeGuidanceBanners` và CSS module nội bộ feature home; đặt đầu HomePage, bỏ tranh hero cũ nhưng giữ tiêu đề, hai nút mở luồng và các section chi tiết. Không đổi onboarding đăng nhập hoặc ảnh chuyên gia đã gắn trước đó.
- Tương tác: Nút chọn ba chủ đề, vuốt ngang để đổi, cuộn dọc giữ nguyên; không tự chuyển. Chạm ảnh mở Hiểu con, chủ đề giao tiếp hoặc học liệu theo banner. Khung tối đa 33svh, ảnh contain không cắt chữ.
- TDD: Test ban đầu thất bại do thiếu component/tích hợp; 6 test liên quan đạt sau triển khai. Rà soát độc lập tìm hai lỗi: thiếu mô tả truy cập của nút ảnh và bỏ qua lần chạm mới ngay sau vuốt. Đã bổ sung test tái hiện cả hai thất bại, sửa bằng aria-describedby và xóa chặn click khi bắt đầu lần chạm mới; 6 test liên quan đạt lại.
- Kiểm chứng cuối: `npm.cmd run verify` exit 0 sau sửa review, toàn bộ typecheck/lint/format/test/build đạt. Log `output/verify-home-banners-reviewed.log`. Cảnh báo act và kích thước bundle vẫn hiện trong dự án, không làm thất bại harness.
- Kiểm tra hình: Đã xem tất cả ảnh cuối, kiểm tra chữ Việt và kích thước. Dev server trả HTTP 200. Chưa thực hiện kiểm tra layout trực tiếp trên trình duyệt vì công cụ CUA báo native pipe unavailable; không khẳng định đã kiểm tra thực tế từng viewport.
- Không có Supermemory MCP; lưu ngữ cảnh cục bộ. Giữ các thay đổi đã có của người dùng, không commit hoặc publish.
