# Prompt Antigravity sửa chuyển động Ca 16 V5

Mở repo `demo-cau-vong` trong Antigravity và dán Prompt 1 để tạo skill rồi sửa đồng thời video và bộ tranh của bài đọc. Dùng Prompt 2 sau lần render đầu để rà hình và sửa các lỗi còn thấy được.

## Prompt 1 — Tạo skill và sửa đồng thời video với bài đọc

```text
Hãy tạo các skill Antigravity cấp dự án và triển khai bản chỉnh chuyển động cho Ca 16 V5 “Con thấy thế nào?”. Ưu tiên chuyển động tay chân có trọng lượng, khớp nối liền mạch và tư thế dễ hiểu cho trẻ. Giữ thiết kế hoạt hình 2D dịu mắt hiện có, nội dung tiếng Việt và nhịp kể của bản V5.

ĐỌC VÀ XÁC ĐỊNH BẢN GỐC
- Đọc AGENTS.md và các skill quy trình hiện có trong .agents/skills/. Khoanh phạm vi ở output/pdf/ca-16/v5/ và tài liệu, skill cần thiết cho công việc này.
- Mở video-ca-16-v5.mp4, bai-doc-v5.html và các ảnh trong assets/images/. Đọc remotion/README.md, remotion/package.json và các tệp AnRig.tsx, TeacherRig.tsx, VideoV4.tsx, BookStillsV5.tsx, timeline.ts, Root.tsx trong remotion/src/. Composition thực tế là ConThayTheNaoV5 dù một số tên tệp và symbol vẫn mang V4.
- Ghi khung hình và lỗi nhìn thấy trước khi sửa. Kiểm tra riêng các dấu hiệu trong mã là chân quay theo sóng sin, pha bước bị đặt về 0 khi dừng, rig đổi hình chân quanh seated = 0.5 và chế độ tay đổi ở các mốc bắt hoặc đặt bóng. Phân biệt điều quan sát được và nguyên nhân cần kiểm chứng.

TẠO VÀ DÙNG HAI SKILL
- Tạo hoặc cập nhật .agents/skills/natural-2d-character-motion/SKILL.md. Skill này áp dụng khi chỉnh nhân vật 2D đi, dừng, với tay, nắm, ngồi hoặc tương tác đạo cụ. Ghi cách chọn tư thế chính, thiết lập điểm neo ở khớp, giữ bàn chân trụ đứng yên trong hệ tọa độ sân khấu, chuyển trọng tâm và kiểm tra đường đi của bàn tay, bàn chân qua các khung hình liên tiếp.
- Tạo hoặc cập nhật .agents/skills/remotion-video-storybook-sync/SKILL.md. Skill này áp dụng khi video và sách tranh dùng chung nhân vật. Ghi cách chọn khung hình đúng hành động, dùng chung rig và trạng thái cảnh, xuất lại ảnh từ Remotion, kiểm tra đường dẫn HTML, chế độ ngoại tuyến và xem đối chiếu MP4 với tranh trước khi giao cùng nhau.
- Dùng đúng cấu trúc skill hiện có trong repo. Mỗi SKILL.md có frontmatter name và description, điều kiện áp dụng, quy trình và tiêu chí kiểm tra. Giữ hướng dẫn tái sử dụng cho các ca khác, đưa mốc khung riêng của Ca 16 vào tài liệu triển khai. Đọc lại và áp dụng cả hai skill trong chính phiên này.

SỬA CHUYỂN ĐỘNG THEO CẢNH
- Bắt và ôm bóng, khoảng f34, rồi bước về phía cô, f38 qua cảnh cắt f106. Bàn tay đón bóng đúng điểm chạm, khuỷu gập nhẹ để đỡ lực, hai tay đưa bóng về ngực theo một quỹ đạo liên tục. Khi ôm bóng, cho vai và khuỷu nương theo bước chân ở biên độ nhỏ. Cổ tay tiếp xúc bóng ổn định và bóng giữ đúng vị trí tương đối với hai tay. Bước cuối ngắn dần, thân cân bằng trên chân trụ rồi mới đứng yên.
- Cô quay sang hỏi ở f88–161 và mời An đến ghế quanh f318–358. Ánh mắt và thân dẫn hướng, vai rồi khuỷu rồi cổ tay nối tiếp khi chỉ ghế. Bàn tay thả mềm, có khoảng giữ ngắn để người xem đọc được hướng chỉ, rồi hạ tay có kiểm soát. Khi An nhìn xuống bóng và nói hơi mệt, diễn bằng trọng lượng vai và tư thế giữ bóng, với biên độ nhỏ.
- Hai nhân vật đi đến ghế ở f358–414. Xác định chân trụ, chuyển trọng lượng, chân vung và điểm đặt chân theo quãng di chuyển. Giữ điểm tiếp xúc của chân trụ cố định trên nền, cho bàn chân nhấc và tiếp đất có thứ tự, hông và gối gập vừa đủ. Cho An và cô độ dài bước và nhịp riêng. Tay rảnh của cô đung đưa nhẹ, còn tay An tiếp tục đỡ bóng. Khi giảm tốc, cho bàn chân và thân dừng liên tục qua điểm cắt.
- Ngồi xuống và đặt bóng ở f414–452. Đặt chân ổn định, gập hông và gối, hạ trọng tâm xuống đúng mặt ghế rồi thả vai. Giữ tay, chân và bóng có thứ tự trước sau phù hợp với mặt ghế và cơ thể. Bàn tay giữ bóng tới khi bóng chạm sàn, mở tay và thu tay sau khi thả. Tư thế ngồi phải đọc được góc gập gối và sự tiếp xúc với ghế, với bàn chân theo chiều cao thật của từng nhân vật trong thiết kế.
- Dùng mốc trên để rà bản gốc. Tinh chỉnh mốc động tác và tiếng bước/chạm bóng khi cần đồng bộ, giữ câu thoại, phụ đề, thời lượng 22 giây và các mốc thẻ cảm xúc chính. Ưu tiên chỉnh điểm neo, tư thế và điểm tiếp xúc trong rig SVG hiện có. Duy trì chiều dài tay chân, hình bao rõ và kích thước nhân vật. Giữ chuyển động nhẹ, đều và dễ theo dõi.

CẬP NHẬT BÀI ĐỌC CÙNG LẦN RENDER
- Dùng BookStillsV5.tsx và các Still đã đăng ký trong Root.tsx để xuất lại cả 8 JPEG ở 1280×720. Với 5 trang truyện, lấy tư thế từ AnimatedWorldV4 sau khi sửa rig. Rà lại các frame gốc 58, 136, 208, 286, 476 và dịch mốc lấy ảnh nếu một mốc rơi vào tư thế chuyển tiếp khó đọc. Ưu tiên trang 1 có chân trụ rõ, trang 2 đọc được động tác hỏi và trang 5 có hông tựa ghế, đầu gối cùng vị trí bóng hợp lý.
- Rà ba ảnh thực hành. Giữ bố cục bóng và ghế của bước “Đến lượt con”. Ở bước về nhà, chọn khoảnh khắc bước của An có chân trụ rõ và chỉnh tiếp điểm tay, cổ tay, tư thế đứng của mẹ nếu cần. Dùng chung thiết kế và rig của An ở video và bài đọc.
- Giữ sách tranh ở dạng ảnh tĩnh. Giữ 5 trang truyện, 3 bước thực hành, âm thanh tiếng Việt nhúng, các lựa chọn và chế độ giảm chuyển động. Kiểm tra trực tiếp bai-doc-v5.html ở chế độ ngoại tuyến. Cập nhật HTML khi việc sửa ảnh cần đổi đường dẫn, mô tả hoặc cách hiển thị. Nếu giữ tên ảnh hiện tại, thay đúng các JPEG mà HTML đang tải.

TRIỂN KHAI VÀ BÀN GIAO
- Thực hiện Story → Spec → Plan → TDD theo AGENTS.md, ghi checkpoint và chạy npm run verify ở các mốc repo yêu cầu. Dùng các test hồi quy hữu ích cho điểm tiếp xúc, chiều dài chi và tính liên tục ở mốc đi–dừng, đứng–ngồi, giữ–thả bóng.
- Kiểm tra lại lint đầu phiên. Khi soạn prompt, npm run verify đã dừng vì StoryIconV4 và StageSnapshot chưa được dùng trong BookStillsV5.tsx. Nếu lỗi còn, xử lý cùng lượt cập nhật Still và chạy lại harness.
- Tạo một đoạn render thử cho bắt bóng–bước đi và một đoạn cho đến ghế–ngồi–đặt bóng. Xem ở tốc độ thường rồi rà từng khung. So sánh trước/sau bằng cùng góc máy và cùng hành động. Sau khi đạt, render MP4 hoàn chỉnh và toàn bộ ảnh từ cùng phiên bản mã. Dùng cấu hình của package Remotion hiện có (1920×1080, 30 fps, 660 frame cho MP4) và kiểm tra lệnh xuất Still bằng CLI của package. Giữ một bản đầu ra gốc để đối chiếu cho tới khi bản mới đạt.
- Giao cùng nhau video-ca-16-v5.mp4, bai-doc-v5.html với bộ assets/images/ mới, mã nguồn Remotion và hai skill. Mở lại MP4 và HTML từ thư mục bàn giao, xác nhận đúng ảnh mới, rồi liệt kê đường dẫn, những mốc đã xem và kết quả thực tế của từng bước kiểm tra.
```

