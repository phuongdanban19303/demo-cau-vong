import type {
  DailyFeedingOutcomeRecord,
  FeedingLessonMaterial,
  FeedingMealSlot,
  FeedingMethodTag,
  FeedingPlanDuration,
  FeedingPlanTask,
  FeedingQuizQuestion,
  FeedingSymptomId,
  FeedingSymptomOption,
} from '../types/feedingDemo.types';

export const FEEDING_SYMPTOM_OPTIONS: FeedingSymptomOption[] = [
  {
    id: 'beige-diet',
    title: 'Chỉ ăn món màu trắng / màu be (Beige Diet)',
    description:
      'Ưu tiên cơm trắng, mì/nui trơn, bánh mì, khoai chiên hoặc gà viên; né các màu lạ.',
  },
  {
    id: 'refuse-veggies',
    title: 'Từ chối mạnh rau xanh, trái cây hoặc món trộn lẫn',
    description: 'Gạt ra ngay khi thấy lấm tấm hành/rau hoặc kết cấu trơn nhầy, xơ sợi khó đoán.',
  },
  {
    id: 'no-touching-brand',
    title: 'Khó chịu nếu 2 món chạm nhau hoặc đổi hình dáng / nhãn hiệu quen',
    description: 'Cần khay chia ngăn rõ ràng, rất nhạy với thay đổi nhỏ về màu sắc và độ giòn.',
  },
  {
    id: 'gag-aversion',
    title: 'Phản ứng quay mặt, nhăn mũi, nôn ọe hoặc khóc khi thấy / ngửi món mới',
    description: 'Hệ thần kinh giác quan báo động sớm ngay từ bước nhìn hoặc ngửi mùi thức ăn.',
  },
  {
    id: 'constipation-gi',
    title: 'Kèm dấu hiệu tiêu hóa: táo bón, đi tiêu khó, phân khô cứng hoặc đầy bụng',
    description: 'Đầy bụng và táo bón làm giảm cảm giác đói, khiến trẻ càng sợ ăn hơn.',
  },
];

export const SAMPLE_PRESET_SYMPTOMS: FeedingSymptomId[] = [
  'beige-diet',
  'refuse-veggies',
  'no-touching-brand',
  'constipation-gi',
];

export const FEEDING_METHOD_LABELS: Record<FeedingMethodTag, string> = {
  'sos-6-steps': 'SOS 6 nấc không ép ăn',
  'food-chaining': 'Nối chuỗi thực phẩm (Food Chaining)',
  'tray-80-20-posture': 'Khay 80/20 & Tư thế 90–90–90',
  'bristol-hydration': 'Tiêu hóa, nước & Thang Bristol',
};

export const FEEDING_MEAL_SLOTS: Array<{ key: FeedingMealSlot; label: string }> = [
  { key: 'morning', label: 'Bữa Sáng' },
  { key: 'noon', label: 'Bữa Trưa' },
  { key: 'evening', label: 'Bữa Tối' },
];

export const FEEDING_WEEKDAYS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'];

