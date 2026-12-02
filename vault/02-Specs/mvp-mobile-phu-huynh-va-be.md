# Spec: MVP mobile đồng hành phụ huynh và bé

- **Trạng thái**: Approved — người dùng đã yêu cầu triển khai plan, sau đó chuyển người thực hiện sang Antigravity; chưa triển khai code.
- **Ngày tạo**: 2026-12-01
- **Phạm vi**: Thiết kế lại trải nghiệm mobile của demo hiện có; nhiều độ tuổi, điều chỉnh theo khả năng từng bé.

## 1. Mục tiêu & Ngữ cảnh

Giúp phụ huynh quan sát dấu hiệu, theo dõi các vấn đề chức năng và sinh hoạt liên quan đến lâm sàng, chọn hoạt động phù hợp và đánh giá thay đổi qua thực hành. Góc con giữ bài học phù hợp, tương tác với bố mẹ, cộng sao và đổi giải trí như luồng cũ.

Chuỗi giá trị bắt buộc: **Thông tin ban đầu → Đánh giá dấu hiệu/khả năng → Mục tiêu → Học liệu tương ứng → Lịch can thiệp/thực hành → Buổi tập → Ghi nhận → Tiến bộ → Đánh giá lại**.

### Yêu cầu đã xác nhận với người dùng

- Mobile dễ sử dụng cho người mới, phụ huynh quay lại và trẻ ở nhiều độ tuổi.
- Giữ đánh giá ban đầu, học liệu và lịch tập tương ứng với dấu hiệu, khả năng của con.
- Giữ đánh giá sau buổi, phần trăm kết quả có căn cứ và so sánh thay đổi.
- Giữ phát hiện/ghi nhận hành vi và theo dõi các vấn đề gia đình quan tâm.
- Giữ Góc con với bài học phù hợp, hoạt động tương tác cùng bố mẹ, sao và đổi giải trí.
- Bỏ đăng nhập/đăng ký, phần Hiểu con, nhật ký ABC và chức năng chuyên gia.

### Các quyết định thiết kế do agent đề xuất

- Một bộ dữ liệu của bé trên trình duyệt/thiết bị; chưa có tài khoản hay đồng bộ thiết bị.
- Phát hiện dấu hiệu từ câu trả lời và quan sát do phụ huynh ghi, kết hợp sự kiện thực hành mà app đo được. Chưa dùng camera, micro hoặc AI để tự nhận diện hành vi.
- Điều hướng phụ huynh gồm Hôm nay / Học liệu / Lịch tập / Tiến bộ. Đánh giá là luồng thiết lập đầu tiên, có điểm vào Đánh giá lại trong Tiến bộ.
- Dùng buổi quan sát đầu tiên có dữ liệu phù hợp làm mốc so sánh tạm cho từng mục tiêu. Đây là mốc buổi đầu của sản phẩm, không phải chuẩn đánh giá lâm sàng.
- Không kết luận hiệu quả điều trị hoặc mức độ tự kỷ bằng dữ liệu chơi/tập; không tạo một điểm phát triển tổng thể bằng cách gộp các kỹ năng khác nhau.

### Các hướng đã cân nhắc

| Hướng                                 | Đánh đổi                                                       | Kết luận thiết kế                                    |
| ------------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------- |
| Thư viện nội dung làm trung tâm       | Nhiều lựa chọn, phụ huynh tự tìm bài và tự nối với mục tiêu    | Không đáp ứng đủ theo dõi liên tục                   |
| Dashboard số liệu làm trung tâm       | Dễ xem tổng quan nhưng người mới khó biết bắt đầu              | Dùng trong Tiến bộ, không làm màn mặc định           |
| Hành trình hằng ngày nối với đánh giá | Đưa dấu hiệu tới bài phù hợp, lịch và kết quả; vẫn giữ Góc con | Hướng đề xuất sau các yêu cầu bổ sung của người dùng |

## 2. Yêu cầu chức năng

### 2.1. Người mới và đánh giá ban đầu

