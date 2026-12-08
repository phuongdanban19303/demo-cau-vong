import appMusic from '@/assets/cards/app-music.svg';
import greetingSay from '@/assets/cards/greeting-say.svg';
import greetingWave from '@/assets/cards/greeting-wave.svg';
import parentChildPlay from '@/assets/cards/parent-child-play.svg';
import peekabooChild from '@/assets/cards/peekaboo-child.svg';
import sortBall from '@/assets/cards/sort-ball.svg';
import throwBall from '@/assets/cards/throw-ball.svg';
import tidyCollect from '@/assets/cards/tidy-collect.svg';
import topicExpressiveSpeech from '@/assets/cards/topic-expressive-speech.svg';
import topicReceptiveLanguage from '@/assets/cards/topic-receptive-language.svg';
import toyCar from '@/assets/cards/toy-car.svg';
import turnChild from '@/assets/cards/turn-child.svg';
import { CA_LAM_SANG_2_VIDEO } from './lessonMedia.data';
import type { UnifiedLesson } from '../types/studyLesson.types';

export const LESSONS_COMMUNICATION: UnifiedLesson[] = [
  {
    id: 'lesson-attention-sharing',
    topicId: 'communication',
    primaryProblemId: 'communication',
    matchedProblemIds: ['communication'],
    title: 'Chú ý và chia sẻ',
    shortDescription: 'Chơi ngang tầm mắt, đợi 3 giây giúp con kết nối.',
    methodTag: 'NDBIs / ESDM',
    durationLabel: '10 phút/ngày',
    ages: ['2-4', '4-6'],
    illustration: parentChildPlay,
    simulationKey: 'attention-sharing',
    sourceIds: [
      'sol-comm-1',
      'study-chia-se-dieu-con-thay',
      'sheet-bt01',
      'sheet-bt03',
      'sheet-bt05',
    ],
    demo: {
      mode: 'simulation',
      title: 'Chơi 3 lượt vui, giữ đồ ngang mắt và chờ 3 giây',
      duration: '02:00',
      keyTakeaway: 'Ngồi ngang tầm mắt, chơi 3 lượt vui rồi chờ 3 giây để con nhìn hoặc chỉ tay.',
      chapters: [
        { time: '00:00', label: 'Ngồi ngang tầm mắt' },
        { time: '00:40', label: '3 lượt vui tạo đà' },
        { time: '01:20', label: 'Khoảng dừng 3 giây chia sẻ' },
      ],
      subtitles: [
        'Tắt tivi, ngồi ngang tầm mắt để con dễ nhìn biểu cảm của bố mẹ.',
        'Chơi 3 lượt lăn bóng hoặc thổi bong bóng tạo không khí hứng thú.',
        'Đưa đồ chơi lên gần mắt mình và đợi 3 giây; khen ngay khi con liếc nhìn hoặc chỉ tay.',
      ],
    },
    reading: {
      goal: 'Giúp con chủ động nhìn mắt, mỉm cười, bắt chước cử chỉ và chia sẻ điều con thấy.',
      understand: {
        summary: 'Chú ý chung hình thành khi hai người cùng hướng về một món đồ thú vị.',
        details: [
          'Trẻ dễ kết nối hơn khi người lớn vào vị trí ngang tầm mắt thay vì đứng gọi từ xa.',
          'Khoảng dừng 3 giây tạo cơ hội tự nhiên để con nhìn lên mặt bạn hoặc chỉ tay khoe thay vì bị hỏi dồn dập.',
        ],
      },
      practice: {
        startNow: 'Ngồi đối diện con, tắt màn hình gây xao nhãng và cầm 1 đồ chơi con thích.',
        steps: [
          'Chơi 3 lượt vui ngắn như thổi bong bóng hoặc lăn bóng qua lại.',
          'Ở lượt thứ 4, đưa đồ chơi lên ngang tầm mắt mình và dừng chờ 3 giây.',
          'Khi con nhìn mắt, mỉm cười hoặc chỉ tay, đáp ứng và gọi tên điều cả hai đang thấy.',
          'Giảm dần gợi ý qua các buổi chơi ngắn 5–10 phút mỗi ngày.',
        ],
        doList: [
          'Ngồi ngang tầm mắt con, giữ giọng vui và ngắn gọn',
          'Đáp ứng và khen ngay khi con liếc nhìn, chỉ tay hoặc bắt chước',
        ],
        dontList: [
          'Không dùng tay ép xoay mặt con nhìn vào mình',
          'Không hỏi liên tục “Cái gì đây?” khi con đang mất tập trung',
        ],
        visualCards: [
          { title: 'Nhìn mắt mẹ', cue: 'Ngồi ngang tầm mắt' },
          { title: 'Đợi 3 giây', cue: 'Tạo nhịp chờ tự nhiên' },
          { title: 'Cùng nhìn nhé', cue: 'Chia sẻ điều thú vị' },
        ],
      },
      examples: [
        {
          id: 'ex-comm-1-three-turns',
          title: 'Chơi 3 lượt vui – 1 lần gợi ý với bóng hoặc bong bóng',
          levelBadge: 'Thực hành chính',
          objectsToPrepare: ['1 quả bóng mềm hoặc lọ bong bóng', 'Không gian yên tĩnh không tivi'],
          summary: 'Tạo kỳ vọng tích cực qua 3 lượt chơi trước khi chờ ánh mắt ở lượt thứ 4.',
          steps: [
            'Lăn bóng hoặc thổi bong bóng 3 lượt vui liên tiếp.',
            'Lượt 4 giữ bóng gần khóe mắt mình, đợi 3 giây không nói dồn.',
            'Lăn bóng ngay khi con liếc nhìn hoặc bật âm.',
          ],
          cueText: 'Bong bóng nè... (đợi 3 giây)',
        },
        {
          id: 'ex-study-share-bubbles',
          title: 'Chia sẻ điều con thấy qua cửa sổ (Ca 01, Ca 21)',
          levelBadge: 'Tình huống gợi mở',
          sourceCode: 'CA01, CA21',
          summary: 'Khi con chỉ bong bóng bay hay con chim, mẹ nhìn theo và bình luận ngắn.',
          steps: [
            'Cùng con đứng gần cửa sổ khi có bong bóng hoặc chú chim bay qua.',
            'Khi con chỉ tay, nhìn đúng hướng con chỉ và nói: “Bong bóng bay kìa!”.',
            'Nếu con chưa chỉ, mẹ làm mẫu chỉ nhẹ và nói “Xem này!”.',
          ],
          cueText: 'Bong bóng bay kìa!',
        },
        {
          id: 'ex-bt01',
          title: 'BT01 · Giao tiếp mắt và mỉm cười',
          levelBadge: 'M1 · Tiền ngôn ngữ',
          sourceCode: 'BT01',
          summary: 'Chủ động nhìn vào mắt người đối diện và mỉm cười trong 5–10 giây.',
          steps: [
            'Ngồi ngang tầm mắt, gọi tên và chờ 2–3 giây.',
            'Khi con nhìn, mỉm cười rồi đưa đồ chơi yêu thích.',
            'Tập 5–10 giây mỗi lần và giảm dần gợi ý.',
          ],
        },
        {
          id: 'ex-bt03',
          title: 'BT03 · Chỉ tay để chia sẻ',
          levelBadge: 'M1 · Tiền ngôn ngữ',
          sourceCode: 'BT03',
          summary: 'Chỉ vào sự vật thú vị để hai người cùng chú ý.',
          steps: [
            'Thổi bong bóng hoặc mở hộp nhạc tạo bất ngờ.',
            'Gợi con chỉ tay, nhìn theo rồi gọi tên điều cả hai đang thấy.',
            'Lặp lại với đồ vật khác như máy bay đồ chơi hoặc con chim.',
          ],
          supplementary: true,
        },
        {
          id: 'ex-bt05',
          title: 'BT05 · Bắt chước cử chỉ đơn giản',
          levelBadge: 'M1 · Tiền ngôn ngữ',
          sourceCode: 'BT05',
          summary: 'Bắt chước vẫy tay, vỗ tay hoặc gõ bàn theo nhịp vui.',
          steps: [
            'Làm mẫu vẫy tay, vỗ tay hoặc gõ bàn rồi mời con làm theo.',
            'Khen ngay khi con bắt chước và giảm dần cầm tay hỗ trợ.',
            'Luyện đều 3–5 phút mỗi ngày.',
          ],
          supplementary: true,
        },
      ],
      observations: {
        items: [
          'Thời gian con quay nhìn mặt hoặc ánh mắt của bố mẹ sau 3 giây chờ.',
          'Con tự đưa ngón tay chỉ vật thú vị rồi nhìn lại người lớn.',
          'Con thoải mái mỉm cười hoặc bắt chước cử chỉ vẫy tay, vỗ tay.',
        ],
      },
      sources: [
        {
          document: 'Sách Đánh thức ngôn ngữ ở trẻ tự kỷ',
          location: 'Tập 1, tr. 98; Tập 2, tr. 182–185 (BT01, BT03, BT05)',
          note: 'Giao tiếp mắt, chỉ tay chia sẻ và bắt chước cử chỉ M1.',
        },
      ],
    },
    quiz: [
      {
        question: 'Ở lượt thứ 4 sau 3 lượt chơi vui, bố mẹ nên giữ đồ chơi thế nào?',
        options: [
          'Cất ra sau lưng và yêu cầu con nói nguyên câu.',
          'Đưa lên ngang tầm mắt mình và chờ đủ 3 giây.',
          'Hỏi liên tiếp “Cái gì đây?” để con trả lời.',
        ],
        correctIndex: 1,
        explanation: 'Giữ đồ chơi ngang tầm mắt và đợi 3 giây giúp con chủ động nhìn hoặc bật âm.',
      },
      {
        question: 'Khi con chỉ tay về phía bong bóng bay qua cửa sổ, mẹ nên đáp lại ra sao?',
        options: [
          'Nhìn theo tay con và nói ngắn: “Bong bóng bay kìa!”.',
          'Cất ngay lọ bong bóng đi.',
          'Bắt con gọi đủ tên cả màu sắc rồi mới nhìn theo.',
        ],
        correctIndex: 0,
        explanation: 'Nhìn theo hướng con chỉ và bình luận ngắn nuôi dưỡng sự chú ý chung.',
      },
      {
        question: 'Điều nào bố mẹ cần tránh khi luyện giao tiếp mắt cho con?',
        options: [
          'Tắt tivi trước khi ngồi chơi.',
          'Dùng tay ép xoay mặt con nhìn vào mình.',
          'Khen ngay khi con liếc mắt nhìn.',
        ],
        correctIndex: 1,
        explanation: 'Không ép xoay mặt con bằng tay vì dễ tạo né tránh và căng thẳng.',
      },
    ],
  },
  {
    id: 'lesson-express-wants',
    topicId: 'communication',
    primaryProblemId: 'communication',
    matchedProblemIds: ['communication'],
    title: 'Bày tỏ mong muốn',
    shortDescription: 'Giúp con chỉ tay, đưa thẻ hoặc bật tiếng xin đồ.',
    methodTag: 'Quick-AAC / NDBI',
    durationLabel: '10–15 phút/ngày',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: toyCar,
    simulationKey: 'express-wants',
    sourceIds: [
      'sol-comm-2',
      'study-xin-do-choi',
      'study-goi-nguoi-lon',
      'study-dung-loi-xin-nhieu-noi',
      'sheet-bt02',
      'sheet-bt08',
      'sheet-bt17',
    ],
    demo: {
      mode: 'simulation',
      title: 'Hướng dẫn con chỉ tay hoặc trao thẻ đổi món yêu thích',
      duration: '02:15',
      keyTakeaway:
        'Đặt món con thích trong tầm mắt nhưng ngoài tầm với chút, đáp ứng trong 1 giây.',
      chapters: [
        { time: '00:00', label: 'Chọn 2 món con thích' },
        { time: '00:45', label: 'Chỉ tay hoặc trao thẻ' },
        { time: '01:30', label: 'Đáp ứng ngay & giảm gợi ý' },
      ],
      subtitles: [
        'Bày 2 món đồ quen hoặc để trong hộp trong suốt ngoài tầm với một chút.',
        'Đặt thẻ ảnh thật trước mặt con; nhẹ nhàng hướng dẫn cầm thẻ đặt vào tay bố mẹ.',
        'Đưa ngay món đồ và gọi 1 từ khóa rõ (“Bóng!”, “Xe!”, “Nữa!”).',
      ],
    },
    reading: {
      goal: 'Thay thế việc kéo tay hay khóc bằng chỉ tay, trao thẻ ảnh, bật âm hoặc từ khóa để xin đồ.',
      understand: {
        summary:
          'Khi trẻ thấy tín hiệu nhỏ của mình được đáp ứng ngay, trẻ sẽ dùng tín hiệu đó thường xuyên hơn.',
        details: [
          'Ảnh chụp đồ vật thật quen thuộc (quả bóng, chiếc xe, bánh) dễ hiểu hơn nhiều biểu tượng trừu tượng lúc ban đầu.',
          'Cùng một lời xin (ví dụ “Mở cửa”, “Nữa”) cần được tập ở cả nhà và lớp với nhiều người khác nhau để con biết dùng linh hoạt.',
        ],
      },
      practice: {
        startNow:
          'Chọn 2 món con rất thích (ví dụ quả bóng và ô tô), giữ trong tầm nhìn nhưng ngoài tầm với.',
        steps: [
          'Đặt thẻ ảnh thật của 2 món đồ trước mặt con hoặc giơ 2 lựa chọn ngang tầm mắt.',
          'Chờ 2–3 giây để con nhìn, chỉ tay, cầm thẻ hoặc bật âm gọi người lớn.',
          'Khi cần, làm mẫu nhẹ bằng chỉ tay hoặc hỗ trợ đưa thẻ vào tay bạn.',
          'Đưa ngay đúng món con chọn trong 1 giây và gọi rõ từ khóa (“Xe!”, “Nữa!”).',
        ],
        doList: [
          'Dùng ảnh chụp đồ thật và đáp ứng ngay trong 1 giây',
          'Ghi nhận cả âm còn chưa rõ khi con chủ ý gọi bố mẹ',
        ],
        dontList: [
          'Không giấu món đồ quá lâu làm con cáu gắt',
          'Không bày quá 3 thẻ cùng lúc ở giai đoạn mới bắt đầu',
        ],
        visualCards: [
          { title: 'Chọn 1 trong 2', cue: 'Bóng hay ô tô?' },
          { title: 'Đưa thẻ cho mẹ', cue: 'Đổi món con thích' },
          { title: 'Nói “Nữa”', cue: 'Xin chơi tiếp' },
        ],
      },
      examples: [
        {
          id: 'ex-comm-2-aac',
          title: 'Con muốn chơi gì? (Chỉ tay & đổi thẻ Quick-AAC)',
          levelBadge: 'Hoạt động tương tác',
          objectsToPrepare: ['1 quả bóng quen thuộc', '1 chiếc ô tô đồ chơi'],
          summary: 'Con chọn một món đồ chơi và nhận đáp ứng ngay từ bố mẹ.',
          steps: [
            'Đặt quả bóng và chiếc ô tô trước mặt con.',
            'Hỏi ngắn “Con muốn chơi gì?” và chờ con chạm thẻ, chỉ đồ thật hoặc nói.',
            'Đưa ngay đúng món thật con vừa chọn.',
          ],
          cueText: 'Bóng! / Ô tô!',
          activityId: 'comm-what-to-play',
          activityLabel: 'Bắt đầu cùng con',
        },
        {
          id: 'ex-study-request-toy',
          title: 'Xin chiếc xe hoặc xin thổi bong bóng tiếp',
          levelBadge: 'Tình huống thực tế',
          sourceCode: 'CA01, CA03, CA26',
          objectsToPrepare: ['Xe đồ chơi', 'Lọ thổi bong bóng'],
          summary: 'Dừng một nhịp giữa lượt chơi để con có cơ hội xin đồ hoặc xin chơi tiếp.',
          steps: [
            'Mẹ cầm xe chờ con nhìn rồi chỉ vào xe hoặc đưa thẻ hình xe.',
            'Khi thổi bong bóng, bố dừng 1 nhịp, gợi mẫu “Nữa” nếu cần rồi thổi tiếp ngay.',
          ],
          cueText: 'Nữa!',
        },
        {
          id: 'ex-study-call-adult',
          title: 'Gọi người lớn lại gần khi đang chơi',
          levelBadge: 'Ca 02, Ca 33',
          sourceCode: 'CA02, CA33',
          summary: 'Dừng trò chơi thổi bong bóng và chờ con hướng về bố hoặc bật một tiếng gọi.',
          steps: [
            'Bố ở gần, dừng lọ bong bóng và nhìn chờ con.',
            'Nếu con chưa bật tiếng, làm mẫu âm ngắn rồi đáp “Bố đây!” và thổi tiếp ngay khi con gọi.',
          ],
          supplementary: true,
        },
        {
          id: 'ex-study-generalize-request',
          title: 'Dùng một lời xin quen ở nhiều nơi (Ca 30, 31, 43)',
          levelBadge: 'Tổng quát hóa',
          sourceCode: 'CA30, CA31, CA43',
          summary: 'Con đã biết nói “Mở cửa” với cô ở lớp, nay tập dùng lại với bố ở nhà.',
          steps: [
            'Tạo tình huống trước cửa phòng ở nhà, chờ con dùng cụm quen “Mở cửa”.',
            'Mở cửa ngay khi con xin và giảm dần lời nhắc ở những lần sau.',
          ],
          supplementary: true,
        },
        {
          id: 'ex-bt02',
          title: 'BT02 · Chỉ tay để yêu cầu',
          levelBadge: 'M1 · Tiền ngôn ngữ',
          sourceCode: 'BT02',
          summary: 'Chỉ vào món đồ mình muốn đặt ngoài tầm với một chút.',
          steps: [
            'Đặt đồ chơi yêu thích ngoài tầm với, chờ con ra dấu.',
            'Làm mẫu chỉ tay nếu cần rồi đưa đồ ngay khi con chỉ.',
          ],
          supplementary: true,
        },
        {
          id: 'ex-bt08',
          title: 'BT08 · Dùng âm ê a để gây chú ý',
          levelBadge: 'M1 · Tiền ngôn ngữ',
          sourceCode: 'BT08',
          summary: 'Phát âm có chủ đích để thu hút sự chú ý của người lớn.',
          steps: [
            'Cầm đồ chơi con muốn và chờ.',
            'Làm mẫu “a” hoặc “ơ” nếu cần, đưa đồ ngay khi con bật âm.',
          ],
          supplementary: true,
        },
        {
          id: 'ex-bt17',
          title: 'BT17 · Nói “nữa” để xin chơi tiếp',
          levelBadge: 'M2 · Từ đơn',
          sourceCode: 'BT17',
          summary: 'Nói từ đơn “nữa” để xin thêm lượt thổi bong bóng hoặc trò chơi.',
          steps: [
            'Thổi bong bóng một lượt rồi dừng, chờ và gợi “nữa” nếu cần.',
            'Thổi tiếp ngay khi con nói rồi giảm dần gợi ý.',
          ],
          supplementary: true,
        },
      ],
      observations: {
        items: [
          'Con giảm dần hành vi kéo tay hoặc khóc khi muốn lấy đồ.',
          'Con chủ động chỉ tay, đưa thẻ hoặc bật âm “nữa” khi trò chơi tạm dừng.',
          'Con dùng lại lời xin quen với cả bố, mẹ và cô giáo ở các phòng khác nhau.',
        ],
      },
      sources: [
        {
          document: 'Sách Đánh thức ngôn ngữ ở trẻ tự kỷ',
          location: 'Tập 1, tr. 19–20, 23–24, 27–28; Tập 2, tr. 126–130, 136, 182–188, 194',
          note: 'BT02, BT08, BT17 và các ca xin đồ, gọi người lớn, tổng quát hóa lời xin.',
        },
      ],
    },
    quiz: [
      {
        question: 'Khi mới tập đổi thẻ Quick-AAC/PECS, bố mẹ nên dùng loại hình ảnh nào?',
        options: [
          'Ảnh chụp đồ vật thật con đang thích, tối đa 2–3 thẻ.',
          '15 biểu tượng chữ trừu tượng trên cùng một bảng.',
          'Chỉ viết chữ không có tranh.',
        ],
        correctIndex: 0,
        explanation: 'Ảnh chụp đồ vật thật rõ ràng giúp con liên kết ngay với món mình muốn.',
      },
      {
        question: 'Khi con chỉ tay hoặc trao thẻ xin chiếc xe, bố mẹ nên phản hồi trong bao lâu?',
        options: [
          'Chờ con nói đủ câu dài mới đưa.',
          'Đáp ứng ngay trong 1 giây kèm gọi rõ 1 từ khóa (“Xe!”).',
          'Đổi sang một trò khác.',
        ],
        correctIndex: 1,
        explanation:
          'Đáp ứng tức thì giúp con hiểu hành vi chỉ tay hoặc trao thẻ có tác dụng giao tiếp.',
      },
      {
        question: 'Bé đã biết nói “Mở cửa” ở lớp. Làm thế nào giúp bé dùng lời xin đó ở nhà?',
        options: [
          'Đổi sang một câu hoàn toàn mới ở nhà.',
          'Tạo dịp mở cửa ở nhà, chờ bé dùng lại lời xin quen rồi mở cửa ngay.',
          'Chỉ luyện trong lớp học.',
        ],
        correctIndex: 1,
        explanation: 'Giữ nguyên cụm từ quen và thay đổi bối cảnh giúp bé tổng quát hóa kỹ năng.',
      },
    ],
  },
  {
    id: 'lesson-conversation-turns',
    topicId: 'communication',
    primaryProblemId: 'communication',
    matchedProblemIds: ['communication'],
    title: 'Trò chuyện và chờ lượt',
    shortDescription: 'Tập luân phiên chơi, mở lời, giữ chủ đề và chào kết.',
    methodTag: 'Luân phiên & Hội thoại',
    durationLabel: '10–15 phút/ngày',
    ages: ['4-6', '6-8', 'over-8'],
    illustration: turnChild,
    simulationKey: 'conversation-turns',
    sourceIds: [
      'study-cho-luot',
      'study-mo-loi-chao-ket',
      'study-noi-voi-ban-trong-nhom',
      'sheet-bt07',
      'sheet-bt26',
      'sheet-bt33',
      'sheet-bt37',
      'sheet-bt38',
      'sheet-bt39',
      'sheet-bt40',
    ],
    demo: {
      mode: 'simulation',
      title: 'Báo “Đến lượt con”, nói qua lại 3–4 lượt và chào tạm biệt',
      duration: '02:05',
      keyTakeaway:
        'Dùng tín hiệu lượt rõ ràng (“Đến lượt con”) và nối ý dựa trên điều bạn đang làm.',
      chapters: [
        { time: '00:00', label: 'Chờ lượt lăn bóng' },
        { time: '00:45', label: 'Mở lời và nối 3–4 lượt' },
        { time: '01:30', label: 'Chào kết lịch sự' },
      ],
      subtitles: [
        'Bố lăn bóng rồi dừng lại, nói rõ “Đến lượt con” để tạo nhịp luân phiên.',
        'Khi chơi với bạn, gợi con hỏi “Bạn chơi gì?” rồi nối thêm 1 ý về cùng trò chơi.',
        'Trước khi rời đi, tập nói ngắn “Tạm biệt bạn, mai gặp lại nhé”.',
      ],
    },
    reading: {
      goal: 'Giúp con biết dừng chờ đến lượt, mở đầu hội thoại, duy trì 3–4 lượt và chào kết.',
      understand: {
        summary: 'Hội thoại qua lại bắt đầu từ những lượt chơi luân phiên có tín hiệu rõ ràng.',
        details: [
          'Trẻ cần biết lúc nào tới lượt mình (qua lời “Đến lượt con” hoặc thẻ lượt) trước khi giữ cuộc nói chuyện dài.',
          'Tranh gợi ý chủ đề giúp trẻ nhớ mình đang nói về chuyện gì khi muốn duy trì hoặc đổi chủ đề êm ái.',
        ],
      },
      practice: {
        startNow:
          'Ngồi đối diện cùng quả bóng mềm, lăn qua lại và nói rõ “Đến lượt bố” – “Đến lượt con”.',
        steps: [
          'Tập 2–3 lượt chờ bóng qua lại, khen ngay khi con đợi đến lượt.',
          'Khi con đã quen chờ lượt, thêm 1 câu hỏi ngắn về trò chơi đang diễn ra.',
          'Luyện đóng vai chào hỏi, mở lời (“Bạn chơi gì?”), nối 3–4 lượt và chào tạm biệt.',
          'Tạo nhóm nhỏ 2–3 bạn chơi chuyền bóng để con tập nói trực tiếp với bạn.',
        ],
        doList: [
          'Báo lượt rõ ràng và chờ nhịp phản hồi của con',
          'Dùng tranh gợi ý khi tập nối hoặc chuyển chủ đề',
        ],
        dontList: [
          'Không hỏi liên tiếp nhiều câu mà không chừa nhịp cho con đáp',
          'Không nói thay con ở mọi lượt khi con đang chơi cùng bạn',
        ],
        visualCards: [
          { title: 'Đến lượt con', cue: 'Dừng & chờ lượt' },
          { title: 'Bạn chơi gì?', cue: 'Mở lời với bạn' },
          { title: 'Tạm biệt nhé', cue: 'Chào kết lịch sự' },
        ],
      },
      examples: [
        {
          id: 'ex-study-turn-ball',
          title: 'Bóng đến lượt ai? (Chờ lượt và nói qua lại)',
          levelBadge: 'Hoạt động tương tác',
          sourceCode: 'CA17, CA23, CA28',
          objectsToPrepare: ['1 quả bóng mềm'],
          summary: 'Lăn bóng qua lại cùng bố mẹ và nói câu ngắn về lượt chơi.',
          steps: [
            'Bố lăn bóng sang và báo “Đến lượt con”.',
            'Con giữ bóng rồi lăn lại; bố hỏi thêm 1 ý ngắn cùng chủ đề.',
          ],
          cueText: 'Đến lượt con!',
          activityId: 'social-turn-ball',
          activityLabel: 'Bắt đầu cùng con',
        },
        {
          id: 'ex-bt26',
          title: 'BT26 · Chào hỏi đơn giản (“Chào cô”, “Chào bạn”)',
          levelBadge: 'M3 · Hoạt động tương tác',
          sourceCode: 'BT26',
          summary: 'Vẫy tay hoặc nói câu chào ngắn khi gặp người quen.',
          steps: [
            'Khi gặp cô hoặc bạn, làm mẫu “Chào cô” / “Chào bạn”.',
            'Chờ con đáp và mời người nghe đáp lại vui vẻ.',
          ],
          activityId: 'comm-greet-wave',
          activityLabel: 'Bắt đầu cùng con',
        },
        {
          id: 'ex-study-open-keep-close',
          title: 'Mở lời, giữ chủ đề và chào kết (Ca 18, 19, 38)',
          levelBadge: 'Hội thoại 6–8 tuổi',
          sourceCode: 'CA18, CA19, CA38',
          summary: 'Đóng vai gặp bạn đang xếp hình: hỏi thăm, nói tiếp và chào ra về.',
          steps: [
            'Đến gần bạn và hỏi “Bạn chơi gì vậy?”.',
            'Nghe bạn đáp rồi hỏi tiếp về hình bạn đang xếp.',
            'Khi kết thúc, nói “Tạm biệt bạn”.',
          ],
        },
        {
          id: 'ex-study-talk-peer-group',
          title: 'Nói với bạn trong hoạt động nhóm (Ca 32, Ca 45)',
          levelBadge: 'Nhóm nhỏ 2–3 bạn',
          sourceCode: 'CA32, CA45',
          summary: 'Chuyền bóng nhóm nhỏ với câu ngắn “Tớ chuyền bóng nhé”.',
          steps: [
            'Chơi chuyền bóng với 1–2 bạn; cô làm mẫu câu ngắn khi cần.',
            'Khi các bạn tự gọi và chuyền cho nhau, cô giảm dần gợi ý.',
          ],
          supplementary: true,
        },
        {
          id: 'ex-bt07',
          title: 'BT07 · Luân phiên trong trò chơi đơn giản',
          levelBadge: 'M1 · Tiền ngôn ngữ',
          sourceCode: 'BT07',
          summary: 'Chờ và tham gia 2–3 lượt chơi qua lại.',
          steps: ['Lăn bóng qua lại, dừng báo “Đến lượt con” và khen khi con chờ.'],
          supplementary: true,
        },
        {
          id: 'ex-bt33',
          title: 'BT33 · Tự hỏi “Cái gì?”, “Ở đâu?”',
          levelBadge: 'M4 · Câu ngắn',
          sourceCode: 'BT33',
          summary: 'Đặt câu hỏi ngắn để tìm thông tin về đồ chơi giấu trong hộp.',
          steps: ['Giấu đồ chơi trong hộp, làm mẫu “Cái gì đây?” rồi mở hộp ngay khi con hỏi.'],
          supplementary: true,
        },
        {
          id: 'ex-bt37',
          title: 'BT37 · Mở đầu hội thoại (“Bạn chơi gì?”)',
          levelBadge: 'M4 · Hội thoại',
          sourceCode: 'BT37',
          summary: 'Dùng một câu hỏi ngắn để bắt đầu trò chuyện với bạn.',
          steps: ['Gợi mẫu “Bạn chơi gì?” khi con muốn chơi cùng bạn.'],
          supplementary: true,
        },
        {
          id: 'ex-bt38',
          title: 'BT38 · Duy trì hội thoại 3–4 lượt',
          levelBadge: 'M4 · Hội thoại',
          sourceCode: 'BT38',
          summary: 'Trao đổi qua lại 3–4 lượt về cùng một chủ đề quen như bữa ăn.',
          steps: ['Dùng tranh bữa ăn, hỏi nối tiếp món ăn, người ăn cùng để tăng số lượt.'],
          supplementary: true,
        },
        {
          id: 'ex-bt39',
          title: 'BT39 · Chuyển chủ đề đúng cách',
          levelBadge: 'M4 · Hội thoại',
          sourceCode: 'BT39',
          summary: 'Chuyển sang chủ đề quen khác nhờ 2 tranh gợi ý.',
          steps: ['Sau khi nói về bữa ăn, gợi chuyển bằng “Con chơi gì ở lớp?”.'],
          supplementary: true,
        },
        {
          id: 'ex-bt40',
          title: 'BT40 · Kết thúc hội thoại lịch sự',
          levelBadge: 'M4 · Hội thoại',
          sourceCode: 'BT40',
          summary: 'Nói “Tạm biệt” hoặc “Mai gặp lại” khi rời cuộc chơi.',
          steps: ['Nhắc ngắn lúc tan học hoặc chơi xong và mời người nghe đáp lời.'],
          supplementary: true,
        },
      ],
      observations: {
        items: [
          'Con biết dừng chờ khi nghe “Đến lượt bố/mẹ”.',
          'Con nối được ít nhất 2–3 lượt trao đổi trên cùng một chủ đề.',
          'Con nhớ chào khi gặp và nói tạm biệt khi kết thúc.',
        ],
      },
      sources: [
        {
          document: 'Sách Đánh thức ngôn ngữ ở trẻ tự kỷ',
          location:
            'Tập 1, tr. 82–83, 86–89; Tập 2, tr. 122, 131–133, 148–149, 168–170, 186–187, 200, 205, 208–210',
          note: 'BT07, BT26, BT33, BT37–BT40 và 3 ca hội thoại luân phiên/nhóm.',
        },
      ],
    },
    quiz: [
      {
        question: 'Để báo đến lượt bé khi lăn bóng qua lại, bố nên làm gì?',
        options: [
          'Lăn thật nhanh liên tục không dừng.',
          'Dừng lại, nói “Đến lượt con” và chờ bé phản ứng.',
          'Đổi ngay sang bài tập khác.',
        ],
        correctIndex: 1,
        explanation: 'Tín hiệu rõ và khoảng chờ giúp bé hiểu quy tắc luân phiên.',
      },
      {
        question: 'Khi bạn đang xếp hình, câu mở lời nào giúp con bắt chuyện và giữ chủ đề?',
        options: [
          'Hỏi “Bạn đang xếp gì?” rồi hỏi tiếp về hình bạn xếp.',
          'Nói sang một chuyện hoàn toàn khác rồi bỏ đi.',
          'Giật ngay khối hình trên tay bạn.',
        ],
        correctIndex: 0,
        explanation: 'Hỏi về việc bạn đang làm và nối ý giúp cuộc trò chuyện tự nhiên.',
      },
      {
        question: 'Khi tới giờ rời trò chơi nhóm, con nên nói câu nào để kết thúc lịch sự?',
        options: ['Bạn đang chơi gì?', 'Tạm biệt bạn, mai gặp lại nhé.', 'Đưa hết đồ đây.'],
        correctIndex: 1,
        explanation: 'Lời chào ngắn báo cho bạn biết cuộc chơi đã kết thúc êm đẹp.',
      },
    ],
  },
  {
    id: 'lesson-respond-when-called',
    topicId: 'receptive-language',
    primaryProblemId: 'communication',
    matchedProblemIds: ['communication'],
    title: 'Phản hồi khi nghe gọi',
    shortDescription: 'Gọi tên 1 lần từ gần kèm niềm vui để quay đầu.',
    methodTag: 'Nghe gọi & Tương tác',
    durationLabel: '5–10 phút/ngày',
    ages: ['2-4', '4-6'],
    illustration: peekabooChild,
    simulationKey: 'respond-called',
    sourceIds: ['sol-comm-3', 'study-quay-ve-phia-nguoi-goi', 'sheet-bt06'],
    demo: {
      mode: 'simulation',
      title: 'Gọi tên 1 lần từ gần + chạm vai nhẹ kết nối niềm vui',
      duration: '01:55',
      keyTakeaway: 'Gọi tên rõ 1 lần từ khoảng cách gần; tránh gọi lặp liên tục để răn đe.',
      chapters: [
        { time: '00:00', label: 'Đứng gần gọi tên 1 lần' },
        { time: '00:50', label: 'Chạm vai nhẹ & thưởng niềm vui' },
      ],
      subtitles: [
        'Đứng cách con dưới 1,5 m, gọi tên con 1 lần bằng giọng rõ, ấm áp.',
        'Nếu con chưa quay đầu, chạm nhẹ vai và đưa món đồ ưa thích vào tầm nhìn; mỉm cười ngay khi con quay lại.',
      ],
    },
    reading: {
      goal: 'Tạo phản xạ quay đầu hoặc hướng sự chú ý tích cực khi nghe người thân gọi tên.',
      understand: {
        summary: 'Trẻ dễ bị “nhờn âm thanh” nếu nghe gọi tên dồn dập hoặc chỉ gắn với lời la mắng.',
        details: [
          'Gọi tên 1 lần từ khoảng cách gần kèm phần thưởng tương tác vui (nụ cười, lượt chơi, đọc sách tranh) giúp não bộ gắn tên gọi với trải nghiệm dễ chịu.',
        ],
      },
      practice: {
        startNow: 'Ngồi gần con dưới 1,5 m khi phòng yên tĩnh, gọi tên con rõ ràng đúng 1 lần.',
        steps: [
          'Gọi tên con 1 lần và dừng 2–3 giây chờ phản hồi.',
          'Nếu con chưa quay lại, chạm nhẹ vai và đưa món đồ con thích vào tầm nhìn.',
          'Ngay khi con quay đầu, mỉm cười, khen và thưởng bằng lượt chơi hoặc chỉ tranh đọc sách.',
          'Tập đổi người gọi (bố, mẹ, bà) và tăng dần khoảng cách khi con đã quen.',
        ],
        doList: [
          'Luôn gắn việc gọi tên với niềm vui hoặc lời mời chơi',
          'Đáp lại ngay khi con quay đầu hướng về người gọi',
        ],
        dontList: [
          'Không lặp tên con 5–6 lần liên tiếp từ xa',
          'Không chỉ gọi tên con lúc quát mắng hay cấm đoán',
        ],
        visualCards: [
          { title: 'Gọi tên 1 lần', cue: 'Rõ ràng, khoảng cách gần' },
          { title: 'Chạm vai nhẹ', cue: 'Gợi ý êm dịu nếu chưa quay' },
        ],
      },
      examples: [
        {
          id: 'ex-comm-3-book-name',
          title: 'Đọc sách tranh tương tác & Gọi tên quay đầu',
          levelBadge: 'Thực hành với sách',
          objectsToPrepare: ['1 cuốn sách tranh con vật quen'],
          summary: 'Gọi tên con khi mở trang sách thú vị, chỉ vào tranh và chờ 2 giây.',
          steps: [
            'Cầm cuốn sách tranh cách con dưới 1,5 m, gọi tên con 1 lần.',
            'Khi con quay lại, cùng chỉ tranh con vật và làm âm thanh vui nhộn.',
          ],
          cueText: 'Minh ơi! Xem gâu gâu nè!',
        },
        {
          id: 'ex-study-turn-to-caller',
          title: 'Quay về phía người gọi (Ca 10)',
          levelBadge: 'Mở rộng người & khoảng cách',
          sourceCode: 'CA10',
          summary: 'Thay phiên bố mẹ gọi từ gần rồi tăng dần khoảng cách.',
          steps: [
            'Mẹ gọi từ gần, mỉm cười và chơi ngay khi con quay đầu.',
            'Lần sau bố hoặc bà gọi ở khoảng cách xa hơn chút.',
          ],
        },
        {
          id: 'ex-bt06',
          title: 'BT06 · Quay đầu khi nghe gọi tên',
          levelBadge: 'M1 · Tiền ngôn ngữ',
          sourceCode: 'BT06',
          summary: 'Lặp 3–4 lần quay đầu khi nghe tiếng quen thuộc và đổi giọng người gọi.',
          steps: [
            'Đứng gần, gọi tên rõ và khen ngay khi con quay lại.',
            'Lặp 3–4 lần rồi đổi người gọi hoặc thời điểm.',
          ],
        },
      ],
      observations: {
        items: [
          'Số lần con quay đầu ngay sau 1 tiếng gọi từ khoảng cách gần.',
          'Con có quay đầu với giọng gọi của cả bố, mẹ và người thân khác không.',
        ],
        redFlags: [
          'Nếu con không phản ứng với nhiều âm thanh môi trường lớn nhỏ, nên kiểm tra thính lực hoặc tai mũi họng cho con.',
        ],
      },
      sources: [
        {
          document: 'Sách Đánh thức ngôn ngữ ở trẻ tự kỷ',
          location: 'Tập 1, tr. 55–56; Tập 2, tr. 186 (BT06)',
          note: 'Bài tập quay đầu khi nghe tên và Ca 10.',
        },
      ],
    },
    quiz: [
      {
        question: 'Khi tập cho con quay đầu lúc nghe gọi tên, bước đầu tiên hợp lý là gì?',
        options: [
          'Đứng từ phòng khác gọi thật to liên tục.',
          'Đứng gần dưới 1,5 m, gọi rõ tên con 1 lần rồi chờ 2–3 giây.',
          'Đổi tên gọi mỗi ngày.',
        ],
        correctIndex: 1,
        explanation: 'Gọi 1 lần từ khoảng cách gần kèm nhịp chờ giúp con dễ nhận ra tên mình.',
      },
      {
        question: 'Nếu gọi 1 lần mà con chưa quay đầu, bố mẹ nên làm gì?',
        options: [
          'Hét to hơn 5 lần liên tiếp.',
          'Chạm nhẹ vào vai và đưa món đồ ưa thích vào tầm nhìn.',
          'Bỏ đi chỗ khác.',
        ],
        correctIndex: 1,
        explanation: 'Chạm vai nhẹ hỗ trợ con định hướng mà không gây áp lực hay nhờn âm.',
      },
      {
        question: 'Vì sao nên tránh chỉ gọi tên con khi răn đe hoặc trách mắng?',
        options: [
          'Vì con sẽ gắn tên mình với cảm giác căng thẳng và dễ né tránh tiếng gọi.',
          'Vì gọi tên khi chơi tốn nhiều thời gian hơn.',
          'Vì trẻ không nghe thấy giọng nói bình thường.',
        ],
        correctIndex: 0,
        explanation: 'Gọi tên gắn với niềm vui tạo động lực quay đầu tự nhiên.',
      },
    ],
  },
  {
    id: 'lesson-follow-instructions',
    topicId: 'receptive-language',
    primaryProblemId: 'communication',
    matchedProblemIds: ['communication'],
    title: 'Làm theo hướng dẫn',
    shortDescription: 'Tập chắc từ lệnh một bước sang hai bước và ba bước.',
    methodTag: 'Hiểu mệnh lệnh 1–3 bước',
    durationLabel: '5–10 phút/ngày',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: topicReceptiveLanguage,
    simulationKey: 'follow-instructions',
    sourceIds: ['study-lam-theo-mot-buoc', 'sheet-bt10', 'sheet-bt20', 'sheet-bt30'],
    demo: {
      mode: 'simulation',
      title: 'Nâng độ khó từng nấc: Lệnh 1 bước → 2 bước → 3 bước',
      duration: '02:00',
      keyTakeaway: 'Nói ngắn gọn gắn đồ vật quen, dùng cử chỉ minh họa lúc đầu rồi giảm dần.',
      chapters: [
        { time: '00:00', label: 'Độ khó 1 bước (Lấy – đưa)' },
        { time: '00:40', label: 'Độ khó 2 bước nối tiếp' },
        { time: '01:20', label: 'Độ khó 3 bước có thứ tự' },
      ],
      subtitles: [
        'Mức 1 bước: Đặt bóng quen cạnh con và nói ngắn “Đưa bóng cho bố”, thêm dấu tay nếu cần.',
        'Mức 2 bước: Khi con chắc 1 bước, ghép hai hành động quen: “Lấy bóng rồi đưa mẹ”.',
        'Mức 3 bước: Nối 3 việc có thứ tự: “Lấy bóng, đưa cô rồi ngồi xuống”.',
      ],
    },
    reading: {
      goal: 'Giúp con hiểu và thực hiện trọn vẹn yêu cầu 1 bước, 2 bước và 3 bước theo đúng thứ tự.',
      understand: {
        summary: 'Chia mệnh lệnh theo từng nấc độ khó giúp con không bị quá tải trí nhớ làm việc.',
        details: [
          'Trẻ cần làm chắc lệnh 1 bước với nhiều đồ vật quen trước khi ghép thành 2 bước hoặc 3 bước.',
          'Cử chỉ chỉ tay hoặc mở lòng bàn tay làm rõ hành động; khi con hiểu, giảm dần dấu tay để con nghe lời độc lập.',
        ],
      },
      practice: {
        startNow: 'Bắt đầu bằng 1 đồ vật quen ngay trước mặt con và một câu lệnh 1 bước ngắn gọn.',
        steps: [
          'Nói ngắn rõ 1 bước (ví dụ: “Đưa bóng cho bố”) và chờ 2–3 giây.',
          'Nếu con chưa hiểu, chỉ tay hoặc mở lòng bàn tay minh họa rồi khen ngay khi con làm được.',
          'Khi con đạt mức 1 bước ổn định, nâng lên 2 bước (“Lấy bóng rồi đưa mẹ”).',
          'Khi vững 2 bước, luyện tiếp 3 bước trong sinh hoạt (“Lấy bóng, đưa cô rồi ngồi xuống”).',
        ],
        doList: [
          'Dùng câu ngắn, rõ hành động và đồ vật con đã biết',
          'Giảm dần cử chỉ gợi ý khi con đã quen yêu cầu',
        ],
        dontList: [
          'Không nói câu quá dài nhiều ý ngay khi con chưa làm được 1 bước',
          'Không vội nhảy lên 3 bước nếu con hay quên bước thứ hai',
        ],
        visualCards: [
          { title: '1 bước', cue: 'Đưa bóng cho bố' },
          { title: '2 bước', cue: 'Lấy bóng rồi đưa mẹ' },
          { title: '3 bước', cue: 'Lấy, đưa rồi ngồi' },
        ],
      },
      examples: [
        {
          id: 'ex-step-1-study',
          title: 'Độ khó 1 bước · Đưa đồ vật quen (Ca 09, 12, 24)',
          levelBadge: 'Độ khó 1 · Một bước',
          sourceCode: 'CA09, CA12, CA24',
          objectsToPrepare: ['Quả bóng hoặc chiếc bút quen'],
          summary: 'Thực hiện một hành động cụ thể với một đồ vật quen đặt trước mặt.',
          steps: [
            'Đặt quả bóng cạnh con và nói: “Đưa bóng cho bố”.',
            'Mở lòng bàn tay hoặc chỉ nhẹ nếu cần, sau đó giảm dần dấu tay.',
          ],
          cueText: 'Đưa bóng cho bố.',
        },
        {
          id: 'ex-step-1-bt10',
          title: 'BT10 · Hiểu lệnh 1 bước lấy – đưa',
          levelBadge: 'M1 · Một bước',
          sourceCode: 'BT10',
          summary: 'Lấy hoặc đưa một đồ vật quen như bóng, bút, cốc.',
          steps: [
            'Nói ngắn “Lấy bóng” hoặc “Đưa mẹ cái bút”.',
            'Khen khi con làm đúng rồi đổi sang đồ vật quen khác.',
          ],
        },
        {
          id: 'ex-step-2-bt20',
          title: 'BT20 · Hiểu và làm theo lệnh 2 bước ngắn',
          levelBadge: 'M2 · Hai bước',
          sourceCode: 'BT20',
          summary: 'Thực hiện hai hành động nối tiếp theo đúng thứ tự.',
          steps: [
            'Nói rõ ràng: “Lấy bóng rồi đưa mẹ”.',
            'Khen khi con làm đủ cả 2 bước; nếu còn khó, lùi về tập 1 bước rồi ghép lại.',
          ],
          cueText: 'Lấy bóng rồi đưa mẹ.',
        },
        {
          id: 'ex-step-3-bt30',
          title: 'BT30 · Hiểu và làm lệnh 3 bước',
          levelBadge: 'M3 · Ba bước',
          sourceCode: 'BT30',
          summary: 'Làm theo ba hành động liên tiếp theo đúng thứ tự.',
          steps: [
            'Nói chậm rãi: “Lấy bóng, đưa cô rồi ngồi xuống”.',
            'Hỗ trợ cử chỉ nhẹ ở bước con hay quên; nếu quá sức, quay lại củng cố 2 bước.',
          ],
          cueText: 'Lấy bóng, đưa cô rồi ngồi xuống.',
        },
      ],
      observations: {
        items: [
          'Con làm theo lệnh 1 bước không cần cử chỉ tay chỉ dẫn.',
          'Con nhớ đúng thứ tự 2 bước rồi 3 bước trong sinh hoạt hằng ngày.',
        ],
      },
      sources: [
        {
          document: 'Sách Đánh thức ngôn ngữ ở trẻ tự kỷ',
          location: 'Tập 1, tr. 52–54; Tập 2, tr. 189 (BT10), tr. 196 (BT20), tr. 203 (BT30)',
          note: 'Lộ trình mệnh lệnh từ 1 bước lên 2 và 3 bước.',
        },
      ],
    },
    quiz: [
      {
        question: 'Yêu cầu nào phù hợp nhất để bắt đầu bài luyện lệnh 1 bước?',
        options: [
          'Dọn đồ chơi, cất dép rồi ngồi vào bàn.',
          'Đưa bóng cho bố.',
          'Đi lấy cốc nước ngoài bếp rồi mang lên tầng.',
        ],
        correctIndex: 1,
        explanation: 'Lệnh 1 bước cần gắn với 1 hành động cụ thể và 1 đồ vật quen.',
      },
      {
        question: 'Khi con chưa làm được lệnh 2 bước “Lấy bóng rồi đưa mẹ”, bố mẹ nên làm gì?',
        options: [
          'Tăng ngay lên lệnh 4 bước.',
          'Thêm cử chỉ gợi ý nhẹ, hoặc tập chắc từng bước một rồi ghép lại.',
          'Nhắc nhanh liên tục nhiều lần không dừng.',
        ],
        correctIndex: 1,
        explanation: 'Quay lại củng cố từng bước hoặc hỗ trợ cử chỉ giúp con nắm chắc thứ tự.',
      },
      {
        question:
          'Khi con đã làm quen với cử chỉ mở tay minh họa ở lệnh 1 bước, bước tiếp theo là gì?',
        options: [
          'Giảm dần cử chỉ để con đáp lại lời nói độc lập hơn.',
          'Giữ nguyên cử chỉ cầm tay mãi mãi.',
          'Bỏ qua không khen khi con tự làm được.',
        ],
        correctIndex: 0,
        explanation: 'Giảm dần gợi ý giúp con nghe hiểu lời nói mà không lệ thuộc dấu tay.',
      },
    ],
  },
  {
    id: 'lesson-understand-answer-questions',
    topicId: 'receptive-language',
    primaryProblemId: 'communication',
    matchedProblemIds: ['communication'],
    title: 'Hiểu và trả lời câu hỏi',
    shortDescription: 'Hỗ trợ trả lời “Cái gì đây?” và “Tại sao?” qua tranh.',
    methodTag: 'Hiểu câu hỏi ngắn',
    durationLabel: '5–10 phút/ngày',
    ages: ['4-6', '6-8', 'over-8'],
    illustration: sortBall,
    simulationKey: 'answer-questions',
    sourceIds: ['study-hieu-cau-hoi-do-vat', 'sheet-bt29', 'sheet-bt34'],
    demo: {
      mode: 'simulation',
      title: 'Dùng 2 tranh gợi ý cho “Cái gì đây?” và tình huống thật cho “Tại sao?”',
      duration: '01:55',
      keyTakeaway:
        'Dùng vật thật hoặc 2 tranh quen làm điểm tựa để con hiểu và trả lời đúng trọng tâm.',
      chapters: [
        { time: '00:00', label: 'Hỏi “Cái gì đây?” với 2 tranh' },
        { time: '00:55', label: 'Mở rộng cụm 2 từ & câu “Tại sao?”' },
      ],
      subtitles: [
        'Giơ chiếc cốc hoặc quả bóng quen và hỏi “Cái gì đây?”; nếu bí, đưa 2 tranh quen cho con chọn.',
        'Khi con muốn uống nước, hỏi “Tại sao con muốn uống nước?” và gợi mẫu ngắn “Con khát”.',
      ],
    },
    reading: {
      goal: 'Giúp con hiểu câu hỏi về đồ vật (“Cái gì đây?”) và lý do đơn giản (“Tại sao?”).',
      understand: {
        summary:
          'Đồ vật thật và cặp 2 tranh quen giảm gánh nặng nhớ từ khi trẻ học trả lời câu hỏi.',
        details: [
          'Thay vì kiểm tra trí nhớ bằng đồ lạ, bắt đầu bằng món con đang cầm hoặc thích sẽ giúp con phản hồi tự tin hơn.',
          'Khi con trả lời đúng từ đơn (“Bóng”), người lớn làm mẫu thêm 1 chi tiết (“Bóng đỏ”, “Quả bóng”) để mở rộng tự nhiên.',
        ],
      },
      practice: {
        startNow: 'Cầm 1 đồ vật quen (chiếc cốc hoặc quả bóng đỏ) và hỏi rõ “Cái gì đây?”.',
        steps: [
          'Chờ 2–3 giây để con nhìn và thử gọi tên.',
          'Nếu con chưa nói được, đưa 2 tranh quen cho con chọn rồi nói mẫu tên vật.',
          'Khi con nói được từ đơn (“Bóng”), nhắc lại thành cụm 2 từ (“Quả bóng”, “Bóng đỏ”).',
          'Trong nhu cầu thật (khát nước, mặc áo), hỏi “Tại sao?” và gợi lý do ngắn (“Con khát”).',
        ],
        doList: [
          'Bắt đầu từ đồ vật quen và tình huống thật của con',
          'Trao món đồ ngay sau khi con trả lời để tạo ý nghĩa',
        ],
        dontList: [
          'Không dùng đồ vật xa lạ hoặc hỏi dồn nhiều câu một lúc',
          'Không yêu cầu giải thích dài dòng cho câu hỏi “Tại sao?”',
        ],
        visualCards: [
          { title: 'Cái gì đây?', cue: '2 tranh quen gợi ý' },
          { title: 'Bóng đỏ', cue: 'Mở rộng cụm 2 từ' },
          { title: 'Tại sao?', cue: 'Lý do ngắn “Con khát”' },
        ],
      },
      examples: [
        {
          id: 'ex-study-what-is-this',
          title: 'Chọn 2 tranh trả lời “Cái gì đây?” (Ca 11)',
          levelBadge: 'Tình huống gợi ý tranh',
          sourceCode: 'CA11',
          objectsToPrepare: ['Chiếc cốc, quả bóng đỏ', '2 thẻ tranh quen'],
          summary: 'Hỗ trợ chọn 2 tranh quen rồi làm mẫu “Bóng đỏ” khi con gọi tên được “Bóng”.',
          steps: [
            'Giơ cốc hỏi “Cái gì đây?”. Nếu cần, đưa 2 tranh để con chọn và nói mẫu.',
            'Khi con nói “Bóng”, mẹ mở rộng nhẹ: “Bóng đỏ”.',
          ],
        },
        {
          id: 'ex-bt29',
          title: 'BT29 · Trả lời “Cái gì đây?” bằng cụm 2 từ',
          levelBadge: 'M3 · Cụm 2–3 từ',
          sourceCode: 'BT29',
          summary: 'Trả lời tên đồ vật quen bằng cụm hai từ như “quả bóng”.',
          steps: [
            'Giơ món đồ quen hỏi “Cái gì đây?”, gợi mẫu “quả bóng” nếu cần.',
            'Cho con cầm hoặc chơi với món đồ ngay sau khi trả lời.',
          ],
        },
        {
          id: 'ex-bt34',
          title: 'BT34 · Trả lời câu hỏi “Tại sao?” đơn giản',
          levelBadge: 'M4 · Câu ngắn',
          sourceCode: 'BT34',
          summary: 'Trả lời lý do ngắn trong nhu cầu thực tế như “Con khát”.',
          steps: [
            'Khi con muốn uống nước, hỏi “Tại sao con muốn uống nước?” và gợi “Con khát”.',
            'Đưa nước ngay sau câu trả lời rồi tập tiếp ở tình huống quen khác (mặc áo ấm vì lạnh).',
          ],
        },
      ],
      observations: {
        items: [
          'Con tự nhìn vật quen và trả lời “Cái gì đây?” mà không cần 2 tranh.',
          'Con trả lời được lý do ngắn gọn 2–3 từ cho câu hỏi “Tại sao?” quen thuộc.',
        ],
      },
      sources: [
        {
          document: 'Sách Đánh thức ngôn ngữ ở trẻ tự kỷ',
          location: 'Tập 1, tr. 58–59; Tập 2, tr. 189–190, 202 (BT29), tr. 205–206 (BT34)',
          note: 'Hiểu câu hỏi đồ vật (Ca 11) và trả lời “Tại sao?”.',
        },
      ],
    },
    quiz: [
      {
        question: 'Khi con chưa biết trả lời “Cái gì đây?”, mẹ nên hỗ trợ thế nào?',
        options: [
          'Thay ngay bằng một món đồ con chưa từng thấy.',
          'Đưa 2 tranh quen để con chọn rồi làm mẫu tên đồ vật.',
          'Hỏi liên tiếp 5 câu khác nhau.',
        ],
        correctIndex: 1,
        explanation: 'Hai tranh quen giúp con có điểm tựa trực quan trước khi tự gọi tên.',
      },
      {
        question: 'Con đã gọi đúng “Bóng”. Mẹ gợi mở rộng câu trả lời thế nào là vừa sức?',
        options: [
          'Yêu cầu kể một câu chuyện dài về quả bóng.',
          'Làm mẫu cụm ngắn “Bóng đỏ” hoặc “Quả bóng”.',
          'Chuyển sang hỏi phép tính.',
        ],
        correctIndex: 1,
        explanation: 'Thêm đúng 1 chi tiết vào từ con đã biết giúp câu trả lời dài dần tự nhiên.',
      },
      {
        question: 'Tình huống nào tự nhiên nhất để tập câu hỏi “Tại sao?” cho con?',
        options: [
          'Khi con đang rất muốn uống nước: hỏi “Tại sao con muốn uống nước?” và gợi “Con khát”.',
          'Hỏi về khái niệm khoa học trừu tượng.',
          'Hỏi lúc con đang quá mệt.',
        ],
        correctIndex: 0,
        explanation: 'Gắn “Tại sao?” với nhu cầu thực tế ngay trước mắt giúp con dễ hiểu lý do.',
      },
    ],
  },
  {
    id: 'lesson-imitate-sounds-play',
    topicId: 'expressive-speech',
    primaryProblemId: 'communication',
    matchedProblemIds: ['communication'],
    title: 'Bắt chước âm qua chơi',
    shortDescription: 'Gợi âm ngắn “Bù”, “Bíp bíp”, “Ôi” trong trò chơi vui.',
    methodTag: 'Video ca lâm sàng · NDBI',
    durationLabel: '5–10 phút/lần',
    ages: ['2-4', '4-6'],
    illustration: appMusic,
    simulationKey: 'imitate-sounds',
    sourceIds: ['sol-speech-ca2', 'study-noi-am-qua-choi', 'sheet-bt04', 'sheet-bt19'],
    demo: {
      mode: 'video',
      videoSrc: CA_LAM_SANG_2_VIDEO,
      videoLabel: 'Ca lâm sàng 2: Bé A., 2 tuổi – chậm nói, chỉ dùng cử chỉ',
      title: 'Ca lâm sàng 2: Gợi âm ngắn “Bù...”, “Nữa...” với thổi bong bóng',
      duration: '03:45',
      keyTakeaway:
        'Khen ngay cả âm gần giống khi chơi bong bóng hoặc đẩy xe để con thấy phát âm rất vui.',
      chapters: [
        { time: '00:00', label: 'Quan sát thói quen kéo tay' },
        { time: '01:05', label: 'Giữ lọ bong bóng ngang tầm mắt & chờ 3s' },
        { time: '02:20', label: 'Gợi âm đầu “Bù...”, “Nữa...” và thưởng ngay' },
      ],
      subtitles: [
        'Quan sát: Bé A. thường kéo tay mẹ đến đồ chơi mà chưa bật âm.',
        'Đưa lọ bong bóng ngang tầm mắt, chờ 2–3 giây để tạo khoảng trống giao tiếp.',
        'Làm mẫu âm ngắn “Bù...”, “Nữa...” và thổi bong bóng ngay khi bé thử bật âm.',
      ],
    },
    reading: {
      goal: 'Khuyến khích con thử bắt chước âm thanh môi trường, âm đầu và từ biểu cảm trong lúc chơi.',
      understand: {
        summary:
          'Âm thanh vui gắn với hành động thú vị giúp trẻ mở miệng tự nhiên hơn việc ép lặp lại.',
        details: [
          'Ở giai đoạn đầu, âm con phát ra có thể chỉ mới gần giống (ví dụ “b” thay vì “bù”); việc đáp ứng ngay giúp giữ động lực.',
          'Kết hợp trò thổi bong bóng, đẩy xe “bíp bíp” hoặc hộp bất ngờ “ôi!” kích hoạt sự hào hứng tự nhiên.',
        ],
      },
      practice: {
        startNow:
          'Cầm lọ bong bóng hoặc chiếc xe đồ chơi, ngồi ngang tầm mắt con và thổi/đẩy 2–3 lượt vui.',
        steps: [
          'Dừng lại 2–3 giây và giữ đồ chơi ngang tầm mắt mình.',
          'Làm mẫu một âm ngắn rõ khẩu hình như “Bù...”, “Bíp bíp” hoặc “Ôi!”.',
          'Chờ con thử bật âm; khen và tiếp tục chơi ngay cả khi âm mới gần đúng.',
          'Lặp lại cùng một âm quen trong 3–5 lượt ngắn mỗi buổi.',
        ],
        doList: [
          'Ghi nhận và thưởng ngay cả những âm gần giống',
          'Giữ khẩu hình rõ và tốc độ chậm rãi, vui vẻ',
        ],
        dontList: [
          'Không dừng chơi hoặc ép con nói chuẩn 100% mới cho chơi tiếp',
          'Không đổi quá nhiều âm khác nhau trong cùng 1 lượt',
        ],
        visualCards: [
          { title: 'Bù... Nữa!', cue: 'Trò thổi bong bóng' },
          { title: 'Bíp bíp!', cue: 'Đẩy xe đồ chơi' },
          { title: 'Ôi! A!', cue: 'Hộp bất ngờ vui' },
        ],
      },
      examples: [
        {
          id: 'ex-ca2-bubbles',
          title: 'Ca lâm sàng 2 · Thổi bong bóng gợi âm “Bù...”, “Nữa...”',
          levelBadge: 'Video ca lâm sàng 2',
          sourceCode: 'Ca lâm sàng 2',
          objectsToPrepare: ['1 lọ thổi bong bóng xà phòng'],
          summary:
            'Dùng khoảng dừng 2–3 giây trước khi thổi bong bóng để gợi âm đầu cho bé chậm nói.',
          steps: [
            'Thổi 2 lượt vui để bé hào hứng.',
            'Giữ lọ ngang mắt, đợi 2–3 giây rồi gợi nhẹ “Bù...” hoặc “Nữa”.',
            'Thổi ngay khi bé nhìn và bật âm.',
          ],
          cueText: 'Bù... Nữa!',
          videoUrl: CA_LAM_SANG_2_VIDEO,
          videoTitle: 'Ca lâm sàng 2: Bé A., 2 tuổi – thổi bong bóng',
        },
        {
          id: 'ex-study-toy-car-beep',
          title: 'Nói âm rõ hơn với xe đồ chơi “Bíp bíp” (Ca 14, 25)',
          levelBadge: 'Trò chơi đẩy xe',
          sourceCode: 'CA14, CA25',
          objectsToPrepare: ['1 chiếc xe đồ chơi'],
          summary: 'Đẩy xe làm tiếng “Bíp bíp”, dừng xe chờ con thử rồi đẩy tiếp ngay.',
          steps: [
            'Đẩy xe và nói chậm “Bíp bíp”, rồi dừng xe.',
            'Dù âm con bật chỉ gần giống, bố vẫn ghi nhận và đẩy xe chạy tiếp.',
          ],
          cueText: 'Bíp bíp!',
        },
        {
          id: 'ex-bt04',
          title: 'BT04 · Bắt chước âm thanh môi trường',
          levelBadge: 'M1 · Tiền ngôn ngữ',
          sourceCode: 'BT04',
          summary: 'Bắt chước tiếng xe, tiếng trống hoặc tiếng con vật khi chơi.',
          steps: [
            'Cho đồ chơi phát tiếng, làm mẫu âm đó rồi chờ con bắt chước.',
            'Khen cả âm gần đúng và tiếp tục chơi.',
          ],
        },
        {
          id: 'ex-bt19',
          title: 'BT19 · Nói từ biểu cảm “ôi”, “a”',
          levelBadge: 'M2 · Từ đơn',
          sourceCode: 'BT19',
          summary: 'Nói “ôi” hoặc “a” khi mở hộp bất ngờ để chia sẻ niềm vui.',
          steps: [
            'Mở hộp đồ chơi bất ngờ, nói mẫu “Ôi!” hoặc “A!” với nét mặt vui.',
            'Mời con nhắc lại và hưởng ứng bằng nụ cười.',
          ],
        },
      ],
      observations: {
        items: [
          'Con tự bật âm ngắn hoặc từ biểu cảm khi đồ chơi dừng lại.',
          'Khẩu hình và độ rõ của âm dần cải thiện qua các lượt chơi lặp lại.',
        ],
      },
      sources: [
        {
          document: 'Video Ca lâm sàng 2 & Sách Đánh thức ngôn ngữ ở trẻ tự kỷ',
          location:
            'Ca lâm sàng 2 (Bé A. 2 tuổi); Tập 1, tr. 71; Tập 2, tr. 184–185 (BT04), tr. 195 (BT19)',
          note: 'Kỹ thuật gợi âm NDBI qua thổi bong bóng, xe đồ chơi và từ biểu cảm.',
        },
      ],
    },
    quiz: [
      {
        question: 'Trong Ca lâm sàng 2 với trò thổi bong bóng, bố mẹ nên giữ lọ bong bóng ở đâu?',
        options: [
          'Cầm thấp dưới bàn để bé không nhìn thấy.',
          'Giữ ngang tầm mắt mình và dừng chờ 2–3 giây.',
          'Thổi liên tiếp không dừng lần nào.',
        ],
        correctIndex: 1,
        explanation:
          'Giữ đồ chơi ngang tầm mắt và dừng 2–3 giây tạo cơ hội giao tiếp mắt và bật âm.',
      },
      {
        question: 'Khi con bật một âm mới chỉ gần giống tiếng xe “bíp bíp”, bố nên làm gì?',
        options: [
          'Dừng chơi cho tới khi con nói giống hệt.',
          'Ghi nhận nỗ lực và đẩy xe chạy tiếp ngay.',
          'Chuyển sang hỏi tên 10 con vật.',
        ],
        correctIndex: 1,
        explanation: 'Đáp ứng ngay cả âm gần giống giữ được niềm vui và khuyến khích con nói tiếp.',
      },
      {
        question: 'Trò chơi nào giúp luyện từ biểu cảm “Ôi!”, “A!” tự nhiên nhất?',
        options: [
          'Mở chiếc hộp bất ngờ có món đồ chơi bên trong.',
          'Bắt con đọc thuộc lòng bảng chữ cái.',
          'Ngồi yên không có đồ vật nào.',
        ],
        correctIndex: 0,
        explanation: 'Yếu tố bất ngờ vui nhộn tạo cảm xúc thật để con bật từ “Ôi!” hay “A!”.',
      },
    ],
  },
  {
    id: 'lesson-single-words',
    topicId: 'expressive-speech',
    primaryProblemId: 'communication',
    matchedProblemIds: ['communication'],
    title: 'Dùng từ đơn để diễn đạt',
    shortDescription: 'Luyện từ đơn chỉ đồ vật, hành động, người thân và có/không.',
    methodTag: 'M2 · Từ đơn chức năng',
    durationLabel: '10 phút/ngày',
    ages: ['2-4', '4-6', '6-8'],
    illustration: topicExpressiveSpeech,
    simulationKey: 'single-words',
    sourceIds: ['sheet-bt11', 'sheet-bt12', 'sheet-bt13', 'sheet-bt14', 'sheet-bt15', 'sheet-bt16'],
    demo: {
      mode: 'simulation',
      title: 'Học từ đơn qua đồ thật, hành động ăn–uống và lựa chọn có/không',
      duration: '01:50',
      keyTakeaway:
        'Dùng đồ thật gắn với sinh hoạt hằng ngày; đưa ngay đồ hoặc đáp ứng sau khi con gọi từ.',
      chapters: [
        { time: '00:00', label: 'Đồ vật & đồ chơi thật' },
        { time: '00:55', label: 'Hành động, người thân & có/không' },
      ],
      subtitles: [
        'Bày 3–5 đồ thật quen như cốc, thìa, dép; hỏi ngắn và cho con cầm ngay sau khi gọi tên.',
        'Trong bữa ăn, hỏi tên hành động “ăn”, “uống” hoặc hỏi “Con có muốn không?” để tập “có/không”.',
      ],
    },
    reading: {
      goal: 'Giúp con dùng từ đơn có nghĩa để gọi tên đồ vật, hành động, người thân, con vật và trả lời có/không.',
      understand: {
        summary: 'Từ đơn chức năng giúp con diễn đạt ngay điều cần mà chưa bị áp lực ghép câu.',
        details: [
          'Các nhóm từ thiết thực nhất ở mức M2 gồm: đồ dùng sinh hoạt (BT11), hành động ăn–uống–ngủ (BT12), người thân (BT13), con vật (BT14), đồ chơi (BT15) và từ phản hồi “có/không” (BT16).',
        ],
      },
      practice: {
        startNow:
          'Chọn 3 đồ thật con dùng mỗi ngày (cốc, thìa, dép), giơ từng món khi con chuẩn bị dùng.',
        steps: [
          'Hỏi ngắn “Cái gì đây?” hoặc “Ai đây?” rồi chờ 2–3 giây.',
          'Nếu con chưa nói, làm mẫu 1 từ rõ ràng và cho con chạm đồ ngay sau khi thử nói.',
          'Lồng ghép gọi tên hành động “ăn, uống, ngủ” ngay đúng lúc việc đó diễn ra.',
          'Luyện câu hỏi “Con có muốn không?” để con chọn giữa “có” và “không”.',
        ],
        doList: [
          'Ưu tiên đồ thật và tình huống sinh hoạt diễn ra ít nhất 3 lần/ngày',
          'Khen cả cách phát âm gần đúng rồi làm mẫu rõ lại nhẹ nhàng',
        ],
        dontList: [
          'Không dạy quá nhiều từ lạ không dùng trong ngày',
          'Không ép con lặp lại 5–10 lần một từ khi đã lấy được đồ',
        ],
        visualCards: [
          { title: 'Cốc · Thìa · Dép', cue: 'Đồ vật quen hằng ngày' },
          { title: 'Ăn · Uống · Ngủ', cue: 'Hành động đúng lúc' },
          { title: 'Có / Không', cue: 'Phản hồi lựa chọn' },
        ],
      },
      examples: [
        {
          id: 'ex-bt11',
          title: 'BT11 · Nói tên đồ vật quen thuộc (cốc, thìa, dép)',
          levelBadge: 'M2 · Từ đơn',
          sourceCode: 'BT11',
          objectsToPrepare: ['3–5 đồ thật: cốc, thìa, dép'],
          summary: 'Gọi tên đồ dùng quen thuộc ngay trước lúc sử dụng.',
          steps: [
            'Giơ đồ thật hỏi “Cái gì đây?”, làm mẫu tên nếu cần.',
            'Cho con cầm đồ sau khi gọi tên.',
          ],
        },
        {
          id: 'ex-bt12',
          title: 'BT12 · Nói tên hành động cơ bản (ăn, uống, ngủ)',
          levelBadge: 'M2 · Từ đơn',
          sourceCode: 'BT12',
          summary: 'Nói mẫu đúng lúc con đang ăn, uống nước hoặc chuẩn bị đi ngủ.',
          steps: [
            'Nói mẫu từ tương ứng ngay lúc thực hiện hành động và mời con nhắc lại.',
            'Luyện mỗi hành động ít nhất 3 lần/ngày.',
          ],
        },
        {
          id: 'ex-bt13',
          title: 'BT13 · Gọi đúng tên người thân (mẹ, bố, bà)',
          levelBadge: 'M2 · Từ đơn',
          sourceCode: 'BT13',
          objectsToPrepare: ['Ảnh gia đình hoặc người thân ở bên'],
          summary: 'Xem ảnh gia đình hỏi “Ai đây?” và mời người thân đáp lời ngay.',
          steps: [
            'Hỏi “Ai đây?” rồi gợi “mẹ”, “bố”, “bà”.',
            'Mời người thân mỉm cười đáp lại ngay khi con gọi.',
          ],
        },
        {
          id: 'ex-bt14',
          title: 'BT14 · Nói tên con vật quen thuộc',
          levelBadge: 'M2 · Từ đơn',
          sourceCode: 'BT14',
          summary: 'Xem tranh hoặc mô hình 3–4 con vật quen và gọi tên.',
          steps: ['Hỏi “Con gì đây?”, gợi tên nếu cần và khen cả câu gần đúng.'],
          supplementary: true,
        },
        {
          id: 'ex-bt15',
          title: 'BT15 · Nói tên đồ chơi quen thuộc',
          levelBadge: 'M2 · Từ đơn',
          sourceCode: 'BT15',
          summary: 'Đặt 2–3 đồ chơi trước mặt để con gọi tên món muốn chơi.',
          steps: ['Hỏi tên từng món, cho con chơi ngay món vừa gọi đúng.'],
          supplementary: true,
        },
        {
          id: 'ex-bt16',
          title: 'BT16 · Nói “có/không” để phản hồi',
          levelBadge: 'M2 · Từ đơn',
          sourceCode: 'BT16',
          summary: 'Trả lời “có” hoặc “không” khi được hỏi “Con có muốn không?”.',
          steps: [
            'Đưa đồ ăn hoặc đồ chơi và hỏi “Con có muốn không?”.',
            'Đưa đồ khi con nói “có” và cất đi khi con nói “không”.',
          ],
          supplementary: true,
        },
      ],
      observations: {
        items: [
          'Con tự gọi được tên từ 3–5 đồ dùng hoặc đồ chơi quen thuộc mỗi ngày.',
          'Con dùng “có/không” đúng với món mình muốn hoặc không muốn.',
        ],
      },
      sources: [
        {
          document: 'Sách Đánh thức ngôn ngữ ở trẻ tự kỷ',
          location: 'Tập 2, tr. 189–193 (BT11–BT16)',
          note: 'Nhóm 6 bài tập từ đơn chức năng mức M2.',
        },
      ],
    },
    quiz: [
      {
        question: 'Để dạy con gọi tên đồ vật (BT11), cách chọn vật nào hiệu quả nhất?',
        options: [
          'Dùng 3–5 đồ thật con dùng hằng ngày như cốc, thìa, dép.',
          'Dùng 20 thẻ từ trừu tượng ít gặp.',
          'Chỉ luyện trên màn hình ti vi.',
        ],
        correctIndex: 0,
        explanation: 'Đồ vật thật gắn với nhu cầu hằng ngày giúp con nhớ và dùng ngay.',
      },
      {
        question: 'Khi nào là thời điểm tốt nhất để tập từ hành động “ăn, uống, ngủ”?',
        options: [
          'Ngay lúc con đang chuẩn bị ăn, uống hoặc đi ngủ.',
          'Khi con đang mải chạy nhảy ngoài sân.',
          'Chỉ hỏi trên giấy vào buổi tối.',
        ],
        correctIndex: 0,
        explanation:
          'Nói mẫu đúng ngữ cảnh thực tế giúp từ vựng gắn thẳng với nghĩa của hành động.',
      },
      {
        question: 'Khi hỏi “Con có muốn không?” và con nói “không”, bố mẹ cần làm gì?',
        options: [
          'Vẫn đưa đồ vào tay con.',
          'Cất món đồ đi để con thấy từ “không” có hiệu lực.',
          'Bắt con nói lại từ “có”.',
        ],
        correctIndex: 1,
        explanation: 'Tôn trọng lựa chọn của con giúp con phân biệt đúng ý nghĩa “có” và “không”.',
      },
    ],
  },
  {
    id: 'lesson-phrases-short-sentences',
    topicId: 'expressive-speech',
    primaryProblemId: 'communication',
    matchedProblemIds: ['communication'],
    title: 'Nói cụm từ và câu ngắn',
    shortDescription: 'Mở rộng từ đơn thành cụm 2 từ rồi câu 3–5 từ.',
    methodTag: 'M3–M4 · Mở rộng lời nói',
    durationLabel: '10 phút/ngày',
    ages: ['4-6', '6-8', 'over-8'],
    illustration: greetingSay,
    simulationKey: 'phrases-sentences',
    sourceIds: [
      'study-tu-don-len-cum',
      'sheet-bt21',
      'sheet-bt22',
      'sheet-bt23',
      'sheet-bt24',
      'sheet-bt25',
      'sheet-bt28',
      'sheet-bt31',
    ],
    demo: {
      mode: 'simulation',
      title: 'Thêm đúng 1 từ: “Bánh” → “Ăn bánh” → “Con muốn ăn bánh”',
      duration: '02:00',
      keyTakeaway: 'Bám sát từ con đã nói và chỉ cộng thêm 1–2 từ vừa sức thay vì ép câu quá dài.',
      chapters: [
        { time: '00:00', label: 'Từ đơn lên cụm 2 từ' },
        { time: '01:00', label: 'Mở rộng câu 3–5 từ' },
      ],
      subtitles: [
        'Con nói “Bánh”, mẹ nhắc lại và thêm 1 từ phù hợp: “Ăn bánh” rồi đưa bánh.',
        'Khi con vững cụm 2 từ (mô tả, vị trí, số lượng, sở thích), gợi câu 3–5 từ như “Con muốn uống nước”.',
      ],
    },
    reading: {
      goal: 'Giúp con ghép từ đơn thành cụm 2 từ đa dạng (xin đồ, nhờ việc, mô tả, vị trí, số lượng) rồi lên câu 3–5 từ.',
      understand: {
        summary:
          'Nguyên tắc +1 từ: giữ nguyên từ con vừa nói và cộng thêm đúng 1 từ mang nghĩa tiếp theo.',
        details: [
          'Cụm 2 từ không chỉ để xin ăn uống mà còn diễn đạt hành động (“mẹ bế”), đặc điểm (“xe đỏ”), vị trí (“bóng trong”), số lượng (“hai bánh”) và sở thích (“thích bóng”).',
          'Khi con dùng đều cụm 2 từ, nâng nhẹ lên câu 3–5 từ (“Con muốn uống nước”).',
        ],
      },
      practice: {
        startNow:
          'Chờ con nói 1 từ quen (như “Bánh” hoặc “Nước”), lập tức làm mẫu cụm 2 từ (“Ăn bánh”, “Uống nước”).',
        steps: [
          'Nhắc lại từ của con và thêm đúng 1 từ (ví dụ: “ăn bánh”, “mẹ bế”).',
          'Chờ 2–3 giây cho con thử nhắc lại rồi đáp ứng ngay.',
          'Luyện đa dạng mẫu 2 từ qua màu sắc (“xe đỏ”), vị trí (“bóng trong”), số lượng (“hai khối”).',
          'Khi con vững 2 từ, mở rộng thành câu 3–5 từ (“Con muốn uống nước”) và giảm lời nhắc.',
        ],
        doList: [
          'Chỉ cộng thêm 1 từ vào điều con đang muốn nói',
          'Đáp ứng ngay khi con thử ghép từ mới',
        ],
        dontList: [
          'Không đòi nhảy cóc từ 1 từ lên câu 7–8 từ',
          'Không nhắc mẫu hộ trước khi cho con khoảng chờ tự ghép',
        ],
        visualCards: [
          { title: 'Bánh → Ăn bánh', cue: 'Cụm 2 từ yêu cầu' },
          { title: 'Xe đỏ · Hai khối', cue: 'Mô tả & số lượng' },
          { title: 'Con muốn uống nước', cue: 'Câu ngắn 3–5 từ' },
        ],
      },
      examples: [
        {
          id: 'ex-study-expand-to-phrase',
          title: 'Từ đơn lên cụm yêu cầu: “Ăn bánh”, “Uống nước”',
          levelBadge: 'Cốt lõi M3',
          sourceCode: 'CA13, CA27, CA34',
          objectsToPrepare: ['Bánh, cốc nước con thích'],
          summary: 'Khi con nói “Bánh”, mẹ làm mẫu “Ăn bánh”; khi nói “Nước”, làm mẫu “Uống nước”.',
          steps: [
            'Chờ con gọi 1 từ “Bánh”.',
            'Nói rõ “Ăn bánh”, chờ con thử rồi đưa bánh ngay; các lượt sau giảm lời nhắc.',
          ],
          cueText: 'Bánh → Ăn bánh!',
        },
        {
          id: 'ex-bt21',
          title: 'BT21 · Ghép 2 từ xin đồ (“ăn bánh”)',
          levelBadge: 'M3 · Cụm 2 từ',
          sourceCode: 'BT21',
          summary: 'Dùng cụm 2 từ để xin đồ ăn hoặc đồ vật.',
          steps: ['Làm mẫu “ăn bánh” khi con nói “bánh” và đưa ngay khi con nhắc lại.'],
        },
        {
          id: 'ex-bt22',
          title: 'BT22 · Ghép 2 từ nhờ việc (“mẹ bế”)',
          levelBadge: 'M3 · Cụm 2 từ',
          sourceCode: 'BT22',
          summary: 'Dùng cụm 2 từ để nhờ người lớn như “mẹ bế”, “bố mở”, “cô giúp”.',
          steps: ['Khi con giơ tay muốn bế, làm mẫu “mẹ bế” rồi bế ngay khi con nói theo.'],
        },
        {
          id: 'ex-bt31',
          title: 'BT31 · Nói câu 3–5 từ yêu cầu (“Con muốn uống nước”)',
          levelBadge: 'M4 · Câu 3–5 từ',
          sourceCode: 'BT31',
          summary: 'Mở rộng cụm 2 từ thành câu ngắn đầy đủ chủ ngữ.',
          steps: ['Khi con nói “uống nước”, làm mẫu “Con muốn uống nước” rồi đáp ứng ngay.'],
        },
        {
          id: 'ex-bt23',
          title: 'BT23 · Ghép 2 từ mô tả (“xe đỏ”)',
          levelBadge: 'M3 · Mô tả',
          sourceCode: 'BT23',
          summary: 'Chọn giữa hai xe khác màu hoặc bóng to/nhỏ.',
          steps: ['Đưa 2 xe khác màu, gợi mẫu “xe đỏ” và đưa đúng chiếc con chọn.'],
          supplementary: true,
        },
        {
          id: 'ex-bt24',
          title: 'BT24 · Ghép 2 từ vị trí (“bóng trong”)',
          levelBadge: 'M3 · Vị trí',
          sourceCode: 'BT24',
          summary: 'Nói vị trí của đồ vật trong hộp hoặc trên bàn.',
          steps: ['Đặt bóng trong hộp, hỏi “Bóng đâu?” và gợi mẫu “bóng trong”.'],
          supplementary: true,
        },
        {
          id: 'ex-bt25',
          title: 'BT25 · Ghép 2 từ số lượng (“hai bánh”)',
          levelBadge: 'M3 · Số lượng',
          sourceCode: 'BT25',
          summary: 'Nói số lượng 1–3 món muốn lấy.',
          steps: ['Hỏi con muốn mấy khối/bánh, gợi “hai khối” và đưa đúng số lượng.'],
          supplementary: true,
        },
        {
          id: 'ex-bt28',
          title: 'BT28 · Nói cụm chỉ sở thích (“thích kẹo”)',
          levelBadge: 'M3 · Sở thích',
          sourceCode: 'BT28',
          summary: 'Chọn giữa 2 món và nói “thích bóng” / “thích kẹo”.',
          steps: ['Đưa 2 lựa chọn, gợi “thích bóng” khi con chọn bóng.'],
          supplementary: true,
        },
      ],
      observations: {
        items: [
          'Con tự ghép 2 từ không cần nhắc mẫu sau vài lượt luyện.',
          'Con dùng được nhiều kiểu cụm 2 từ khác nhau chứ không chỉ 1 mẫu lặp lại.',
        ],
      },
      sources: [
        {
          document: 'Sách Đánh thức ngôn ngữ ở trẻ tự kỷ',
          location: 'Tập 1, tr. 67–68; Tập 2, tr. 137–138, 196–204 (BT21–BT25, BT28, BT31)',
          note: 'Lộ trình từ đơn lên cụm 2 từ và câu 3–5 từ.',
        },
      ],
    },
    quiz: [
      {
        question: 'Con chỉ vào đĩa bánh và nói “Bánh”. Mẹ nên làm mẫu cụm nào đầu tiên?',
        options: [
          'Mẹ ơi cho con xin thêm một miếng bánh ngọt màu vàng nữa đi.',
          'Ăn bánh.',
          'Trên bàn có nhiều thứ lắm.',
        ],
        correctIndex: 1,
        explanation: '“Ăn bánh” cộng thêm đúng 1 từ chức năng vào từ con vừa nói.',
      },
      {
        question: 'Ngoài xin đồ ăn, cụm 2 từ nào giúp con nhờ người lớn hỗ trợ?',
        options: ['Mẹ bế / Bố mở.', 'Xe đỏ.', 'Hai khối.'],
        correctIndex: 0,
        explanation: '“Mẹ bế”, “Bố mở” là cụm yêu cầu hành động rất hữu ích hằng ngày.',
      },
      {
        question: 'Khi con đã nói đều cụm 2 từ, bước nâng lên mức M4 là gì?',
        options: [
          'Bắt con kể chuyện 10 câu ngay.',
          'Mở rộng nhẹ lên câu 3–5 từ như “Con muốn uống nước”.',
          'Quay lại chỉ tập âm đơn.',
        ],
        correctIndex: 1,
        explanation: 'Câu 3–5 từ giúp con diễn đạt trọn ý trong sinh hoạt hằng ngày.',
      },
    ],
  },
  {
    id: 'lesson-retell-recent-event',
    topicId: 'expressive-speech',
    primaryProblemId: 'communication',
    matchedProblemIds: ['communication'],
    title: 'Kể lại việc vừa làm',
    shortDescription: 'Dùng ảnh hoặc đồ chơi vừa dùng giúp con kể 1–2 câu.',
    methodTag: 'M4 · Kể chuyện ngắn',
    durationLabel: '5–10 phút/lần',
    ages: ['6-8', 'over-8'],
    illustration: throwBall,
    simulationKey: 'retell-event',
    sourceIds: ['study-ke-mot-viec', 'sheet-bt32', 'sheet-bt35'],
    demo: {
      mode: 'simulation',
      title: 'Nhìn ảnh vừa chụp lúc đá bóng để gợi con kể 1–2 câu ngắn',
      duration: '01:50',
      keyTakeaway:
        'Hỏi ngay sau khi vừa chơi xong kèm ảnh chụp hoặc đồ vật thật làm điểm tựa trí nhớ.',
      chapters: [
        { time: '00:00', label: 'Xem ảnh việc vừa làm' },
        { time: '00:55', label: 'Thêm 1 chi tiết “với ai”' },
      ],
      subtitles: [
        'Ngay sau khi chơi bóng xong, cùng con xem ảnh chụp lúc nãy và hỏi “Con vừa làm gì?”.',
        'Khi con nói “Đá bóng”, bố nhắc lại trọn ý “Con đá bóng” rồi hỏi thêm “Con chơi với ai?”.',
      ],
    },
    reading: {
      goal: 'Giúp con trả lời câu hỏi về sinh hoạt và kể lại một việc vừa làm bằng 1–2 câu ngắn.',
      understand: {
        summary:
          'Ảnh chụp hoặc chính món đồ vừa chơi giúp trẻ gợi nhớ sự việc thay vì phải tưởng tượng lại.',
        details: [
          'Hỏi ngay sau khi hoạt động kết thúc (trong vài phút đầu) giúp con kết nối dễ nhất với câu “Con đá bóng”.',
          'Sau khi con kể được việc chính, chỉ hỏi thêm 1 chi tiết gần gũi như “với ai” hoặc “ở đâu”.',
        ],
      },
      practice: {
        startNow:
          'Chụp 1 tấm ảnh lúc con vừa đá bóng, ăn bánh hoặc vẽ tranh, rồi mở ảnh hỏi ngay sau đó.',
        steps: [
          'Đưa ảnh hoặc quả bóng ra và hỏi ngắn “Con vừa làm gì?”.',
          'Nếu con trả lời “Đá bóng”, nhắc lại trọn câu “Con đá bóng”.',
          'Hỏi tiếp 1 chi tiết: “Con chơi với ai?” và gợi “Con đá bóng với bố”.',
          'Giảm dần ảnh gợi ý ở những lần sau để con tự kể về sinh hoạt đi học, bữa ăn.',
        ],
        doList: [
          'Hỏi ngay sau khi việc vừa kết thúc và dùng ảnh thật làm gợi ý',
          'Mỗi lần chỉ gợi thêm 1 chi tiết liên quan',
        ],
        dontList: [
          'Không đòi con kể một lượt hết mọi chuyện trong cả tuần',
          'Không dùng tờ giấy trắng không có điểm tựa ở giai đoạn mới tập',
        ],
        visualCards: [
          { title: 'Con vừa làm gì?', cue: 'Xem ảnh lúc chơi' },
          { title: 'Con đá bóng', cue: 'Kể việc chính' },
          { title: 'Với bố', cue: 'Thêm 1 chi tiết' },
        ],
      },
      examples: [
        {
          id: 'ex-study-retell-soccer',
          title: 'Xem ảnh đá bóng kể lại với bố (Ca 15)',
          levelBadge: 'Thực hành với ảnh',
          sourceCode: 'CA15',
          objectsToPrepare: ['Ảnh chụp con vừa đá bóng'],
          summary: 'Đi từ “Đá bóng” → “Con đá bóng” → “Con đá bóng với bố”.',
          steps: [
            'Xem ảnh cùng con, hỏi “Con vừa làm gì?”.',
            'Nhắc lại câu trọn ý rồi hỏi thêm “Con chơi với ai?”.',
          ],
          cueText: 'Con đá bóng với bố.',
        },
        {
          id: 'ex-bt32',
          title: 'BT32 · Trả lời ngắn về sinh hoạt (“Con đi học”)',
          levelBadge: 'M4 · Câu ngắn',
          sourceCode: 'BT32',
          summary: 'Trả lời câu hỏi quen hằng ngày như “Con đi đâu?”, “Con ăn gì?”.',
          steps: [
            'Trước khi đi học, hỏi “Con đi đâu?” và gợi mẫu “Con đi học” nếu cần.',
            'Khen khi con trả lời rồi luyện thêm ở bữa ăn.',
          ],
        },
        {
          id: 'ex-bt35',
          title: 'BT35 · Kể lại một việc vừa làm bằng 1–2 câu',
          levelBadge: 'M4 · Kể lại sự việc',
          sourceCode: 'BT35',
          summary: 'Kể ngắn việc vừa làm kèm người cùng chơi.',
          steps: [
            'Ngay sau khi chơi bóng, dùng quả bóng hoặc ảnh để gợi “Con đá bóng”.',
            'Gợi thêm chi tiết “với bố” để thành 1–2 câu ngắn.',
          ],
        },
      ],
      observations: {
        items: [
          'Con kể lại được việc chính chỉ với 1 câu hỏi mở “Con vừa làm gì?”.',
          'Con thêm được chi tiết người cùng chơi hoặc địa điểm mà không cần đọc mẫu cả câu.',
        ],
      },
      sources: [
        {
          document: 'Sách Đánh thức ngôn ngữ ở trẻ tự kỷ',
          location: 'Tập 1, tr. 73–74; Tập 2, tr. 204–207 (BT32, BT35)',
          note: 'Ca 15 và hai bài tập kể sự việc, trả lời sinh hoạt mức M4.',
        },
      ],
    },
    quiz: [
      {
        question: 'Vật nào giúp con dễ nhớ để kể lại việc vừa chơi bóng?',
        options: [
          'Một tờ giấy trắng tinh.',
          'Ảnh chụp con đang đá bóng lúc nãy.',
          'Tranh của một trò con chưa chơi.',
        ],
        correctIndex: 1,
        explanation: 'Ảnh thật của việc vừa diễn ra giúp con nhớ lại hành động để diễn đạt.',
      },
      {
        question: 'Con vừa kể “Con đá bóng”. Bố nên hỏi câu nào để con thêm đúng 1 chi tiết?',
        options: [
          'Con chơi với ai?',
          'Ngày mai con muốn đi đâu?',
          'Con kể lại toàn bộ tháng trước đi.',
        ],
        correctIndex: 0,
        explanation: '“Con chơi với ai?” bám đúng sự kiện vừa kể và mở rộng vừa sức.',
      },
      {
        question: 'Để luyện trả lời câu hỏi sinh hoạt (BT32), thời điểm nào phù hợp nhất?',
        options: [
          'Ngay trước khi đi học (“Con đi đâu?” → “Con đi học”) hoặc trong bữa ăn.',
          'Chỉ hỏi một lần cuối tháng.',
          'Hỏi lúc con đang buồn ngủ.',
        ],
        correctIndex: 0,
        explanation: 'Gắn câu hỏi ngay trước hoặc trong sinh hoạt quen giúp con phản hồi tự nhiên.',
      },
    ],
  },
  {
    id: 'lesson-greeting-initiation',
    topicId: 'communication',
    primaryProblemId: 'communication',
    matchedProblemIds: ['communication'],
    title: 'Chủ động chào hỏi và vẫy tay',
    shortDescription: 'Dạy con vẫy tay và chào ngắn khi gặp người thân.',
    methodTag: 'NDBIs · Tương tác tự nhiên',
    durationLabel: '5–10 phút/ngày',
    ages: ['2-4', '4-6', '6-8'],
    illustration: greetingWave,
    simulationKey: 'attention-sharing',
    sourceIds: [],
    demo: {
      mode: 'simulation',
      title: 'Làm mẫu vẫy tay chào lúc đón và tạm biệt tự nhiên không ép',
      duration: '01:50',
      keyTakeaway: 'Đứng ngang tầm mắt, vẫy tay vui vẻ trước và khen ngay mọi cử chỉ đáp lại nhỏ.',
      chapters: [
        { time: '00:00', label: 'Đón con ngang tầm mắt' },
        { time: '00:35', label: 'Vẫy tay mẫu & đợi 3 giây' },
        { time: '01:10', label: 'Ghi nhận ánh nhìn hoặc tiếng chào' },
      ],
      subtitles: [
        'Không đứng vồ vập hay giữ tay ép con vẫy khi con mới bước vào nhà hoặc lớp.',
        'Bố mẹ vẫy tay tươi cười trước kèm câu ngắn: “Chào con!” hoặc “Bye bye bà!”.',
        'Khen ngay khi con liếc mắt, giơ nhẹ tay hoặc phát âm đáp lại.',
      ],
    },
    reading: {
      goal: 'Giúp con quen phản hồi lời chào bằng ánh nhìn, cái vẫy tay hoặc tiếng chào ngắn thoải mái.',
      understand: {
        summary:
          'Lời chào lúc mới gặp đòi hỏi xử lý cả gương mặt, âm thanh lẫn chuyển tiếp bối cảnh.',
        details: [
          'Nếu người lớn giục liên tục hoặc cầm tay con lắc mạnh, con dễ né tránh giờ chào hỏi.',
          'Bắt đầu từ khoảnh khắc vui nhẹ (chào thú bông, chào trước gương, vẫy tay qua cửa kính) giúp giảm áp lực xã hội.',
        ],
      },
      practice: {
        startNow: 'Chọn 1 khung giờ đón về cố định trong ngày để làm mẫu vẫy tay 1 lần thật vui.',
        steps: [
          'Ngồi hoặc cúi ngang tầm mắt con ở khoảng cách thoải mái, chưa chạm người ngay.',
          'Vẫy tay rõ ràng, mỉm cười và nói đúng 2–3 từ: “Chào mẹ!” hoặc “Bye bye!”.',
          'Đợi 3 giây; nếu con chưa tự vẫy, làm mẫu lại nhẹ nhàng trên thú bông cùng con.',
          'Khen cụ thể hành động của con (“Giỏi quá, con vẫy tay với bà!”) ngay khi con đáp lại.',
        ],
        doList: [
          'Dùng cử chỉ vẫy tay làm cầu nối trước khi yêu cầu nói lời',
          'Tập chào qua trò chơi gấu bông, búp bê hoặc lúc chia tay quen thuộc',
        ],
        dontList: [
          'Không ép nắm cổ tay con lắc liên tục trước mặt người lạ',
          'Không gán nhãn “hư” hay so sánh khi con còn ngại chào hỏi',
        ],
        visualCards: [
          { title: 'Vẫy tay trước', cue: 'Người lớn làm mẫu vui' },
          { title: 'Đợi 3 giây', cue: 'Cho con nhịp chuẩn bị' },
          { title: 'Khen cử chỉ nhỏ', cue: 'Liếc nhìn hay giơ tay' },
        ],
      },
      examples: [
        {
          id: 'ex-greeting-wave-play',
          title: 'Chào hỏi & Vẫy tay cùng bố mẹ lúc đón về',
          levelBadge: 'Thực hành chính',
          objectsToPrepare: ['1 thú bông quen hoặc cửa sổ nhìn ra ngoài'],
          summary: 'Luyện vẫy tay trước gương hoặc chào bạn gấu trước khi chào người thân.',
          steps: [
            'Bố vẫy tay từ cửa và nói ngắn gọn: “Chào con!” rồi đợi 3 giây.',
            'Nếu con ngại, mẹ cùng con cầm tay bạn gấu vẫy chào lại bố.',
            'Khi con tự vẫy tay, đáp lại bằng nụ cười hoặc cái đập tay nhẹ.',
          ],
          cueText: 'Vẫy tay chào mẹ nè!',
          activityId: 'comm-greet-wave',
          activityLabel: 'Bắt đầu cùng con',
        },
        {
          id: 'ex-greeting-bye-car',
          title: 'Vẫy tay “Bye bye” khi xe buýt hoặc người thân rời đi',
          levelBadge: 'Ngữ cảnh hằng ngày',
          summary:
            'Tình huống tạm biệt chuyển động rõ ràng thường dễ thu hút ánh nhìn hơn lúc đón.',
          steps: [
            'Chỉ tay về hướng xe hoặc người đi và nói to vui: “Bye bye!”.',
            'Đợi con nhìn theo rồi vẫy tay chậm ngang tầm mắt con.',
            'Gọi tên điều đang diễn ra ngắn gọn: “Ông về rồi, bye bye ông!”.',
          ],
          cueText: 'Bye bye ông nhé!',
        },
      ],
      observations: {
        items: [
          'Con chịu nhìn về hướng người vừa bước vào mà không quay mặt đi ngay.',
          'Con tự giơ tay vẫy hoặc bật âm “a/chào” sau vài ngày thực hành nhất quán.',
        ],
      },
      sources: [
        {
          document: 'Sách Đánh thức ngôn ngữ ở trẻ tự kỷ & Ngữ liệu NDBIs nội bộ',
          location: 'Tập 1 · Nhóm kỹ năng giao tiếp sớm, chào hỏi & cử chỉ xã hội',
          note: 'Vận dụng nguyên tắc làm mẫu ngang tầm mắt, đợi 3 giây và không ép buộc thể chất.',
        },
      ],
    },
    quiz: [
      {
        question: 'Khi con mới bước vào nhà và còn đang bỡ ngỡ, bố mẹ nên chào thế nào?',
        options: [
          'Ngồi ngang tầm mắt, vẫy tay cười nhẹ với câu ngắn 2–3 từ và đợi 3 giây.',
          'Nắm chặt hai tay con lắc mạnh bắt chào to.',
          'Hỏi dồn: “Sao không chào? Con hư thế?”.',
        ],
        correctIndex: 0,
        explanation:
          'Làm mẫu nhẹ nhàng và cho nhịp đợi giúp con giảm căng thẳng và chủ động đáp lại.',
      },
      {
        question: 'Nếu con chưa tự vẫy tay với người lớn, cách hỗ trợ mềm mại nhất là gì?',
        options: [
          'Làm mẫu qua thú bông hoặc vẫy tay tạm biệt xe, người thân lúc rời đi.',
          'Giữ con lại không cho vào nhà cho tới khi chào xong.',
          'Bỏ qua hoàn toàn không bao giờ chào con nữa.',
        ],
        correctIndex: 0,
        explanation:
          'Dùng thú bông trung gian hoặc khoảnh khắc “Bye bye” tự nhiên giúp con bớt áp lực.',
      },
      {
        question: 'Phản ứng nhỏ nào của con vẫn đáng được khen ngay trong giai đoạn đầu?',
        options: [
          'Con liếc mắt nhìn lên, mỉm cười nhẹ hoặc hơi nhấc tay đáp lại.',
          'Chỉ khen khi con nói trọn vẹn câu dài 6 chữ.',
          'Không cần khen vì đó là việc bắt buộc.',
        ],
        correctIndex: 0,
        explanation:
          'Ghi nhận từng tiến bộ nhỏ tạo cảm giác an toàn để con giao tiếp thường xuyên hơn.',
      },
    ],
  },
  {
    id: 'lesson-understand-first-then',
    topicId: 'receptive-language',
    primaryProblemId: 'communication',
    matchedProblemIds: ['communication', 'repetitive'],
    title: 'Hiểu lời nói Trước và Sau',
    shortDescription: 'Mẫu “Xong việc này rồi đến việc kia” giúp con dễ hiểu.',
    methodTag: 'Ngôn ngữ tiếp nhận · Trước – Sau',
    durationLabel: '5–10 phút/ngày',
    ages: ['2-4', '4-6', '6-8'],
    illustration: tidyCollect,
    simulationKey: 'follow-instructions',
    sourceIds: [],
    demo: {
      mode: 'simulation',
      title: 'Ghép cặp lời nói ngắn “Trước: Dọn đồ → Sau: Chơi bóng” cùng thẻ trực quan',
      duration: '01:55',
      keyTakeaway: 'Nói đúng trình tự Trước – Sau ngắn gọn và đặt việc con thích ngay phía sau.',
      chapters: [
        { time: '00:00', label: 'Đặt 2 thẻ Trước và Sau' },
        { time: '00:40', label: 'Nói câu 5–6 từ rõ nghĩa' },
        { time: '01:15', label: 'Thưởng ngay việc Sau khi hoàn tất' },
      ],
      subtitles: [
        'Thay câu giải thích dài dòng bằng 2 vế rõ ràng: “Trước: ... → Sau: ...”.',
        'Đặt món đồ hoặc hoạt động con mong chờ làm phần “Sau” ngay cạnh thẻ.',
        'Ngay khi con làm xong phần “Trước”, chuyển ngay sang phần “Sau” để giữ chữ tín.',
      ],
    },
    reading: {
      goal: 'Giúp con hiểu lời hướng dẫn có thứ tự hai bước dựa trên cấu trúc Trước – Sau nhất quán.',
      understand: {
        summary:
          'Trẻ dễ bỏ qua câu nói dài nhiều mệnh đề nhưng hiểu rất nhanh cặp mệnh đề Trước – Sau.',
        details: [
          'Khi nói “Dọn đồ đi rồi đi ngủ, nhanh lên kẻo trễ”, trẻ chỉ nghe rối nhiễu các từ cuối.',
          'Ghép lời ngắn với hai thẻ/vật thật đặt cạnh nhau giúp con hiểu mối quan hệ nhân quả và thứ tự thời gian.',
        ],
      },
      practice: {
        startNow:
          'Chọn 1 việc ngắn dễ làm (“Cất 2 khối”) nối với 1 việc con thích ngay sau đó (“Chơi bóng”).',
        steps: [
          'Cầm hai món/thẻ trước mặt con: tay trái chỉ việc làm trước, tay phải chỉ việc thích phía sau.',
          'Nói ngắn rõ đúng nhịp: “Trước: cất đồ. Sau: thổi bong bóng”.',
          'Hỗ trợ con hoàn tất phần “Trước” nhẹ nhàng (chỉ cần 1–2 món đầu tiên khi mới tập).',
          'Chuyển ngay lập tức sang phần “Sau” và khen: “Xong rồi! Giờ mình thổi bong bóng!”.',
        ],
        doList: [
          'Luôn thực hiện đúng phần “Sau” đã hứa ngay khi con hoàn thành phần “Trước”',
          'Giữ phần “Trước” thật ngắn và vừa sức trong tuần đầu',
        ],
        dontList: [
          'Không dùng lời hăm dọa (“Nếu không cất thì mẹ vứt đi”)',
          'Không thêm việc mới phát sinh chen giữa làm con mất niềm tin',
        ],
        visualCards: [
          { title: 'Trước: Việc ngắn', cue: 'Nhiệm vụ 15–30 giây' },
          { title: 'Sau: Điều con thích', cue: 'Động lực ngay lập tức' },
          { title: 'Giữ đúng lời hứa', cue: 'Tạo niềm tin rõ ràng' },
        ],
      },
      examples: [
        {
          id: 'ex-first-then-tidy-play',
          title: 'Trước: Thu dọn 2 đồ chơi → Sau: Lăn bóng cùng bố mẹ',
          levelBadge: 'Thực hành chính',
          objectsToPrepare: ['1 giỏ đựng đồ chơi', '1 quả bóng mềm để làm phần “Sau”'],
          summary:
            'Biến bước dọn dẹp ngắn thành điều kiện rõ ràng để mở trò chơi bóng con yêu thích.',
          steps: [
            'Đặt giỏ đồ bên trái và quả bóng bên phải ngang tầm mắt con.',
            'Nói gọn: “Trước: bỏ xe vào giỏ. Sau: chơi bóng!”.',
            'Ngay khi con thả xong 2 chiếc xe, đưa bóng ngay và khen lớn.',
          ],
          cueText: 'Trước: Cất đồ → Sau: Chơi bóng!',
          activityId: 'self-care-tidy-toys',
          activityLabel: 'Bắt đầu cùng con',
        },
        {
          id: 'ex-first-then-wash-snack',
          title: 'Trước: Rửa tay → Sau: Ăn bánh giòn',
          levelBadge: 'Nếp sinh hoạt',
          summary: 'Áp dụng Trước – Sau ngay trước giờ ăn phụ để con hợp tác rửa tay êm ái.',
          steps: [
            'Cho con nhìn đĩa bánh đặt sẵn trên bàn ăn.',
            'Nói: “Trước: rửa tay. Sau: ăn bánh”.',
            'Rửa nhanh 20 giây, lau khô rồi mời con ngồi vào ăn ngay.',
          ],
          cueText: 'Trước: Rửa tay → Sau: Ăn bánh!',
        },
      ],
      observations: {
        items: [
          'Con nghe cụm “Trước... Sau...” và tự liếc về việc cần làm đầu tiên.',
          'Con hợp tác dọn đồ hoặc rửa tay nhanh hơn vì biết rõ phần thưởng phía sau.',
        ],
      },
      sources: [
        {
          document: 'Sách Đánh thức ngôn ngữ ở trẻ tự kỷ & Tài liệu TEACCH First–Then',
          location: 'Tập 1–2 · Hỗ trợ ngôn ngữ tiếp nhận qua cấu trúc Trước – Sau (Premack)',
          note: 'Giảm tải lời nói thừa và xây dựng khả năng hiểu trình tự hai bước.',
        },
      ],
    },
    quiz: [
      {
        question: 'Câu hướng dẫn nào dễ hiểu nhất với trẻ đang rèn kỹ năng Trước – Sau?',
        options: [
          '“Trước: cất xe vào giỏ. Sau: thổi bong bóng”.',
          '“Nếu con không dọn nhanh là mẹ không cho ăn tối nữa đâu nhé”.',
          '“Con phải cất hết tất cả đồ chơi rồi đi rửa tay rồi mới được xem”.',
        ],
        correctIndex: 0,
        explanation: 'Câu hai vế ngắn đi kèm vật/thẻ trực quan giúp con nắm ngay thứ tự cần làm.',
      },
      {
        question: 'Yếu tố quan trọng nhất để kỹ thuật Trước – Sau giữ được hiệu quả lâu dài là gì?',
        options: [
          'Bố mẹ thực hiện ngay phần “Sau” đã hứa ngay khi con làm xong phần “Trước”.',
          'Giao phần “Trước” thật khó và kéo dài 30 phút.',
          'Hoãn phần “Sau” sang ngày hôm sau.',
        ],
        correctIndex: 0,
        explanation: 'Thực hiện đúng lời hứa giúp con tin tưởng và hiểu quy luật Trước – Sau.',
      },
      {
        question: 'Nên chọn hoạt động nào đặt ở vị trí “Sau” khi mới bắt đầu tập?',
        options: [
          'Hoạt động hoặc món đồ con đang thích làm ngay thời điểm đó.',
          'Một bài tập khó khác mà con chưa quen.',
          'Để trống phần “Sau” cho con tự đoán.',
        ],
        correctIndex: 0,
        explanation: 'Động lực tích cực đặt ở vế “Sau” giúp con sẵn sàng bắt tay vào việc “Trước”.',
      },
    ],
  },
];