export const FEEDING_LESSONS: FeedingLessonMaterial[] = [
  {
    id: 'lesson-sos-80-20',
    methodTag: 'sos-6-steps',
    badge: 'Bài 1 • Giải mẫn cảm giác quan',
    title: 'Làm quen 6 nấc không ép ăn (SOS Feeding) & Khay 80/20',
    summary:
      'Giúp con hạ mức báo động giác quan từng nấc nhỏ và luôn yên tâm vì trên bàn có 80% món quen thuộc.',
    durationLabel: '~2 phút',
    videoDurationSeconds: 120,
    chapters: [
      {
        id: 'ch-1',
        timestampLabel: '00:00',
        seconds: 0,
        title: 'Chuẩn bị Khay 80/20 & Bát không cảm ơn',
        caption:
          'Đặt 80% món an toàn con thích ở ngăn lớn, 1 miếng nhỏ món mới ở ngăn riêng và 1 chiếc bát nhỏ gọi là bát học hỏi / không cảm ơn.',
      },
      {
        id: 'ch-2',
        timestampLabel: '00:40',
        seconds: 40,
        title: 'Đi từng nấc: Nhìn → Tương tác bằng nĩa → Ngửi → Chạm',
        caption:
          'Cho phép con dùng thìa/nĩa chọc thử hoặc ngửi nhẹ mà không bắt bỏ vào miệng ngay trong buổi đầu.',
      },
      {
        id: 'ch-3',
        timestampLabel: '01:25',
        seconds: 85,
        title: 'Nếm đầu lưỡi & Nhai nuốt tự nguyện',
        caption:
          'Khi con đã quen chạm môi/đầu lưỡi, khích lệ nhẹ nhàng dù con đặt lại vào bát không cảm ơn hay nuốt thử 1 miếng nhỏ.',
      },
    ],
    steps: [
      '1. Chia khay ăn: 80% món con ăn được (cơm, trứng/gà quen) + 20% (1–2 miếng nhỏ) món làm quen ở ngăn riêng biệt.',
      '2. Đặt sẵn 1 chiếc bát nhỏ cạnh khay gọi là “Bát không cảm ơn” để con được quyền đặt món chưa sẵn sàng vào đó thay vì ném hoặc khóc.',
      '3. Dẫn con qua 6 nấc SOS tùy sức: (1) Chịu ngồi cùng bàn → (2) Chạm bằng muỗng/nĩa → (3) Ngửi → (4) Chạm tay/môi → (5) Liếm/nếm → (6) Nhai nuốt.',
      '4. Khen cụ thể hành vi khám phá (VD: “Con giỏi quá, hôm nay con đã dám chạm ngón tay vào miếng cà rốt!”).',
    ],
    dos: [
      'Tách riêng ngăn thức ăn để không chạm vào món trắng/be quen thuộc của con.',
      'Chấp nhận việc nhìn, chạm, ngửi là một bước thành công thực sự (cần 10–15 lần tiếp xúc).',
      'Ăn cùng bàn với thái độ vui vẻ làm mẫu tự nhiên cho con quan sát.',
    ],
    donts: [
      'Không đè ép, bóp miệng hoặc dọa phạt khi con quay mặt đi.',
      'Không lén trộn rau xanh lợn cợn vào bát cơm trắng an toàn làm mất lòng tin của con.',
      'Không kéo dài bữa ăn quá 25–30 phút gây mệt mỏi cho cả mẹ và bé.',
    ],
    visualCards: [
      {
        id: 'vc-look',
        emoji: '👀',
        title: 'Nhìn & Ngửi thử',
        cue: 'Mình ngắm và ngửi hương thơm nhé!',
      },
      {
        id: 'vc-touch',
        emoji: '👆',
        title: 'Chạm nhẹ / Đưa lên môi',
        cue: 'Chạm thử xem mềm hay giòn nào!',
      },
      {
        id: 'vc-bowl',
        emoji: '🥣',
        title: 'Bát không cảm ơn',
        cue: 'Chưa muốn ăn thì đặt nhẹ vào bát này nhé.',
      },
    ],
  },
  {
    id: 'lesson-food-chaining',
    methodTag: 'food-chaining',
    badge: 'Bài 2 • Mở rộng thực đơn',
    title: 'Nối chuỗi thực phẩm (Food Chaining) từ cơm/mì/đồ giòn sang rau củ',
    summary:
      'Bắt đầu từ đúng kết cấu giòn hoặc màu sắc con yêu thích, mỗi lần chỉ thay đổi duy nhất 1 đặc tính nhỏ.',
    durationLabel: '~2 phút',
    videoDurationSeconds: 120,
    chapters: [
      {
        id: 'fc-1',
        timestampLabel: '00:00',
        seconds: 0,
        title: 'Tìm điểm chung của nhóm món con thích',
        caption:
          'Nếu con thích khoai tây chiên, bánh quy, gà viên: điểm chung là giòn rụm, khô ráo và hình que dễ cầm.',
      },
      {
        id: 'fc-2',
        timestampLabel: '00:45',
        seconds: 45,
        title: 'Bắc cầu từng bước một (chỉ đổi 1 đặc tính)',
        caption:
          'Từ khoai tây chiên → khoai lang cắt que nướng giòn → cà rốt/bí đỏ thái que áp chảo hoặc nướng giòn.',
      },
      {
        id: 'fc-3',
        timestampLabel: '01:30',
        seconds: 90,
        title: 'Chuyển từ mì/cơm trắng sang xốt rau củ mịn',
        caption:
          'Xay thật mịn bí đỏ/súp lơ trắng vào xốt chấm riêng trước khi tập đặt 1 miếng rau mềm nhỏ cạnh bát.',
      },
    ],
    steps: [
      '1. Liệt kê 3–5 món “tủ” của con và ghi lại kết cấu (giòn, mềm mịn, khô) + hình dáng (que dài, viên tròn).',
      '2. Chọn 1 thực phẩm đích gần nhất — giữ nguyên hình dáng/độ giòn, chỉ đổi nhẹ màu hoặc vị (VD: khoai tây que → khoai lang que → cà rốt nướng que).',
      '3. Với trẻ chỉ ăn cơm/nui trắng: để xốt bí đỏ/cà rốt xay mịn ở ngăn chấm riêng cho con tự chấm thử bằng đầu đũa/muỗng.',
      '4. Lặp lại món bắc cầu ít nhất 5–7 bữa ổn định trước khi nối sang mắt xích rau xanh tiếp theo.',
    ],
    dos: [
      'Mỗi lần chỉ thay đổi đúng 1 yếu tố (hình dáng HOẶC màu sắc HOẶC độ giòn, không đổi cả 3 cùng lúc).',
      'Cắt tỉa rau củ thành que nhỏ hoặc hình ngôi sao đồng nhất để dễ dự đoán.',
      'Giữ nguyên món an toàn bên cạnh để con không sợ bị mất phần ăn chính.',
    ],
    donts: [
      'Không nhảy vọt từ khoai tây chiên giòn sang bát canh rau luộc mềm nhũn ngay lập tức.',
      'Không đổi đồng thời cả loại thực phẩm lẫn cách chế biến và bát đĩa trong cùng một bữa.',
    ],
    visualCards: [
      {
        id: 'vc-stick',
        emoji: '🍟',
        title: 'Que giòn quen thuộc',
        cue: 'Hình que giòn giống món con thích!',
      },
      {
        id: 'vc-carrot',
        emoji: '🥕',
        title: 'Cà rốt / Bí đỏ que',
        cue: 'Cùng hình que, thử chấm xốt nhé!',
      },
      {
        id: 'vc-broccoli',
        emoji: '🥦',
        title: 'Cây xanh tí hon',
        cue: 'Một bông nhỏ xíu cạnh khay thôi!',
      },
    ],
  },
  {
    id: 'lesson-posture-bristol',
    methodTag: 'tray-80-20-posture',
    badge: 'Bài 3 • Tư thế & Tiêu hóa',
    title: 'Tư thế ngồi 90–90–90, Bữa ăn không màn hình & Phòng táo bón (Thang Bristol)',
    summary:
      'Ổn định trọng tâm cơ thể để nhai nuốt dễ hơn, nhận biết cảm giác no–đói thật và giảm vòng xoắn táo bón – biếng ăn.',
    durationLabel: '~2 phút',
    videoDurationSeconds: 120,
    chapters: [
      {
        id: 'pb-1',
        timestampLabel: '00:00',
        seconds: 0,
        title: 'Thiết lập ghế ngồi 90–90–90 có điểm tựa chân',
        caption:
          'Hông 90 độ, gối 90 độ, cổ chân 90 độ đặt vững trên bệ kê chân giúp cơ hàm và lưỡi điều khiển nhai nuốt tốt hơn.',
      },
      {
        id: 'pb-2',
        timestampLabel: '00:42',
        seconds: 42,
        title: 'Tắt màn hình & Khởi động cơ miệng vui nhộn trước bữa ăn',
        caption:
          'Báo trước 5 phút tắt TV/điện thoại, chơi thổi bong bóng hoặc uống nước bằng ống hút để đánh thức cảm giác vùng miệng.',
      },
      {
        id: 'pb-3',
        timestampLabel: '01:25',
        seconds: 85,
        title: 'Theo dõi nước uống, chất xơ mịn & Thang phân Bristol',
        caption:
          'Ghi nhận phân loại 1–2 (khô vón cục = táo bón) so với loại 3–4 (mềm khuôn chuẩn) để điều chỉnh nước và chất xơ kịp thời.',
      },
    ],
    steps: [
      '1. Kê hộp gỗ hoặc ghế nhỏ dưới chân để chân con không bị đung đưa khi ngồi ghế ăn (tư thế 90–90–90).',
      '2. Trước bữa ăn 5 phút: hẹn giờ tắt TV/điện thoại, rửa tay và chơi 1 phút thổi bong bóng / chu môi làm ấm cơ miệng.',
      '3. Bổ sung nước ấm chia nhỏ trong ngày và nguồn chất xơ mịn dễ nhận (sinh tố lê/mận/chuối chín, yến mạch mịn).',
      '4. Quan sát tiêu hóa theo Thang Bristol: hướng tới phân mềm thành khuôn (Loại 3–4); nếu phân vón cục cứng (Loại 1–2) kéo dài > 2 tuần cần khám bác sĩ.',
    ],
    dos: [
      'Luôn tạo điểm tựa bàn chân vững chắc trước khi đưa món cần tập nhai.',
      'Tắt màn hình để con cảm nhận mùi vị thật và tín hiệu no–đói của cơ thể.',
      'Theo dõi lịch đi tiêu song song với nhật ký ăn uống.',
    ],
    donts: [
      'Không bật điện thoại/TV đánh lạc hướng để đút nhanh vì làm mất phản xạ nhai chủ động.',
      'Không tự ý dùng thuốc nhuận tràng kéo dài khi chưa hỏi ý kiến bác sĩ Nhi khoa.',
    ],
    visualCards: [
      {
        id: 'vc-chair',
        emoji: '🪑',
        title: 'Chân đặt vững 90°',
        cue: 'Ngồi thẳng lưng, hai chân chạm bệ vững vàng!',
      },
      {
        id: 'vc-bubble',
        emoji: '🫧',
        title: 'Thổi bong bóng trước ăn',
        cue: 'Phù… khởi động miệng xinh trước bữa ăn!',
      },
      {
        id: 'vc-water',
        emoji: '💧',
        title: 'Uống ngụm nước mát',
        cue: 'Uống nước đều để bụng êm, đi tiêu dễ!',
      },
    ],
  },
];