- Mở app không có màn đăng nhập. Thu tên gọi, tháng/năm sinh, người đồng hành và khung giờ thuận tiện bằng các màn ngắn có lưu nháp.
- Đánh giá bằng các mô tả quan sát được: cách bày tỏ nhu cầu, hiểu hướng dẫn, sinh hoạt, tương tác/chơi, điều hòa và những khó khăn gia đình đang gặp. Không gán mức độ bệnh từ bảng hỏi tự xây.
- Cho phép Chưa biết / Chưa quan sát; không mặc định câu trả lời tích cực hoặc thành công.
- Các lĩnh vực hiện có được giữ để tổ chức nội dung: giao tiếp/tương tác, chuyển hoạt động/thói quen, giác quan, ăn uống/tiêu hóa, cảm xúc/giấc ngủ. Nội dung câu hỏi cần được rà soát chuyên môn trước khi phát hành thực tế.
- Kết quả giải thích dấu hiệu nào dẫn đến mục tiêu nào và học liệu nào. Phụ huynh chọn ưu tiên, không bị buộc tập tất cả lĩnh vực.
- Khả năng giao tiếp, sử dụng hình ảnh và mức cần bố mẹ đồng hành được hỏi trong đánh giá và sửa được trong Đánh giá lại; không tạo trang Hiểu con mới dưới tên khác.
- Giữ lịch sử đánh giá và mục tiêu khi đánh giá lại; chỉ cập nhật lịch tương lai sau khi phụ huynh xem đề xuất và áp dụng.

### 2.2. Học liệu và lịch tương ứng

- Mỗi mục tiêu có dấu hiệu nguồn, mô tả hành động cần quan sát, tiêu chí đạt yêu cầu, cách đo, điều kiện/hỗ trợ thông thường và danh sách hoạt động liên quan.
- Học liệu ưu tiên nội dung phù hợp, giải thích Vì sao gợi ý bài này; vẫn cho tìm và xem thêm bài trong phạm vi khả năng đã chọn.
- Bài tập gồm mục tiêu, chuẩn bị, hướng dẫn ngắn, hình/video nếu có và cách bố mẹ ghi nhận. Nội dung minh họa phải được ghi đúng là minh họa.
- Đề xuất lịch từ mục tiêu và bài đã chọn. Phụ huynh xem trước, sửa ngày/buổi và thời lượng rồi áp dụng. Không tự thay phác đồ từ một điểm số.
- Lịch mobile mặc định có dải chọn ngày và danh sách theo buổi. Thêm/đổi/xóa bằng nút, không phụ thuộc kéo thả hoặc bảng bảy cột.
- Bài trên lịch mở đúng hướng dẫn và đúng phiên thực hành. Hoạt động ngoài màn hình vẫn được hướng dẫn và ghi nhận.

### 2.3. Người quay lại và ghi nhận hành vi

- Mặc định vào Hôm nay: ưu tiên buổi đang dở, bài tiếp theo, buổi chờ phụ huynh xác nhận, ghi nhận nhanh và lối vào Góc con.
- Ghi nhận dấu hiệu/hành vi là thao tác ngắn: điều quan sát được, thời điểm, số lần hoặc thời lượng khi phù hợp, ảnh hưởng đến sinh hoạt nếu phụ huynh muốn ghi.
- Cho phân biệt Có quan sát / Đã quan sát nhưng không xuất hiện / Chưa quan sát. Không có dữ liệu không đồng nghĩa không có hành vi.
- Không có trang hoặc biểu mẫu ABC, không bắt ghi tiền đề/hành vi/hậu quả. Quan sát được gắn vào ngày hoặc buổi tập, có thể xem trong Tiến bộ.
- App hiển thị dữ kiện như Đã ghi nhận ở 3 ngày, có đường dẫn tới các bản ghi. Số lần thô phải đi cùng phạm vi/thời gian quan sát; không suy ra hành vi tăng chỉ vì phụ huynh ghi nhiều hơn.
- Thông tin đáng chú ý chỉ mô tả quan sát và bối cảnh; không tự suy ra nguyên nhân, bệnh hoặc chỉ định can thiệp từ một dấu hiệu. Các dấu hiệu sức khỏe không tự chuyển thành bài luyện thay cho đánh giá y tế.

### 2.4. Kết quả và thay đổi sau mỗi buổi

