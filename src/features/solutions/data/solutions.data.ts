import type { LearningMaterial, VideoQuizQuestion } from '../types/solution.types';

export const MATERIAL_CARD_COPY: Record<
  string,
  { displayTitle: string; shortDescription: string }
> = {
  'sol-comm-1': {
    displayTitle: 'Chơi 3 lượt, đợi ánh mắt',
    shortDescription: 'Chơi mặt-đối-mặt giúp con chủ động nhìn và kết nối.',
  },
  'sol-comm-2': {
    displayTitle: 'Chỉ tay và đổi thẻ Quick-AAC',
    shortDescription: 'Giúp con bày tỏ lựa chọn rõ ràng bằng thẻ hình.',
  },
  'sol-comm-3': {
    displayTitle: 'Đọc sách và gọi tên quay đầu',
    shortDescription: 'Gọi tên 1 lần, chạm vai nhẹ tạo phản xạ vui.',
  },
  'sol-rep-1': {
    displayTitle: 'Lịch trình trực quan 3 thẻ TEACCH',
    shortDescription: 'Giúp con nhìn trước việc sắp làm để giảm lo âu.',
  },
  'sol-rep-2': {
    displayTitle: 'Đồng hồ màu báo trước 5p/1p',
    shortDescription: 'Báo trước trực quan để kết thúc giờ chơi êm ái.',
  },
  'sol-rep-3': {
    displayTitle: 'Mở rộng từ trò chơi của con',
    shortDescription: 'Chơi song song rồi thêm một biến thể nhỏ nhẹ nhàng.',
  },
  'sol-cog-socks': {
    displayTitle: 'Ghép đôi tất giống nhau',
    shortDescription: 'Luyện quan sát màu sắc và họa tiết bằng đồ quen.',
  },
  'sol-sen-1': {
    displayTitle: 'Góc yên tĩnh chống quá tải',
    shortDescription: 'Tạo nơi trú ẩn dịu mắt, giảm ồn cho con nghỉ.',
  },
  'sol-sen-2': {
    displayTitle: 'Đẩy tường và đồ chơi bóp tay',
    shortDescription: 'Hoạt động giác quan nhẹ nhàng giúp con tự điều hòa.',
  },
  'sol-gi-1': {
    displayTitle: 'Nhật ký Tiêu hóa (Thang Bristol)',
    shortDescription: 'Theo dõi táo bón và dấu hiệu đau bụng cần khám nhi.',
  },
  'sol-gi-2': {
    displayTitle: 'Làm quen món mới 6 nấc SOS',
    shortDescription: 'Khay 80/20 và bát học hỏi giúp tiếp cận món không ép.',
  },
  'sol-gi-3': {
    displayTitle: 'Nối chuỗi món quen sang rau củ',
    shortDescription: 'Đổi mỗi lần một đặc tính nhỏ từ món con thích.',
  },
  'sol-emo-1': {
    displayTitle: 'Hạ nhiệt 4 bước khi quá tải',
    shortDescription: 'Giảm sáng, giảm ồn và giữ an toàn vật lý cho con.',
  },
  'sol-emo-2': {
    displayTitle: 'Vệ sinh giấc ngủ 45p không màn hình',
    shortDescription: 'Chuỗi tắm ấm, đọc sách, tắt đèn giúp dễ vào giấc.',
  },
  'sol-gi-4': {
    displayTitle: 'Luyện cơ miệng và ngừa táo bón',
    shortDescription: 'Thổi bong bóng, chất xơ ẩn và kê chân khi đi vệ sinh.',
  },
  'sol-sleep-1': {
    displayTitle: 'Ánh sáng sáng và phòng ngủ dịu',
    shortDescription: 'Cố định giờ dậy, nắng sáng, đèn ấm và white noise.',
  },
  'sol-sleep-2': {
    displayTitle: 'Thẻ thông hành giờ ngủ Bedtime Pass',
    shortDescription: 'Giảm chống đối giờ ngủ và giữ im dịu khi tỉnh đêm.',
  },
  'sol-loud-1': {
    displayTitle: 'Hoạt động khớp cơ Heavy Work',
    shortDescription: 'Đẩy tường, nhào nặn giúp con điều chỉnh lực tự nhiên.',
  },
  'sol-loud-2': {
    displayTitle: 'Thước âm lượng 5 mức và hạ tông',
    shortDescription: 'Chỉ bảng màu và hạ giọng êm thay vì quát lớn.',
  },
  'sol-loud-3': {
    displayTitle: 'Bàn tay dịu dàng và chạm vai',
    shortDescription: 'Thực hành chạm nhẹ xin phép lúc con đang bình tĩnh.',
  },
  'sol-sib-1': {
    displayTitle: 'Chắn gối an toàn khi tự làm đau',
    shortDescription: 'Luồn gối bảo vệ, không ghì chặt và tắt bớt ồn sáng.',
  },
  'sol-sib-2': {
    displayTitle: 'Dấu hiệu sớm Rumbling và đau ẩn',
    shortDescription: 'Kiểm tra đau răng, tai, bụng và hỗ trợ nghỉ sớm.',
  },
};

