import type { LearningMaterial, VideoQuizQuestion } from '../types/solution.types';
import caLamSang2Video from '../../../../output/pdf/ca-16/v5/Lark20261207-210046.mp4';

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
  'sol-speech-ca2': {
    displayTitle: 'Gợi âm ngắn với bong bóng',
    shortDescription: 'Chờ 2–3 giây và gợi "bù", "nữa" khi thổi bong bóng.',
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
  {
    id: 'sol-speech-ca2',
    problemId: 'communication',
    topicId: 'expressive-speech',
    levelLabel: 'M1 · Gợi âm & từ đơn',
    sourceRef: 'Ca lâm sàng 2 · Bé A. 2 tuổi · 5–10 phút/lần',
    title: 'Ca lâm sàng 2: Gợi âm ngắn với thổi bong bóng',
    methodTag: 'Video ca lâm sàng · NDBI',
    durationLabel: '5–10 phút/lần',
    summary:
      'Hướng dẫn gợi âm đầu ("Bù...", "Nữa...") cho trẻ chậm nói chỉ kéo tay qua trò thổi bong bóng.',
    video: {
      src: caLamSang2Video,
      title: 'Ca lâm sàng 2: Bé A., 2 tuổi – chậm nói, chỉ dùng cử chỉ',
      duration: '03:45',
      keyTakeaway:
        'Trẻ không nói không có nghĩa là không giao tiếp — tạo cơ hội, chờ 2–3 giây, gợi âm ngắn rồi củng cố ngay.',
      chapters: [
        { time: '00:00', label: 'Vấn đề & nguyên nhân kéo tay' },
        { time: '01:25', label: 'Chờ 2–3s & gợi âm “Bù / Nữa”' },
        { time: '02:20', label: 'Bài tập 5 bước & mở rộng từ' },
      ],
    },
    steps: [
      'Thổi bong bóng vài lượt đầu để bé thích thú và chú ý.',
      'Ngừng thổi, cầm chai nhìn bé và chờ yên lặng 2–3 giây.',
      'Nếu bé chỉ kéo tay, nhắc một âm ngắn dễ thử: “Bù...” hoặc “Nữa...”.',
      'Khi bé bật âm gần đúng, thổi bong bóng ngay kèm lời khen: “Đúng rồi, con nói bù!”.',
      'Lặp 5–7 lượt trong 5–10 phút; khi quen hãy mở rộng sang “nữa bánh”, “nữa xe”.',
    ],
    doList: [
      'Đợi 2–3 giây trước khi gợi âm mẫu',
      'Củng cố ngay cả khi bé mới ê a gần đúng',
      'Duy trì phiên ngắn 5–10 phút, 2–3 lần/ngày',
    ],
    dontList: [
      'Không thổi ngay khi bé chỉ kéo tay hoặc khóc',
      'Không ép bé nói cả câu dài (“Con muốn thổi bóng nữa”)',
      'Không kéo dài quá lâu khiến bé chán',
    ],
    visualCards: [
      { title: 'Bù... / Nữa...', cue: 'Gợi một âm ngắn' },
      { title: 'Nữa bóng', cue: 'Ghép cụm 2 từ' },
      { title: 'Nữa bánh · Nữa xe', cue: 'Mở rộng hằng ngày' },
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
    {
      question: 'Mục đích của việc tắt TV/điện thoại và ngồi ngang tầm mắt con khi chơi 1-1 là gì?',
      options: [
        'Giúp con dễ nhìn thấy khẩu hình, ánh mắt và biểu cảm của bố mẹ.',
        'Để quay video rõ nét hơn.',
        'Để con chỉ nhìn vào đồ chơi mà không cần nhìn người lớn.',
      ],
      correctIndex: 0,
      explanation:
        'Không gian ít xao nhãng cùng vị trí ngang tầm mắt giúp kích hoạt chú ý chung tự nhiên.',
    },
    {
      question: 'Trong 3 lượt đầu tiên trước lượt dừng 3 giây, bố mẹ nên giữ nhịp chơi thế nào?',
      options: [
        'Kiểm tra kiến thức bằng nhiều câu hỏi khó liên tiếp.',
        'Chơi luân phiên vui nhộn, giữ giọng ngắn gọn để tạo đà hứng thú cho con.',
        'Cầm chặt món đồ chơi không cho con chạm vào lần nào.',
      ],
      correctIndex: 1,
      explanation:
        '3 lượt vui tạo kỳ vọng tích cực để đến lượt thứ 4 con chủ động liếc nhìn hoặc phát âm xin thêm.',
    },
    {
      question:
        'Khi con liếc mắt nhìn hoặc phát ra âm thanh ở lượt dừng 3 giây, phản ứng đúng là gì?',
      options: [
        'Chờ thêm 10 giây nữa xem con có tự nói câu dài không.',
        'Khen ngay lập tức và tiếp tục trò chơi (thổi bong bóng / lăn bóng) để củng cố.',
        'Đổi sang món đồ hoàn toàn khác.',
      ],
      correctIndex: 1,
      explanation:
        'Đáp ứng phần thưởng ngay lập tức giúp con liên kết ánh mắt/âm thanh với kết quả vui.',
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
    {
      question: 'Thẻ giao tiếp Quick-AAC/PECS ở giai đoạn đầu nên thiết kế hình ảnh ra sao?',
      options: [
        'Chụp ảnh chính món đồ thật hoặc món bánh con đang muốn ở kích thước rõ ràng.',
        'Chỉ viết chữ đen trên nền trắng không có hình.',
        'Dùng 15 biểu tượng trừu tượng ghép chung một thẻ.',
      ],
      correctIndex: 0,
      explanation: 'Ảnh chụp đồ vật thật giúp trẻ liên tưởng trực tiếp với món mình muốn nhận.',
    },
    {
      question: 'Nếu trẻ mới làm quen chưa tự cầm thẻ đưa, bố mẹ hỗ trợ thế nào là hợp lý?',
      options: [
        'Không hỗ trợ gì, cứ chờ 15 phút dù con đang cáu.',
        'Nhẹ nhàng cầm tay con đặt thẻ vào lòng bàn tay bạn rồi đưa đồ ngay, giảm dần hỗ trợ.',
        'Giấu đồ đi và phạt con không được ăn món đó nữa.',
      ],
      correctIndex: 1,
      explanation:
        'Hỗ trợ thể chất nhẹ nhàng từ sau/bên cạnh rồi rút dần giúp con học đúng thao tác trao thẻ.',
    },
    {
      question: 'Điều gì bố mẹ cần TRÁNH khi bắt đầu dạy con đổi thẻ Quick-AAC?',
      options: [
        'Giơ 2 lựa chọn quen thuộc rõ ràng.',
        'Giấu đồ quá lâu gây cáu gắt hoặc bày quá nhiều thẻ (> 3 thẻ) cùng lúc.',
        'Gọi rõ tên món đồ ngay khi trao cho con.',
      ],
      correctIndex: 1,
      explanation:
        'Bày tối đa 2–3 thẻ ban đầu và tránh giấu món quá lâu giúp con không bị nản hay quá tải.',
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
    {
      question: 'Khi con phát âm bập bẹ hoặc tạo tiếng kêu vui theo tranh sách, bố mẹ nên làm gì?',
      options: [
        'Bắt chước lại âm thanh của con với vẻ thích thú để kéo dài tương tác.',
        'Sửa lỗi phát âm nghiêm khắc từng âm tiết.',
        'Đóng sách lại ngay lập tức.',
      ],
      correctIndex: 0,
      explanation:
        'Bắt chước lại âm thanh của con cho thấy bạn đang lắng nghe và khuyến khích con giao tiếp tiếp.',
    },
    {
      question: 'Khoảng cách phù hợp nhất khi gọi tên con để luyện phản xạ quay đầu là bao nhiêu?',
      options: [
        'Đứng ngoài sân gọi vọng vào trong nhà.',
        'Ở gần dưới 1.5m, hướng về phía con và giữ ngang tầm nhìn.',
        'Gọi từ sau lưng ở phòng bên cạnh.',
      ],
      correctIndex: 1,
      explanation: 'Cự ly dưới 1.5m giúp âm thanh rõ ràng, dễ kết hợp chạm vai nhẹ khi cần hỗ trợ.',
    },
    {
      question: 'Nếu đã gọi tên 1 lần rõ ràng mà con chưa quay lại nhìn, bước tiếp theo là gì?',
      options: [
        'Gọi liên tục 10 lần thật to hơn.',
        'Chạm nhẹ vào vai con và đưa món đồ ưa thích vào tầm nhìn để tạo kết nối vui.',
        'Quay đi làm việc khác mà không hướng dẫn.',
      ],
      correctIndex: 1,
      explanation:
        'Chạm vai nhẹ + vật ưa thích giúp thu hút chú ý êm dịu mà không làm con nhờn tiếng gọi tên.',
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
    {
      question:
        'Khi bắt đầu một hoạt động trên dải lịch trình TEACCH, bố mẹ nên nói câu mẫu thế nào?',
      options: [
        'Nói câu ngắn gọn chỉ thẳng thẻ đầu tiên: “Bây giờ: Xếp hình”.',
        'Đọc toàn bộ kế hoạch chi tiết của cả tuần trong 5 phút.',
        'Không chỉ vào thẻ nào, tự nhắc miệng từ xa.',
      ],
      correctIndex: 0,
      explanation:
        'Chỉ trực tiếp vào thẻ kèm cụm 2–3 từ giúp con liên kết hình ảnh với hoạt động hiện tại.',
    },
    {
      question: 'Vai trò của chiếc hộp “Đã xong” đặt cuối dải thẻ TEACCH là gì?',
      options: [
        'Để con tự tháo thẻ vừa hoàn thành thả vào, cảm nhận rõ việc đã kết thúc.',
        'Để đựng đồ chơi bị hỏng.',
        'Để bố mẹ giấu hết thẻ lịch trình đi.',
      ],
      correctIndex: 0,
      explanation:
        'Thao tác tự thả thẻ vào hộp “Đã xong” giúp trẻ dễ dàng đóng lại việc cũ trước khi chuyển việc mới.',
    },
    {
      question: 'Điều gì nên tránh để lịch trình trực quan luôn đáng tin cậy với con?',
      options: [
        'Giữ cố định vị trí dải thẻ ở nơi dễ nhìn.',
        'Thay đổi lịch đột ngột mà không báo trước bằng thẻ thay đổi.',
        'Dùng ảnh chụp thật quen thuộc với con.',
      ],
      correctIndex: 1,
      explanation:
        'Khi cần đổi lịch, hãy báo trước và đổi thẻ trực quan cùng con để giảm lo âu đột ngột.',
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
    {
      question: 'Vị trí đặt đồng hồ màu (Visual Timer) hợp lý nhất khi con đang chơi là ở đâu?',
      options: [
        'Cất trong túi xách của mẹ cho tới lúc hết giờ.',
        'Đặt ngay trong tầm mắt con từ trước khi bắt đầu giờ chơi.',
        'Treo trên cao ngoài tầm nhìn của con.',
      ],
      correctIndex: 1,
      explanation: 'Con nhìn thấy phần màu thu hẹp dần giúp não bộ chủ động chuẩn bị chuyển tiếp.',
    },
    {
      question: 'Loại âm báo khi hết giờ trên đồng hồ trực quan nên chọn như thế nào?',
      options: [
        'Chuông dịu nhẹ nhàng kèm đếm ngược 3-2-1.',
        'Còi báo động chói tai giật mình.',
        'Không bật đồng hồ, chỉ giật ngay đồ chơi.',
      ],
      correctIndex: 0,
      explanation:
        'Âm báo dịu tránh gây giật mình quá tải giác quan ở thời điểm kết thúc hoạt động.',
    },
    {
      question: 'Khung thời gian nào dễ tạo phản kháng nhất nếu bố mẹ làm sai khi chuyển việc?',
      options: [
        'Nhắc trước ở mốc 5 phút và 1 phút.',
        'Ngắt ngang thiết bị/đồ chơi đột ngột mà không có vùng đệm báo trước.',
        'Cho con chọn việc tiếp theo sau khi dừng chơi.',
      ],
      correctIndex: 1,
      explanation:
        'Ngắt đột ngột không báo trước khiến trẻ hụt hẫng và phản ứng mạnh để giữ quyền kiểm soát.',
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
    {
      question:
        'Trước khi thêm biến thể nhỏ (đường hầm / cầu trượt), bạn cần làm gì trong 1–2 phút đầu?',
      options: [
        'Ngồi cạnh bắt chước đúng cách con đang chơi để tạo cảm giác đồng điệu.',
        'Tịch thu hết xe và chuyển sang bảng chữ cái.',
        'Chỉnh sửa lại toàn bộ hàng xe con đã xếp cho thẳng hàng theo ý mình.',
      ],
      correctIndex: 0,
      explanation:
        'Đồng điệu trước giúp con thấy an toàn và mở lòng đón nhận sự tham gia của bố mẹ.',
    },
    {
      question: 'Ví dụ nào là một “biến thể nhỏ” phù hợp với trò xếp xe thành hàng dài?',
      options: [
        'Đặt một chiếc hộp giấy làm đường hầm cho xe chạy qua luân phiên.',
        'Đổi sang chơi ghép chữ tiếng Anh 20 phút.',
        'Giấu hết xe ô tô đi để con thôi xếp hàng.',
      ],
      correctIndex: 0,
      explanation:
        'Biến thể giữ nguyên món đồ yêu thích nhưng mở ra thêm 1 hành động tương tác nhẹ.',
    },
    {
      question: 'Điều tuyệt đối nên tránh khi tham gia trò chơi lặp lại của con là gì?',
      options: [
        'Chờ nhịp phản hồi của con.',
        'Phá hàng đồ chơi con vừa xếp hoặc kéo giật đồ ra khỏi tay con.',
        'Nói câu ngắn vui vẻ gắn với đồ chơi.',
      ],
      correctIndex: 1,
      explanation:
        'Phá hàng đồ chơi gây mất an toàn tâm lý và khiến con né tránh tương tác cùng bạn.',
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
    {
      question: 'Cách chọn màu sắc/họa tiết tất giúp trẻ dễ quan sát lúc mới luyện ghép đôi là gì?',
      options: [
        'Hai chiếc tất khác hẳn họa tiết (như sọc xanh vs chấm vàng) trên nền bàn đơn giản.',
        'Nhiều chiếc tất màu trắng gần như giống hệt nhau trên thảm nhiều hoa văn.',
        'Dùng tất siêu nhỏ trộn lẫn cùng đồ chơi xếp hình.',
      ],
      correctIndex: 0,
      explanation:
        'Họa tiết tương phản rõ trên nền đơn giản giúp mắt trẻ không bị nhiễu khi tìm điểm giống.',
    },
    {
      question: 'Khi trẻ ghép đúng đôi tất với mẫu trong giỏ, bố mẹ nên phản hồi thế nào?',
      options: [
        'Khen ngay lập tức và gọi tên đặc điểm (“Đúng rồi, cùng sọc xanh!”).',
        'Im lặng dọn đi không nói gì.',
        'Chê chậm rồi bắt làm lại 5 lần liền.',
      ],
      correctIndex: 0,
      explanation:
        'Lời khen ngắn kèm từ khóa đặc điểm giúp con vừa vui vừa học thêm khái niệm màu sắc/họa tiết.',
    },
    {
      question: 'Kích thước giữa chiếc tất mẫu và các chiếc lựa chọn bên dưới nên thế nào?',
      options: [
        'Cùng kích thước tương đương để con tập trung nhìn đúng màu và họa tiết.',
        'Một chiếc rất to và một chiếc rất nhỏ để gợi ý kích thước.',
        'Mỗi chiếc một kiểu dài ngắn hoàn toàn khác nhau.',
      ],
      correctIndex: 0,
      explanation:
        'Đồng nhất kích thước giúp bài luyện rèn đúng kỹ năng phân biệt đặc điểm trực quan.',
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
    {
      question: 'Ánh sáng và vị trí đặt Góc yên tĩnh (Calm Corner) trong nhà nên như thế nào?',
      options: [
        'Khu vực ít người qua lại, ánh sáng dịu nhẹ, tránh đèn huỳnh quang nhấp nháy.',
        'Ngay giữa lối đi phòng khách sát loa tivi.',
        'Gần cửa sổ nắng gắt chói chang buổi trưa.',
      ],
      correctIndex: 0,
      explanation:
        'Không gian ít tiếng ồn và ánh sáng dịu giúp hệ giác quan đang căng thẳng nhanh hạ tải.',
    },
    {
      question: 'Ai nên là người quyết định thời gian con ngồi nghỉ ở Góc yên tĩnh?',
      options: [
        'Để con chủ động chọn vào và nghỉ tới khi bình tĩnh lại (hoặc theo đồng hồ cát nhẹ).',
        'Khóa cửa bắt con ngồi úp mặt đủ 30 phút làm hình phạt.',
        'Kéo con ra ngay sau 10 giây dù con chưa dịu lại.',
      ],
      correctIndex: 0,
      explanation:
        'Tôn trọng quyền tự điều chỉnh giúp Góc yên tĩnh thực sự là nơi an toàn nạp năng lượng.',
    },
    {
      question:
        'Chi tiết nhỏ nào trên quần áo có thể âm thầm gây quá tải xúc giác khiến con cáu gắt?',
      options: [
        'Mác cổ áo cứng cọ vào da hoặc vải quá thô ráp.',
        'Áo thun cotton mềm mại.',
        'Quần co giãn vừa vặn.',
      ],
      correctIndex: 0,
      explanation:
        'Cắt bỏ mác cứng và ưu tiên vải mềm là bước hỗ trợ cảm giác đơn giản nhưng rất hiệu quả.',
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
    {
      question: 'Mỗi lượt chơi “Đẩy tường” an toàn cùng trẻ thường kéo dài khoảng bao lâu?',
      options: [
        'Khoảng 10 giây nhẹ nhàng khi trẻ hào hứng hợp tác.',
        'Liên tục 15 phút không nghỉ.',
        'Đẩy mạnh hết sức tới khi trẻ mỏi nhừ.',
      ],
      correctIndex: 0,
      explanation:
        'Mỗi lượt ngắn 10 giây kết hợp nghỉ quan sát biểu cảm giúp bài tập luôn vui và vừa sức.',
    },
    {
      question: 'Ngoài đẩy tường, dụng cụ đơn giản nào ở nhà giúp trẻ bóp tay điều hòa êm ái?',
      options: [
        'Bóng cao su bóp mềm hoặc gối ôm êm ái.',
        'Vật cứng sắc cạnh hay đồ dễ vỡ.',
        'Đồ chơi phát nhạc ầm ĩ đèn chớp.',
      ],
      correctIndex: 0,
      explanation:
        'Bóng mềm/gối êm cung cấp lực nén bản thể nhẹ nhàng mà không kích thích quá tải thính/thị giác.',
    },
    {
      question: 'Nguyên tắc chung cho thực đơn giác quan (Sensory Diet) tại nhà là gì?',
      options: [
        'Theo nhịp cá nhân của con, quan sát nét mặt dễ chịu và duy trì đều đặn ngắn gọn.',
        'Áp dụng máy móc giống hệt mọi trẻ khác.',
        'Chỉ làm khi trẻ đang khóc la mất kiểm soát.',
      ],
      correctIndex: 0,
      explanation:
        'Mỗi trẻ có ngưỡng giác quan riêng; lắng nghe phản hồi cơ thể con là chìa khóa an toàn.',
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
    {
      question:
        'Biểu hiện cơ thể nào ở trẻ chưa nói được có thể gợi ý con đang đau bụng hoặc trào ngược?',
      options: [
        'Tỳ bụng vào cạnh bàn/ghế, ưỡn người, khó chịu bất thường hoặc hay tỉnh giấc đêm.',
        'Ngồi chơi xếp hình yên tĩnh.',
        'Cười đùa thoải mái sau bữa ăn.',
      ],
      correctIndex: 0,
      explanation:
        'Hành vi tỳ bụng, ưỡn người hay giật mình đêm thường liên quan tới khó chịu đường tiêu hóa ẩn.',
    },
    {
      question: 'Nhật ký Tiêu hóa dùng thang Bristol giúp bố mẹ theo dõi điều gì mỗi ngày?',
      options: [
        'Số lần đi tiêu và độ cứng/mềm của phân để phát hiện sớm táo bón.',
        'Chiều cao từng ngày.',
        'Thời gian xem tivi của cả nhà.',
      ],
      correctIndex: 0,
      explanation:
        'Ghi nhận phân theo thang Bristol mất chỉ vài phút mỗi ngày nhưng cung cấp dữ liệu rất giá trị cho bác sĩ nhi.',
    },
    {
      question: 'Điều gì bố mẹ KHÔNG nên tự ý làm khi nghi con khó tiêu hay nhạy cảm thực phẩm?',
      options: [
        'Cho con uống đủ nước ấm hằng ngày.',
        'Tự ý áp dụng chế độ kiêng khem cực đoan thiếu chất khi chưa có chỉ định của bác sĩ.',
        'Ghi lại món ăn và triệu chứng đi kèm để trao đổi với bác sĩ nhi.',
      ],
      correctIndex: 1,
      explanation:
        'Kiêng khem cực đoan thiếu cơ sở y khoa dễ khiến trẻ tự kỷ đang kén ăn bị thiếu hụt dinh dưỡng nghiêm trọng.',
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
    {
      question: 'Thứ tự 3 nấc đầu tiên của thang giải mẫn cảm 6 nấc SOS Feeding là gì?',
      options: [
        'Nhai nuốt ngay → Liếm → Ngửi.',
        '(1) Trên bàn/đĩa → (2) Tương tác bằng thìa dĩa → (3) Ngửi mùi.',
        'Bắt ngậm trong miệng 5 phút ngay từ bữa đầu.',
      ],
      correctIndex: 1,
      explanation:
        'Đi tuần tự từ nhìn trên đĩa, chạm qua thìa dĩa rồi mới tới ngửi giúp trẻ giảm sợ hãi giác quan.',
    },
    {
      question:
        'Cần lặp lại tiếp xúc món mới thoải mái tối thiểu khoảng bao nhiêu lần trước khi trẻ sẵn sàng thử ăn?',
      options: [
        'Chỉ 1 lần duy nhất; không ăn là bỏ hẳn.',
        'Ít nhất 10–15 lần tiếp xúc không áp lực (nhìn, ngửi, chạm, nếm thử).',
        '100 lần trong cùng 1 ngày.',
      ],
      correctIndex: 1,
      explanation:
        'Vị giác và hệ giác quan của trẻ nhạy cảm cần khoảng 10–15 lần làm quen êm ái để bớt phản xạ né tránh.',
    },
    {
      question: 'Thói quen nào trong bữa ăn nên loại bỏ để con tập trung cảm nhận món ăn an toàn?',
      options: [
        'Tắt điện thoại/TV và tuyệt đối không ép nhét thức ăn vào miệng con.',
        'Đặt thêm “Bát học hỏi” bên cạnh khay ăn.',
        'Giữ khay ăn có vách ngăn rõ ràng.',
      ],
      correctIndex: 0,
      explanation:
        'Ăn khi xem màn hình khiến con nuốt thụ động mất nhận biết kết cấu, còn ép ăn tạo sang chấn sợ bữa ăn.',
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
    {
      question: 'Tư thế ngồi ghế ăn chuẩn hỗ trợ nhai nuốt an toàn trong Food Chaining là gì?',
      options: [
        'Tư thế 90°–90°–90°: hông, đầu gối vuông 90° và bàn chân chạm bệ kê vững vàng.',
        'Hai chân buông thõng đung đưa trên ghế cao.',
        'Ngồi tựa ngửa trên ghế sofa vừa xem TV vừa ăn.',
      ],
      correctIndex: 0,
      explanation:
        'Bàn chân có điểm tựa vững giúp ổn định thân mình, hỗ trợ lực nhai hàm và phản xạ nuốt an toàn.',
    },
    {
      question: 'Vì sao KHÔNG nên lén xay giấu rau vào món cơm trắng quen thuộc của trẻ?',
      options: [
        'Vì tốn thêm một cái thìa.',
        'Vì khi phát hiện vị/màu lạ, trẻ dễ mất tin tưởng và từ chối luôn cả món quen đang ăn.',
        'Vì rau xanh làm cơm ngon hơn quá nhiều.',
      ],
      correctIndex: 1,
      explanation:
        'Trẻ nhạy cảm giác quan phát hiện biến đổi rất tinh; minh bạch giúp giữ an toàn với 80% món quen.',
    },
    {
      question: 'Bước khởi đầu khi thiết kế chuỗi Food Chaining tại nhà là làm gì?',
      options: [
        'Liệt kê 3–5 món quen con ăn tốt để tìm điểm chung (hình que, độ giòn, màu sắc).',
        'Mua 10 loại rau củ có mùi nồng nhất bày cùng lúc.',
        'Cắt bỏ hoàn toàn món khoai tây quen của con.',
      ],
      correctIndex: 0,
      explanation:
        'Hiểu rõ đặc tính giác quan con đang thích giúp chọn bước bắc cầu tự nhiên và ít chống đối nhất.',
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
    {
      question: 'Điểm khác nhau cốt lõi giữa cơn Meltdown (quá tải) và ăn vạ đòi hỏi là gì?',
      options: [
        'Meltdown là phản ứng quá tải hệ thần kinh mất kiểm soát, không dừng ngay kể cả khi được đáp ứng.',
        'Meltdown là cố ý làm nũng để xem tivi.',
        'Không có điểm khác nhau nào.',
      ],
      correctIndex: 0,
      explanation:
        'Hiểu đúng Meltdown là quá tải giúp bố mẹ ưu tiên hạ kích thích và giữ an toàn thay vì quát phạt.',
    },
    {
      question: 'Điều gì bố mẹ KHÔNG nên làm trong lúc con đang ở đỉnh cơn hoảng loạn Meltdown?',
      options: [
        'Dọn gọn đồ sắc nhọn ở gần.',
        'Giảng giải đạo lý dài dòng, quát mắng hay ghì siết chặt gây hoảng loạn thêm.',
        'Hạ ánh sáng và giảm tiếng ồn phòng.',
      ],
      correctIndex: 1,
      explanation:
        'Giảng giải hoặc trách phạt giữa cơn quá tải chỉ đổ thêm kích thích thính giác/cảm xúc cho trẻ.',
    },
    {
      question: 'Sau khi con đã hoàn toàn bình tĩnh trở lại, việc hữu ích bố mẹ nên làm là gì?',
      options: [
        'Ghi nhanh lại tiền đề A-B-C (tiếng ồn, ánh sáng, đói, chuyển việc) để phòng ngừa lần sau.',
        'Nhắc lại lỗi lầm của con suốt cả buổi tối.',
        'Ép con ngồi học bù gấp đôi ngay lập tức.',
      ],
      correctIndex: 0,
      explanation:
        'Theo dõi yếu tố kích hoạt trước cơn giúp điều chỉnh môi trường và giảm tần suất quá tải về sau.',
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
    {
      question:
        'Ánh sáng và nhiệt độ phòng ngủ buổi tối lý tưởng cho trẻ nhạy cảm giác quan là gì?',
      options: [
        'Đèn phòng vàng dịu ấm áp, không nhấp nháy và nhiệt độ mát ổn định.',
        'Bật đèn tuýp trắng sáng chói suốt đêm.',
        'Đóng kín bí bức, ánh sáng đèn đổi màu liên tục.',
      ],
      correctIndex: 0,
      explanation:
        'Ánh sáng dịu ấm và không gian mát giúp cơ thể dễ chuyển sang trạng thái nghỉ ngơi.',
    },
    {
      question: 'Nên làm gì vào cuối tuần với khung giờ lên giường của trẻ?',
      options: [
        'Vẫn giữ giờ lên giường và chuỗi ngủ cố định gần như ngày thường.',
        'Cho con thức khuya thêm 3 tiếng mỗi tối thứ Bảy.',
        'Bỏ hoàn toàn chu trình tắm ấm đọc sách.',
      ],
      correctIndex: 0,
      explanation: 'Giữ nếp ổn định cuối tuần tránh làm rối đồng hồ sinh học vào đầu tuần.',
    },
    {
      question: 'Hoạt động nào cần TRÁNH ngay sát 30–45 phút trước giờ đi ngủ?',
      options: [
        'Đọc sách tranh giọng êm nhẹ.',
        'Chơi vận động mạnh (chạy nhảy, vật lộn, kích thích cao) ngay sát giờ ngủ.',
        'Mặc đồ cotton mềm mại dễ chịu.',
      ],
      correctIndex: 1,
      explanation:
        'Vận động mạnh làm tăng nhịp tim và hưng phấn thần kinh, khiến con khó đi vào giấc ngủ.',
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
    {
      question:
        'Thời điểm phù hợp để cho con chơi sờ, phân loại, rửa rau củ giảm sợ kết cấu là khi nào?',
      options: [
        'Ngoài bữa ăn lúc con chưa đói và không có áp lực phải ăn ngay.',
        'Ngay lúc con đang cáu gắt vì đói meo.',
        'Ép con cầm ngay miếng rau đưa lên miệng khi đang khóc.',
      ],
      correctIndex: 0,
      explanation:
        'Tiếp xúc rau củ dưới dạng trò chơi lúc thoải mái giúp giảm nhạy cảm xúc giác tay trước bữa ăn.',
    },
    {
      question: 'Cách bổ sung chất xơ nào vừa giúp giảm táo bón vừa tôn trọng trẻ kén kết cấu?',
      options: [
        'Thêm chất xơ ẩn đúng kết cấu con quen (yến mạch xay, hạt chia nở, bí đỏ nghiền mịn).',
        'Bắt con nuốt ngay cả cọng rau sống to xơ cứng.',
        'Cắt hoàn toàn nước uống ban ngày.',
      ],
      correctIndex: 0,
      explanation:
        'Chất xơ ẩn đúng kết cấu quen giúp cải thiện nhu động ruột êm dịu mà không gây hoảng sợ vị giác.',
    },
    {
      question: 'Thời điểm vàng để cho trẻ ngồi bồn cầu tập thói quen đều đặn mỗi ngày là lúc nào?',
      options: [
        'Khoảng 15–20 phút sau bữa ăn chính (ngồi êm 5–10 phút có ghế kê chân).',
        'Lúc trẻ đang buồn ngủ díp mắt lúc nửa đêm.',
        'Ngồi liên tục 40 phút không đứng dậy.',
      ],
      correctIndex: 0,
      explanation:
        'Phản xạ dạ dày–đại tràng hoạt động tự nhiên mạnh nhất sau bữa ăn 15–20 phút giúp đi tiêu dễ hơn.',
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
    {
      question: 'Khoảng nhiệt độ phòng ngủ êm dịu và thoáng khí được khuyến nghị là bao nhiêu?',
      options: [
        'Khoảng 20–24°C, kết hợp ga gối cotton mềm không mác.',
        'Nóng trên 30°C để con ra mồ hôi.',
        'Lạnh buốt dưới 14°C.',
      ],
      correctIndex: 0,
      explanation: 'Nhiệt độ phòng mát vừa 20–24°C giúp trẻ ngủ sâu và giảm tỉnh giấc vì bí nóng.',
    },
    {
      question:
        'Cách sử dụng âm thanh và rèm phòng giúp trẻ ngủ ngon, không bị giật mình bởi tạp âm?',
      options: [
        'Bật tiếng ồn trắng đều (white noise/quạt êm), kéo rèm cản sáng và che bớt đèn LED thiết bị.',
        'Để chuông báo tin nhắn điện thoại reo cạnh gối.',
        'Bật tivi nói chuyện suốt cả đêm.',
      ],
      correctIndex: 0,
      explanation:
        'Tiếng ồn trắng đều tạo phông âm thanh dịu che lấp tiếng động đột ngột từ đường phố hoặc nhà bên.',
    },
    {
      question: 'Lưu ý an toàn quan trọng đối với chăn nặng (weighted blanket) cho trẻ nhỏ là gì?',
      options: [
        'Không tự ý dùng chăn nặng khi chưa có tư vấn OT và trẻ chưa đủ khả năng tự hất bỏ chăn.',
        'Đắp càng nặng càng tốt cho mọi trẻ sơ sinh và trẻ nhỏ.',
        'Trùm kín lên cả mặt và đầu để chắn sáng.',
      ],
      correctIndex: 0,
      explanation:
        'An toàn hô hấp là trên hết; trẻ phải tự hất bỏ được chăn và có tư vấn cân nặng phù hợp từ chuyên gia OT.',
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
    {
      question:
        'Kỹ thuật Bedtime Fading áp dụng thế nào khi trẻ trằn trọc hơn 30–60 phút chưa ngủ được?',
      options: [
        'Tạm lùi giờ lên giường sát thời điểm con thực sự buồn ngủ, sau nhiều đêm ổn mới kéo sớm dần mỗi 15 phút.',
        'Ép con nằm trên giường từ 18h tối dù mắt còn tỉnh táo hoàn toàn.',
        'Bỏ hẳn việc đi ngủ sớm suốt 1 năm.',
      ],
      correctIndex: 0,
      explanation:
        'Lùi giờ sát lúc buồn ngủ tự nhiên cắt liên kết giữa giường ngủ và cảm giác bứt rứt trằn trọc.',
    },
    {
      question:
        'Sau một đêm con bị mất ngủ hoặc thức đêm nhiều, lịch sinh hoạt hôm sau nên điều chỉnh thế nào?',
      options: [
        'Giảm tải bài học khó và xen kẽ thêm các khoảng nghỉ giác quan ngắn cho con.',
        'Bắt học tăng gấp đôi buổi sáng hôm sau.',
        'Cho con ngủ bù 4 tiếng vào chiều muộn sát tối.',
      ],
      correctIndex: 0,
      explanation:
        'Giảm tải khi thiếu ngủ giúp phòng tránh meltdown, trong khi giữ giờ dậy đều để tối hôm sau ngủ ngon lại.',
    },
    {
      question:
        'Công cụ theo dõi nào giúp bố mẹ và bác sĩ nhận ra quy luật rối loạn giấc ngủ của con?',
      options: [
        'Ghi Nhật ký giấc ngủ đơn giản (giờ lên giường, giờ vào giấc, số lần tỉnh đêm).',
        'Chỉ đoán theo trí nhớ cuối tháng.',
        'Không cần theo dõi gì cả.',
      ],
      correctIndex: 0,
      explanation:
        'Nhật ký giấc ngủ 7–14 ngày chỉ rõ xu hướng giờ buồn ngủ thực và các yếu tố làm gián đoạn giấc ngủ.',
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
    {
      question: 'Vì sao một số trẻ tự kỷ hay hét to hoặc ôm ghì, xô đẩy mạnh tay bất ngờ?',
      options: [
        'Do hệ cảm nhận bản thể (Proprioception) kém nhạy, trẻ làm mạnh để não nạp đủ tín hiệu vị trí khớp–cơ.',
        'Do trẻ thích trêu chọc người khác mọi lúc.',
        'Do trẻ ăn quá nhiều rau xanh.',
      ],
      correctIndex: 0,
      explanation:
        'Hiểu đúng nhu cầu nạp cảm giác bản thể giúp cung cấp bài tập Heavy Work an toàn thay thế hành vi mạnh tay.',
    },
    {
      question: 'Hoạt động vùng miệng an toàn nào giúp xả tín hiệu bản thể vùng hàm giảm cắn/hét?',
      options: [
        'Nhai đồ giòn an toàn (cà rốt, táo, bánh giòn) hoặc vòng nhai trị liệu chuyên dụng (chewelry).',
        'Cắn đồ vật sắc nhọn hoặc bút nhựa cứng.',
        'Không cho con nhai bất cứ đồ ăn giòn nào.',
      ],
      correctIndex: 0,
      explanation:
        'Đồ nhai trị liệu hoặc thực phẩm giòn cung cấp phản hồi khớp hàm an toàn và có kiểm soát.',
    },
    {
      question: 'Phản ứng nào của bố mẹ khi con hét to chỉ làm con căng thẳng và hét lớn hơn?',
      options: [
        'Quát mắng lớn tiếng hoặc trách phạt nặng lời.',
        'Duy trì bài tập Heavy Work đều đặn trước lúc cần yên tĩnh.',
        'Chuẩn bị sẵn bóng bóp tay mềm cho con cầm khi di chuyển.',
      ],
      correctIndex: 0,
      explanation:
        'Quát mắng làm tăng kích thích căng thẳng khiến trẻ càng mất kiểm soát âm lượng.',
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
    {
      question:
        'Mức 1 (Xanh lá) và Mức 0 (Xanh dương) trên thước âm lượng tương ứng với giọng nói nào?',
      options: [
        'Mức 0: Im lặng; Mức 1: Giọng thì thầm êm nhẹ.',
        'Mức 0: Hét hết cỡ; Mức 1: Hát lớn.',
        'Hai mức giống hệt nhau là nói to.',
      ],
      correctIndex: 0,
      explanation:
        'Phân biệt màu rõ ràng (0 Im lặng – 1 Thì thầm – 2 Bình thường) giúp con hiểu chính xác kỳ vọng ở từng nơi.',
    },
    {
      question: 'Trước khi cùng con bước vào lớp học, thang máy hoặc phòng khám, bố mẹ nên làm gì?',
      options: [
        'Chỉ vào mức mục tiêu trên bảng màu âm lượng (ví dụ: Mức 1 hoặc Mức 2) để báo trước.',
        'Đợi con vào trong hét lên rồi mới trách phạt.',
        'Bịt miệng con bằng tay suốt khi đi.',
      ],
      correctIndex: 0,
      explanation:
        'Nhắc trực quan trước khi vào môi trường yên tĩnh giúp con chuẩn bị tốt hơn nhiều so với nhắc sau khi đã hét.',
    },
    {
      question:
        'Trong không gian ồn ào có nhiều tạp âm (siêu thị/tiệc), vật dụng nào giúp con bớt hét át tiếng ồn?',
      options: [
        'Đeo tai nghe giảm ồn êm dịu và chuyển sang lời nhắc tích cực “Giọng mức 2 nhé”.',
        'Bật thêm nhạc trên điện thoại cho to hơn tạp âm.',
        'Nói “Đừng hét nữa!” thật to liên tiếp.',
      ],
      correctIndex: 0,
      explanation:
        'Giảm tải âm thanh đầu vào bằng tai nghe êm giúp trẻ dễ kiểm soát giọng nói bình tĩnh hơn.',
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
    {
      question: 'Trong trò chơi “Bàn tay dịu dàng”, đồ vật nào tượng trưng cho cảm giác chạm nhẹ?',
      options: [
        'Vuốt nhẹ thú bông mềm hoặc chạm bong bóng sao cho không vỡ.',
        'Ném mạnh bóng cao su vào tường.',
        'Đập tay xuống mặt bàn gỗ.',
      ],
      correctIndex: 0,
      explanation:
        'So sánh trực tiếp cảm giác vuốt thú bông (nhẹ) vs bóp bóng cứng (mạnh) giúp con cảm nhận rõ sự khác biệt lực tay.',
    },
    {
      question:
        'Truyện xã hội (Social Stories) chuẩn bị cho con trước khi đi chơi nên có độ dài thế nào?',
      options: [
        'Ngắn gọn 3–4 câu rõ ràng kèm tranh minh họa giữ tay chân dịu dàng.',
        'Sách chữ dày 50 trang không có hình.',
        'Chỉ kể lúc con đang giật đồ bạn.',
      ],
      correctIndex: 0,
      explanation:
        'Truyện ngắn 3–4 câu kèm hình ảnh trực quan dễ nhớ và phù hợp khả năng chú ý của trẻ.',
    },
    {
      question: 'Điều gì bố mẹ KHÔNG nên làm nếu con đang rất phấn khích chạy nhảy quá mức?',
      options: [
        'Hạ tải cho con dịu lại trước.',
        'Bắt con ngồi ngay lập tức để học một quy tắc xã hội hoàn toàn mới.',
        'Khen ngợi ở các buổi tập trước khi con làm đúng.',
      ],
      correctIndex: 1,
      explanation:
        'Khi hệ thần kinh đang hưng phấn cao, việc dạy quy tắc mới không hiệu quả; hãy luyện lúc bình tĩnh.',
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
    {
      question:
        'Trong lúc xử trí cơn trẻ tự làm đau, thái độ và lời nói của bố mẹ nên như thế nào?',
      options: [
        'Giữ thái độ trung tính, giọng trầm cực ít lời: “Mẹ ở đây, an toàn rồi”.',
        'Khóc lóc hoảng loạn hoặc quát mắng trách phạt lớn tiếng.',
        'Phân tích nguyên nhân dài 10 phút ngay lúc đó.',
      ],
      correctIndex: 0,
      explanation:
        'Sự bình tĩnh, trung tính của người lớn giúp không khuếch đại cơn hoảng loạn cảm xúc của trẻ.',
    },
    {
      question:
        'Bước hạ tải môi trường cần làm song song ngay khi con có hành vi tự làm đau là gì?',
      options: [
        'Tắt bớt tiếng ồn, hạ ánh sáng gắt và giãn bớt người đứng vây quanh ra xa.',
        'Tụ tập đông người vào dỗ và bật đèn sáng chói.',
        'Mở nhạc sôi động âm lượng lớn.',
      ],
      correctIndex: 0,
      explanation:
        'Giảm kích thích xung quanh và giữ khoảng thoáng giúp hệ thần kinh của con sớm hạ nhiệt an toàn.',
    },
    {
      question:
        'Lưu ý đặc biệt về ngưỡng đau ở trẻ tự kỷ trong cơn hoảng loạn mà bố mẹ cần nhớ là gì?',
      options: [
        'Trẻ có thể có ngưỡng cảm nhận đau khác biệt và không tự hãm lực được, nên phải chủ động che chắn kịp thời.',
        'Trẻ tự động dừng ngay ở lực nhẹ nhất.',
        'Không cần che chắn đầu và tay vì trẻ không bị đau.',
      ],
      correctIndex: 0,
      explanation:
        'Chủ động đặt gối/đệm tay mềm bảo vệ vùng đầu mặt giúp ngăn chấn thương nghiêm trọng ngay tức thì.',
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
    {
      question:
        'Khi thấy dấu hiệu sớm Rumbling (đỏ mặt, thở gấp, bịt tai), bố mẹ nên hỗ trợ thế nào?',
      options: [
        'Đưa thẻ “Muốn nghỉ / Giúp con”, giảm tải ngay và nạp áp lực sâu an toàn (ôm gối, bóp nhẹ vai tay).',
        'Tiếp tục ép con làm hết bài tập khó cho bằng được.',
        'Chờ đến khi con đập đầu mới bắt đầu chú ý.',
      ],
      correctIndex: 0,
      explanation:
        'Hành động sớm ngay ở pha cảnh báo Rumbling có thể ngăn chặn hoàn toàn cơn tự làm đau bùng phát.',
    },
    {
      question: '“Vòng lặp củng cố vô tình” khi xử trí tự làm đau là sai lầm gì cần tránh?',
      options: [
        'Đưa ngay điện thoại/đồ chơi yêu thích để dỗ con ngay lập tức sau mỗi lần con tự đập đầu.',
        'Đưa trẻ đi khám bác sĩ khi hành vi mới xuất hiện đột ngột.',
        'Dạy con chạm thẻ xin nghỉ lúc đang bình tĩnh.',
      ],
      correctIndex: 0,
      explanation:
        'Thưởng điện thoại ngay lúc tự làm đau vô tình dạy não rằng hành vi này giúp lấy được món thích; hãy hạ tải trước rồi dạy thẻ xin nghỉ.',
    },
    {
      question:
        'Nếu hành vi tự làm đau mới xuất hiện đột ngột ở trẻ, việc cần làm sớm cùng bác sĩ là gì?',
      options: [
        'Kiểm tra tổng quát tai mũi họng, răng miệng, tiêu hóa xem trẻ có đang đau thể chất ẩn không.',
        'Chờ 6 tháng xem có tự khỏi không rồi mới khám.',
        'Chỉ thay đổi màu áo quần.',
      ],
      correctIndex: 0,
      explanation:
        'Nhiều trường hợp tự đập đầu/cắn tay giảm hẳn ngay sau khi điều trị dứt điểm sâu răng, viêm tai giữa hoặc táo bón.',
    },
  ],
  'sol-speech-ca2': [
    {
      question: 'Vì sao trẻ chậm nói thường chỉ kéo tay hoặc khóc khi muốn thứ gì?',
      options: [
        'Vì trẻ hoàn toàn không có nhu cầu giao tiếp với người lớn.',
        'Vì người lớn hiểu và đáp ứng quá nhanh nên lời nói chưa cần thiết.',
        'Vì trẻ chỉ thích chơi một mình và tránh mọi đồ chơi.',
      ],
      correctIndex: 1,
      explanation:
        'Khi kéo tay hoặc khóc luôn được đáp ứng ngay, trẻ chưa gắn lời nói với kết quả thực tế.',
    },
    {
      question: 'Khi bé nhìn chai bong bóng, bước đầu tiên người lớn nên làm là gì?',
      options: [
        'Ngừng thổi, cầm chai nhìn bé và chờ 2–3 giây.',
        'Thổi liên tục không nghỉ để giữ bé vui.',
        'Cất chai bong bóng đi ngay khi bé lại gần.',
      ],
      correctIndex: 0,
      explanation: 'Khoảng dừng chờ 2–3 giây tạo không gian để bé chủ động phát tín hiệu.',
    },
    {
      question: 'Nếu bé chỉ kéo tay sau khi chờ, nên gợi ý bằng cách nào?',
      options: [
        'Đưa ngay chai cho bé mở tự chơi.',
        'Yêu cầu bé nói đủ cả câu “Con muốn thổi bong bóng nữa”.',
        'Nhắc một âm ngắn dễ thử như “Bù...” hoặc “Nữa...”.',
      ],
      correctIndex: 2,
      explanation: 'Âm ngắn vừa sức giúp bé dễ thử hơn nhiều so với câu dài gây áp lực.',
    },
    {
      question: 'Khi bé mới phát ra âm gần đúng (“bù”), bố mẹ nên làm gì?',
      options: [
        'Chờ tới khi phát âm chuẩn 100% mới thổi bóng.',
        'Thổi bong bóng ngay và khen cụ thể: “Đúng rồi, con nói bù!”.',
        'Đổi sang trò chơi khác để thử lại từ đầu.',
      ],
      correctIndex: 1,
      explanation: 'Đáp ứng và khen ngay giúp bé hiểu âm mình phát ra mang lại kết quả.',
    },
    {
      question: 'Khi bé đã quen nói “nữa” lúc chơi bong bóng, bước mở rộng đúng là gì?',
      options: [
        'Chỉ cho bé dùng từ “nữa” với duy nhất chai bong bóng.',
        'Dừng luyện giao tiếp trong 3 tháng tiếp theo.',
        'Áp dụng sang sinh hoạt hằng ngày như “nữa bánh”, “nữa xe”.',
      ],
      correctIndex: 2,
      explanation: 'Khái quát hóa từ đơn sang nhiều bối cảnh giúp tăng vốn từ và ghép cụm 2–3 từ.',
    },
  ],
};

export const SOLUTION_QUIZ_CHECKS: Record<string, SolutionQuizCheck> = Object.fromEntries(
  Object.entries(MATERIAL_VIDEO_TESTS).map(([id, questions]) => [id, questions[0]!])
);