- Có hai cách đo cho kỹ năng: theo cơ hội/lượt thực hành hoặc theo các bước cụ thể. Mỗi bài phải định nghĩa đơn vị trước khi tính phần trăm.
- Mỗi lượt/bước ghi kết quả và mức hỗ trợ: tự thực hiện đạt tiêu chí, đạt khi có gợi ý/hỗ trợ đã mô tả, chưa đạt. Ghi rõ hỗ trợ; bố mẹ làm thay không tính là con đạt.
- Công cụ giao tiếp hoặc hỗ trợ thường dùng được định nghĩa trong điều kiện của mục tiêu; con tự sử dụng công cụ đó vẫn có thể được tính độc lập trong điều kiện ấy.
- Với N đơn vị đã thực sự có cơ hội và được ghi nhận: tỷ lệ tự thực hiện = I/N × 100%; tỷ lệ đạt gồm hỗ trợ = (I + S)/N × 100%.
- Lượt đã thử nhưng chưa đạt vẫn nằm trong mẫu số. Lượt chưa có cơ hội/chưa quan sát không được tính như thất bại và được ghi riêng để tránh che mất dữ liệu thiếu.
- Dừng sớm giữ các lượt đã ghi và gắn trạng thái dữ liệu một phần; không suy diễn phần còn lại. N = 0 hiển thị Chưa đủ dữ liệu, không hiển thị 0%.
- Ví dụ minh họa: 6 lần tự làm, 3 lần đạt khi gợi ý, 1 lần chưa đạt trên 10 lượt → tự làm 60%, đạt gồm hỗ trợ 90%.
- So sánh với buổi trước và mốc buổi đầu chỉ khi cùng mục tiêu, đơn vị, tiêu chí, độ khó và điều kiện hỗ trợ thông thường. Hiển thị số đếm, mẫu số, nguồn ghi và số điểm phần trăm thay đổi.
- Đổi độ khó/tiêu chí tạo một phiên bản đo mới; giữ dữ liệu cũ, ghi rõ không so trực tiếp. Không tự tạo lời nhận xét Con tiến bộ sau mọi buổi.
- Dữ liệu trên màn hình chỉ tự ghi được các sự kiện app trực tiếp quan sát. Kết quả ngoài đời và mức bố mẹ hỗ trợ cần phụ huynh xác nhận.

### 2.5. Tiến bộ

- Tách ba nhóm: duy trì lịch tập, kết quả từng mục tiêu, dấu hiệu/hành vi đã ghi nhận. Sao và lượt chơi giải trí không thay cho kết quả kỹ năng.
- Với cùng một phiên bản mục tiêu, tổng hợp giai đoạn bằng tổng số đơn vị tự làm / tổng số đơn vị được ghi nhận phù hợp. Không lấy trung bình đơn giản của phần trăm buổi có mẫu số khác nhau; không gộp mục tiêu khác đơn vị.
- Hiển thị biểu đồ các buổi theo ngày thực hành, mốc buổi đầu, mức hỗ trợ, số buổi/lượt làm căn cứ và các thay đổi bối cảnh.
- Mốc buổi đầu có nhãn tạm thời và cỡ dữ liệu rõ ràng. Chưa có mốc hoặc chưa có lần so sánh thì chỉ hiển thị kết quả hiện có; không đặt ngưỡng thành thạo lâm sàng tự xây.
- Nhận xét chỉ nêu thay đổi quan sát có số liệu, không kết luận bền vững từ một buổi hoặc suy ra do app gây ra. Theo dõi áp dụng ngoài bài tập bằng ghi nhận riêng có bối cảnh.
- Phụ huynh sửa được bản ghi; số liệu cập nhật theo bản ghi đã sửa, không cộng trùng buổi xác nhận muộn.

### 2.6. Góc của con, tương tác và sao

- Dùng cùng mục tiêu, học liệu và lịch với phụ huynh. Bài trong lịch được ưu tiên; Chọn bài khác mở danh sách phù hợp thay vì toàn bộ danh mục trên màn chính.
- Màn đầu gọn: Bài bây giờ / Tiếp theo / Chọn bài khác / Sao và đổi giải trí; giữ truy cập nhu cầu và nghỉ dễ tìm.
- Chữ, hình, số lựa chọn và nhịp hướng dẫn điều chỉnh theo khả năng đã đánh giá. Hình minh họa cần phù hợp độ tuổi; không biến thành nhiều app riêng.
- Giữ các bài tương tác cùng bố mẹ, hoạt động ngoài màn hình, trò tự chơi phù hợp, tạm dừng và tiếp tục.
- Kết thúc bài cần bố mẹ ghi nhận sẽ vào hàng chờ; trẻ được trở lại Góc con. Bố mẹ xác nhận sau từ Hôm nay.
- Giữ quy tắc sao hiện hành: buổi đủ điều kiện cộng một lần sau xác nhận; trò tự chơi cộng theo lượt đúng như hiện có; không trừ sao như hình phạt. Không dùng tỷ lệ tự làm cao làm điều kiện duy nhất để được khích lệ.
- Giữ đổi sao lấy thời gian giải trí, cấu hình của phụ huynh và báo trước hết giờ. Không cộng trùng khi xác nhận lại/tải lại; không đổi nếu không đủ sao.
- Lối về khu phụ huynh có thao tác bảo vệ người lớn nhẹ như cơ chế hiện có; không yêu cầu tài khoản.

### 2.7. Nguyên tắc giao diện mobile