export const FEEDING_QUIZ_QUESTIONS: FeedingQuizQuestion[] = [
  {
    id: 'fq-1',
    question:
      'Câu 1: Khi đặt 1 miếng cà rốt nhỏ vào khay, con nhăn mặt và đẩy ra. Theo phương pháp SOS 6 nấc, bố mẹ nên xử trí thế nào?',
    options: [
      'Cố đút nhanh vào miệng khi con đang xem tivi để con nuốt được chất xơ.',
      'Chỉ vào “Bát không cảm ơn” cho con tự đặt miếng cà rốt vào đó và khen con đã dám chạm tay làm quen.',
      'Cất hết món cơm/gà con thích đi, yêu cầu ăn xong miếng cà rốt mới trả lại.',
    ],
    correctIndex: 1,
    explanation:
      'Theo SOS Feeding, chạm tay và đặt vào “Bát không cảm ơn” giúp con giữ cảm giác an toàn, không hoảng sợ và tính là 1 lượt tiếp xúc tích cực.',
    linkedLessonId: 'lesson-sos-80-20',
  },
  {
    id: 'fq-2',
    question:
      'Câu 2: Cách sắp xếp khay ăn 80/20 nào dưới đây giúp trẻ kén ăn màu trắng/be yên tâm hợp tác nhất?',
    options: [
      '80% là món quen an toàn của con, 20% (1–2 miếng nhỏ) món làm quen để ở ngăn tách riêng không chạm nhau.',
      '80% là các loại rau xanh mới, chỉ để 20% cơm trắng để buộc con phải ăn rau vì đói.',
      'Băm nhỏ rau xanh trộn lẫn toàn bộ vào bát cơm trắng để con không nhận ra.',
    ],
    correctIndex: 0,
    explanation:
      'Khay 80% món an toàn + 20% món mới tách riêng ngăn giúp trẻ không bị quá tải thị giác hay sợ mất phần ăn quen thuộc.',
    linkedLessonId: 'lesson-sos-80-20',
  },
  {
    id: 'fq-3',
    question:
      'Câu 3: Con hiện chỉ thích ăn khoai tây chiên giòn hình que. Bước nối chuỗi (Food Chaining) đầu tiên hợp lý nhất là gì?',
    options: [
      'Đổi ngay sang bát canh rau mồng tơi nấu mềm vì nhiều chất xơ hơn.',
      'Giữ nguyên hình que và độ giòn nhưng đổi sang khoai lang que hoặc cà rốt thái que nướng giòn.',
      'Đổi sang cháo thập cẩm xay nhuyễn trộn 4 loại rau củ cùng lúc.',
    ],
    correctIndex: 1,
    explanation:
      'Nguyên tắc vàng của Food Chaining là giữ nguyên đặc tính con thích (hình que + độ giòn) và mỗi bước chỉ thay đổi 1 đặc tính nhỏ.',
    linkedLessonId: 'lesson-food-chaining',
  },
  {
    id: 'fq-4',
    question:
      'Câu 4: Vì sao cần kê chân vững (tư thế 90–90–90) và tắt màn hình khi tập cho con nhai món mới?',
    options: [
      'Để con ngồi im không chạy khỏi ghế dù bữa ăn kéo dài hơn 1 tiếng.',
      'Giúp ổn định thân mình để điều khiển cơ hàm – lưỡi an toàn và cảm nhận đúng mùi vị, độ giòn của thức ăn.',
      'Chỉ cần áp dụng cho trẻ lớn trên 10 tuổi, trẻ nhỏ ngồi đung đưa chân không ảnh hưởng.',
    ],
    correctIndex: 1,
    explanation:
      'Điểm tựa bàn chân vững giúp hệ vận động tinh vùng miệng hoạt động hiệu quả hơn, còn tắt màn hình giúp trẻ nhận diện giác quan thức ăn chủ động.',
    linkedLessonId: 'lesson-posture-bristol',
  },
  {
    id: 'fq-5',
    question:
      'Câu 5: Khi nào bố mẹ cần đưa con đi khám bác sĩ Nhi tiêu hóa / Dinh dưỡng hoặc chuyên viên âm ngữ – hoạt động trị liệu (Cờ đỏ)?',
    options: [
      'Khi con mới từ chối ngửi thử súp lơ trong 2 bữa đầu tiên.',
      'Khi thực đơn dưới 10–15 món, bỏ hoàn toàn 1 nhóm chất, sụt cân, nôn ói khi nuốt hoặc táo bón phân cứng > 2 tuần.',
      'Không cần đi khám bao giờ vì trẻ tự kỷ nào lớn lên cũng tự hết kén ăn.',
    ],
    correctIndex: 1,
    explanation:
      'Ăn dưới 10–15 món, sụt cân, nôn nghẹn hoặc táo bón kéo dài > 2 tuần là cờ đỏ y khoa cần bác sĩ và chuyên gia phối hợp đánh giá trực tiếp.',
    linkedLessonId: 'lesson-posture-bristol',
  },
];

