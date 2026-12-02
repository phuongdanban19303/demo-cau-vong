import type { LearningMaterial } from '../types/solution.types';

export const LEARNING_MATERIALS: LearningMaterial[] = [
  {
    id: 'sol-comm-1',
    problemId: 'communication',
    title: 'Kỹ thuật "3 lần vui – 1 lần gợi ý" & Khoảng dừng 3s',
    methodTag: 'NDBIs / ESDM',
    durationLabel: '10 phút/ngày',
    summary: 'Kích hoạt giao tiếp mắt và chú ý chung qua trò chơi mặt-đối-mặt.',
    video: {
      title: 'Thổi bong bóng & chờ trẻ nhìn mắt',
      duration: '02:15',
      keyTakeaway: 'Giữ đồ chơi ngang tầm mắt mình và đợi đủ 3 giây trước khi nhắc.',
      chapters: [
        { time: '00:00', label: 'Chuẩn bị không gian 1-1' },
        { time: '00:40', label: '3 lượt chơi tạo hứng thú' },
        { time: '01:25', label: 'Khoảng dừng 3 giây chờ ánh mắt' },
      ],
    },
    steps: [
      'Ngồi ngang tầm mắt trẻ, tắt TV/điện thoại.',
      'Chơi luân phiên 3 lượt vui (lăn bóng, thổi bong bóng).',
      'Lượt thứ 4 đưa đồ chơi lên gần mắt mình và đợi 3 giây.',
      'Thưởng ngay khi trẻ liếc nhìn hoặc phát âm.',
    ],
    doList: [
      'Ngồi ngang tầm mắt con',
      'Khen ngay lập tức khi có ánh mắt',
      'Giữ giọng vui, ngắn gọn',
    ],
    dontList: ['Không hỏi dồn dập "Cái gì đây?"', 'Không ép xoay mặt con bằng tay'],
    visualCards: [
      { title: 'Nhìn mắt mẹ', cue: 'Ánh mắt = Kết nối' },
      { title: 'Con muốn nữa', cue: 'Chạm thẻ / chỉ tay' },
      { title: 'Đợi 3 giây', cue: 'Trao cơ hội tự nói' },
    ],
  },
  {
    id: 'sol-comm-2',
    problemId: 'communication',
    title: 'Bảng Quick-AAC / PECS cấp độ 1–2 (Chỉ tay & Đổi thẻ)',
    methodTag: 'SLP / PECS',
    durationLabel: '15 phút/ngày',
    summary: 'Thay thế việc kéo tay người lớn bằng cử chỉ chỉ tay hoặc đưa thẻ hình.',
    video: {
      title: 'Hướng dẫn dạy trẻ đưa thẻ đổi món yêu thích',
      duration: '02:30',
      keyTakeaway: 'Đặt món trẻ thích trong hộp trong suốt để tạo động lực giao tiếp.',
      chapters: [
        { time: '00:00', label: 'Chọn 2 món con mê nhất' },
        { time: '00:55', label: 'Cách cầm tay hướng dẫn trao thẻ' },
        { time: '01:45', label: 'Giảm dần hỗ trợ thể chất' },
      ],
    },
    steps: [
      'Chọn 2 món đồ chơi/bánh con thích nhất và in 2 thẻ ảnh thật.',
      'Đặt đồ ngoài tầm với một chút, đặt thẻ trước mặt trẻ.',
      'Khi trẻ với tay, nhẹ nhàng giúp trẻ cầm thẻ đặt vào tay bạn.',
      'Đưa ngay món đồ và gọi rõ tên từ khóa (VD: "Bánh!").',
    ],
    doList: ['Dùng ảnh chụp đồ vật thật', 'Đáp ứng ngay trong 1 giây'],
    dontList: ['Không giấu mất đồ quá lâu gây cáu gắt', 'Không dùng quá 3 thẻ lúc đầu'],
    visualCards: [
      { title: 'Chọn 1 trong 2', cue: 'Giơ 2 tay hai món' },
      { title: 'Lấy thẻ đưa mẹ', cue: 'Đổi lấy món thích' },
    ],
  },
  {
    id: 'sol-comm-3',
    problemId: 'communication',
    title: 'Đọc sách tranh tương tác & Gọi tên quay đầu',
    methodTag: 'Giao tiếp tự nhiên',
    durationLabel: '10 phút/ngày',
    summary: 'Tăng phản xạ quay đầu khi nghe gọi tên và bắt chước âm thanh.',
    video: {
      title: 'Cách gọi tên 1 lần + chạm vai nhẹ kết nối',
      duration: '01:55',
      keyTakeaway: 'Không lặp tên con quá 2 lần liên tiếp khiến trẻ bị nhờn âm thanh.',
      chapters: [
        { time: '00:00', label: 'Sai lầm khi gọi tên liên tục' },
        { time: '00:50', label: 'Chạm vai nhẹ & thưởng ánh mắt' },
      ],
    },
    steps: [
      'Gọi tên con rõ ràng 1 lần khi khoảng cách dưới 1.5m.',
      'Nếu chưa quay lại, chạm nhẹ vào vai và đưa món đồ ưa thích vào tầm nhìn.',
      'Khi đọc sách, chỉ vào tranh và chừa 2 giây cho con bật âm.',
    ],
    doList: ['Gọi tên gắn với niềm vui', 'Bắt chước lại âm thanh của trẻ'],
    dontList: ['Không gọi tên chỉ để răn đe/la mắng'],
    visualCards: [
      { title: 'Nghe tên -> Quay đầu', cue: 'Phản xạ tích cực' },
      { title: 'Chỉ tranh con vật', cue: 'Âm thanh vui nhộn' },
    ],
  },
  {
    id: 'sol-rep-1',
    problemId: 'repetitive',
    title: 'Dải lịch trình trực quan TEACCH (3 thẻ Sáng–Chiều–Tối)',
    methodTag: 'TEACCH',
    durationLabel: '5 phút thiết lập',
    summary: 'Giúp trẻ nhìn thấy trước lịch trình để giảm lo âu khi đổi hoạt động.',
    video: {
      title: 'Thiết lập bảng thẻ việc hiện tại → việc tiếp theo',
      duration: '02:05',
      keyTakeaway: 'Trẻ tự kỷ xử lý hình ảnh nhanh gấp nhiều lần lời nói.',
      chapters: [
        { time: '00:00', label: 'In & dán thẻ ảnh thật' },
        { time: '01:00', label: 'Thao tác bỏ thẻ vào hộp Đã xong' },
      ],
    },
    steps: [
      'Xếp 3 thẻ theo chiều từ trái sang phải.',
      'Chỉ vào thẻ đầu tiên và nói ngắn: "Bây giờ: Xếp hình".',
      'Xong việc, cùng trẻ thả thẻ vào hộp "Đã xong" rồi chuyển thẻ mới.',
    ],
    doList: ['Để trẻ tự tay tháo thẻ bỏ hộp', 'Luôn giữ thứ tự cố định'],
    dontList: ['Không thay đổi lịch đột ngột không báo trước'],
    visualCards: [
      { title: 'Trước: Dọn đồ', cue: 'Hoàn thành nhiệm vụ' },
      { title: 'Sau: Nghỉ ngơi', cue: 'Phần thưởng rõ ràng' },
    ],
  },
  {
    id: 'sol-rep-2',
    problemId: 'repetitive',
    title: 'Đồng hồ màu Visual Timer & Vùng đệm 5p/1p',
    methodTag: 'Visual Timer',
    durationLabel: 'Mỗi lần chuyển việc',
    summary: 'Báo trước trực quan để trẻ tự chuẩn bị tâm lý trước khi kết thúc trò chơi.',
    video: {
      title: 'Cách dùng đồng hồ cát/đồng hồ màu ngắt giờ chơi êm ái',
      duration: '01:50',
      keyTakeaway: 'Mốc 5 phút và 1 phút giúp não bộ điều hòa chuyển tiếp.',
      chapters: [
        { time: '00:00', label: 'Đặt đồng hồ trong tầm mắt trẻ' },
        { time: '00:55', label: 'Nhắc dịu ở mốc 5 phút & 1 phút' },
      ],
    },
    steps: [
      'Bật đồng hồ màu đặt cạnh trẻ trước khi chơi.',
      'Nhắc ngắn ở mốc 5 phút: "Còn 5 phút nữa hết giờ".',
      'Nhắc lại ở mốc 1 phút rồi cùng đếm ngược 3-2-1.',
    ],
    doList: ['Dùng âm thanh chuông dịu', 'Thưởng 1 sao khi trẻ hợp tác dừng đúng giờ'],
    dontList: ['Không giật ngang thiết bị/đồ chơi khi chưa báo trước'],
    visualCards: [
      { title: 'Còn 5 phút', cue: 'Chuẩn bị kết thúc' },
      { title: 'Hết giờ -> Đổi việc', cue: 'Bình tĩnh chuyển tiếp' },
    ],
  },
  {
    id: 'sol-rep-3',
    problemId: 'repetitive',
    title: 'Mở rộng trò chơi từ hành vi rập khuôn (Join & Expand)',
    methodTag: 'ABA-NET',
    durationLabel: '15 phút/ngày',
    summary: 'Tham gia vào trò xếp hàng/xoay bánh xe của trẻ rồi thêm 1 biến thể nhỏ.',
    video: {
      title: 'Biến trò xếp xe thành hàng dài thành trò đẩy xe luân phiên',
      duration: '02:10',
      keyTakeaway: 'Không giật bỏ đồ chơi rập khuôn; hãy bước vào thế giới của con trước.',
      chapters: [
        { time: '00:00', label: 'Xếp xe song song cùng con' },
        { time: '01:10', label: 'Thêm cầu trượt hoặc đường đua' },
      ],
    },
    steps: [
      'Ngồi cạnh và bắt chước đúng cách con đang xếp đồ.',
      'Sau 2 phút đồng điệu, thêm 1 chi tiết vui (ví dụ: cho xe chạy qua đường hầm).',
      'Chờ trẻ chấp nhận và luân phiên cùng chơi.',
    ],
    doList: ['Tôn trọng sở thích của trẻ làm cầu nối', 'Thêm biến thể thật chậm'],
    dontList: ['Không phá hàng đồ chơi con vừa xếp'],
    visualCards: [
      { title: 'Chơi cùng con', cue: 'Đồng điệu trước' },
      { title: 'Thêm 1 bước mới', cue: 'Linh hoạt dần' },
    ],
  },
  {
    id: 'sol-cog-socks',
    problemId: 'repetitive',
    title: 'Ghép đôi đồ vật quen thuộc (Tìm chiếc tất giống nhau)',
    methodTag: 'Nhận thức trực quan',
    durationLabel: '10 phút/ngày',
    summary: 'Luyện quan sát màu sắc và họa tiết giống nhau bằng thẻ hình hoặc tất thật ở nhà.',
    video: {
      title: 'Cách bày 1 chiếc tất mẫu trong giỏ và 2 lựa chọn bên dưới',
      duration: '01:55',
      keyTakeaway:
        'Giữ nguyên chiếc tất mẫu nếu trẻ chọn nhầm và khích lệ trẻ nhìn lại để thử lại.',
      chapters: [
        { time: '00:00', label: 'Chuẩn bị 2 đôi tất dễ phân biệt' },
        { time: '00:55', label: 'Ghép thành đôi hoặc đổi vị trí' },
      ],
    },
    steps: [
      'Chọn 2 đôi tất có họa tiết khác nhau rõ rệt (ví dụ sọc xanh và chấm vàng).',
      'Đặt 1 chiếc làm mẫu trong giỏ nhỏ và 2 chiếc khác nhau bên dưới.',
      'Mời con tìm chiếc giống mẫu, khen ngay khi con ghép thành đôi.',
    ],
    doList: ['Dùng đồ vật cùng kích thước, nền đơn giản', 'Cho thử lại nhẹ nhàng trong cùng lượt'],
    dontList: ['Không vội thay mẫu khác ngay khi con chọn nhầm lần đầu'],
    visualCards: [
      { title: 'Tất sọc xanh', cue: 'Nhìn sọc ngang' },
      { title: 'Tất chấm vàng', cue: 'Nhìn chấm tròn' },
    ],
  },
  {
    id: 'sol-sen-1',
    problemId: 'sensory',
    title: 'Thiết lập Góc yên tĩnh (Calm Corner) chống quá tải',
    methodTag: 'OT / Sensory Safe',
    durationLabel: 'Khi quá tải',
    summary: 'Tạo nơi trú ẩn an toàn về ánh sáng và âm thanh cho trẻ tự điều hòa.',
    video: {
      title: 'Bố trí góc 1m² với gối ôm, đèn dịu & tai nghe chống ồn',
      duration: '02:00',
      keyTakeaway: 'Góc yên tĩnh là nơi nạp lại năng lượng, tuyệt đối không phải góc phạt.',
      chapters: [
        { time: '00:00', label: 'Chọn góc ít tiếng ồn' },
        { time: '01:05', label: 'Dạy trẻ tự chọn thẻ "Ồn quá"' },
      ],
    },
    steps: [
      'Đặt 1 tấm nệm nhỏ và gối mềm ở góc ít người qua lại.',
      'Chuẩn bị sẵn chụp tai chống ồn và đồ chơi bóp tay mềm.',
      'Dán thẻ "Con muốn nghỉ" để trẻ chủ động chỉ vào khi khó chịu.',
    ],
    doList: ['Để trẻ tự quyết định thời gian ngồi nghỉ', 'Cắt bỏ mác cứng trên quần áo'],
    dontList: ['Không biến góc yên tĩnh thành nơi úp mặt phạt lỗi'],
    visualCards: [
      { title: 'Ồn quá!', cue: 'Đeo tai nghe êm' },
      { title: 'Vào góc yên tĩnh', cue: 'Nghỉ ngơi 5 phút' },
    ],
  },
  {
    id: 'sol-sen-2',
    problemId: 'sensory',
    title: 'Thực đơn giác quan (Sensory Diet): Đẩy tường & Đồ chơi bóp tay',
    methodTag: 'OT tại nhà',
    durationLabel: '10 phút × 2 lần',
    summary: 'Cung cấp hoạt động giác quan lành mạnh để trẻ tự điều hòa theo nhu cầu cá nhân.',
    video: {
      title: 'Bài tập điều hòa giác quan bằng đẩy tường & đồ chơi mềm',
      duration: '02:20',
      keyTakeaway:
        'Hoạt động bản thể nhẹ nhàng theo nhịp tự chọn giúp trẻ dễ chịu hơn khi tìm cảm giác.',
      chapters: [
        { time: '00:00', label: 'Bài tập đẩy tường 10 giây' },
        { time: '01:15', label: 'Bóp bóng mềm hoặc ôm gối êm' },
      ],
    },
    steps: [
      'Cho trẻ đứng đẩy hai tay vào tường như đang "đẩy ngã tường" trong 10 giây nếu trẻ hợp tác.',
      'Mời trẻ ôm gối mềm hoặc chơi bóng bóp tay êm ái tạo cảm giác dễ chịu.',
      'Quan sát biểu hiện thoải mái của trẻ; dừng ngay nếu trẻ lùi lại hoặc từ chối.',
    ],
    doList: ['Quan sát nét mặt dễ chịu của trẻ', 'Tôn trọng mức lực con thấy thoải mái'],
    dontList: ['Không ép lực mạnh hay giữ chặt khi trẻ lùi lại'],
    visualCards: [
      { title: 'Đẩy tường', cue: 'Giải tỏa năng lượng' },
      { title: 'Ôm gối mềm', cue: 'Thư giãn theo nhịp con' },
    ],
  },
  {
    id: 'sol-gi-1',
    problemId: 'feeding-gi',
    title: 'Nhật ký Tiêu hóa (Thang Bristol) & Cờ đỏ Đau thực thể',
    methodTag: 'Trục Não–Ruột',
    durationLabel: '3 phút/ngày',
    summary: 'Nhận diện sớm táo bón, trào ngược ẩn sau các cơn cáu gắt hay tỳ bụng.',
    video: {
      title: 'Phân biệt cơn cáu gắt hành vi vs. đau bụng âm ỉ',
      duration: '02:15',
      keyTakeaway: 'Trẻ chưa nói được thường biểu hiện đau ruột qua việc tỳ bụng hoặc mất ngủ.',
      chapters: [
        { time: '00:00', label: 'Theo dõi phân theo thang Bristol' },
        { time: '01:10', label: 'Dấu hiệu cần đi khám Tiêu hóa nhi' },
      ],
    },
    steps: [
      'Ghi nhanh số lần đi tiêu, độ cứng/mềm mỗi ngày.',
      'Chú ý dấu hiệu tỳ bụng vào cạnh bàn, ưỡn người hoặc tỉnh giấc đêm.',
      'Nếu táo bón >3 ngày hoặc nôn trớ, đặt lịch khám Nhi/Tiêu hóa ngay.',
    ],
    doList: ['Cho trẻ uống đủ nước ấm', 'Massage bụng theo chiều kim đồng hồ'],
    dontList: ['Không tự ý áp dụng kiêng khem cực đoan khi chưa có chỉ định bác sĩ'],
    visualCards: [
      { title: 'Con đau bụng', cue: 'Chỉ vị trí đau' },
      { title: 'Uống nước ấm', cue: 'Hỗ trợ tiêu hóa' },
    ],
  },
  {
    id: 'sol-gi-2',
    problemId: 'feeding-gi',
    title: 'Bậc thang làm quen món mới (SOS Feeding 5 bước) & Khay 80/20',
    methodTag: 'Can thiệp kén ăn',
    durationLabel: '15 phút bữa ăn',
    summary:
      'Giúp trẻ giảm sợ kết cấu lạ với Khay 80% món quen + 20% món mới và “Bát không cảm ơn”: Nhìn → Chạm → Ngửi → Liếm → Nhai.',
    video: {
      title: 'Đặt món mới cạnh đĩa quen mà không gây áp lực',
      duration: '02:05',
      keyTakeaway:
        'Không ép nuốt ngay; chỉ cần trẻ chịu nhìn, chạm tay hoặc đặt vào Bát không cảm ơn là đã thành công.',
      chapters: [
        { time: '00:00', label: 'Nguyên tắc Khay 80/20 & Bát không cảm ơn' },
        { time: '01:05', label: 'Khích lệ chạm & ngửi thử' },
      ],
    },
    steps: [
      'Luôn giữ 80% khay ăn là món an toàn con quen thuộc; tách riêng ngăn không chạm món lạ.',
      'Đặt 1 mẩu nhỏ món mới ở ngăn phụ cùng 1 “Bát không cảm ơn” để con tự đặt vào nếu chưa sẵn sàng.',
      'Khích lệ con dùng tay chạm hoặc ngửi; khen ngợi mỗi bước nhỏ.',
    ],
    doList: ['Giữ không khí bữa ăn thoải mái', 'Lặp lại tiếp xúc ít nhất 10–15 lần'],
    dontList: ['Không vừa đút ăn vừa mở điện thoại', 'Không ép nhét vào miệng'],
    visualCards: [
      { title: 'Nhìn & Chạm', cue: 'Không bắt buộc ăn ngay' },
      { title: 'Thử 1 miếng tí xíu', cue: 'Khen thưởng 1 sao' },
    ],
  },
  {
    id: 'sol-gi-3',
    problemId: 'feeding-gi',
    title: 'Nối chuỗi thực phẩm (Food Chaining) từ cơm/mì/đồ giòn sang rau củ',
    methodTag: 'Mở rộng thực đơn',
    durationLabel: '15 phút bữa ăn',
    summary:
      'Bắt đầu từ đúng kết cấu giòn hoặc màu sắc con thích, mỗi lần chỉ đổi duy nhất 1 đặc tính nhỏ kèm tư thế ngồi 90–90–90.',
    video: {
      title: 'Bắc cầu từ khoai tây giòn sang khoai lang, cà rốt que & xốt rau mịn',
      duration: '02:10',
      keyTakeaway:
        'Giữ nguyên hình dáng hoặc độ giòn con quen thuộc, mỗi lần chỉ thay đổi 1 yếu tố kết hợp ghế kê chân 90–90–90.',
      chapters: [
        { time: '00:00', label: 'Tìm điểm chung của món con thích & tư thế 90–90–90' },
        { time: '01:05', label: 'Bắc cầu từng nấc nhỏ (Food Chaining)' },
      ],
    },
    steps: [
      'Liệt kê 3–5 món quen của con (giòn, khô, hình que hoặc trắng mịn).',
      'Kê bàn chân vững 90–90–90 trên ghế ăn và tắt màn hình trước bữa ăn 5 phút.',
      'Đổi duy nhất 1 yếu tố: khoai tây que → khoai lang que nướng giòn → cà rốt áp chảo que.',
      'Lặp lại món bắc cầu 5–7 bữa ổn định trước khi nối sang rau xanh tiếp theo.',
    ],
    doList: [
      'Mỗi lần chỉ đổi đúng 1 đặc tính (màu sắc HOẶC vị HOẶC độ giòn)',
      'Giữ phần ăn quen bên cạnh để con an tâm',
    ],
    dontList: [
      'Không nhảy vọt từ đồ chiên giòn sang bát canh rau luộc mềm nhũn ngay lập tức',
      'Không lén trộn rau vào cơm trắng làm con mất tin tưởng',
    ],
    visualCards: [
      { title: 'Que giòn quen thuộc', cue: 'Giữ hình que con thích' },
      { title: 'Chân chạm bệ 90°', cue: 'Ngồi vững để nhai dễ' },
    ],
  },
  {
    id: 'sol-emo-1',
    problemId: 'emotion-sleep',
    title: 'Quy trình SOS Hạ nhiệt Meltdown 4 bước trong 10 giây',
    methodTag: 'An toàn khủng hoảng',
    durationLabel: 'Khi có cơn Meltdown',
    summary: 'Ngắt kích thích và đảm bảo an toàn vật lý cho trẻ khi quá tải cảm xúc.',
    video: {
      title: 'Phân biệt Meltdown (quá tải) và ăn vạ đòi hỏi',
      duration: '01:55',
      keyTakeaway:
        'Trong cơn Meltdown, trẻ mất khả năng tiếp thu lý lẽ — ưu tiên số 1 là an toàn & giảm kích thích.',
      chapters: [
        { time: '00:00', label: 'Bước 1–2: An toàn & Tắt ánh sáng/ồn' },
        { time: '00:55', label: 'Bước 3–4: Im lặng bên cạnh & Cụm 3 từ' },
      ],
    },
    steps: [
      'Dọn nhanh vật sắc nhọn hoặc đồ dễ vỡ xung quanh nếu có thể làm an toàn.',
      'Hạ ánh sáng, tắt tiếng ồn xung quanh và cho trẻ không gian.',
      'Không quát mắng, không ghì siết; giữ khoảng cách quan sát an toàn.',
      'Khi nhịp thở dịu lại, nói ngắn: "Mẹ ở đây", "An toàn rồi". Nếu có nguy cơ chấn thương nghiêm trọng hoặc không giữ được an toàn, gọi cấp cứu địa phương (115).',
    ],
    doList: ['Giữ giọng trầm, ít chữ', 'Ghi lại tiền đề A-B-C sau khi con ổn'],
    dontList: ['Không giảng giải đạo lý giữa lúc con hoảng loạn'],
    visualCards: [
      { title: 'An toàn rồi', cue: 'Giảm sáng, giảm ồn' },
      { title: 'Hít thở chậm', cue: 'Thổi bong bóng tưởng tượng' },
    ],
  },
  {
    id: 'sol-emo-2',
    problemId: 'emotion-sleep',
    title: 'Chuỗi vệ sinh giấc ngủ 45 phút không màn hình',
    methodTag: 'Điều hòa giấc ngủ',
    durationLabel: '45 phút trước ngủ',
    summary: 'Tín hiệu hóa giờ ngủ cố định giúp trẻ dễ vào giấc và ngủ sâu hơn.',
    video: {
      title: 'Thiết lập chu trình Tắm ấm → Đọc sách → Tắt đèn',
      duration: '02:00',
      keyTakeaway: 'Ánh sáng xanh trước khi ngủ làm ức chế melatonin mạnh ở trẻ nhạy cảm.',
      chapters: [
        { time: '00:00', label: 'Ngắt hoàn toàn màn hình trước 45p' },
        { time: '01:00', label: 'Chuỗi 3 bước lặp lại cố định' },
      ],
    },
    steps: [
      'Khóa thiết bị điện tử trước giờ ngủ tối thiểu 45 phút.',
      'Thực hiện chuỗi cố định: Tắm ấm → Mặc đồ cotton → Nghe nhạc êm/đọc sách.',
      'Chỉnh ánh sáng phòng ngủ vàng dịu và nhiệt độ mát ổn định.',
    ],
    doList: ['Giữ giờ lên giường cố định cả cuối tuần', 'Dùng thẻ "Giờ đi ngủ"'],
    dontList: ['Không chơi vận động mạnh ngay sát giờ ngủ'],
    visualCards: [
      { title: 'Tắt màn hình', cue: '45 phút trước ngủ' },
      { title: 'Giờ đi ngủ', cue: 'Chuỗi 3 bước êm dịu' },
    ],
  },
];