export function getMaterialCardCopy(material: LearningMaterial): {
  displayTitle: string;
  shortDescription: string;
} {
  return (
    MATERIAL_CARD_COPY[material.id] ?? {
      displayTitle: material.displayTitle ?? material.title,
      shortDescription: material.shortDescription ?? material.summary,
    }
  );
}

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
    title: 'Giải mẫn cảm 6 nấc (SOS Feeding) & Khay 80/20',
    methodTag: 'Can thiệp kén ăn',
    durationLabel: '15 phút bữa ăn',
    summary:
      'Làm quen món mới qua 6 nấc SOS: Đặt trên đĩa → Chạm thìa/dĩa → Ngửi → Chạm tay/môi → Nếm/bát học hỏi → Nhai nuốt.',
    video: {
      title: 'Đặt món mới cạnh đĩa quen qua 6 nấc SOS không ép buộc',
      duration: '02:05',
      keyTakeaway:
        'Không ép ăn hay giấu món vào đồ cũ; mỗi nấc ngửi, chạm hay nhả vào Bát học hỏi đều đáng khen.',
      chapters: [
        { time: '00:00', label: 'Nguyên tắc Khay 80/20 & Bát không cảm ơn' },
        { time: '01:05', label: '6 nấc SOS từ nhìn đĩa đến nếm thử' },
      ],
    },
    steps: [
      'Luôn giữ 80% khay ăn là món quen an toàn (nhiều khi nhóm màu be/giòn); tách ngăn không chạm món lạ.',
      'Đặt 20% lượng rất nhỏ món mới cùng “Bát không cảm ơn / bát học hỏi” để con chủ động gạt hoặc nhả an toàn.',
      'Đi tuần tự 6 nấc SOS: (1) Trên bàn/đĩa → (2) Tương tác thìa dĩa → (3) Ngửi → (4) Chạm ngón tay/môi → (5) Liếm/nếm → (6) Nhai nuốt.',
    ],
    doList: ['Giữ không khí bữa ăn thoải mái', 'Lặp lại tiếp xúc ít nhất 10–15 lần'],
    dontList: ['Không vừa đút ăn vừa mở điện thoại', 'Không ép nhét vào miệng'],
    visualCards: [
      { title: 'Nhìn & Chạm', cue: 'Không bắt buộc ăn ngay' },
      { title: 'Bát học hỏi', cue: 'Thử nếm an toàn' },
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
  {
    id: 'sol-gi-4',
    problemId: 'feeding-gi',
    title: 'Vận động miệng (Oral-motor) & Cắt vòng lặp táo bón',
    methodTag: 'Nghiên cứu Feeding & GI',
    durationLabel: '5–8 phút ngoài bữa ăn',
    summary:
      'Tăng sức bền nhai-nuốt qua thổi bong bóng, hút sinh tố và bổ sung chất xơ ẩn đúng kết cấu + ngồi bồn cầu kê chân.',
    video: {
      title: 'Khỏe cơ hàm & Cắt vòng lặp táo bón từ thực đơn kén ăn',
      duration: '02:00',
      keyTakeaway:
        'Trẻ yếu vận động miệng dễ né đồ dai; kết hợp chơi thổi còi, chất xơ ẩn và kê chân khi đi vệ sinh giúp con ăn và tiêu hóa tốt hơn.',
      chapters: [
        { time: '00:00', label: 'Trò chơi cơ miệng & Chơi rau củ ngoài bữa ăn' },
        { time: '01:00', label: 'Chất xơ ẩn đúng kết cấu & Ngồi bồn cầu có ghế kê' },
      ],
    },
    steps: [
      'Chơi ngoài bữa ăn 5 phút: thổi bong bóng xà phòng, thổi còi hoặc hút sinh tố/sữa chua đặc bằng ống hút.',
      'Cho con sờ, phân loại, nhặt hoặc rửa rau củ lúc chưa đói để giảm sợ kết cấu trước bữa.',
      'Thêm chất xơ ẩn đúng kết cấu quen (yến mạch xay, hạt chia nở, bí đỏ nghiền mịn) và cho con ngồi bồn cầu 5–10p sau bữa 15–20p có ghế kê cao đầu gối.',
    ],
    doList: [
      'Cho uống đủ nước bằng cốc/ống hút yêu thích',
      'Khám Nhi nếu thực đơn < 10–15 món hoặc táo bón > 2 tuần',
    ],
    dontList: ['Không vừa tập nhai vừa ép nuốt miếng to khi hàm còn yếu'],
    visualCards: [
      { title: 'Thổi bong bóng', cue: 'Khỏe cơ miệng mỗi ngày' },
      { title: 'Ghế kê chân', cue: 'Ngồi bồn cầu sau bữa 15p' },
    ],
  },
  {
    id: 'sol-sleep-1',
    problemId: 'emotion-sleep',
    title: 'Đồng hồ sinh học, Ánh sáng sáng & Phòng ngủ Giác quan',
    methodTag: 'Nghiên cứu Giấc ngủ',
    durationLabel: 'Buổi sáng & Buổi tối',
    summary:
      'Cố định giờ dậy làm mỏ neo sinh học, đón nắng sáng 15–30p và tối ưu phòng ngủ (white noise, đèn hổ phách, nhiệt độ 20–24°C).',
    video: {
      title: 'Thiết lập đồng hồ sinh học & phòng ngủ thân thiện giác quan',
      duration: '02:05',
      keyTakeaway:
        'Giờ thức dậy buổi sáng là mỏ neo quan trọng nhất (lệch tối đa 30p cuối tuần) kết hợp tiếng ồn trắng và đèn ngủ đỏ/hổ phách.',
      chapters: [
        { time: '00:00', label: 'Mỏ neo giờ dậy sáng & Nắng 15–30 phút' },
        { time: '01:00', label: 'White noise, đèn hổ phách & áp lực sâu êm dịu' },
      ],
    },
    steps: [
      'Cố định giờ thức – ngủ mỗi ngày (kể cả cuối tuần lệch ≤ 30p), cho con đón ánh sáng mặt trời 15–30p sau khi dậy.',
      'Vận động đủ ban ngày và tránh chạy nhảy mạnh trong 2 giờ trước ngủ; cắt hoàn toàn màn hình 60–90p trước ngủ.',
      'Dùng rèm cản sáng, che đèn LED, bật tiếng ồn trắng (white noise/quạt đều), đèn ngủ đỏ/hổ phách, cắt mác quần áo, giữ phòng 20–24°C và massage nhẹ tay chân.',
    ],
    doList: ['Giữ giờ dậy sáng cố định làm mỏ neo', 'Chọn ga gối cotton mềm không mác'],
    dontList: ['Không tự ý dùng chăn nặng khi chưa có tư vấn OT và con chưa tự hất được'],
    visualCards: [
      { title: 'Đón nắng sáng', cue: '15–30 phút sau khi dậy' },
      { title: 'Phòng êm dịu', cue: '20–24°C • White noise' },
    ],
  },
  {
    id: 'sol-sleep-2',
    problemId: 'emotion-sleep',
    title: 'Thẻ thông hành (Bedtime Pass), Bedtime Fading & Boring Response',
    methodTag: 'Kỹ thuật Hành vi Giấc ngủ',
    durationLabel: 'Khi đi ngủ & Tỉnh đêm',
    summary:
      'Dùng 1–2 thẻ Bedtime Pass giảm chống đối giờ ngủ, lùi giờ lên giường sát lúc buồn ngủ và phản hồi nhàm chán khi trẻ tỉnh đêm.',
    video: {
      title: 'Xử lý trằn trọc 30–60p+, chống đối giờ ngủ và thức đêm',
      duration: '02:10',
      keyTakeaway:
        'Đưa 1–2 Thẻ thông hành đổi yêu cầu ngắn, tạm lùi giờ ngủ sát lúc buồn ngủ rồi kéo sớm dần mỗi 15p và giữ phản hồi cực ngắn khi con tỉnh đêm.',
      chapters: [
        { time: '00:00', label: 'Thẻ Bedtime Pass & Lùi giờ ngủ (Bedtime Fading)' },
        { time: '01:05', label: 'Phản hồi nhàm chán khi tỉnh đêm & Giảm tải hôm sau' },
      ],
    },
    steps: [
      'Phát 1–2 Thẻ thông hành giờ ngủ mỗi tối để đổi yêu cầu ngắn (1 cái ôm hoặc 1 ngụm nước); hết thẻ con nằm yên trên giường.',
      'Nếu con trằn trọc >30–60p, tạm đẩy giờ lên giường sát lúc thực sự buồn ngủ (Bedtime Fading), sau nhiều ngày ổn mới kéo sớm dần 15 phút.',
      'Nếu tỉnh giữa đêm: áp dụng Phản hồi nhàm chán (không bật đèn sáng, không điện thoại, không trò chuyện dài — chỉ trấn an ngắn rồi đưa về giường); hôm sau giảm tải học khó nếu thiếu ngủ.',
    ],
    doList: ['Ghi Nhật ký giấc ngủ để tìm quy luật', 'Xen kẽ nghỉ giác quan hôm sau đêm mất ngủ'],
    dontList: ['Không đưa điện thoại/TV hoặc nói chuyện kéo dài lúc trẻ thức giữa đêm'],
    visualCards: [
      { title: 'Thẻ thông hành', cue: '1–2 yêu cầu ngắn trước ngủ' },
      { title: 'Giữ im dịu đêm', cue: 'Không đèn sáng / màn hình' },
    ],
  },
  {
    id: 'sol-loud-1',
    problemId: 'loud-force',
    title: 'Nạp cảm giác bản thể an toàn (Heavy Work / Sensory Diet)',
    methodTag: 'Điều hòa bản thể',
    durationLabel: '10–15p trước giờ học/đi ra ngoài',
    summary:
      'Giúp trẻ giảm nhu cầu la hét, va đập hay ôm siết mạnh tay nhờ bài tập khớp–cơ nặng vừa sức trước lúc cần yên tĩnh.',
    video: {
      title: 'Đẩy tường, nhào đất nặn & nhai giòn giúp con kiểm soát lực',
      duration: '02:00',
      keyTakeaway:
        'Trẻ giảm nhạy cảm bản thể (Proprioception) thường hét to hoặc xô đẩy để não "nạp đủ" tín hiệu — Heavy Work nạp an toàn giúp con êm lại.',
      chapters: [
        { time: '00:00', label: 'Đẩy tường (Wall push-ups) & Đẩy/xách đồ vừa sức' },
        { time: '01:00', label: 'Nhào đất nặn cứng, bóp bóng & Nhai giòn an toàn' },
      ],
    },
    steps: [
      'Thực hiện 10–15p trước giờ học hoặc nơi công cộng: đẩy tường (wall push-ups), đẩy xe hàng, xách túi nhẹ vừa sức hoặc kéo co dây mềm.',
      'Cho con bóp bóng giảm stress, nhào đất nặn cứng, xé bìa hoặc bò trườn qua chướng ngại vật.',
      'Chuẩn bị đồ nhai giòn an toàn (cà rốt, táo, bánh quy giòn) hoặc vòng nhai trị liệu (chewelry) để xả tín hiệu bản thể vùng hàm.',
    ],
    doList: [
      'Loại trừ nghe kém thoáng qua (viêm tai giữa) nếu trẻ thường hét to',
      'Duy trì đều trước lúc cần yên tĩnh',
    ],
    dontList: ['Không quát mắng làm trẻ căng thẳng và hét lớn hơn'],
    visualCards: [
      { title: 'Đẩy tường 10s', cue: 'Nạp lực khớp – cơ an toàn' },
      { title: 'Bóp bóng mềm', cue: 'Điều hòa lực tay êm' },
    ],
  },
  {
    id: 'sol-loud-2',
    problemId: 'loud-force',
    title: 'Thước đo âm lượng 5 mức (0–4) & Hạ tông ngược không quát',
    methodTag: 'Điều chỉnh giọng nói',
    durationLabel: 'Dùng mọi lúc trong nhà & nơi công cộng',
    summary:
      'Trực quan hóa âm lượng 0 (Im lặng) → 4 (Hét ngoài sân) bằng màu sắc và hạ giọng nhỏ hơn 1 nấc thay vì quát át tiếng con.',
    video: {
      title: 'Dùng bảng màu âm lượng 5 mức & phản ứng hạ tông ngược',
      duration: '01:55',
      keyTakeaway:
        'Cơ chế tự giám sát thính giác yếu khiến con không tự biết giọng đang to; hãy chỉ vào bảng màu và hạ giọng ngang tầm mắt.',
      chapters: [
        { time: '00:00', label: 'Thước đo 5 mức: Xanh dương → Xanh lá → Vàng → Cam → Đỏ' },
        { time: '00:55', label: 'Kỹ thuật hạ tông ngược & Tai nghe giảm ồn' },
      ],
    },
    steps: [
      'Dán bảng âm lượng 5 màu: 0 (Xanh dương Im lặng) – 1 (Xanh lá Thì thầm) – 2 (Vàng Nói bình thường) – 3 (Cam Nói to ở xa) – 4 (Đỏ Chỉ hét ngoài sân/khẩn cấp).',
      'Chỉ trực tiếp vào mức mục tiêu trước khi vào lớp học, thang máy, siêu thị hay phòng khám.',
      'Khi con hét to: ngồi ngang tầm mắt, hạ giọng nhỏ hơn một nấc + ra dấu tay hạ xuống + câu ngắn tích cực (“Giọng mức 2 nhé”); mang tai nghe giảm ồn nếu quá nhiều tạp âm.',
    ],
    doList: ['Nói tích cực “Giọng mức 2 nhé”', 'Khen ngay khi con hạ giọng đúng mức'],
    dontList: ['Không quát to hơn để át tiếng trẻ hay nói “Đừng hét nữa!”'],
    visualCards: [
      { title: 'Giọng mức 2', cue: 'Bảng vàng nói bình thường' },
      { title: 'Tai nghe êm', cue: 'Giảm quá tải tạp âm' },
    ],
  },
  {
    id: 'sol-loud-3',
    problemId: 'loud-force',
    title: 'Dạy “Bàn tay dịu dàng”, Chạm vai xin phép & Truyện xã hội',
    methodTag: 'Kỹ năng xã hội & Lực tay',
    durationLabel: '5–8 phút lúc trẻ bình tĩnh',
    summary:
      'Thực hành phân biệt chạm nhẹ vs chạm mạnh lúc bình tĩnh, thay giật đồ/la hét bằng chạm vai 2 lần + đọc Truyện xã hội.',
    video: {
      title: 'Phân biệt Bàn tay dịu dàng & Thay thế hành vi xô đẩy, giật đồ',
      duration: '02:00',
      keyTakeaway:
        'Dạy lúc trẻ bình tĩnh phân biệt vuốt thú bông (nhẹ) vs bóp bóng cứng (mạnh), và phản hồi ngay khi trẻ chạm vai xin phép.',
      chapters: [
        { time: '00:00', label: 'Trò chơi Bàn tay dịu dàng: thú bông vs bóng cứng' },
        { time: '01:00', label: 'Chạm vai 2 lần “Chơi với” & Truyện xã hội 3–4 câu' },
      ],
    },
    steps: [
      'Lúc con bình tĩnh, chơi phân biệt lực: vuốt nhẹ thú bông/chạm bong bóng không vỡ (chạm nhẹ) vs bóp bóng cao su cứng (chạm mạnh).',
      'Thay vì la hét hay giật đồ, dạy thao tác mẫu: chạm nhẹ 2 lần vào vai + nói “Mẹ ơi” / “Chơi với” hoặc đưa thẻ tranh; đáp ứng ngay để củng cố.',
      'Đọc Truyện xã hội (Social Stories) ngắn 3–4 câu kèm tranh về quy tắc giữ tay chân dịu dàng trước khi đến nơi đông người.',
    ],
    doList: [
      'Thực hành lúc trẻ hoàn toàn bình tĩnh',
      'Đáp ứng ngay khi con biết chạm vai xin phép',
    ],
    dontList: ['Không dạy luật xã hội mới ngay lúc trẻ đang phấn khích quá mức'],
    visualCards: [
      { title: 'Bàn tay dịu dàng', cue: 'Vuốt nhẹ như thú bông' },
      { title: 'Chạm vai 2 lần', cue: 'Nói “Chơi với” khi cần' },
    ],
  },
  {
    id: 'sol-sib-1',
    problemId: 'self-injury',
    title: 'Xử trí an toàn tức thời 4 bước khi con Tự làm đau',
    methodTag: 'An toàn tự làm đau',
    durationLabel: 'Áp dụng ngay khi xảy ra',
    summary:
      'Chặn lực chấn thương bằng gối/bàn tay mở, giữ thái độ trung tính ít lời, KHÔNG ghì chặt toàn thân và tắt bớt ồn/sáng.',
    video: {
      title: 'Cách bảo vệ đầu, tay và hạ tải môi trường không gây hoảng loạn',
      duration: '02:00',
      keyTakeaway:
        'Khóa chặt toàn thân làm tăng hoảng loạn; hãy bình tĩnh luồn gối/tay mở che chắn và giữ câu cực ngắn: “Mẹ ở đây, an toàn rồi”.',
      chapters: [
        { time: '00:00', label: 'Chặn lực bằng gối mềm & Giữ thái độ trung tính ít lời' },
        { time: '01:00', label: 'Không ghì chặt toàn thân & Hạ tải âm thanh ánh sáng' },
      ],
    },
    steps: [
      'Chặn lực gây chấn thương: bình tĩnh luồn gối mềm, đệm tay hoặc bàn tay mở vào giữa đầu trẻ và tường/sàn; dời ra chỗ thoáng ít vật cứng nhọn.',
      'Giữ thái độ trung tính, cực ít lời: không quát mắng, khóc lóc hoảng loạn hay giảng giải; chỉ nói giọng trầm cực ngắn: “Mẹ ở đây, an toàn rồi”.',
      'Hạn chế ghì chặt cưỡng ép toàn thân (gây tăng hoảng loạn) — chỉ giữ nhẹ cổ tay hoặc che chắn đủ an toàn; lập tức tắt ồn, hạ sáng, giãn người ra xa.',
    ],
    doList: [
      'Ưu tiên luồn gối/tay mở che chắn vùng đầu mặt',
      'Ghi nhớ: trẻ tự kỷ có ngưỡng đau khác biệt và không tự hãm lực khi hoảng loạn',
    ],
    dontList: ['Không ghì cứng toàn thân hoặc quát mắng trách phạt'],
    visualCards: [
      { title: 'Luồn gối bảo vệ', cue: 'Che chắn đầu & cổ tay nhẹ' },
      { title: 'Giảm ồn & sáng', cue: 'Nói ngắn: An toàn rồi' },
    ],
  },
  {
    id: 'sol-sib-2',
    problemId: 'self-injury',
    title: 'Dấu hiệu sớm Rumbling, Kiểm tra đau ẩn & Ngắt củng cố vô tình',
    methodTag: 'Phòng ngừa tự làm đau',
    durationLabel: 'Theo dõi & Phòng ngừa',
    summary:
      'Ưu tiên #1 kiểm tra đau răng/tai giữa/táo bón, nhận diện pha cảnh báo Rumbling (đỏ mặt, thở gấp, bịt tai) và không củng cố sai.',
    video: {
      title: 'Vì sao con tự đập đầu/cắn tay & Cách phòng ngừa từ gốc',
      duration: '02:05',
      keyTakeaway:
        'Tự làm đau thường xuất phát từ đau thể chất không nói được, bế tắc giao tiếp hoặc tìm áp lực sâu — đừng vô tình thưởng điện thoại ngay sau cơn.',
      chapters: [
        { time: '00:00', label: 'Kiểm tra đau ẩn (#1) & Dấu hiệu sớm Rumbling' },
        { time: '01:05', label: 'Nạp áp lực sâu thay thế & Tránh vòng lặp củng cố vô tình' },
      ],
    },
    steps: [
      'Ưu tiên kiểm tra sức khỏe #1: đau răng, viêm tai giữa, đau đầu, trào ngược hay táo bón nặng (trẻ hay đập/cắn đúng vùng đau để đánh lạc hướng).',
      'Nhận diện dấu hiệu cảnh báo sớm (Rumbling): mặt đỏ bừng, thở gấp, rên tăng dần, gồng cứng tay, vẫy tay nhanh, bịt chặt tai → đưa thẻ “Muốn nghỉ / Giúp con” & nạp áp lực sâu an toàn (ôm gối, bóp nhẹ vai tay).',
      'Tránh vòng lặp củng cố vô tình: không lập tức đưa điện thoại hay bỏ hoàn toàn việc ngay lúc trẻ tự làm đau; hãy hạ tải trước rồi dạy trẻ chạm thẻ xin nghỉ lúc bình tĩnh.',
    ],
    doList: [
      'Khám bác sĩ nếu tự làm đau mới xuất hiện đột ngột để loại trừ đau thực thể',
      'Dạy giao tiếp xin nghỉ sớm khi thấy dấu hiệu Rumbling',
    ],
    dontList: ['Không thưởng điện thoại/đồ chơi ngay lập tức để dỗ cơn tự làm đau'],
    visualCards: [
      { title: 'Kiểm tra đau ẩn', cue: 'Răng • Tai • Tiêu hóa' },
      { title: 'Thấy Rumbling → Nghỉ', cue: 'Can thiệp trước khi bùng nổ' },
    ],
  },
];