export function buildFeedingPresetTasks(duration: FeedingPlanDuration): FeedingPlanTask[] {
  const baseTasks: FeedingPlanTask[] = [
    {
      id: 'ft-mon-noon',
      title: 'Khay 80/20 cơm trắng + 1 que khoai lang nướng giòn ngăn riêng',
      methodTag: 'tray-80-20-posture',
      dayIndex: 0,
      mealSlot: 'noon',
      durationMinutes: 15,
    },
    {
      id: 'ft-tue-eve',
      title: 'SOS 6 nấc: Chạm & ngửi cà rốt thái que cùng “Bát không cảm ơn”',
      methodTag: 'sos-6-steps',
      dayIndex: 1,
      mealSlot: 'evening',
      durationMinutes: 15,
    },
    {
      id: 'ft-wed-noon',
      title: 'Food Chaining: Khoai lang que → Cà rốt áp chảo giòn nhẹ',
      methodTag: 'food-chaining',
      dayIndex: 2,
      mealSlot: 'noon',
      durationMinutes: 15,
    },
    {
      id: 'ft-thu-mor',
      title: 'Thổi bong bóng 1 phút, ngồi ghế 90–90–90 & uống nước ấm + sinh tố lê mịn',
      methodTag: 'bristol-hydration',
      dayIndex: 3,
      mealSlot: 'morning',
      durationMinutes: 10,
    },
    {
      id: 'ft-fri-eve',
      title: 'Food Chaining: Nui quen thuộc + ngăn xốt bí đỏ xay mịn tự chấm',
      methodTag: 'food-chaining',
      dayIndex: 4,
      mealSlot: 'evening',
      durationMinutes: 15,
    },
    {
      id: 'ft-sat-noon',
      title: 'SOS 6 nấc: Chạm đầu lưỡi bông súp lơ hấp mềm cạnh gà viên',
      methodTag: 'sos-6-steps',
      dayIndex: 5,
      mealSlot: 'noon',
      durationMinutes: 15,
    },
    {
      id: 'ft-sun-eve',
      title: 'Bữa tối gia đình không màn hình + kiểm tra nhật ký nước & Thang Bristol',
      methodTag: 'bristol-hydration',
      dayIndex: 6,
      mealSlot: 'evening',
      durationMinutes: 15,
    },
  ];

  if (duration === '1w') {
    return baseTasks;
  }

  const monthExtras: FeedingPlanTask[] = [
    {
      id: 'ft-m-tue-noon',
      title: 'Food Chaining tháng: Thử bí đỏ thái que nướng cạnh khoai lang que',
      methodTag: 'food-chaining',
      dayIndex: 1,
      mealSlot: 'noon',
      durationMinutes: 15,
    },
    {
      id: 'ft-m-thu-eve',
      title: 'SOS 6 nấc mở rộng: Liếm/cắn thử 1 miếng nhỏ dưa leo giòn mát',
      methodTag: 'sos-6-steps',
      dayIndex: 3,
      mealSlot: 'evening',
      durationMinutes: 15,
    },
  ];

  if (duration === '1m') {
    return [...baseTasks, ...monthExtras];
  }

  return [
    ...baseTasks,
    ...monthExtras,
    {
      id: 'ft-2m-sat-eve',
      title: 'Mở rộng thực đơn 2 tháng: Kết hợp 2 màu rau củ (cà rốt + súp lơ) trên khay 80/20',
      methodTag: 'tray-80-20-posture',
      dayIndex: 5,
      mealSlot: 'evening',
      durationMinutes: 20,
    },
  ];
}