export interface SolutionQuizCheck {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const SOLUTION_QUIZ_CHECKS: Record<string, SolutionQuizCheck> = {
  'sol-gi-1': {
    question: 'Khi nào bố mẹ cần cho con đi khám Tiêu hóa nhi / Dinh dưỡng (Cờ đỏ)?',
    options: [
      'Khi con mới ngửi thử súp lơ trong 2 bữa đầu tiên.',
      'Khi thực đơn dưới 10–15 món, sụt cân, nôn ói khi nuốt hoặc táo bón phân cứng > 2 tuần.',
      'Không cần khám bao giờ vì trẻ sẽ tự hết.',
    ],
    correctIndex: 1,
    explanation:
      'Thực đơn quá ít (< 10–15 món), sụt cân, nôn nghẹn hoặc táo bón kéo dài > 2 tuần là cờ đỏ y khoa cần bác sĩ và chuyên gia đánh giá.',
  },
  'sol-gi-2': {
    question: 'Khi con nhăn mặt đẩy miếng cà rốt ra, bố mẹ nên xử trí thế nào theo SOS Feeding?',
    options: [
      'Cố đút nhanh vào miệng khi con đang xem tivi.',
      'Chỉ vào “Bát không cảm ơn” cho con tự đặt vào đó và khen con đã dám chạm tay làm quen.',
      'Cất hết món con thích đi cho tới khi con ăn xong rau.',
    ],
    correctIndex: 1,
    explanation:
      'Đặt vào “Bát không cảm ơn” giúp con giữ cảm giác an toàn trên Khay 80/20 và tính là 1 lần tiếp xúc tích cực.',
  },
  'sol-gi-3': {
    question:
      'Con chỉ ăn khoai tây chiên giòn hình que. Bước Food Chaining đầu tiên hợp lý nhất là gì?',
    options: [
      'Đổi ngay sang bát canh rau nấu mềm nhũn.',
      'Giữ hình que và độ giòn, đổi sang khoai lang que hoặc cà rốt thái que nướng giòn.',
      'Trộn chung 4 loại rau vào cơm trắng.',
    ],
    correctIndex: 1,
    explanation:
      'Nguyên tắc Food Chaining là giữ nguyên đặc tính con thích (hình que + độ giòn) và chỉ đổi 1 yếu tố nhỏ mỗi lần.',
  },
};
