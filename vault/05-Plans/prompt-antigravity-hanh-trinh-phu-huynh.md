# Prompt bàn giao Antigravity — Hai hành trình phụ huynh

- **Ngày**: 2026-12-03
- **Mục đích**: Copy toàn bộ phần prompt dưới đây vào Antigravity có quyền truy cập repo này. Đây là yêu cầu triển khai khi chủ sản phẩm chủ động gửi prompt, không phải ghi nhận implementation đã diễn ra.
- **Phạm vi**: Frontend demo, đăng nhập demo, dữ liệu lưu trên trình duyệt.

## Prompt đầy đủ

```text
Bạn là kỹ sư frontend phụ trách triển khai luồng khám phá và cá nhân hóa của App Cầu Vồng trong repo E:\Trung\Code\demo-cau-vong.

Hãy đọc AGENTS.md đang có trong repo, rồi đọc đủ các tài liệu sau theo thứ tự:
1. vault/06-User-Stories/hanh-trinh-phu-huynh-kham-pha-va-ca-nhan-hoa.md
2. vault/02-Specs/hanh-trinh-phu-huynh-kham-pha-va-ca-nhan-hoa.md
3. vault/03-Decisions/ADR-002-Parent-Journey-And-Local-Workspaces.md
4. vault/05-Plans/plan-hanh-trinh-phu-huynh-kham-pha-va-ca-nhan-hoa.md
5. vault/04-Checkpoints/2026-12-03-plan-hanh-trinh-phu-huynh.md

Tôi gửi prompt này để yêu cầu triển khai bộ bàn giao trên. Ghi nhận sự xác nhận phạm vi này trước build; không bịa phê duyệt hay kết quả test ở thời điểm trước. Triển khai theo task, không chỉ trả lại một plan khác. Nếu repo đã thay đổi, khảo sát lại call-sites và điều chỉnh kỹ thuật tối thiểu nhưng giữ nguyên hành vi sản phẩm. Chỉ hỏi khi phát hiện mâu thuẫn lớn khiến không thể thực hiện đúng phạm vi; tự xử lý quyết định kỹ thuật thông thường.

MỤC TIÊU SẢN PHẨM
- Khách vãng lai và người đã đăng nhập nhưng chưa kích hoạt kế hoạch dùng 4 tab: Trang chủ / Học liệu / Hiểu con / Tài khoản.
- Trang chủ có minh họa/banner 2D, học liệu để bắt đầu, chủ đề và bài kiến thức có nội dung/nguồn thật. Không chặn bằng form hoặc popup ngay khi mở app.
- Học liệu mở cho khách: tìm kiếm, lọc, học nội dung, xem thẻ, làm quiz kiến thức tùy chọn, lưu bài và tiến trình trước khi hoàn thiện hồ sơ.
- Hai hành trình: phụ huynh đang tìm hiểu biểu hiện và phụ huynh đã đưa con đi đánh giá; có lựa chọn Chưa rõ. Đây là tự khai để điều chỉnh trải nghiệm, không phải chẩn đoán.
- Tab Hiểu con thu thập dần 5 nhóm: về bé, điều quan tâm, khả năng, mục tiêu, thời gian. Nhánh đã được đánh giá nhập trực tiếp thông tin có sẵn và chỉ bổ sung phần thiếu. Không OCR/upload giấy khám.
- Guest điền trước, đăng nhập demo sau. Chỉ có Demo A/B, dữ liệu cục bộ tách riêng; không tạo auth/backend/đăng ký thật hoặc tuyên bố đồng bộ đám mây.
- Lời mời bổ sung chỉ xét sau khi hoàn thành/đóng nội dung; tối đa 1 lần mỗi phiên, hoãn 72h khi đóng, không chen player/quiz/form/SOS/Góc con/modal.
- Có đủ dữ liệu thực và xác nhận từng nhóm mới cho xem lịch nháp. Có thể xem trước khi login. Lưu và bắt đầu yêu cầu tài khoản demo, xử lý bản nháp rõ ràng và xác nhận kế hoạch thành công.
- Kế hoạch mới gồm 4 tuần, xem được toàn bộ trước lưu, chỉ có task chưa qua trong giờ đã xác nhận và đúng các goal được chọn. Lịch lưu phải đúng danh sách đã review, không đổi engine hoặc sinh thêm bài ngầm. Thông tin khả năng được đưa thành ghi chú đồng hành, không bịa thuật toán điều trị.
- Sau kích hoạt chuyển sang Hôm nay / Học liệu / Lịch tập / Tiến bộ. Sửa hồ sơ không tự xóa/đổi lịch; cập nhật phải xem trước và xác nhận.

NHỮNG ĐIỂM DỄ LÀM SAI
- Code khảo sát ngày 2026-12-03 chưa có auth. Không giả định auth module từ tài liệu cũ vẫn tồn tại.
- onboardingState.completed hiện chỉ là nhập nhanh tên/năm sinh, không phải readiness. Xem bài, pass quiz, chọn đã đi khám, hoặc có default giờ không đủ để tạo lịch.
- Thư viện hiện có 22 bài, 7 nhóm. DemoVideoStage là minh họa SVG/TTS; ghi Bài minh họa, không giả có video chuyên gia thật.
- Không suy vấn đề của trẻ từ lịch sử xem/quiz và không fallback tự chọn communication/repetitive.
- Tách toàn bộ FamilyState theo guest/A/B, gồm logs/rewards/pending sessions. Mọi writer dùng coordinator/lock chung trong spec, không lồng lock; giữ IME, migration backup và concurrent reward semantics. Góc con trước activation dùng sandbox bộ nhớ, không ghi mẫu vào hồ sơ thật.
- Khi chuyển bản nháp: không merge hai hồ sơ, không tự ghi đè. Cần xử lý lỗi/crash trong ghi nhiều key và khôi phục nhất quán. Logout/account switch phải đóng UI dữ liệu cũ.
- Transfer journal prepared thì rollback, committed thì redo idempotent; reset guest bằng record trống để không làm sống lại legacy. Tiếp tục học mở lại bài chưa xong gần nhất từ đầu, metadata là lần mở thật.
- Giữ Góc con, SOS, parental gate, pause/resume, quick needs, lịch sử và phần thưởng. Không phục hồi teacher/specialist/ABC/grandparent/showcase cũ chỉ để sửa test.

QUY CHUẨN GIAO DIỆN
- Giữ phong cách 2D pastel và assets hiện có; không tự đổi sang dashboard doanh nghiệp hoặc giao diện nhiều chữ.
- Card có một minh họa, tiêu đề <=7 từ, mô tả <=12 từ; chi tiết mở khi chạm.
- Mobile-first 360px, safe-area cho nav, touch target >=44px, keyboard/focus, dialog Escape/trap/restore và prefers-reduced-motion. Không autoplay âm thanh hoặc carousel.

CÁCH LÀM
1. Chạy baseline và phân loại lỗi cũ theo Task 0. Bản baseline lúc bàn giao có 21 test lỗi ổn định; build riêng pass. Đây không phải kết quả hiện tại của bạn, hãy chạy lại.
2. Thực hiện Tasks 1–8 theo Red → Green → Refactor, viết test fail đúng hành vi trước code. Tuân thủ AC-01…AC-30 trong spec.
3. Dùng feature boundaries/public barrels; không deep-import feature khác, any, TODO/FIXME, console.log, stub hoặc nút giả. Không thêm dependency nếu không chứng minh cần thiết.
4. Sau mỗi pha lớn chạy npm run verify và checkpoint. Trên PowerShell máy này dùng npm.cmd run verify nếu npm.ps1 bị execution policy chặn; không thay policy máy.
5. Dùng research/test-runner/browser/reviewer khi phù hợp, tránh agent cùng sửa DemoShell. Supermemory chỉ sử dụng nếu thực sự có tool, không bịa đã lưu.
6. Test UI ở 360x800, 390x844, 768x1024, 1280x800, chụp các màn trong checklist plan. Kiểm tra cả lỗi storage, guest->account collision, logout/switch và refresh.

BÀN GIAO CUỐI
- Tóm tắt hành vi đã hoàn thiện và file thay đổi.
- Bằng chứng full verify và ảnh giao diện thực tế; phân biệt test đã chạy với chưa chạy.
- Cách chạy demo và hai luồng exploring/assessed từ guest tới kích hoạt.
- Xác nhận dữ liệu cũ và tách workspace đã được kiểm tra; nêu giới hạn frontend demo và các phần còn thiếu nếu có.
- Cập nhật story/spec/plan/checkpoint theo kết quả thật. Chỉ báo hoàn thành khi đáp ứng Definition of Done; không tự publish hoặc push trong yêu cầu triển khai local này.
```