export function formatLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function generateFourteenDaySampleRecords(
  tasks: FeedingPlanTask[],
  anchorDate = new Date()
): DailyFeedingOutcomeRecord[] {
  const fallbackTasks = tasks.length > 0 ? tasks : buildFeedingPresetTasks('1w');
  // Realistic 14-day progression: days 1–4 mostly not-eaten (touch/smell), days 5–9 eaten (tasting 1-2 bites), days 10–14 eaten + liked!
  const progression: Array<{
    rating: DailyFeedingOutcomeRecord['rating'];
    note: string;
  }> = [
    {
      rating: 'not-eaten',
      note: 'Ngày 1: Con nhìn miếng khoai lang que rồi đặt vào bát không cảm ơn.',
    },
    { rating: 'not-eaten', note: 'Ngày 2: Con chịu dùng nĩa chạm thử vào que cà rốt, không khóc.' },
    {
      rating: 'not-eaten',
      note: 'Ngày 3: Con cầm que khoai lang đưa lên ngửi rồi đặt xuống khay.',
    },
    { rating: 'eaten', note: 'Ngày 4: Con tự chấm đầu muỗng vào xốt bí đỏ mịn và liếm thử!' },
    {
      rating: 'not-eaten',
      note: 'Ngày 5: Súp lơ mới lạ nên con chỉ chạm ngón tay, giữ bình tĩnh.',
    },
    { rating: 'eaten', note: 'Ngày 6: Con cắn thử 1 miếng nhỏ khoai lang que nướng giòn!' },
    {
      rating: 'eaten',
      note: 'Ngày 7: Ngồi ghế kê chân 90–90–90 vững, uống hết cốc sinh tố lê mịn.',
    },
    { rating: 'eaten', note: 'Ngày 8: Con ăn được 2 que khoai lang nướng cạnh cơm trắng.' },
    { rating: 'liked', note: 'Ngày 9: Con chủ động cầm que khoai lang ăn hết phần 20% trên khay!' },
    { rating: 'eaten', note: 'Ngày 10: Con cắn thử nửa que cà rốt áp chảo giòn nhẹ.' },
    { rating: 'liked', note: 'Ngày 11: Con thích xốt bí đỏ mịn chấm với nui, xin thêm 1 muỗng!' },
    { rating: 'eaten', note: 'Ngày 12: Con nhai được 1 bông súp lơ nhỏ khi ăn cùng bố mẹ.' },
    {
      rating: 'liked',
      note: 'Ngày 13: Con vui vẻ ăn hết phần cà rốt que và khoai lang trên khay 80/20!',
    },
    {
      rating: 'liked',
      note: 'Ngày 14: Đi tiêu phân mềm khuôn đẹp (Bristol loại 4), bữa tối rất hợp tác!',
    },
  ];

  return progression.map((entry, idx) => {
    const dayOffset = 13 - idx;
    const d = new Date(
      anchorDate.getFullYear(),
      anchorDate.getMonth(),
      anchorDate.getDate() - dayOffset,
      12,
      0,
      0
    );
    const task = fallbackTasks[idx % fallbackTasks.length]!;
    const dateKey = formatLocalDateKey(d);
    return {
      id: `sample-14d-${idx + 1}`,
      taskId: task.id,
      activityTitle: task.title,
      methodTag: task.methodTag,
      date: dateKey,
      mealSlot: task.mealSlot,
      rating: entry.rating,
      note: entry.note,
      createdAt: d.toISOString(),
    };
  });
}