- Một hành động chính rõ trên từng màn; thông tin chi tiết mở khi cần. Phụ huynh và trẻ có ngôn ngữ, độ dày thông tin khác nhau.
- Không cuộn ngang toàn trang; nút lớn, nhãn rõ, tương phản đủ đọc, không dùng màu làm tín hiệu duy nhất; không để thanh cố định che nút.
- Không tự phát âm thanh hoặc hiệu ứng kéo dài; giữ điều khiển âm thanh, nghỉ và tiếp tục. Trạng thái được lưu để quay lại đúng việc đang làm.
- Truy cập đánh giá lại, dữ liệu đã ghi và chỉnh thiết lập qua các điểm vào rõ trong luồng chính; không tái tạo bảng công cụ demo dày đặc.

## 3. Tiêu chí nghiệm thu / TDD Cases

- [ ] Given người mới, When mở app, Then vào thiết lập/đánh giá, không có đăng nhập, Hiểu con hoặc ABC.
- [ ] Given đánh giá lưu nháp, When tải lại, Then tiếp tục đúng tiến trình, không mất câu trả lời và không điền sẵn kết quả thành công.
- [ ] Given một dấu hiệu và khả năng đã chọn, When xem kết quả, Then mục tiêu và học liệu có liên kết giải thích được; không đề xuất bài không nằm trong ánh xạ đã biên tập.
- [ ] Given mục tiêu/học liệu, When áp dụng lịch đề xuất đã sửa, Then lịch phụ huynh và bài ưu tiên ở Góc con thống nhất.
- [ ] Given phụ huynh quay lại, When mở app, Then Hôm nay ưu tiên buổi dở và buổi chờ ghi nhận thay vì bắt đánh giá lại.
- [ ] Given 6 tự làm, 3 đạt có hỗ trợ, 1 chưa đạt, When lưu 10 lượt, Then hiển thị 60% và 90% với nhãn đúng.
- [ ] Given chưa có quan sát hoặc dừng sớm, When xem kết quả, Then không tự lấp dữ liệu thiếu, không chia cho 0 và hiển thị phạm vi dữ liệu.
- [ ] Given hai buổi cùng điều kiện có 4/10 và 6/10 tự làm, When so sánh, Then hiển thị tăng 20 điểm phần trăm, không kết luận cải thiện bệnh.
- [ ] Given buổi 1 có 1/2 và buổi 2 có 9/10 tự làm cùng mục tiêu, When tổng hợp, Then kết quả là 10/12, không phải trung bình 50% và 90%.
- [ ] Given thay độ khó/tiêu chí, When xem tiến bộ, Then tách phiên bản đo và giữ lịch sử; không so trực tiếp như cùng bài.
- [ ] Given chưa có mốc quan sát, When xem Tiến bộ, Then thông báo thiếu mốc và vẫn xem được các kết quả đã có.
- [ ] Given phụ huynh ghi dấu hiệu ở nhiều ngày, When xem tổng hợp, Then thấy số ngày và bản ghi nguồn; ngày chưa ghi không tính là không xuất hiện.
- [ ] Given đánh giá lại, When chưa áp dụng lịch mới, Then lịch tương lai hiện tại chưa đổi và lịch sử kết quả còn nguyên.
- [ ] Given trẻ kết thúc bài cần xác nhận, When trở về Góc con, Then hàng chờ xuất hiện ở Hôm nay, không bắt trẻ điền form bố mẹ.
- [ ] Given một buổi đã xác nhận, When xác nhận lại/tải lại/sửa ghi nhận, Then không cộng trùng sao hoặc nhân đôi kết quả.
- [ ] Given có đủ sao, When đổi giải trí và dùng hết giờ, Then giữ luồng trừ sao đổi thưởng, báo trước hết giờ và kết thúc lượt như quy tắc hiện hành.
- [ ] Given màn hình mobile, When đi hết luồng thiết lập → đánh giá → học liệu → lịch → tập → ghi nhận → tiến bộ, Then không cần desktop, kéo thả hoặc cuộn ngang toàn trang.

## 4. Thiết kế kỹ thuật & Ranh giới