export type SolutionQuizCheck = VideoQuizQuestion;

export const MATERIAL_VIDEO_TESTS: Record<string, VideoQuizQuestion[]> = {
  'sol-comm-1': [
    {
      question:
        'Ở lượt thứ 4 sau 3 lần chơi vui, bố mẹ nên giữ đồ chơi ở vị trí nào và chờ bao lâu?',
      options: [
        'Cất đồ chơi sau lưng và chờ con tự nói nguyên câu dài.',
        'Đưa đồ chơi lên ngang tầm mắt mình và kiên nhẫn đợi đủ 3 giây.',
        'Hỏi liên tục “Cái gì đây?” để bắt con trả lời ngay.',
      ],
      correctIndex: 1,
      explanation:
        'Giữ đồ chơi ngang tầm mắt mình và dừng 3 giây tạo khoảng trống tự nhiên để con nhìn mắt hoặc bật âm.',
    },
    {
      question: 'Khi chơi 1-1 kích hoạt giao tiếp mắt, điều nào bố mẹ cần tránh?',
      options: [
        'Tắt TV và thiết bị gây xao nhãng.',
        'Khen ngay khi con liếc nhìn.',
        'Dùng tay ép xoay mặt con nhìn vào mình.',
      ],
      correctIndex: 2,
      explanation:
        'Tuyệt đối không ép xoay mặt con bằng tay; hãy tạo hứng thú để con chủ động giao tiếp.',
    },
  ],
  'sol-comm-2': [
    {
      question:
        'Khi mới bắt đầu dạy con đổi thẻ Quick-AAC/PECS, nên dùng bao nhiêu thẻ ảnh và đặt đồ thế nào?',
      options: [
        'Đặt 10 thẻ chữ phức tạp cùng lúc.',
        'Chọn 2 món con thích nhất, dùng tối đa 2–3 thẻ ảnh thật và đặt đồ trong hộp trong suốt ngoài tầm với một chút.',
        'Giấu kín món đồ sang phòng khác để thử thách con.',
      ],
      correctIndex: 1,
      explanation:
        'Bắt đầu với 2 món yêu thích nhìn thấy được qua hộp trong suốt tạo động lực giao tiếp rõ ràng.',
    },
    {
      question:
        'Khi con trao thẻ đúng (hoặc với tay cùng hỗ trợ), bố mẹ cần phản hồi trong bao lâu?',
      options: [
        'Đáp ứng ngay trong 1 giây kèm gọi rõ 1 từ khóa (ví dụ: “Bánh!”).',
        'Đợi 2 phút xem con có nói thêm câu dài không.',
        'Thu thẻ lại và bắt con ngồi khoanh tay xong mới đưa.',
      ],
      correctIndex: 0,
      explanation:
        'Đáp ứng tức thì trong 1 giây giúp con hiểu ngay thẻ/chỉ tay mang lại kết quả giao tiếp hiệu quả.',
    },
  ],
  'sol-comm-3': [
    {
      question: 'Cách gọi tên đúng giúp tăng phản xạ quay đầu ở trẻ là gì?',
      options: [
        'Gọi tên liên tục 5–6 lần từ phòng khác.',
        'Gọi rõ tên 1 lần ở cự ly dưới 1.5m; nếu chưa quay lại, chạm vai nhẹ và đưa món thích vào tầm nhìn.',
        'Chỉ gọi tên con mỗi khi nhắc lỗi hoặc la mắng.',
      ],
      correctIndex: 1,
      explanation:
        'Tránh lặp tên quá nhiều lần khiến trẻ nhờn âm thanh; luôn gắn tiếng gọi tên với trải nghiệm vui.',
    },
    {
      question: 'Khi đọc sách tranh tương tác cùng con, mẹo nào giúp khuyến khích con bật âm?',
      options: [
        'Đọc liền mạch thật nhanh từ đầu đến cuối trang.',
        'Chỉ vào tranh con vật, tạo âm thanh vui và chừa 2 giây chờ con hưởng ứng hoặc bắt chước.',
        'Yêu cầu con đọc thuộc lòng cả trang.',
      ],
      correctIndex: 1,
      explanation:
        'Khoảng chờ 2 giây sau âm thanh vui quen thuộc giúp con tự tin bật âm hoặc chỉ tay đáp lại.',
    },
  ],
  'sol-rep-1': [
    {
      question: 'Khi sắp xếp dải lịch trình trực quan TEACCH 3 thẻ, hướng sắp xếp đúng là gì?',
      options: [
        'Từ trái sang phải và thả thẻ hoàn thành vào hộp “Đã xong”.',
        'Xáo trộn ngẫu nhiên thứ tự thẻ mỗi nửa tiếng.',
        'Bố mẹ tự cất thẻ đi mà không cho con nhìn hoặc chạm.',
      ],
      correctIndex: 0,
      explanation:
        'Thứ tự cố định trái → phải và thao tác tự thả thẻ vào hộp “Đã xong” giúp trẻ dự đoán được việc tiếp theo.',
    },
    {
      question: 'Vì sao nên giữ thứ tự thẻ trực quan rõ ràng khi chuyển hoạt động?',
      options: [
        'Để kiểm tra trí nhớ dài hạn của con.',
        'Vì trẻ tự kỷ xử lý hình ảnh nhanh hơn lời nói, giúp giảm lo âu khi đổi việc.',
        'Để không cần nói chuyện với con nữa.',
      ],
      correctIndex: 1,
      explanation:
        'Lịch trình hình ảnh giảm gánh nặng xử lý ngôn ngữ nói và tạo cảm giác an toàn cho trẻ.',
    },
  ],
  'sol-rep-2': [
    {
      question:
        'Trước khi kết thúc giờ chơi bằng Visual Timer, bố mẹ nên báo trước ở những mốc nào?',
      options: [
        'Bất ngờ giật đồ chơi ngay khi hết giờ.',
        'Đặt đồng hồ màu trong tầm mắt, nhắc dịu ở mốc 5 phút và mốc 1 phút rồi đếm ngược 3-2-1.',
        'Báo trước 1 lần từ buổi sáng cho giờ chơi buổi tối.',
      ],
      correctIndex: 1,
      explanation:
        'Hai vùng đệm 5 phút và 1 phút giúp não bộ trẻ có đủ thời gian chuyển tiếp êm ái.',
    },
    {
      question: 'Khi con hợp tác dừng đúng lúc hết giờ trên đồng hồ màu, bố mẹ nên làm gì?',
      options: [
        'Thưởng ngay 1 sao khích lệ và khen ngắn gọn sự hợp tác.',
        'Lập tức tăng thêm bài tập khó hơn.',
        'Không nói gì và bỏ đi chỗ khác.',
      ],
      correctIndex: 0,
      explanation:
        'Ghi nhận ngay bằng lời khen ngắn hoặc 1 sao củng cố thói quen chuyển tiếp bình tĩnh.',
    },
  ],
  'sol-rep-3': [
    {
      question: 'Nguyên tắc cốt lõi của kỹ thuật Join & Expand khi con đang xếp hàng xe dài là gì?',
      options: [
        'Phá hàng xe đi để dạy con chơi trò hoàn toàn khác.',
        'Ngồi cạnh xếp song song đồng điệu 1–2 phút trước rồi mới thêm 1 biến thể nhỏ.',
        'Ngăn không cho con chạm vào bánh xe nữa.',
      ],
      correctIndex: 1,
      explanation:
        'Bước vào thế giới sở thích của con trước tạo sự kết nối tự nhiên trước khi mở rộng trò chơi.',
    },
    {
      question:
        'Sau khi con chấp nhận chi tiết mới (như cầu trượt/đường hầm), bước tiếp theo là gì?',
      options: [
        'Đợi con phản hồi và chơi luân phiên cùng con thật chậm.',
        'Thêm cùng lúc 4–5 luật chơi mới ngay lập tức.',
        'Cất hết toàn bộ xe đi.',
      ],
      correctIndex: 0,
      explanation:
        'Thay đổi thật chậm và tôn trọng nhịp luân phiên giúp con dần linh hoạt mà không quá tải.',
    },
  ],
  'sol-cog-socks': [
    {
      question: 'Cách bày dụng cụ hợp lý nhất khi dạy ghép đôi tất cho người mới bắt đầu là gì?',
      options: [
        'Bày 10 chiếc tất lẫn lộn nhiều họa tiết gần giống nhau.',
        'Đặt 1 chiếc mẫu rõ họa tiết trong giỏ và bày 2 lựa chọn khác biệt rõ rệt bên dưới.',
        'Dùng 2 chiếc tất khác hẳn kích thước để con phân biệt.',
      ],
      correctIndex: 1,
      explanation:
        'Hai cặp tất cùng kích thước nhưng khác họa tiết rõ trên nền đơn giản giúp trẻ tập trung nhận diện đúng.',
    },
    {
      question: 'Nếu trẻ chọn nhầm chiếc tất ở lần đầu tiên, bố mẹ nên xử trí thế nào?',
      options: [
        'Vội thay ngay chiếc mẫu khác.',
        'Giữ nguyên chiếc tất mẫu, khích lệ con nhìn lại để thử lại trong cùng lượt.',
        'Kết thúc buổi chơi ngay vì con làm chưa đúng.',
      ],
      correctIndex: 1,
      explanation:
        'Giữ nguyên mẫu giúp con có cơ hội tự đối chiếu lại hình ảnh và xây dựng thành công ngay trong lượt chơi.',
    },
  ],
  'sol-sen-1': [
    {
      question: 'Vai trò đúng của Góc yên tĩnh (Calm Corner) tại nhà là gì?',
      options: [
        'Góc phạt mỗi khi con làm sai hoặc khóc lóc.',
        'Nơi trú ẩn an toàn về ánh sáng/âm thanh để con nạp lại năng lượng và tự điều hòa.',
        'Phòng chơi sôi động có nhiều đèn nhấp nháy và loa nhạc to.',
      ],
      correctIndex: 1,
      explanation:
        'Góc yên tĩnh tuyệt đối không phải góc phạt; đó là vùng an toàn giúp giảm quá tải giác quan.',
    },
    {
      question: 'Vật dụng nào nên chuẩn bị sẵn trong Góc yên tĩnh để con chủ động khi thấy ồn?',
      options: [
        'Nệm gối mềm, chụp tai chống ồn, đồ chơi bóp mềm và thẻ “Ồn quá / Con muốn nghỉ”.',
        'Tivi bật âm lượng lớn.',
        'Quần áo còn nhiều mác cứng gây ngứa.',
      ],
      correctIndex: 0,
      explanation:
        'Công cụ điều hòa êm dịu và thẻ giao tiếp giúp trẻ chủ động báo nhu cầu nghỉ ngơi kịp thời.',
    },
  ],
  'sol-sen-2': [
    {
      question:
        'Trong bài tập đẩy tường / đồ chơi bóp tay, dấu hiệu quan trọng nhất để dừng lại là gì?',
      options: [
        'Khi đủ đúng 5 phút bất kể phản ứng của con.',
        'Dừng ngay khi thấy trẻ lùi lại, khó chịu hoặc từ chối hợp tác.',
        'Càng thấy con né tránh càng giữ chặt đẩy mạnh hơn.',
      ],
      correctIndex: 1,
      explanation:
        'Luôn quan sát nét mặt dễ chịu và tôn trọng ranh giới cảm giác của trẻ, không bao giờ ép lực.',
    },
    {
      question:
        'Mục tiêu chính của hoạt động bản thể nhẹ nhàng như đẩy tường 10s hoặc ôm gối êm là gì?',
      options: [
        'Thay thế hoàn toàn giấc ngủ trưa.',
        'Giúp trẻ tự điều hòa cảm giác cơ-khớp một cách lành mạnh theo nhịp tự chọn.',
        'Tăng cường thi đấu thể lực cường độ cao.',
      ],
      correctIndex: 1,
      explanation:
        'Tác động bản thể vừa sức giúp hệ thần kinh của trẻ tìm cảm giác êm dịu và ổn định hơn.',
    },
  ],
  'sol-gi-1': [
    {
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
    {
      question: 'Thói quen hỗ trợ tiêu hóa an toàn tại nhà kết hợp trong bữa ăn hằng ngày là gì?',
      options: [
        'Cho con ngồi ghế vững 90°–90°–90°, uống nước ấm và không dùng màn hình khi ăn.',
        'Tự ý kiêng hết tinh bột và sữa khi chưa hỏi bác sĩ.',
        'Bế con đi rong khắp nhà kèm điện thoại khi ăn.',
      ],
      correctIndex: 0,
      explanation:
        'Tư thế vững 90°–90°–90°, uống đủ nước ấm, massage bụng theo chiều kim đồng hồ và loại bỏ xao nhãng giúp đường tiêu hóa và phản xạ nhai nuốt tốt hơn.',
    },
  ],
  'sol-gi-2': [
    {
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
    {
      question:
        'Theo quy tắc Khay 80/20 trong SOS Feeding, tỷ lệ món ăn trên khay nên chia thế nào?',
      options: [
        '80% là món con đã quen ăn an toàn (để riêng ngăn) và 20% là 1 mẩu nhỏ món mới.',
        '100% toàn món rau mới để ép con thử.',
        'Trộn lẫn món mới vào trực tiếp món con thích nhất.',
      ],
      correctIndex: 0,
      explanation: 'Giữ 80% món an toàn không chạm món lạ giúp giảm lo âu giác quan trước bữa ăn.',
    },
  ],
  'sol-gi-3': [
    {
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
    {
      question:
        'Mỗi món bắc cầu mới cần được lặp lại ổn định bao lâu trước khi nối sang bước tiếp theo?',
      options: [
        'Lặp lại ổn định 5–7 bữa (không lén trộn rau giấu vị).',
        'Chỉ thử 1 bữa rồi bỏ ngay sang món khác.',
        'Đổi sang món luộc mềm ngay ngày hôm sau.',
      ],
      correctIndex: 0,
      explanation:
        'Sự nhất quán qua 5–7 bữa cùng việc giữ tin tưởng minh bạch giúp vị giác con làm quen bền vững.',
    },
  ],
  'sol-emo-1': [
    {
      question: 'Trong cơn Meltdown quá tải, ưu tiên số 1 trong 10 giây đầu của bố mẹ là gì?',
      options: [
        'Dọn vật sắc nhọn/dễ vỡ, hạ ánh sáng/tiếng ồn và giữ không gian an toàn cho con.',
        'Giảng giải dài dòng nguyên nhân đúng sai để con nghe theo.',
        'Bật đèn sáng rực và mở nhạc to để át tiếng khóc.',
      ],
      correctIndex: 0,
      explanation:
        'Trong cơn Meltdown trẻ mất khả năng tiếp thu lý lẽ; giảm kích thích và đảm bảo an toàn vật lý là quan trọng nhất.',
    },
    {
      question: 'Khi nhịp thở của con bắt đầu dịu lại sau cơn quá tải, bố mẹ nên nói thế nào?',
      options: [
        'Trách mắng vì con đã khóc to làm phiền mọi người.',
        'Giữ giọng trầm dịu và chỉ nói cụm 3 từ ngắn: “Mẹ ở đây”, “An toàn rồi”.',
        'Hỏi liên tục 5 câu hỏi tại sao.',
      ],
      correctIndex: 1,
      explanation:
        'Cụm từ ngắn giọng trầm giúp hệ thần kinh đang căng thẳng sớm ổn định lại mà không gây thêm áp lực ngôn ngữ.',
    },
  ],
  'sol-emo-2': [
    {
      question: 'Vì sao cần ngắt toàn bộ màn hình tối thiểu 45 phút trước giờ ngủ của trẻ?',
      options: [
        'Để tiết kiệm pin điện thoại.',
        'Vì ánh sáng xanh ức chế mạnh hormone melatonin khiến trẻ khó vào giấc sâu.',
        'Để con chạy nhảy vận động mạnh hơn trước khi lên giường.',
      ],
      correctIndex: 1,
      explanation:
        'Ngắt ánh sáng xanh 45 phút trước ngủ kết hợp chuỗi cố định giúp cơ thể tạo nhịp buồn ngủ tự nhiên.',
    },
    {
      question: 'Chuỗi vệ sinh giấc ngủ nào giúp tạo tín hiệu giờ ngủ ổn định nhất?',
      options: [
        'Mỗi ngày đổi một giờ ngủ khác nhau hoàn toàn.',
        'Giữ giờ lên giường cố định và lặp lại chuỗi êm dịu: Tắm ấm → Mặc đồ cotton → Đọc sách / tắt đèn vàng dịu.',
        'Chơi trò vận động mạnh ngay sát giờ đi ngủ.',
      ],
      correctIndex: 1,
      explanation:
        'Chuỗi hành động lặp lại cố định mỗi tối (kể cả cuối tuần) giúp con dự đoán được giờ ngủ êm ái.',
    },
  ],
  'sol-gi-4': [
    {
      question: 'Hoạt động chơi nào giúp tăng sức bền cơ miệng cho trẻ hay né đồ dai nhiều xơ?',
      options: [
        'Thổi bong bóng xà phòng, thổi còi và hút sinh tố/sữa chua đặc.',
        'Ép con nhai thịt gân dai khi hàm chưa ổn định.',
        'Chỉ cho con ăn đồ lỏng hoàn toàn suốt 1 năm.',
      ],
      correctIndex: 0,
      explanation:
        'Thổi bong bóng, thổi còi và hút thức uống đặc giúp rèn cơ môi, má, hàm nhẹ nhàng ngoài bữa ăn.',
    },
    {
      question:
        'Khi bổ sung chất xơ và tập đi vệ sinh cắt vòng lặp táo bón, tư thế ngồi bồn cầu đúng là gì?',
      options: [
        'Để hai chân lơ lửng hoàn toàn trên không.',
        'Ngồi bồn cầu 5–10p sau bữa chính 15–20p và có ghế kê chân để đầu gối cao hơn hông.',
        'Chỉ cho ngồi khi con đã nhịn đi tiêu quá 5 ngày.',
      ],
      correctIndex: 1,
      explanation:
        'Ghế kê chân nâng đầu gối cao hơn hông giúp thẳng góc trực tràng, hỗ trợ đi tiêu dễ dàng.',
    },
  ],
  'sol-sleep-1': [
    {
      question: 'Mỏ neo quan trọng nhất để tái thiết lập đồng hồ sinh học giấc ngủ cho trẻ là gì?',
      options: [
        'Cho con ngủ bù tới trưa vào cuối tuần.',
        'Cố định giờ thức dậy buổi sáng (cuối tuần lệch ≤ 30p) và đón nắng nhẹ 15–30p.',
        'Chơi trò vận động chạy nhảy thật mệt 15 phút trước lúc lên giường.',
      ],
      correctIndex: 1,
      explanation:
        'Giờ thức dậy cố định và ánh sáng mặt trời buổi sáng giúp đồng bộ nhịp tiết melatonin vào ban đêm.',
    },
    {
      question: 'Loại ánh sáng nào thích hợp cho đèn ngủ nếu trẻ sợ bóng tối hoàn toàn?',
      options: [
        'Đèn LED trắng sáng chói từ điều hòa/màn hình.',
        'Đèn ngủ ánh sáng đỏ hoặc hổ phách dịu kết hợp tiếng ồn trắng nhẹ (white noise).',
        'Đèn nhấp nháy đổi màu liên tục.',
      ],
      correctIndex: 1,
      explanation: 'Ánh sáng đỏ/hổ phách dịu không ức chế melatonin như ánh sáng xanh trắng.',
    },
  ],
  'sol-sleep-2': [
    {
      question: 'Mục đích của Thẻ thông hành giờ ngủ (Bedtime Pass) 1–2 thẻ/tối là gì?',
      options: [
        'Cho trẻ thoải mái chơi game thâu đêm.',
        'Đổi 1 yêu cầu ngắn (1 cái ôm hoặc 1 ngụm nước); hết thẻ con cần nằm yên trên giường.',
        'Phạt con nhịn uống nước nếu ra khỏi giường.',
      ],
      correctIndex: 1,
      explanation:
        'Bedtime Pass tạo ranh giới rõ ràng và dịu nhẹ giúp giảm hành vi ra khỏi giường lặp lại.',
    },
    {
      question:
        'Phản hồi nhàm chán (Boring Response) khi trẻ tỉnh giữa đêm được thực hiện thế nào?',
      options: [
        'Bật đèn sáng và đưa điện thoại xem hoạt hình cho đến khi ngủ lại.',
        'Không bật đèn sáng, không đưa màn hình hay trò chuyện dài; chỉ trấn an rất ngắn rồi đưa về giường.',
        'Chơi xếp hình cùng con 1 tiếng giữa đêm.',
      ],
      correctIndex: 1,
      explanation: 'Phản hồi cực ngắn không kích thích tránh củng cố thói quen thức chơi giữa đêm.',
    },
  ],
  'sol-loud-1': [
    {
      question:
        'Heavy Work (đẩy tường, nhào nặn, xách túi vừa sức) nên làm vào lúc nào hiệu quả nhất?',
      options: [
        '10–15 phút trước khi con vào giờ học hoặc nơi cần giữ yên tĩnh.',
        'Ngay giữa lúc trẻ đang hoảng loạn tột độ vì bị mắng.',
        'Ngay sát 5 phút trước giờ đi ngủ.',
      ],
      correctIndex: 0,
      explanation:
        'Nạp cảm giác bản thể chủ động 10–15p trước giờ học giúp hệ khớp-cơ đủ tín hiệu, giảm hét to hay xô đẩy.',
    },
    {
      question:
        'Nếu trẻ thường xuyên nói hét rất to bất chấp nhắc nhở, yếu tố thực thể nào cần kiểm tra?',
      options: [
        'Kiểm tra thính lực (loại trừ nghe kém thoáng qua như viêm tai giữa ứ dịch).',
        'Kiểm tra xem trẻ có thích hát hay không thôi.',
        'Quát to hơn để rèn kỷ luật.',
      ],
      correctIndex: 0,
      explanation:
        'Viêm tai giữa ứ dịch hoặc nghe kém nhẹ khiến trẻ nói rất to vì nghe giọng mình bị nhỏ.',
    },
  ],
  'sol-loud-2': [
    {
      question:
        'Trên Thước đo âm lượng 5 mức, giọng nói chuyện bình thường trong nhà/lớp là mức nào?',
      options: [
        'Mức 4 (Đỏ — Hét to).',
        'Mức 2 (Vàng — Nói chuyện bình thường trong nhà/lớp).',
        'Mức 0 (Xanh dương — Im lặng tuyệt đối).',
      ],
      correctIndex: 1,
      explanation:
        'Thước đo màu sắc giúp trẻ nhìn trực quan quy tắc âm lượng từng địa điểm mà không cần quát.',
    },
    {
      question:
        'Kỹ thuật Hạ tông ngược (Co-regulation) của bố mẹ khi con đang la hét quá to là gì?',
      options: [
        'Quát thật to át tiếng con: “Im ngay!”.',
        'Ngồi ngang tầm mắt, hạ giọng nhỏ hơn 1 nấc + ra ký hiệu tay hạ xuống và nhắc ngắn: “Giọng mức 2 nhé”.',
        'Bỏ đi khỏi phòng ngay lập tức không hướng dẫn.',
      ],
      correctIndex: 1,
      explanation:
        'Quát lại làm trẻ căng thẳng và hét to hơn; hạ tông ngược tạo hiệu ứng bình tĩnh lan tỏa.',
    },
  ],
  'sol-loud-3': [
    {
      question:
        'Khi nào bố mẹ nên dạy trò chơi phân biệt “Bàn tay dịu dàng” (vuốt thú bông vs bóp bóng)?',
      options: [
        'Lúc con đang bình tĩnh, vui vẻ để cảm nhận sự khác biệt lực tay.',
        'Giữa lúc con đang xô bạn ngã ngoài siêu thị.',
        'Khi con đang buồn ngủ gục.',
      ],
      correctIndex: 0,
      explanation:
        'Kỹ năng điều chỉnh lực tay cần luyện lúc bình tĩnh trước rồi mới nhắc lại bằng tín hiệu ngắn khi thực tế.',
    },
    {
      question: 'Hành vi thay thế đơn giản nên dạy thay cho việc hét to hay giật đồ là gì?',
      options: [
        'Chạm nhẹ 2 lần vào vai + nói “Mẹ ơi / Chơi với” (hoặc đưa thẻ tranh) và được đáp ứng ngay.',
        'Yêu cầu con nói trôi chảy câu 8 chữ trước khi đưa đồ.',
        'Bắt con khoanh tay im lặng 15 phút.',
      ],
      correctIndex: 0,
      explanation:
        'Đáp ứng ngay khi con chạm vai xin phép giúp thay thế hiệu quả thói quen hét hoặc giật đồ.',
    },
  ],
  'sol-sib-1': [
    {
      question: 'Khi trẻ đang tự đập đầu vào tường/sàn, xử trí an toàn tức thời đúng nhất là gì?',
      options: [
        'Bình tĩnh luồn gối mềm hoặc bàn tay mở vào giữa đầu con và vật cứng, chuyển ra chỗ thoáng.',
        'Khóa ghì chặt toàn thân con lại càng mạnh càng tốt.',
        'La hét khóc lóc và giảng giải con đang làm sai.',
      ],
      correctIndex: 0,
      explanation:
        'Chặn lực chấn thương bằng gối mềm/tay mở và giảm kích thích tránh gây thương tích mà không làm tăng hoảng loạn.',
    },
    {
      question:
        'Vì sao KHÔNG nên ghì chặt toàn thân trẻ khi con không gặp nguy hiểm tức thời quá lớn?',
      options: [
        'Vì khóa chặt toàn thân làm trẻ hoảng loạn và vùng vẫy mạnh hơn.',
        'Vì người lớn sẽ mỏi tay.',
        'Vì trẻ sẽ tự nhớ bài học khi tự đau.',
      ],
      correctIndex: 0,
      explanation:
        'Hạn chế ghì cứng toàn thân; chỉ che chắn hoặc giữ nhẹ cổ tay vừa đủ bảo vệ an toàn.',
    },
  ],
  'sol-sib-2': [
    {
      question:
        'Nguyên nhân nào phải ưu tiên kiểm tra #1 khi trẻ xuất hiện hành vi tự đập đầu hay cắn tay?',
      options: [
        'Đau thể chất ẩn (đau răng, viêm tai giữa, táo bón nặng, trào ngược) mà trẻ chưa nói được.',
        'Cho rằng trẻ cố tình làm nũng ăn vạ.',
        'Thưởng ngay điện thoại để trẻ quên đau.',
      ],
      correctIndex: 0,
      explanation:
        'Trẻ tự kỷ khó diễn đạt cơn đau âm ỉ và thường đập hoặc cắn đúng vùng đau; cần loại trừ nguyên nhân y tế trước tiên.',
    },
    {
      question: 'Dấu hiệu cảnh báo sớm (Rumbling stage) báo hiệu trẻ sắp bùng nổ là gì?',
      options: [
        'Mặt đỏ bừng, thở gấp, rên rỉ tăng dần, gồng cứng tay hoặc bịt chặt tai.',
        'Trẻ ngồi cười đùa thư giãn với đồ chơi.',
        'Trẻ ngủ sâu yên tĩnh.',
      ],
      correctIndex: 0,
      explanation:
        'Nhận diện sớm pha Rumbling giúp đưa thẻ xin nghỉ và giảm tải kịp thời trước khi dẫn tới tự làm đau.',
    },
  ],
};

export const SOLUTION_QUIZ_CHECKS: Record<string, SolutionQuizCheck> = Object.fromEntries(
  Object.entries(MATERIAL_VIDEO_TESTS).map(([id, questions]) => [id, questions[0]!])
);