## Prompt 2 — Rà chuyển động sau khi render và sửa vòng cuối

```text
Hãy dùng hai skill natural-2d-character-motion và remotion-video-storybook-sync để rà bản Ca 16 V5 vừa render. Xem MP4 ở tốc độ thường và tua từng khung quanh f34, f106, f318, f358, f414–430 và f432–452 theo timeline hiện tại. Mở bai-doc-v5.html cùng bộ ảnh tại output/pdf/ca-16/v5/ trong cùng phiên rà soát.

1. Rà chân trụ bị trượt, gối hoặc khuỷu đổi góc đột ngột, chi tách khỏi thân, tay xuyên bóng, bóng nhảy vị trí khi đổi trạng thái, hông lơ lửng hoặc xuyên ghế. Đối chiếu thời điểm tiếng bước và tiếng chạm bóng với hình. Rà khung liền trước và sau mỗi mốc để bắt lỗi tư thế bị giật.
2. Đối chiếu 5 ảnh truyện với cảnh tương ứng. Kiểm tra kỹ trang An ôm bóng đi, trang cô hỏi, trang ngồi nghỉ và ảnh thực hành về nhà. Tư thế phải dễ đọc ở kích thước điện thoại và hành động trùng với lời kể. Mở bài đọc ngoại tuyến, kiểm tra 8 ảnh, tiến/lùi trang, nghe lại, các nhánh thực hành và nút Giảm chuyển động.
3. Với mỗi lỗi thực sự nhìn thấy, ghi tên cảnh, frame hoặc tên ảnh, nguyên nhân và tệp đã sửa. Sửa tại rig, timeline hoặc composition Still phù hợp. Render lại video và các ảnh bị ảnh hưởng theo cùng mã nguồn, rồi kiểm tra lại những cảnh giáp ranh và bản HTML đã bàn giao. Trả kết quả theo từng lỗi kèm ảnh trước/sau hoặc mốc thời gian có thể mở lại. Nêu rõ hạng mục còn thiếu bằng chứng nếu công cụ xem hoặc render gặp lỗi.
```