- Tận dụng các feature assessment, solutions, roadmap, activities, progress, rewards, kid-games và now-next hiện có; ưu tiên thay tổ chức trải nghiệm thay vì viết lại toàn bộ engine thực hành.
- Feature demo-shell hiện điều phối luồng/state; kế hoạch triển khai cần tách điều phối theo trách nhiệm mà không deep-import nội bộ feature khác. Chi tiết phân tách và ADR nếu đổi kiến trúc sẽ được quyết định trong pha plan.
- Bổ sung mô hình mục tiêu, ánh xạ dấu hiệu-học liệu, phiên bản phép đo, kết quả từng đơn vị, mốc quan sát, nguồn ghi nhận và quan sát hành vi. Định nghĩa chi tiết TypeScript để pha plan quyết định.
- Lưu cục bộ có phiên bản và migration; dữ liệu cũ thiếu mẫu số hoặc tiêu chí không được suy thành phần trăm kỹ năng. Giữ nhật ký buổi tập cũ dưới dạng lịch sử nếu còn phù hợp.
- Dữ liệu Hiểu con và ABC cũ không được tự chuyển thành kết luận hoặc đưa trở lại giao diện. Chính sách giữ/xóa các trường cũ cần được ghi rõ trong kế hoạch migration trước khi triển khai; không xóa dữ liệu gia đình như một tác dụng phụ của đổi giao diện.
- Không thêm backend, tài khoản, dashboard chuyên gia, gọi chuyên gia hoặc phân tích video. Nội dung cảnh báo sức khỏe cần được thẩm định; bỏ vai trò chuyên gia không có nghĩa bỏ thông tin an toàn trong học liệu.
- Các quyết định flow, giao diện, dữ liệu và thứ tự triển khai đã được bổ sung trong [plan áp dụng](../05-Plans/plan-mvp-mobile-phu-huynh-va-be.md). Nội dung chuyên môn không được coi là đã thẩm định bởi tài liệu này.

## 5. Các lựa chọn đã chốt trong pha plan

- Đánh giá bằng quan sát thực tế thuộc 5 nhóm dấu hiệu hiện có, không tích hợp thang chẩn đoán chuẩn hóa trong bản này.
- Bố mẹ ghi nhanh sau buổi bằng số lượt tự làm / đạt có hỗ trợ / chưa đạt; bài sinh hoạt giữ cách ghi từng bước. Không yêu cầu bấm ghi liên tục từng lượt.
- Bổ sung bài tương tác trên màn hình cho nhóm còn thiếu, không chỉ bổ sung hướng dẫn thực hành ngoài đời.
- Giữ 16 hoạt động tương tác và 10 trò tự chơi hiện có; thêm ba bài: Con chọn cách nghỉ, Trong bữa ăn con muốn nói gì, Chuẩn bị đi ngủ. Nội dung và phạm vi đo xem plan.
- Lịch khởi đầu 7 ngày, luân phiên 1–2 mục tiêu đã chọn, mặc định tối đa một bài/ngày; bố mẹ sửa và áp dụng trước khi dùng. Đây là mặc định tổ chức lịch, không phải liều can thiệp.
- Khôi phục chế độ dùng gần nhất; trong chế độ phụ huynh mở Hôm nay. Cho tiếp tục buổi dang dở, không tự bắt đầu bài.
- Một bộ dữ liệu bé trên thiết bị, không backend, không tài khoản. Khi migration giữ dữ liệu gia đình và phần thưởng; các trường Hiểu con/ABC cũ chỉ còn trong bản sao trước migration.
- Đánh giá lại chỉ thay lịch tương lai chưa bắt đầu sau khi bố mẹ xem và áp dụng; giữ lịch sử, buổi dở và hàng chờ.
- Bản mobile dùng một cột, nút phụ huynh tối thiểu 48 px, nút của bé tối thiểu 64 px, chữ nội dung từ 16 px; xanh dịu cho thao tác, vàng cho sao.
- Plan đã được người dùng chấp thuận bằng yêu cầu “Please implement the plan.” Người dùng sau đó yêu cầu chuyển giao Antigravity thực hiện; không phải yêu cầu thay đổi hoặc làm lại thiết kế.

## 6. Tham chiếu

- Đặc tả cũ: [Luồng demo](./asd-companion-demo-flow.md), [Tiến bộ theo nhật ký](./tien-do-dong-theo-nhat-ky.md), [Tách Góc bố mẹ và Góc con](./tach-goc-bo-me-va-goc-con.md).
- [AFIRM Task Analysis](https://files.eric.ed.gov/fulltext/ED595409.pdf): ghi nhận theo bước, ngày và mức hỗ trợ.
- [IRIS Implementation and Progress Monitoring](https://iris.peabody.vanderbilt.edu/module/bip-sec/cresource/q2/p08/): hành vi cần quan sát/đo được và có dữ liệu điểm xuất phát.
- [NICE CG170](https://www.nice.org.uk/guidance/cg170/chapter/recommendations): xem xét nhu cầu giao tiếp, yếu tố thể chất và môi trường khi đánh giá hành vi; dữ liệu app không thay thế đánh giá chuyên môn.
