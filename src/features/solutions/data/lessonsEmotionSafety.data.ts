import appDrawing from '@/assets/cards/app-drawing.svg';
import findToy from '@/assets/cards/find-toy.svg';
import mascotWithBall from '@/assets/cards/mascot-with-ball.svg';
import towerChild from '@/assets/cards/tower-child.svg';
import turnParent from '@/assets/cards/turn-parent.svg';
import domainCommunication from '@/assets/illustrations/domain-communication.jpg';
import domainEmotionSleep from '@/assets/illustrations/domain-emotion-sleep.jpg';
import domainLoudForce from '@/assets/illustrations/domain-loud-force.jpg';
import domainSelfInjury from '@/assets/illustrations/domain-self-injury.jpg';
import {
  CA16_PAGE_2_ASK,
  CA16_PAGE_4_TIRED,
  CA16_PAGE_5_REST,
  CA_16_V5_VIDEO,
} from './lessonMedia.data';
import type { UnifiedLesson } from '../types/studyLesson.types';

export const LESSONS_EMOTION_SAFETY: UnifiedLesson[] = [
  {
    id: 'lesson-signal-needs-break',
    topicId: 'emotion-sleep',
    primaryProblemId: 'emotion-sleep',
    matchedProblemIds: ['emotion-sleep', 'communication'],
    title: 'Báo nhu cầu và xin nghỉ',
    shortDescription: 'Giúp con chỉ thẻ hoặc nói từ chối, xin nghỉ khi mệt.',
    methodTag: 'Video Ca 16 V5 · Giao tiếp chức năng',
    durationLabel: '5–10 phút/ngày',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: domainCommunication,
    simulationKey: 'signal-needs-break',
    sourceIds: [
      'study-bao-nhu-cau',
      'study-tu-choi-xin-nghi',
      'sheet-bt09',
      'sheet-bt18',
      'sheet-bt27',
      'sheet-bt36',
    ],
    demo: {
      mode: 'video',
      videoSrc: CA_16_V5_VIDEO,
      videoPoster: CA16_PAGE_4_TIRED,
      videoLabel: 'Video Ca 16 V5: Con thấy thế nào? (An xin nghỉ)',
      title: 'Ca 16 V5: An mệt khi chơi bóng và được cô gợi ý nói “Con muốn nghỉ”',
      duration: '00:22',
      keyTakeaway:
        'Hỏi chậm, đưa lựa chọn rõ giữa chơi tiếp và nghỉ, rồi đáp ứng ngay khi con chọn nghỉ.',
      chapters: [
        { time: '00:00', label: 'An ôm bóng tới gặp cô' },
        { time: '00:06', label: 'Cô hỏi chậm & nhận ra An mệt' },
        { time: '00:14', label: 'An nói “Con muốn nghỉ” & ngồi nghỉ' },
      ],
      subtitles: [
        'An đã mệt nhưng ban đầu vẫn trả lời theo thói quen: “Con khỏe”.',
        'Cô giáo hỏi chậm rãi, đưa lựa chọn rõ ràng và làm mẫu câu “Con muốn nghỉ”.',
        'Khi An nói hoặc chỉ thẻ nghỉ, cô tôn trọng cho An đặt bóng xuống và ngồi nghỉ cùng cô.',
      ],
    },
    reading: {
      goal: 'Giúp con dùng cử chỉ, thẻ tranh hoặc lời nói ngắn để báo nhu cầu, từ chối và xin nghỉ kịp lúc.',
      understand: {
        summary:
          'Khi trẻ chưa có cách báo mệt hoặc không muốn, trẻ dễ khóc lóc, bỏ chạy hoặc lặp câu trả lời cũ.',
        details: [
          'Trong Ca 16, An quen trả lời “Con khỏe” dù cơ thể đang mệt; người lớn cần chậm lại, đưa tranh lựa chọn rõ giữa “chơi tiếp” và “nghỉ”.',
          'Kỹ năng tăng dần theo mức: dùng hành động thay cho khóc (BT09) → nói “không” (BT18) → cụm cảm xúc (BT27) → câu nêu cảm xúc kèm lý do (BT36).',
        ],
      },
      practice: {
        startNow:
          'Chuẩn bị sẵn 1 thẻ “Con muốn nghỉ” đặt ngay trong tầm tay con khi chơi hoặc học.',
        steps: [
          'Quan sát dấu hiệu mệt hoặc khó chịu sớm của con trước khi con bật khóc.',
          'Hỏi chậm với tối đa 2 lựa chọn rõ ràng: “Con muốn chơi tiếp hay nghỉ?”.',
          'Nếu cần, làm mẫu tín hiệu dễ nhất với con (gật đầu, chỉ thẻ nghỉ, nói “Không” hoặc “Con muốn nghỉ”).',
          'Đáp ứng ngay lập tức (cất món con từ chối hoặc cho ngồi nghỉ) để con thấy lời mình được lắng nghe.',
        ],
        doList: [
          'Cho phép con dùng chỉ tay, thẻ hình hoặc lời nói ngắn tùy sức',
          'Đáp ứng ngay khi con nói “Không” hoặc “Con muốn nghỉ” đúng lúc',
        ],
        dontList: [
          'Không giữ món con đã từ chối trước mặt ép con nhận bằng được',
          'Không bắt con nói câu dài lý do khi con đang mệt hoặc căng thẳng',
        ],
        visualCards: [
          { title: 'Con muốn nghỉ', cue: 'Dừng lại nghỉ ngơi' },
          { title: 'Không', cue: 'Từ chối món không thích' },
          { title: 'Con buồn vì...', cue: 'Nêu cảm xúc & lý do' },
        ],
      },
      examples: [
        {
          id: 'ex-ca16-rest',
          title: 'Ca 16 V5 · An nói “Con muốn nghỉ” với cô giáo',
          levelBadge: 'Ca minh họa 16 · Ca 41',
          sourceCode: 'CA16, CA41',
          objectsToPrepare: ['Thẻ “Chơi tiếp” & Thẻ “Con muốn nghỉ”'],
          summary:
            'Cô giáo nhận ra An mệt dù An nói “Con khỏe”, bèn hỏi chậm và gợi thẻ “Con muốn nghỉ”.',
          steps: [
            'Cô ngồi xuống ngang tầm mắt và hỏi nhẹ: “Con thấy thế nào?”.',
            'Khi An phân vân, cô đưa tranh làm mẫu “Con muốn nghỉ”.',
            'An chọn nghỉ và được ngồi xuống ghế nghỉ cùng cô ngay.',
          ],
          cueText: 'Con muốn nghỉ.',
          image: CA16_PAGE_4_TIRED,
          imageAlt: 'Tranh Ca 16 V5 minh họa An mệt và được cô gợi ý xin nghỉ',
        },
        {
          id: 'ex-study-signal-need',
          title: 'Báo nhu cầu khi đang khó chịu (Ca 02, 03, 36)',
          levelBadge: 'Chỉ tay / Thẻ tranh',
          sourceCode: 'CA02, CA03, CA36',
          objectsToPrepare: ['Thẻ hình món đồ quen đặt trong tầm với'],
          summary: 'Cho con cách dễ nhất như chỉ tay, gật đầu hoặc trao thẻ xe thay cho cáu khóc.',
          steps: [
            'Khi con khó chịu tìm chiếc xe, giữ bình tĩnh và đưa thẻ hoặc món đồ hỏi ngắn.',
            'Đáp ứng ngay khi con chỉ tay hoặc trao thẻ, sau đó giảm dần lời nhắc.',
          ],
          image: CA16_PAGE_2_ASK,
          imageAlt: 'Cô giáo cúi xuống hỏi chậm để An bày tỏ nhu cầu',
        },
        {
          id: 'ex-bt09',
          title: 'BT09 · Dùng hành động thay cho khóc',
          levelBadge: 'M1 · Tiền ngôn ngữ',
          sourceCode: 'BT09',
          summary: 'Gợi con chỉ tay hoặc gật đầu để báo điều mình muốn thay vì khóc.',
          steps: ['Gợi con chỉ món đồ hoặc gật đầu, rồi đáp ứng ngay lập tức.'],
          image: CA16_PAGE_5_REST,
          imageAlt: 'Hai cô trò ngồi nghỉ bình yên trên ghế sau khi An xin nghỉ',
        },
        {
          id: 'ex-bt18',
          title: 'BT18 · Nói “không” để từ chối',
          levelBadge: 'M2 · Từ đơn',
          sourceCode: 'BT18',
          summary: 'Nói “không” để từ chối món ít thích và cất món đó đi ngay.',
          steps: [
            'Mời món con ít thích, làm mẫu “không” và cất ngay khi con nói.',
            'Xen kẽ món con thích để luyện phân biệt.',
          ],
          supplementary: true,
        },
        {
          id: 'ex-bt27',
          title: 'BT27 · Nói cụm từ cảm xúc (“con vui”, “con buồn”)',
          levelBadge: 'M3 · Cụm 2 từ',
          sourceCode: 'BT27',
          summary: 'Gọi tên cảm xúc thật của mình trong tình huống tự nhiên.',
          steps: ['Làm mẫu “con vui” khi con cười hoặc “con buồn” khi con xịu mặt.'],
          supplementary: true,
        },
        {
          id: 'ex-bt36',
          title: 'BT36 · Nói câu chỉ cảm xúc (“Con buồn vì…”)',
          levelBadge: 'M4 · Câu ngắn',
          sourceCode: 'BT36',
          summary: 'Nói một câu nêu rõ cảm xúc và lý do của mình.',
          steps: ['Làm mẫu trong tình huống thật “Con buồn vì mất bóng” và mời con nói theo.'],
          supplementary: true,
        },
      ],
      observations: {
        items: [
          'Con biết dùng thẻ, chỉ tay hoặc nói “không / muốn nghỉ” sớm hơn thay vì khóc.',
          'Con nhận biết được cảm xúc mệt, vui, buồn của bản thân qua tranh hoặc lời.',
        ],
      },
      sources: [
        {
          document: 'Sách Đánh thức ngôn ngữ ở trẻ tự kỷ & Bộ tranh Ca 16 V5',
          location:
            'Tập 1, tr. 26–28, 76–79; Tập 2, tr. 144–145, 188 (BT09), 194–195 (BT18), 201 (BT27), 207 (BT36)',
          note: 'Ca 16 (An xin nghỉ), Ca 36 (chỉ dùng phần đọc rõ tr. 144–145) và nhóm BT báo nhu cầu.',
        },
      ],
    },
    quiz: [
      {
        question: 'Trong Ca 16, dù đang mệt nhưng An vẫn nói “Con khỏe”. Người lớn nên làm gì?',
        options: [
          'Cho chơi tiếp cho tới khi An khóc.',
          'Hỏi chậm, đưa lựa chọn rõ và làm mẫu “Con muốn nghỉ” bằng tranh hoặc lời.',
          'Yêu cầu An giải thích dài lý do vì sao mệt.',
        ],
        correctIndex: 1,
        explanation: 'Hỏi chậm và gợi mẫu giúp An nói đúng nhu cầu thật của cơ thể.',
      },
      {
        question: 'Khi con nói “Không” với một món đồ được đưa ra, bố mẹ cần phản hồi thế nào?',
        options: [
          'Cất món đồ đi để con thấy lời từ chối được tôn trọng.',
          'Giữ sát trước mặt ép con phải cầm.',
          'Bắt con nói câu dài 6 chữ mới cất.',
        ],
        correctIndex: 0,
        explanation: 'Cất món đồ ngay giúp con tin rằng lời từ chối có giá trị giao tiếp.',
      },
      {
        question: 'Cách nào giúp trẻ ở mức M1 (BT09) báo nhu cầu thay vì khóc?',
        options: [
          'Gợi con chỉ tay hoặc gật đầu rồi đáp ứng ngay lập tức.',
          'Bắt con tự đọc bảng chữ cái.',
          'Phớt lờ cho tới khi con tự nín.',
        ],
        correctIndex: 0,
        explanation:
          'Cử chỉ đơn giản như chỉ tay hoặc gật đầu dễ làm hơn lời nói khi đang khó chịu.',
      },
    ],
  },
  {
    id: 'lesson-support-during-overload',
    topicId: 'emotion-sleep',
    primaryProblemId: 'emotion-sleep',
    matchedProblemIds: ['emotion-sleep', 'sensory'],
    title: 'Hỗ trợ khi con quá tải',
    shortDescription: 'Hạ nhiệt 4 bước an toàn và mời chơi lại vừa sức.',
    methodTag: 'Hạ nhiệt Meltdown 4 bước',
    durationLabel: 'Khi con quá tải',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: towerChild,
    simulationKey: 'support-overload',
    sourceIds: ['sol-emo-1', 'study-tham-gia-lai'],
    demo: {
      mode: 'simulation',
      title: 'Quy trình SOS Hạ nhiệt 4 bước & Mời con tham gia lại vừa sức',
      duration: '02:00',
      keyTakeaway:
        'Giữa cơn Meltdown, ưu tiên số 1 là an toàn vật lý và giảm ánh sáng/tiếng ồn — không giảng giải.',
      chapters: [
        { time: '00:00', label: 'Dọn đồ nguy hiểm & giảm ồn sáng' },
        { time: '00:40', label: 'Im lặng bên cạnh & cụm 3 từ' },
        { time: '01:20', label: 'Mời tham gia lại nhẹ nhàng' },
      ],
      subtitles: [
        'Bước 1–2: Dọn nhanh vật sắc nhọn, hạ ánh sáng và tắt tiếng ồn xung quanh.',
        'Bước 3–4: Không quát mắng hay ghì siết; giữ khoảng cách an toàn và nói ngắn “Mẹ ở đây, an toàn rồi”.',
        'Sau khi con dịu lại, mời con quay lại bằng một lượt chơi quen vừa sức không áp lực.',
      ],
    },
    reading: {
      goal: 'Giữ an toàn vật lý, hạ nhiệt cơn quá tải cảm xúc (Meltdown) và giúp con tham gia lại nhẹ nhàng.',
      understand: {
        summary:
          'Meltdown là phản ứng quá tải hệ thần kinh mất kiểm soát, hoàn toàn khác với ăn vạ đòi hỏi.',
        details: [
          'Trong cơn quá tải, trẻ tạm mất khả năng nghe hiểu câu dài hay lý lẽ; càng quát hay giải thích nhiều, lượng kích thích càng tăng.',
          'Khi con dừng chơi vì bài quá khó (Ca 29, 41), người lớn ngừng nhắc lặp lại và hạ yêu cầu xuống một lượt chơi quen vừa sức.',
        ],
      },
      practice: {
        startNow:
          'Khi cơn quá tải bắt đầu: dọn ngay vật sắc nhọn gần con, giảm đèn chói và tắt tiếng ồn.',
        steps: [
          'Dọn nhanh vật cứng/sắc nhọn hoặc đồ dễ vỡ xung quanh nếu làm được an toàn.',
          'Hạ ánh sáng, tắt nguồn ồn và giãn người đứng vây quanh ra xa.',
          'Giữ thái độ bình tĩnh, không quát mắng, không ghì siết toàn thân; nói cực ngắn khi nhịp thở dịu: “Mẹ ở đây”, “An toàn rồi”.',
          'Khi con ổn định, mời con tham gia lại bằng 1 lượt chơi quen vừa sức và ghi lại tác nhân A-B-C để phòng lần sau.',
        ],
        doList: [
          'Giữ giọng trầm, cực ít chữ (“Mẹ ở đây, an toàn rồi”)',
          'Ghi nhanh tác nhân trước cơn (tiếng ồn, đói, mệt, chuyển việc) khi con đã ổn',
        ],
        dontList: [
          'Không giảng giải đạo lý hay quát mắng giữa lúc con hoảng loạn',
          'Không ghì siết chặt toàn thân gây hoảng loạn tăng thêm',
        ],
        safetyAlert:
          'Nếu có nguy cơ chấn thương nghiêm trọng hoặc không giữ được an toàn cho con và gia đình, gọi cấp cứu địa phương (115) ngay.',
        visualCards: [
          { title: 'Giảm sáng & ồn', cue: 'Ngắt kích thích ngay' },
          { title: 'Mẹ ở đây', cue: 'Giọng trầm 3 từ' },
          { title: 'Chơi lại vừa sức', cue: 'Không ép câu dài' },
        ],
      },
      examples: [
        {
          id: 'ex-emo-1-meltdown-4steps',
          title: 'Quy trình Hạ nhiệt Meltdown 4 bước trong 10 giây',
          levelBadge: 'An toàn tức thời',
          summary: 'Dọn vật nguy hiểm → Tắt ồn hạ sáng → Giữ bình tĩnh ít lời → Trấn an ngắn.',
          steps: [
            'Dọn nhanh cạnh bàn/đồ dễ vỡ quanh con.',
            'Tắt tivi/loa, hạ rèm sáng dịu.',
            'Ngồi quan sát an toàn, khi dịu lại nói ngắn “Mẹ ở đây, an toàn rồi”.',
          ],
          cueText: 'Mẹ ở đây. An toàn rồi.',
        },
        {
          id: 'ex-study-rejoin-play',
          title: 'Tham gia lại khi bài quá khó (Ca 29, Ca 41)',
          levelBadge: 'Phục hồi sau khó khăn',
          sourceCode: 'CA29, CA41',
          objectsToPrepare: ['1 quả bóng quen thuộc'],
          summary:
            'Con rời cuộc chơi vì bị đòi hỏi câu dài; bố hạ yêu cầu xuống một lượt lăn bóng quen.',
          steps: [
            'Ngừng lặp lại yêu cầu khó.',
            'Mời con lăn bóng quen và gợi 1 tiếng/1 từ vừa sức, lăn bóng trả lại ngay khi con thử.',
          ],
        },
      ],
      observations: {
        items: [
          'Yếu tố nào hay kích hoạt quá tải trước cơn (ồn, thiếu ngủ đêm trước, đổi việc đột ngột).',
          'Thời gian cơn quá tải kéo dài và điều gì giúp con dịu nhanh nhất.',
        ],
        redFlags: [
          'Nếu con có hành vi tự đập đầu/tự làm đau nguy hiểm hoặc ngất/co giật, gọi cấp cứu (115) hoặc đưa đi khám y tế ngay.',
        ],
      },
      sources: [
        {
          document:
            'Tài liệu nghiên cứu nội bộ (docs/nghiên cứu.docx) & Sách Đánh thức ngôn ngữ ở trẻ tự kỷ',
          location: 'Mục 2 & Mục 4 (Hạ tải quá tải); Tập 2, tr. 123–124, 157–158 (Ca 29, Ca 41)',
          note: 'Quy trình hạ nhiệt 4 bước an toàn không ghì siết và kỹ thuật mời tham gia lại vừa sức.',
        },
      ],
    },
    quiz: [
      {
        question: 'Trong 10 giây đầu khi con rơi vào cơn Meltdown quá tải, ưu tiên số 1 là gì?',
        options: [
          'Dọn vật sắc nhọn/dễ vỡ, hạ ánh sáng/tiếng ồn và giữ an toàn vật lý.',
          'Giảng giải dài dòng nguyên nhân đúng sai.',
          'Bật đèn sáng rực và mở nhạc to.',
        ],
        correctIndex: 0,
        explanation:
          'Giảm kích thích và giữ an toàn vật lý giúp hệ thần kinh của con sớm hạ nhiệt.',
      },
      {
        question: 'Khi nhịp thở con dịu lại sau cơn quá tải, bố mẹ nên nói thế nào?',
        options: [
          'Nói giọng trầm thật ngắn: “Mẹ ở đây, an toàn rồi”.',
          'Hỏi liên tiếp 5 câu tại sao.',
          'Trách mắng vì con đã khóc to.',
        ],
        correctIndex: 0,
        explanation: 'Câu cực ngắn giọng trầm tránh gây thêm quá tải ngôn ngữ.',
      },
      {
        question: 'Bé rời trò chơi khi bị yêu cầu nói câu quá dài. Bố mời bé quay lại thế nào?',
        options: [
          'Lặp lại câu dài nhiều lần hơn.',
          'Mời bé chơi một lượt quen vừa sức với mẫu 1 từ ngắn.',
          'Đổi sang bài tập khó hơn.',
        ],
        correctIndex: 1,
        explanation: 'Hạ độ khó về mức vừa sức giúp con lấy lại tự tin tham gia trở lại.',
      },
    ],
  },
  {
    id: 'lesson-build-sleep-routine',
    topicId: 'emotion-sleep',
    primaryProblemId: 'emotion-sleep',
    matchedProblemIds: ['emotion-sleep'],
    title: 'Xây thói quen ngủ',
    shortDescription: 'Đón nắng sáng, phòng ngủ dịu, Bedtime Pass và chuỗi trước ngủ.',
    methodTag: 'Nhịp sinh học & Giấc ngủ',
    durationLabel: 'Buổi sáng & 45p trước ngủ',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: domainEmotionSleep,
    simulationKey: 'sleep-routine',
    sourceIds: ['sol-emo-2', 'sol-sleep-1', 'sol-sleep-2'],
    demo: {
      mode: 'simulation',
      title: 'Mỏ neo giờ dậy sáng, chuỗi 45p không màn hình & Bedtime Pass',
      duration: '02:05',
      keyTakeaway:
        'Giữ giờ thức dậy cố định + nắng sáng 15–30p, tắt màn hình 45–90p trước ngủ và phản hồi nhàm chán khi tỉnh đêm.',
      chapters: [
        { time: '00:00', label: 'Nắng sáng & mỏ neo giờ dậy' },
        { time: '00:40', label: 'Phòng ngủ dịu 20–24°C & tắt màn hình' },
        { time: '01:25', label: 'Bedtime Pass, Fading & Boring Response' },
      ],
      subtitles: [
        'Cố định giờ dậy sáng làm mỏ neo sinh học (cuối tuần lệch tối đa 30p) và đón nắng sáng 15–30 phút.',
        'Tắt hoàn toàn màn hình 45–90p trước ngủ, dùng chuỗi Tắm ấm → Mặc đồ cotton → Đọc sách → Tắt đèn dịu (20–24°C, white noise).',
        'Phát 1–2 Thẻ thông hành Bedtime Pass giảm chống đối; nếu tỉnh đêm, áp dụng Phản hồi nhàm chán không bật đèn hay điện thoại.',
      ],
    },
    reading: {
      goal: 'Giúp con dễ vào giấc, giảm chống đối giờ ngủ và giảm tỉnh giữa đêm bằng nhịp sinh học ổn định.',
      understand: {
        summary:
          'Rối loạn giấc ngủ xuất hiện ở 50–80% trẻ tự kỷ và làm tăng cáu gắt, quá tải vào ngày hôm sau.',
        details: [
          'Theo Reynolds & Malow (2011) và Souders et al. (2017), các vấn đề thường gặp là trằn trọc 30–60p+, chống đối giờ ngủ và tỉnh giữa đêm kéo dài.',
          'Ánh sáng xanh từ điện thoại/TV trước ngủ ức chế melatonin mạnh; đồng thời phòng quá sáng, quá nóng hoặc mác áo cứng làm trẻ khó giữ giấc.',
        ],
      },
      practice: {
        startNow:
          'Cố định giờ thức dậy buổi sáng, cho con đón nắng 15–30 phút và tắt màn hình tối thiểu 45–60 phút trước ngủ.',
        steps: [
          'Cố định giờ thức – ngủ mỗi ngày (kể cả cuối tuần lệch ≤ 30 phút) và vận động đủ ban ngày (tránh vận động mạnh trong 2 giờ sát ngủ).',
          'Thiết lập phòng ngủ dịu: rèm cản sáng, che đèn LED, đèn ngủ đỏ/hổ phách dịu nếu sợ tối, tiếng ồn trắng đều, nhiệt độ 20–24°C, ga gối cotton không mác.',
          'Lặp lại chuỗi 20–30 phút cố định: Tắm ấm → Mặc đồ ngủ → Đọc sách/nhạc êm → Tắt đèn; dùng 1–2 Thẻ thông hành Bedtime Pass cho yêu cầu ngắn (1 cái ôm hoặc 1 ngụm nước).',
          'Nếu trằn trọc >30–60p, tạm đẩy giờ lên giường sát lúc buồn ngủ (Bedtime Fading) rồi kéo sớm dần 15p; nếu tỉnh đêm, dùng Phản hồi nhàm chán (không bật đèn sáng, không màn hình).',
        ],
        doList: [
          'Giữ giờ thức dậy buổi sáng làm mỏ neo và ghi Nhật ký giấc ngủ',
          'Giảm tải bài học khó và xen nghỉ giác quan vào ngày sau đêm con mất ngủ',
        ],
        dontList: [
          'Không đưa điện thoại/TV hoặc trò chuyện kéo dài khi con tỉnh giữa đêm',
          'Không tự ý dùng chăn trọng lượng khi chưa có tư vấn OT và con chưa tự hất ra dễ dàng',
        ],
        safetyAlert:
          'Nếu con ngáy to kéo dài, thở miệng, ngưng thở thoáng qua khi ngủ hoặc chân cựa quậy liên tục, cần trao đổi bác sĩ nhi để kiểm tra rối loạn thở/chân không yên khi ngủ.',
        visualCards: [
          { title: 'Nắng sáng 15–30p', cue: 'Cố định giờ thức dậy' },
          { title: 'Tắt màn hình 45–90p', cue: 'Phòng 20–24°C • White noise' },
          { title: 'Bedtime Pass', cue: '1–2 thẻ yêu cầu ngắn' },
        ],
      },
      examples: [
        {
          id: 'ex-emo-2-bedtime-45',
          title: 'Chuỗi chuẩn bị đi ngủ 3 bước êm dịu',
          levelBadge: 'Hoạt động tương tác',
          objectsToPrepare: ['3 thẻ trình tự tối: Tắt màn hình → Tắm ấm → Đọc sách & Tắt đèn'],
          summary:
            'Ban ngày con tập xếp chuỗi 3 thẻ trên màn hình; buổi tối tắt màn hình 45p và làm theo thẻ giấy.',
          steps: [
            'Ban ngày cùng con xếp thứ tự 3 thẻ chuẩn bị đi ngủ trên ứng dụng.',
            'Buổi tối thực hành ngoài đời không màn hình: Tắt thiết bị → Tắm ấm → Đọc sách ngắn & tắt đèn dịu.',
          ],
          cueText: 'Tắt màn hình → Tắm ấm → Đọc sách!',
          activityId: 'emotion-bedtime-sequence',
          activityLabel: 'Bắt đầu cùng con',
        },
        {
          id: 'ex-sleep-1-circadian',
          title: 'Đồng hồ sinh học sáng & Phòng ngủ thân thiện giác quan',
          levelBadge: 'Môi trường & Nhịp sinh học',
          objectsToPrepare: ['Rèm cản sáng', 'Đèn ngủ hổ phách dịu', 'Quạt/tiếng ồn trắng đều'],
          summary:
            'Đón nắng sáng 15–30p sau khi dậy và chỉnh ánh sáng, âm thanh, nhiệt độ 20–24°C.',
          steps: [
            'Mở rèm đón nắng sáng 15–30 phút sau khi con thức dậy.',
            'Che đèn LED ổ cắm, cắt hết mác áo ngủ và bật white noise đều khi đi ngủ.',
          ],
        },
        {
          id: 'ex-sleep-2-bedtime-pass',
          title: 'Thẻ thông hành Bedtime Pass, Fading & Boring Response',
          levelBadge: 'Xử lý chống đối & Tỉnh đêm',
          objectsToPrepare: ['1–2 thẻ giấy “Thẻ thông hành giờ ngủ”'],
          summary:
            'Đổi 1–2 thẻ lấy 1 cái ôm/ngụm nước; hết thẻ nằm yên, tỉnh đêm giữ phản hồi thật ngắn và tối.',
          steps: [
            'Phát 1–2 thẻ Bedtime Pass trước khi nằm giường; dùng hết thẻ con ở yên trên giường.',
            'Nếu trằn trọc >30–60p, đẩy tạm giờ lên giường sát lúc buồn ngủ rồi kéo sớm dần 15p/vài ngày.',
            'Khi con tỉnh đêm: không bật đèn sáng, không điện thoại, chỉ trấn an rất ngắn rồi đưa về giường.',
          ],
        },
      ],
      observations: {
        items: [
          'Thời gian trằn trọc vào giấc (dưới 20 phút, 20–30 phút hay trên 30 phút).',
          'Số lần tỉnh giữa đêm và mức độ cáu gắt/mệt mỏi của con ngày hôm sau.',
        ],
        redFlags: [
          'Ngáy to, thở bằng miệng, ngưng thở thoáng qua lúc ngủ hoặc chân giật/cựa quậy liên tục: cần đi khám chuyên khoa Nhi/Giấc ngủ.',
        ],
      },
      sources: [
        {
          document: 'Tài liệu nghiên cứu nội bộ (docs/nghiên cứu.docx)',
          location:
            'Mục 2: Rối loạn giấc ngủ — Reynolds & Malow (2011), Souders et al. (2017), Bedtime Pass, Fading, Boring Response',
          note: 'Tỷ lệ 50–80%, mỏ neo giờ dậy sáng, phòng ngủ 20–24°C và lưu ý an toàn chăn trọng lượng.',
        },
      ],
    },
    quiz: [
      {
        question:
          '“Mỏ neo” quan trọng nhất để thiết lập lại đồng hồ sinh học giấc ngủ cho trẻ là gì?',
        options: [
          'Cố định giờ thức dậy buổi sáng (cuối tuần lệch ≤ 30p) kèm đón nắng sáng 15–30p.',
          'Cho ngủ bù tới trưa vào cuối tuần.',
          'Cho chạy nhảy mạnh ngay trước khi lên giường.',
        ],
        correctIndex: 0,
        explanation:
          'Giờ dậy sáng cố định kèm ánh sáng tự nhiên giúp ổn định nhịp tiết melatonin buổi tối.',
      },
      {
        question:
          'Khi trẻ tỉnh giữa đêm trong trạng thái tỉnh táo, Phản hồi nhàm chán (Boring Response) là gì?',
        options: [
          'Bật đèn sáng rực và mở điện thoại cho con xem để ngủ lại.',
          'Không bật đèn sáng, không điện thoại, không trò chuyện dài — chỉ trấn an ngắn rồi đưa về giường.',
          'Đưa ra phòng khách chơi đồ chơi 1 tiếng.',
        ],
        correctIndex: 1,
        explanation:
          'Giữ môi trường tối dịu và ít tương tác giúp não bộ không bị kích thích tỉnh táo thêm.',
      },
      {
        question: 'Thẻ thông hành giờ ngủ (Bedtime Pass) được dùng như thế nào?',
        options: [
          'Phát 1–2 thẻ/tối để đổi yêu cầu ngắn (1 cái ôm, 1 ngụm nước); hết thẻ con ở yên trên giường.',
          'Phát 20 thẻ cho con ra khỏi giường liên tục.',
          'Dùng để phạt con không được uống nước.',
        ],
        correctIndex: 0,
        explanation:
          'Bedtime Pass giảm tranh cãi giờ ngủ bằng giới hạn rõ ràng, tôn trọng nhu cầu nhỏ của con.',
      },
    ],
  },
  {
    id: 'lesson-adjust-voice-volume',
    topicId: 'loud-force',
    primaryProblemId: 'loud-force',
    matchedProblemIds: ['loud-force'],
    title: 'Điều chỉnh âm lượng',
    shortDescription: 'Dùng thước màu 5 mức và hạ tông ngược thay vì quát.',
    methodTag: 'Thước âm lượng 0–4',
    durationLabel: 'Dùng mọi lúc trong ngày',
    ages: ['4-6', '6-8', 'over-8'],
    illustration: domainLoudForce,
    simulationKey: 'adjust-volume',
    sourceIds: ['sol-loud-2'],
    demo: {
      mode: 'simulation',
      title: 'Bảng màu âm lượng 5 mức (0–4) & Kỹ thuật hạ tông ngược',
      duration: '01:55',
      keyTakeaway:
        'Không quát to át tiếng con; hãy chỉ bảng màu mức 2 (Vàng) và hạ giọng nhỏ hơn 1 nấc.',
      chapters: [
        { time: '00:00', label: 'Thước đo màu 0–4' },
        { time: '00:55', label: 'Hạ tông ngược & tai nghe êm' },
      ],
      subtitles: [
        '5 mức màu: 0 Xanh dương (Im lặng) – 1 Xanh lá (Thì thầm) – 2 Vàng (Nói bình thường) – 3 Cam (Ở xa) – 4 Đỏ (Hét ngoài sân).',
        'Khi con nói quá to, ngồi ngang tầm mắt, hạ giọng nhỏ hơn 1 nấc + ký hiệu tay hạ xuống: “Giọng mức 2 nhé”.',
      ],
    },
    reading: {
      goal: 'Giúp con nhận biết mức giọng phù hợp từng không gian nhờ thước màu 5 mức và hạ tông ngược.',
      understand: {
        summary:
          'Nhiều trẻ tự kỷ gặp khó khăn tự giám sát âm lượng giọng nói so với tiếng ồn xung quanh.',
        details: [
          'Khi bị quát lớn “Im ngay / Đừng hét nữa”, trẻ càng căng thẳng và hét to hơn.',
          'Trực quan hóa 5 mức màu trước khi vào lớp học, thang máy hay siêu thị giúp con hiểu quy tắc rõ ràng mà không phải đoán.',
        ],
      },
      practice: {
        startNow:
          'Dán thước màu âm lượng 5 mức ở nơi dễ thấy và chỉ vào mức mục tiêu trước khi ra ngoài.',
        steps: [
          'Giới thiệu 5 mức: 0 (Xanh dương Im lặng), 1 (Xanh lá Thì thầm), 2 (Vàng Bình thường), 3 (Cam Nói to ở xa), 4 (Đỏ Chỉ ngoài sân/khẩn cấp).',
          'Trước khi vào thang máy, phòng khám hay lớp học, chỉ vào mức 1 hoặc mức 2 trên bảng.',
          'Khi con hét to: ngồi ngang tầm mắt, hạ giọng nhỏ hơn 1 nấc + ra dấu tay hạ xuống và nói câu tích cực: “Giọng mức 2 nhé”.',
          'Mang tai nghe giảm ồn êm dịu nếu nơi công cộng có quá nhiều tạp âm nền.',
        ],
        doList: [
          'Dùng câu hướng dẫn tích cực (“Giọng mức 2 nhé”) và khen ngay khi con hạ giọng',
          'Kiểm tra tai mũi họng nếu nghi con nghe kém thoáng qua (viêm tai giữa)',
        ],
        dontList: [
          'Không quát to hơn để át tiếng con hay nói “Đừng hét nữa!”',
          'Không đợi con vào phòng kín la hét rồi mới nhắc',
        ],
        visualCards: [
          { title: 'Mức 1 · Thì thầm', cue: 'Xanh lá — Thư viện/phòng khám' },
          { title: 'Mức 2 · Bình thường', cue: 'Vàng — Trong nhà / lớp học' },
          { title: 'Hạ tông ngược', cue: 'Nói nhỏ hơn 1 nấc' },
        ],
      },
      examples: [
        {
          id: 'ex-loud-2-volume-scale',
          title: 'Thước âm lượng 5 mức & Hạ tông ngược trước khi vào lớp/siêu thị',
          levelBadge: 'Công cụ trực quan',
          objectsToPrepare: ['Thẻ thước màu âm lượng 5 mức (0–4)', 'Tai nghe giảm ồn (nếu cần)'],
          summary: 'Báo trước mức giọng mục tiêu và nhắc bằng dấu tay hạ tông khi con nói lớn.',
          steps: [
            'Trước cửa siêu thị hoặc lớp học, chỉ thẻ màu Vàng: “Vào đây mình dùng giọng mức 2 nhé”.',
            'Nếu con nói oang oang, ngồi ngang tầm mắt, hạ tay xuống và thì thầm “Giọng mức 2”.',
            'Khen ngay khi con điều chỉnh nhỏ lại.',
          ],
          cueText: 'Giọng mức 2 nhé!',
        },
      ],
      observations: {
        items: [
          'Con tự nhìn vào thẻ màu và hạ giọng khi thấy dấu tay của bố mẹ.',
          'Những địa điểm có tạp âm nền nào dễ làm con nói hét lớn nhất.',
        ],
        redFlags: [
          'Loại trừ nghe kém thoáng qua (viêm tai giữa ứ dịch) nếu con liên tục nói rất to ở cả nơi yên tĩnh.',
        ],
      },
      sources: [
        {
          document: 'Tài liệu nghiên cứu nội bộ (docs/nghiên cứu.docx)',
          location:
            'Mục 3: Hành vi Ồn ào — Thước đo âm lượng 5 mức & Điều chỉnh phản ứng phụ huynh (Co-regulation)',
          note: '5 mức màu 0–4, kỹ thuật hạ tông ngược và lưu ý loại trừ viêm tai giữa.',
        },
      ],
    },
    quiz: [
      {
        question:
          'Trên Thước đo âm lượng 5 mức, giọng nói chuyện bình thường trong nhà/lớp tương ứng mức nào?',
        options: ['Mức 0 (Xanh dương).', 'Mức 2 (Vàng).', 'Mức 4 (Đỏ).'],
        correctIndex: 1,
        explanation:
          'Mức 2 (Vàng) là giọng bình thường trong nhà/lớp; mức 4 chỉ dùng ngoài sân chơi hoặc khẩn cấp.',
      },
      {
        question: 'Kỹ thuật “Hạ tông ngược” khi con đang hét to là gì?',
        options: [
          'Quát thật to át tiếng con.',
          'Ngồi ngang tầm mắt, hạ giọng nhỏ hơn 1 nấc + dấu tay hạ xuống và nói “Giọng mức 2 nhé”.',
          'Bỏ đi khỏi phòng không nói gì.',
        ],
        correctIndex: 1,
        explanation: 'Hạ tông ngược tạo hiệu ứng bình tĩnh lan tỏa thay vì đẩy căng thẳng lên cao.',
      },
      {
        question: 'Trước khi vào phòng khám hoặc thang máy cần yên tĩnh, bố mẹ nên làm gì?',
        options: [
          'Chỉ vào mức 1 hoặc 2 trên bảng màu để báo trước cho con.',
          'Đợi con vào trong la hét rồi mới phạt.',
          'Bịt tai con lại suốt buổi.',
        ],
        correctIndex: 0,
        explanation: 'Báo trước trực quan giúp con chuẩn bị đúng mức giọng ngay từ cửa.',
      },
    ],
  },
  {
    id: 'lesson-gentle-touch-ask',
    topicId: 'loud-force',
    primaryProblemId: 'loud-force',
    matchedProblemIds: ['loud-force'],
    title: 'Chạm nhẹ và xin phép',
    shortDescription: 'Luyện bàn tay dịu dàng, chạm vai và truyện xã hội.',
    methodTag: 'Bàn tay dịu dàng',
    durationLabel: '5–8 phút lúc bình tĩnh',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: findToy,
    simulationKey: 'gentle-touch',
    sourceIds: ['sol-loud-3'],
    demo: {
      mode: 'simulation',
      title: 'Phân biệt Bàn tay dịu dàng (thú bông vs bóng cứng) & Chạm vai 2 lần',
      duration: '02:00',
      keyTakeaway:
        'Luyện phân biệt lực tay lúc con bình tĩnh và đáp ứng ngay khi con chạm nhẹ vai xin phép.',
      chapters: [
        { time: '00:00', label: 'Thú bông (nhẹ) vs bóng cứng (mạnh)' },
        { time: '01:00', label: 'Chạm vai 2 lần & Truyện xã hội' },
      ],
      subtitles: [
        'Lúc con đang bình tĩnh, cho con vuốt nhẹ thú bông/bong bóng không vỡ (chạm nhẹ) so với bóp bóng cao su cứng (chạm mạnh).',
        'Dạy thao tác thay thế giật đồ: chạm nhẹ 2 lần vào vai + nói “Mẹ ơi / Chơi với” và đáp ứng ngay lập tức.',
      ],
    },
    reading: {
      goal: 'Giúp con phân biệt lực chạm nhẹ–mạnh và biết chạm vai xin phép thay cho xô đẩy, giật đồ.',
      understand: {
        summary:
          'Trẻ thiếu phản hồi cảm giác bản thể thường ôm siết hoặc vỗ quá mạnh mà không hề cố ý làm đau bạn.',
        details: [
          'Dạy luật xã hội mới ngay lúc trẻ đang phấn khích quá mức sẽ không hiệu quả; cần tập lúc hoàn toàn bình tĩnh.',
          'Truyện xã hội (Social Stories) 3–4 câu kèm tranh giúp con hình dung trước cách giữ tay chân dịu dàng khi gặp bạn.',
        ],
      },
      practice: {
        startNow:
          'Chọn lúc con đang vui vẻ bình tĩnh, đặt 1 chú thú bông mềm và 1 quả bóng cao su cứng cạnh nhau.',
        steps: [
          'Cho con vuốt nhẹ thú bông hoặc chạm bong bóng không vỡ để cảm nhận “Bàn tay dịu dàng”.',
          'So sánh với lúc bóp mạnh quả bóng cao su cứng để con phân biệt sự khác nhau về lực.',
          'Tập thao tác thay thế khi muốn đồ hay gọi người khác: chạm nhẹ 2 lần vào vai + nói “Mẹ ơi” / “Chơi với” (hoặc đưa thẻ) và đáp ứng ngay.',
          'Đọc Truyện xã hội ngắn 3–4 câu kèm tranh về quy tắc giữ tay dịu dàng trước khi đến lớp hoặc chỗ đông bạn.',
        ],
        doList: [
          'Thực hành phân biệt lực tay lúc con hoàn toàn bình tĩnh',
          'Đáp ứng ngay khi con biết chạm vai xin phép để củng cố thói quen mới',
        ],
        dontList: [
          'Không dạy quy tắc mới ngay giữa lúc con đang phấn khích quá mức hoặc xô bạn',
          'Không gắn nhãn con là “hung dữ” khi con chỉ đang thiếu kiểm soát lực tay',
        ],
        visualCards: [
          { title: 'Bàn tay dịu dàng', cue: 'Vuốt nhẹ như thú bông' },
          { title: 'Chạm vai 2 lần', cue: 'Nói “Chơi với” xin phép' },
        ],
      },
      examples: [
        {
          id: 'ex-loud-3-gentle-hands',
          title: 'Trò chơi Bàn tay dịu dàng & Chạm vai xin phép',
          levelBadge: 'Thực hành lúc bình tĩnh',
          objectsToPrepare: [
            '1 chú thú bông mềm',
            '1 quả bóng cao su cứng',
            'Truyện xã hội 3–4 câu',
          ],
          summary: 'Cảm nhận lực chạm nhẹ – mạnh và tập chạm vai 2 lần thay cho giật đồ.',
          steps: [
            'Mời con vuốt thú bông thật êm: “Đây là bàn tay dịu dàng”.',
            'Tập đóng vai muốn mượn đồ: chạm nhẹ 2 lần vào vai mẹ và nói “Chơi với”, mẹ đưa ngay.',
            'Cùng đọc Truyện xã hội 3–4 câu trước giờ đi chơi nhóm.',
          ],
          cueText: 'Chạm nhẹ vai → “Chơi với!”',
        },
      ],
      observations: {
        items: [
          'Con nhận ra và tự điều chỉnh vuốt nhẹ khi nghe nhắc “Bàn tay dịu dàng”.',
          'Con chuyển từ giật thẳng đồ sang chạm vai hoặc đưa thẻ xin phép.',
        ],
      },
      sources: [
        {
          document: 'Tài liệu nghiên cứu nội bộ (docs/nghiên cứu.docx)',
          location:
            'Mục 3: Hành vi Ồn ào — Dạy “Bàn tay dịu dàng”, Hành vi thay thế & Truyện xã hội',
          note: 'Phân biệt thú bông vs bóng cứng, chạm vai 2 lần và Social Stories 3–4 câu.',
        },
      ],
    },
    quiz: [
      {
        question:
          'Thời điểm nào phù hợp nhất để tập phân biệt “Bàn tay dịu dàng” (vuốt thú bông vs bóp bóng cứng)?',
        options: [
          'Lúc con đang hoàn toàn bình tĩnh, vui vẻ.',
          'Ngay lúc con vừa xô bạn ngã ngoài sân.',
          'Khi con đang buồn ngủ gục.',
        ],
        correctIndex: 0,
        explanation:
          'Con chỉ tiếp thu và cảm nhận được độ khác biệt lực tay khi hệ thần kinh đang bình tĩnh.',
      },
      {
        question: 'Thao tác thay thế đơn giản nào nên dạy con thay cho việc giật đồ trên tay bạn?',
        options: [
          'Chạm nhẹ 2 lần vào vai + nói “Chơi với” (hoặc đưa thẻ) rồi được đáp ứng ngay.',
          'Bắt con đọc bài văn xin phép dài 10 câu.',
          'Khoanh tay đứng góc lớp 15 phút.',
        ],
        correctIndex: 0,
        explanation:
          'Chạm vai 2 lần dễ thực hiện và được đáp ứng ngay giúp thay thế hành vi giật đồ.',
      },
      {
        question:
          'Trước khi ra ngoài gặp bạn đông người, công cụ nào giúp con nhớ quy tắc tay chân dịu dàng?',
        options: [
          'Đọc Truyện xã hội (Social Stories) ngắn 3–4 câu kèm tranh minh họa.',
          'Dọa nạt con trước cửa.',
          'Không cần chuẩn bị gì.',
        ],
        correctIndex: 0,
        explanation:
          'Truyện xã hội ngắn kèm tranh giúp con dự đoán quy tắc ứng xử trước khi vào tình huống.',
      },
    ],
  },
  {
    id: 'lesson-spot-early-signs',
    topicId: 'self-injury',
    primaryProblemId: 'self-injury',
    matchedProblemIds: ['self-injury'],
    title: 'Nhận biết dấu hiệu sớm',
    shortDescription: 'Kiểm tra đau ẩn số 1 và đọc dấu hiệu Rumbling.',
    methodTag: 'Phòng ngừa tự làm đau',
    durationLabel: 'Theo dõi hằng ngày',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: domainSelfInjury,
    simulationKey: 'spot-early-signs',
    sourceIds: ['sol-sib-2'],
    demo: {
      mode: 'simulation',
      title: 'Kiểm tra đau ẩn (#1) & Đọc sớm dấu hiệu Rumbling trước bùng nổ',
      duration: '02:05',
      keyTakeaway:
        'Ưu tiên #1 kiểm tra đau răng/tai/bụng ẩn và can thiệp nghỉ ngay khi thấy dấu hiệu Rumbling.',
      chapters: [
        { time: '00:00', label: 'Ưu tiên #1: Kiểm tra đau thực thể ẩn' },
        { time: '00:45', label: 'Dấu hiệu cảnh báo Rumbling' },
        { time: '01:25', label: 'Ngắt vòng lặp củng cố vô tình' },
      ],
      subtitles: [
        'Trẻ chưa nói được có thể đập đầu hoặc cắn tay đúng vùng đau (đau răng, viêm tai giữa, táo bón nặng).',
        'Nhận diện pha Rumbling sớm: đỏ mặt, thở gấp, rên tăng dần, gồng tay, bịt chặt tai → đưa thẻ “Muốn nghỉ”.',
        'Không thưởng ngay điện thoại hoặc đồ chơi ngay lúc trẻ tự làm đau để tránh tạo vòng lặp củng cố vô tình.',
      ],
    },
    reading: {
      goal: 'Giúp bố mẹ phát hiện sớm nguyên nhân đau thể chất ẩn, pha cảnh báo Rumbling và tránh củng cố sai.',
      understand: {
        summary:
          'Hành vi tự làm đau không phải để “làm nũng”; trẻ tự kỷ có ngưỡng đau khác biệt và vẫn tự đánh ngay cả khi ở một mình.',
        details: [
          'Theo tài liệu nghiên cứu (Mục 4), 4 nguyên nhân chính gồm: đau thể chất không diễn đạt được (#1), bế tắc giao tiếp, quá tải hoặc thiếu áp lực sâu giác quan, và né tránh yêu cầu quá sức.',
          'Nếu người lớn vì xót mà lập tức đưa điện thoại ngay lúc con tự đánh, não trẻ dễ học quy luật “tự làm đau = được xem điện thoại / thoát việc”.',
        ],
      },
      practice: {
        startNow:
          'Khi hành vi tự làm đau xuất hiện hoặc tăng bất thường, kiểm tra ngay các dấu hiệu đau răng, tai, họng, táo bón.',
        steps: [
          'Ưu tiên kiểm tra sức khỏe #1: đau răng, viêm tai giữa, đau đầu, trào ngược, táo bón nặng (để ý nếu con hay đập/cắn đúng một vùng cơ thể).',
          'Theo dõi dấu hiệu cảnh báo sớm (Rumbling): đỏ mặt bừng, thở gấp, rên rỉ tăng dần, gồng cứng tay, vẫy tay nhanh, bịt chặt tai, đi vòng tròn.',
          'Ngay khi thấy Rumbling, đưa thẻ “Muốn nghỉ / Giúp con”, hạ tải môi trường và cho nạp áp lực sâu êm dịu (ôm gối, bóp nhẹ vai tay nếu con thích).',
          'Tránh vòng lặp củng cố vô tình: không đưa điện thoại/đồ chơi để dỗ ngay trong cơn; hãy dạy con chạm thẻ xin nghỉ lúc bình tĩnh.',
        ],
        doList: [
          'Đặt lịch khám bác sĩ ngay nếu tự làm đau mới xuất hiện đột ngột để loại trừ đau thực thể',
          'Ghi nhận khung giờ, vị trí và dấu hiệu Rumbling để phòng ngừa sớm',
        ],
        dontList: [
          'Không thưởng điện thoại hoặc bỏ bẵng mọi giới hạn ngay lúc con tự làm đau để dỗ cơn',
          'Không coi tự làm đau là ăn vạ thông thường rồi trừng phạt con',
        ],
        safetyAlert:
          'Ưu tiên khám y khoa sớm nếu hành vi tự đánh/cắn mới xuất hiện đột ngột hoặc tập trung vào vùng đầu, tai, miệng, bụng.',
        visualCards: [
          { title: 'Kiểm tra đau ẩn', cue: 'Răng • Tai • Táo bón' },
          { title: 'Dấu hiệu Rumbling', cue: 'Đỏ mặt • Thở gấp • Bịt tai' },
          { title: 'Thẻ Xin nghỉ', cue: 'Thay thế trước bùng nổ' },
        ],
      },
      examples: [
        {
          id: 'ex-sib-2-rumbling',
          title: 'Bảng kiểm Đau ẩn #1 & Can thiệp ở pha Rumbling',
          levelBadge: 'Phòng ngừa từ gốc',
          objectsToPrepare: ['Thẻ “Con muốn nghỉ / Đau”', 'Gối mềm êm'],
          summary: 'Hạ tải ngay ở pha Rumbling và rà soát đau răng, tai, tiêu hóa sau khi con ổn.',
          steps: [
            'Thấy con đỏ mặt, thở gấp, bịt chặt tai → đưa ngay thẻ “Muốn nghỉ” và giảm ồn sáng.',
            'Sau cơn, kiểm tra dấu hiệu răng, tai, họng, lịch đi tiêu (Bristol) để loại trừ đau ẩn.',
            'Lúc bình tĩnh, luyện lại cách chạm thẻ xin nghỉ để thay cho cắn tay/đập đầu.',
          ],
          cueText: 'Thấy Rumbling → Hạ tải & Thẻ nghỉ ngay!',
        },
      ],
      observations: {
        items: [
          'Con hay tự đánh/cắn vào vùng nào (tai/má, miệng/răng hay khi tỳ bụng)?',
          'Những dấu hiệu Rumbling đặc trưng của riêng con trước khi bùng nổ.',
        ],
        redFlags: [
          'Tự làm đau xuất hiện đột ngột, liên tục hoặc gây bầm tím/chảy máu: cần khám Bác sĩ Nhi ngay để loại trừ bệnh lý thực thể gây đau.',
        ],
      },
      sources: [
        {
          document: 'Tài liệu nghiên cứu nội bộ (docs/nghiên cứu.docx)',
          location:
            'Mục 4: Hành vi Tự làm đau — Dấu hiệu cảnh báo sớm (Rumbling stage), Nguyên nhân & Vòng lặp củng cố vô tình',
          note: 'Ưu tiên #1 kiểm tra đau thể chất ẩn, phân biệt với ăn vạ thông thường và phòng ngừa.',
        },
      ],
    },
    quiz: [
      {
        question:
          'Khi hành vi tự làm đau xuất hiện hoặc tăng đột ngột, điều nào cần kiểm tra ưu tiên số 1?',
        options: [
          'Đau thể chất ẩn như đau răng, viêm tai giữa, đau đầu, trào ngược hoặc táo bón nặng.',
          'Xem con có đang học thiếu bài tập chữ cái không.',
          'Đổi màu sơn tường phòng ngủ.',
        ],
        correctIndex: 0,
        explanation:
          'Trẻ chưa nói được thường tự đập hoặc cắn vùng đau để đánh lạc hướng cơn đau thực thể.',
      },
      {
        question:
          'Dấu hiệu nào thuộc pha cảnh báo sớm (Rumbling) trước khi trẻ bùng nổ tự làm đau?',
        options: [
          'Mặt đỏ bừng, thở gấp, rên tăng dần, gồng cứng tay, bịt chặt tai.',
          'Ngồi xếp khối vui vẻ, thở đều.',
          'Ngủ say yên tĩnh.',
        ],
        correctIndex: 0,
        explanation: 'Can thiệp giảm tải ngay tại pha Rumbling giúp ngăn cơn tự làm đau bùng phát.',
      },
      {
        question: 'Vì sao không nên lập tức đưa điện thoại để dỗ ngay lúc con vừa tự làm đau?',
        options: [
          'Dễ tạo vòng lặp củng cố vô tình: não trẻ học rằng “tự làm đau = được xem điện thoại”.',
          'Vì điện thoại hết pin nhanh.',
          'Vì trẻ không thích màn hình.',
        ],
        correctIndex: 0,
        explanation:
          'Cần hạ tải an toàn trước, rồi dạy con chạm thẻ xin nghỉ lúc bình tĩnh thay cho tự làm đau.',
      },
    ],
  },
  {
    id: 'lesson-keep-immediate-safety',
    topicId: 'self-injury',
    primaryProblemId: 'self-injury',
    matchedProblemIds: ['self-injury'],
    title: 'Giữ an toàn trước mắt',
    shortDescription: 'Chặn lực bằng gối mềm, ít lời, không ghì chặt.',
    methodTag: 'An toàn tức thời 4 bước',
    durationLabel: 'Áp dụng ngay khi xảy ra',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: domainSelfInjury,
    simulationKey: 'immediate-safety',
    sourceIds: ['sol-sib-1'],
    demo: {
      mode: 'simulation',
      title: '4 bước chặn lực an toàn: Luồn gối mềm, trung tính ít lời, giảm ồn sáng',
      duration: '02:00',
      keyTakeaway:
        'Khóa chặt toàn thân làm tăng hoảng loạn; hãy luồn gối/bàn tay mở che chắn và nói cực ngắn “Mẹ ở đây, an toàn rồi”.',
      chapters: [
        { time: '00:00', label: 'Luồn gối hoặc bàn tay mở che chắn' },
        { time: '00:40', label: 'Thái độ trung tính, cực ít lời' },
        { time: '01:20', label: 'Không ghì chặt & giảm ồn sáng' },
      ],
      subtitles: [
        'Bình tĩnh luồn gối mềm, đệm tay hoặc bàn tay mở vào giữa đầu/tay con và tường hoặc sàn; dời ra chỗ thoáng ít vật cứng.',
        'Giữ thái độ trung tính, không quát mắng hay khóc hoảng loạn; chỉ nói cực ngắn giọng trầm: “Mẹ ở đây, an toàn rồi”.',
        'Không ghì siết toàn thân gây tăng hoảng loạn; lập tức tắt bớt tiếng ồn, hạ ánh sáng và giãn người xung quanh ra xa.',
      ],
    },
    reading: {
      goal: 'Bảo vệ đầu và cơ thể con khỏi chấn thương tức thời bằng 4 bước bình tĩnh, an toàn.',
      understand: {
        summary:
          'Khác với trẻ ăn vạ biết tự hãm lực, trẻ tự kỷ có ngưỡng đau khác biệt nên có thể tiếp tục đập/cắn gây thương tích kể cả khi ở một mình.',
        details: [
          'Khóa chặt toàn thân trẻ thường làm tăng cảm giác bị đe dọa và đẩy cơn hoảng loạn lên cao hơn.',
          'Mục tiêu ngay lúc xảy ra là chặn lực va đập bằng vật mềm, giảm kích thích môi trường và giữ thái độ trung tính ít lời.',
        ],
      },
      practice: {
        startNow:
          'Chuẩn bị sẵn 1–2 chiếc gối mềm ở khu vực sinh hoạt chính để có thể luồn che chắn tức thời khi cần.',
        steps: [
          'Chặn lực gây chấn thương: bình tĩnh luồn gối mềm, đệm hoặc bàn tay mở vào giữa đầu con và tường/sàn; chuyển ra chỗ thoáng ít vật sắc nhọn.',
          'Giữ thái độ trung tính, cực ít lời: không quát mắng, không khóc hoảng loạn hay giảng giải; nói giọng trầm cực ngắn: “Mẹ ở đây, an toàn rồi”.',
          'Hạn chế ghì chặt cưỡng ép toàn thân; chỉ giữ nhẹ cổ tay hoặc che chắn vừa đủ tránh thương tích.',
          'Giảm tải môi trường ngay: tắt ồn, hạ sáng, giãn người xung quanh ra xa để hệ thần kinh con hạ nhiệt.',
        ],
        doList: [
          'Ưu tiên luồn gối mềm hoặc bàn tay mở che chắn vùng đầu, mặt',
          'Giữ không gian thoáng, ánh sáng dịu và câu trấn an cực ngắn',
        ],
        dontList: [
          'Không ghì chặt toàn thân con hoặc quát mắng trách phạt',
          'Không tụ tập nhiều người vây quanh hỏi dồn dập',
        ],
        safetyAlert:
          'Khẩn cấp: Nếu hành vi tự làm đau có nguy cơ chấn thương đầu/mắt nghiêm trọng, chảy máu nhiều hoặc không kiểm soát được an toàn, hãy gọi cấp cứu (115) hoặc đưa con đến cơ sở y tế gần nhất.',
        visualCards: [
          { title: 'Luồn gối bảo vệ', cue: 'Che giữa đầu & tường/sàn' },
          { title: 'Không ghì chặt', cue: 'Che chắn nhẹ vừa đủ' },
          { title: 'Tắt ồn & hạ sáng', cue: '“Mẹ ở đây, an toàn rồi”' },
        ],
      },
      examples: [
        {
          id: 'ex-sib-1-pillow-shield',
          title: 'Xử trí 4 bước khi con đập đầu hoặc tự cắn tay',
          levelBadge: 'Quy trình an toàn 4 bước',
          objectsToPrepare: ['Gối mềm hoặc tấm đệm mỏng'],
          summary:
            'Chặn lực bằng gối/tay mở, giữ giọng trầm 3 từ, không ghì chặt và hạ tải môi trường.',
          steps: [
            'Luồn gối mềm hoặc đệm bàn tay mở vào giữa vùng va đập và bề mặt cứng.',
            'Tắt tivi/đèn chói, mời người xung quanh lùi ra tạo không gian thoáng.',
            'Chỉ nói ngắn “Mẹ ở đây, an toàn rồi” và quan sát cho tới khi nhịp thở dịu xuống.',
          ],
          cueText: 'Luồn gối • Không ghì • Giảm ồn sáng',
        },
      ],
      observations: {
        items: [
          'Vật dụng hoặc góc phòng nào có cạnh cứng cần bọc đệm phòng ngừa sẵn.',
          'Kiểm tra lại da, đầu, tay của con nhẹ nhàng sau khi con đã hoàn toàn bình tĩnh.',
        ],
        redFlags: [
          'Chấn thương vùng đầu, mắt, chảy máu không cầm, nôn ói, lơ mơ hoặc co giật: đi cấp cứu y tế (115) ngay lập tức.',
        ],
      },
      sources: [
        {
          document: 'Tài liệu nghiên cứu nội bộ (docs/nghiên cứu.docx)',
          location: 'Mục 4: Hành vi Tự làm đau — Xử trí an toàn tức thời (Khi hành vi đang xảy ra)',
          note: '4 bước chặn lực an toàn bằng gối/tay mở, thái độ trung tính, không ghì chặt và giảm tải môi trường.',
        },
      ],
    },
    quiz: [
      {
        question: 'Khi con đang đập đầu vào tường hoặc sàn, cách chặn lực an toàn nhất là gì?',
        options: [
          'Bình tĩnh luồn gối mềm, đệm hoặc bàn tay mở vào giữa đầu con và bề mặt cứng.',
          'Ghì chặt cứng toàn thân con xuống sàn.',
          'Quát thật to để con giật mình dừng lại.',
        ],
        correctIndex: 0,
        explanation:
          'Luồn gối mềm hoặc bàn tay mở giúp chặn chấn thương mà không làm tăng hoảng loạn.',
      },
      {
        question: 'Vì sao nên tránh ghì chặt cưỡng ép toàn thân con khi con đang tự làm đau?',
        options: [
          'Vì khóa chặt toàn thân làm tăng cảm giác hoảng loạn và khiến cơn kéo dài hơn.',
          'Vì tốn sức người lớn.',
          'Vì con không thể nghe thấy tiếng nói.',
        ],
        correctIndex: 0,
        explanation:
          'Chỉ che chắn đủ an toàn và giữ không gian thoáng giúp hệ thần kinh dịu xuống nhanh hơn.',
      },
      {
        question: 'Thái độ và lời nói của bố mẹ ngay lúc xử trí an toàn nên như thế nào?',
        options: [
          'Thái độ trung tính, ít lời, giọng trầm cực ngắn: “Mẹ ở đây, an toàn rồi”.',
          'Khóc lóc hoảng loạn và hỏi liên tiếp tại sao con làm vậy.',
          'Rủ nhiều người xung quanh đến khuyên bảo cùng lúc.',
        ],
        correctIndex: 0,
        explanation:
          'Ít lời, giọng trầm và giảm số người xung quanh giúp giảm kích thích tức thời.',
      },
    ],
  },
  {
    id: 'lesson-prepare-unfamiliar-places',
    topicId: 'emotion-sleep',
    primaryProblemId: 'emotion-sleep',
    matchedProblemIds: ['emotion-sleep', 'repetitive', 'sensory'],
    title: 'Chuẩn bị cho con đến nơi lạ',
    shortDescription: 'Xem trước ảnh nơi đến, mang đồ quen và giữ lối ra.',
    methodTag: 'Social Story · Dự đoán trước',
    durationLabel: 'Trước khi ra ngoài',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: appDrawing,
    simulationKey: 'emotion-sleep',
    sourceIds: [],
    demo: {
      mode: 'simulation',
      title: 'Kể truyện tranh 3 khung trước khi đi phòng khám, siêu thị hay tiệc đông người',
      duration: '01:55',
      keyTakeaway:
        'Cho con xem trước ảnh nơi sắp đến, mang theo đồ vật an tâm và quy ước trước lối nghỉ yên tĩnh.',
      chapters: [
        { time: '00:00', label: 'Xem ảnh nơi đến trước 1 ngày' },
        { time: '00:40', label: 'Túi an tâm mang theo người' },
        { time: '01:15', label: 'Nghỉ ngắn hoặc về trước quá tải' },
      ],
      subtitles: [
        'Mở 3 tấm ảnh đơn giản cho con xem trước: Cổng vào → Hoạt động chính → Ra về nhà.',
        'Mang theo 1 món đồ trấn an quen như tai nghe chống ồn, thú bông nhỏ hoặc bình nước.',
        'Chọn chỗ ngồi gần lối ra để dễ đi hít thở 2 phút nếu âm thanh trong phòng tăng cao.',
      ],
    },
    reading: {
      goal: 'Giúp con giảm lo âu khi tới phòng khám, lớp mới, siêu thị hoặc đám đông chưa từng quen.',
      understand: {
        summary:
          'Nơi lạ chứa hàng loạt âm thanh, mùi hương và người mới không lường trước khiến trẻ dễ hoảng sợ.',
        details: [
          'Một câu chuyện ngắn bằng tranh (Social Story) 3–4 dòng giúp bộ não biết trước “Chuyện gì sẽ xảy ra và khi nào xong”.',
          'Đi ở khung giờ vắng người hoặc có đường lui sớm giữ cho trải nghiệm kết thúc êm đẹp thay vì bùng nổ.',
        ],
      },
      practice: {
        startNow:
          'Chuẩn bị sẵn một “túi an tâm” nhỏ (tai nghe dịu ồn, nước uống, 1 thẻ nghỉ + đồ chơi nhỏ).',
        steps: [
          'Trước chuyến đi 1 ngày, cho con xem 2–3 ảnh nơi đến (nhà bác sĩ, siêu thị, công viên mới).',
          'Đọc ngắn trình tự theo lời tích cực: “Tới nơi → Chào bác sĩ/Mua 2 món → Về nhà chơi bóng”.',
          'Khi tới nơi, chọn góc thoáng gần lối ra và cho phép con đeo tai nghe hoặc ôm thú bông quen.',
          'Nếu thấy con bắt đầu bịt tai hoặc căng người, đưa ra góc vắng nghỉ 3 phút trước khi tiếp tục hoặc về.',
        ],
        doList: [
          'Ưu tiên đi vào khung giờ vắng người khi lần đầu tới địa điểm mới',
          'Gắn phần thưởng quen thuộc rõ ràng ở điểm kết thúc (“Xong → Về nhà”)',
        ],
        dontList: [
          'Không nói dối địa điểm (“Đi công viên đấy!” nhưng lại đưa thẳng vào phòng tiêm)',
          'Không cố kéo con nán lại đám đông khi con đã có dấu hiệu sắp sụp đổ',
        ],
        visualCards: [
          { title: 'Xem ảnh trước', cue: 'Biết trước nơi sắp tới' },
          { title: 'Túi an tâm quen', cue: 'Tai nghe, nước, đồ nhỏ' },
          { title: 'Đặt lịch giờ vắng', cue: 'Giảm tiếng ồn, chen chúc' },
        ],
      },
      examples: [
        {
          id: 'ex-place-clinic-story',
          title: 'Truyện tranh ngắn 3 khung chuẩn bị đi khám sức khỏe',
          levelBadge: 'Ví dụ 1 · Phòng khám',
          objectsToPrepare: [
            '2–3 bức ảnh phòng khám trên điện thoại',
            'Tai nghe giảm ồn hoặc đồ chơi nhỏ',
          ],
          summary:
            'Giúp con biết bác sĩ sẽ nghe tim nhẹ rồi mình sẽ đi về chứ không bị giữ lại mãi.',
          steps: [
            'Xem ảnh hành lang và ống nghe: “Bác sĩ nghe tim tích tắc 5 giây”.',
            'Cho con thử đặt ống nghe đồ chơi lên gấu bông trước ở nhà.',
            'Hứa và giữ lời thưởng nhẹ ngay khi bước ra khỏi cổng.',
          ],
          cueText: 'Nghe tim 5 giây xong là mình về nhà!',
        },
        {
          id: 'ex-place-supermarket-list',
          title: 'Bảng mua 3 món ảnh để con làm “trợ lý đi siêu thị”',
          levelBadge: 'Ví dụ 2 · Siêu thị / Tiệc',
          summary:
            'Giao nhiệm vụ nhỏ vừa đi vừa tìm 2–3 món có ảnh giúp con bận tay và ít bị quá tải đèn nhạc.',
          steps: [
            'Vẽ hoặc chụp 2–3 món quen cần mua (hộp sữa, chuối, bánh gạo).',
            'Cho con cầm thẻ tìm từng món bỏ vào giỏ kéo nhỏ cùng bố mẹ.',
            'Xong 3 món thì ra quầy trả tiền sớm khi con vẫn vui.',
          ],
          cueText: 'Tìm giúp mẹ đúng 3 món này rồi về nhé!',
        },
      ],
      observations: {
        items: [
          'Con hợp tác bước qua cửa địa điểm mới êm ái hơn khi đã nhìn ảnh trước ở nhà.',
          'Con biết cầm món quen hoặc nắm tay mẹ đi ra góc thoáng nghỉ khi chỗ đông người ồn lên.',
        ],
      },
      sources: [
        {
          document: 'Sách Đánh thức ngôn ngữ ở trẻ tự kỷ & Tài liệu Social Story nội bộ',
          location: 'Chuyên đề Lo âu nơi lạ & Chuẩn bị chuyển cảnh bối cảnh mới',
          note: 'Tổng hợp nguyên tắc Social Story minh bạch, không nói dối địa điểm và dùng túi an tâm.',
        },
      ],
    },
    quiz: [
      {
        question:
          'Trước khi đưa con đi khám răng hoặc tới phòng khám mới, điều nào giúp con bớt sợ nhất?',
        options: [
          'Xem trước 2–3 ảnh phòng khám, giải thích trung thực ngắn gọn và cho chơi trước với đồ nghề giả.',
          'Nói dối là đi ăn kem rồi bất ngờ rẽ vào phòng khám.',
          'Đợi tới cửa phòng khám mới bất ngờ bế xốc vào.',
        ],
        correctIndex: 0,
        explanation:
          'Sự minh bạch và ảnh trực quan giúp não bộ dự đoán trước, tránh mất niềm tin và hoảng loạn.',
      },
      {
        question: 'Trong “túi an tâm” khi đưa con tới nơi đông ồn nên có món gì?',
        options: [
          'Tai nghe giảm ồn (hoặc nút tai dịu), bình nước quen, thẻ nghỉ và 1 đồ chơi nhỏ cầm tay.',
          'Loa Bluetooth mở nhạc to.',
          'Hộp đồ chơi nặng 10 cân.',
        ],
        correctIndex: 0,
        explanation: 'Các vật dụng gọn nhẹ giúp con tự điều hòa cảm giác ngay lập tức khi cần.',
      },
      {
        question: 'Cách đơn giản để con đỡ quá tải ở siêu thị sáng đèn rực rỡ là gì?',
        options: [
          'Đi vào khung giờ vắng và giao cho con 1 thẻ tìm giúp 2–3 món quen rồi ra sớm.',
          'Ở lại siêu thị 2 tiếng đi hết mọi quầy hàng.',
          'Để con tự chạy lạc tìm đồ.',
        ],
        correctIndex: 0,
        explanation:
          'Nhiệm vụ ngắn gọn và thời lượng vừa sức giúp chuyến đi kết thúc trong niềm vui.',
      },
    ],
  },
  {
    id: 'lesson-heavy-work-regulation',
    topicId: 'loud-force',
    primaryProblemId: 'loud-force',
    matchedProblemIds: ['loud-force', 'sensory'],
    title: 'Nạp vận động lực nặng an toàn',
    shortDescription: 'Dùng đẩy giỏ, kéo hộp giúp con xả lực thay xô đẩy.',
    methodTag: 'Heavy Work · Cảm giác bản thể',
    durationLabel: '10–15 phút/ngày',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: mascotWithBall,
    simulationKey: 'loud-force',
    sourceIds: [],
    demo: {
      mode: 'simulation',
      title: 'Tổ chức trò chơi đẩy giỏ đồ, kéo hộp sách hoặc bò gấu giúp con tự định lượng lực',
      duration: '01:55',
      keyTakeaway:
        'Khớp và cơ bắp được hoạt động đúng liều sẽ giúp con giảm hẳn ôm siết, đập phá và nhảy va người khác.',
      chapters: [
        { time: '00:00', label: 'Nhận ra cơn đói cảm giác lực' },
        { time: '00:40', label: 'Đẩy giỏ đồ vừa sức 5 phút' },
        { time: '01:15', label: 'Thư giãn nhẹ sau vận động' },
      ],
      subtitles: [
        'Trẻ hay xô đẩy mạnh tay hoặc đâm sầm vào gối sofa thường đang thiếu cảm giác cơ khớp.',
        'Biến việc nhà thành trò vui: đẩy giỏ quần áo sạch, bê chai nước hoặc đi bò như chú gấu.',
        'Kết thúc 5–10 phút Heavy Work bằng 2 nhịp thở chậm và uống nước ấm/mát dịu.',
      ],
    },
    reading: {
      goal: 'Giúp con giải tỏa nhu cầu lực bản thể qua trò chơi và việc nhà an toàn thay cho xô đẩy bạn.',
      understand: {
        summary:
          'Nhiều trẻ mạnh tay không phải cố ý làm đau người khác mà vì cơ thể chưa cảm nhận rõ lực tay mình.',
        details: [
          'Vận động kháng lực vừa sức (Heavy Work — đẩy, kéo, mang vật nặng vừa tay) gửi tín hiệu rõ ràng về khớp xương giúp não điều chỉnh lực tốt hơn.',
          'Nên xen các chặng vận động 5–10 phút trước những giờ đòi hỏi ngồi yên như giờ học hoặc bữa ăn.',
        ],
      },
      practice: {
        startNow:
          'Chuẩn bị 1 giỏ quần áo vừa sức hoặc 2 chai nước đóng nắp kỹ để con làm “người giao hàng”.',
        steps: [
          'Mời con đẩy chiếc giỏ đồ hoặc kéo thùng hộp nhẹ dọc hành lang tới điểm đích.',
          'Thay đổi tư thế vui như “bò gấu”, “đẩy tường bằng 2 bàn tay trong 10 giây” để kích hoạt khớp vai.',
          'Theo dõi nhịp thở: hoạt động chỉ nên vừa sức vui vẻ, không quá kiệt sức.',
          'Chuyển tiếp ngay về hoạt động tĩnh nhẹ (uống nước, hít thở, ngồi bàn) để khóa trạng thái bình tĩnh.',
        ],
        doList: [
          'Tận dụng đẩy giỏ đồ, nhấc hộp sách nhẹ hoặc nhảy vào đệm mềm dày',
          'Chèn một chặng 5 phút vận động lực trước lúc cần ngồi học',
        ],
        dontList: [
          'Không cho mang vật quá nặng gây cong lưng hoặc vấp ngã',
          'Không tổ chức trò chơi đánh đấm xô ngã thật lên người khác',
        ],
        visualCards: [
          { title: 'Đẩy – Kéo – Bê', cue: 'Dùng sức lên đồ vật an toàn' },
          { title: '10 giây đẩy tường', cue: 'Ổn định cảm giác khớp vai' },
          { title: 'Uống nước dịu lại', cue: 'Chuyển êm sang giờ tĩnh' },
        ],
      },
      examples: [
        {
          id: 'ex-heavy-laundry-helper',
          title: 'Người giao hàng tí hon: Đẩy giỏ quần áo và xếp hộp sữa',
          levelBadge: 'Việc nhà ở nhà',
          objectsToPrepare: ['1 giỏ nhựa đáy trơn đựng quần áo', '1 hộp đồ vừa tay con'],
          summary: 'Cho con tự đẩy giỏ đồ qua 2 trạm ở phòng khách rồi bốc đồ sang rổ.',
          steps: [
            'Đặt giỏ đồ có trọng lượng vừa phải sao cho con phải dùng cả 2 tay đẩy đi.',
            'Đếm quãng đường vui vẻ: “1–2–3 tới trạm giao hàng rồi!”.',
            'Khen sức khỏe khéo léo của con: “Tay con khỏe mà đặt xuống thật nhẹ!”.',
          ],
          cueText: 'Người giao hàng đẩy giỏ về trạm nhé!',
        },
        {
          id: 'ex-heavy-wall-pushups',
          title: 'Trò chơi đẩy tường 10 giây trước khi vào bàn học',
          levelBadge: 'Ổn định trước giờ học',
          summary:
            'Giúp cánh tay và khớp vai có điểm tựa vững trước khi cầm bút hoặc chơi đồ chơi nhỏ.',
          steps: [
            'Đứng cách tường một cánh tay, đặt phẳng hai lòng bàn tay lên mặt tường.',
            'Đếm cùng con từ 1 đến 10 khi ấn nhẹ vào tường như đang đẩy ngôi nhà.',
            'Thả lỏng vẫy nhẹ bàn tay rồi ngồi vào bàn gọn gàng.',
          ],
          cueText: 'Cùng ấn giữ bức tường 10 giây nào!',
        },
      ],
      observations: {
        items: [
          'Tần suất con xô ngã bạn, ôm siết quá chặt hoặc nhảy đâm sầm giảm xuống rõ rệt.',
          'Con ngồi bàn học hoặc ngồi chơi đồ chơi tinh tập trung lâu hơn sau 5 phút Heavy Work.',
        ],
      },
      sources: [
        {
          document: 'Sổ tay Hành vi Ồn ào – Mạnh tay & Sensory Diet nội bộ',
          location: 'Chuyên đề Heavy Work (Cảm giác bản thể) giảm xung lực mạnh tay',
          note: 'Đảm bảo tải trọng vừa sức lứa tuổi và luôn kèm bước thư giãn chuyển tiếp.',
        },
      ],
    },
    quiz: [
      {
        question: 'Hoạt động Heavy Work giúp ích gì cho trẻ hay ôm siết hoặc xô đẩy bạn quá mạnh?',
        options: [
          'Nạp cảm giác cơ khớp lành mạnh qua đẩy, kéo vật vừa sức để não kiểm soát lực tay tốt hơn.',
          'Làm trẻ mệt rã rời không còn sức cử động suốt ngày.',
          'Thay thế hoàn toàn việc dạy nói xin phép.',
        ],
        correctIndex: 0,
        explanation: 'Heavy Work cung cấp đúng tín hiệu cảm giác bản thể mà cơ thể con đang thiếu.',
      },
      {
        question: 'Hoạt động nào dưới đây là Heavy Work an toàn ngay trong phòng khách?',
        options: [
          'Đẩy giỏ quần áo qua hành lang hoặc ấn giữ tường trong 10 giây cùng bố mẹ.',
          'Ôm quật ngã em bé nhỏ xuống sàn.',
          'Vác thùng nước quá nặng bằng một tay.',
        ],
        correctIndex: 0,
        explanation:
          'Đẩy giỏ đồ vừa tay hoặc ấn tường kích hoạt lực hai bên an toàn, dễ thực hiện.',
      },
      {
        question: 'Sau khi kết thúc 5–10 phút vận động lực nặng, bước tiếp theo nên làm gì?',
        options: [
          'Nghỉ nhẹ uống nước và chuyển sang hoạt động tĩnh như ngồi bàn hoặc xem sách.',
          'Hét to cổ vũ chạy nhảy tiếp cho thật phấn khích.',
          'Trách mắng con vừa nãy chạy nhanh quá.',
        ],
        correctIndex: 0,
        explanation: 'Bước chuyển tĩnh khóa lại trạng thái cân bằng, điều hòa của cơ thể.',
      },
    ],
  },
  {
    id: 'lesson-ask-share-not-grab',
    topicId: 'loud-force',
    primaryProblemId: 'loud-force',
    matchedProblemIds: ['loud-force', 'communication'],
    title: 'Chờ lượt thay cho giật đồ',
    shortDescription: 'Dạy con xin mượn, đổi đồ thay vì chen giọng, giật đồ.',
    methodTag: 'Kỹ năng chơi nhóm · Xin mượn',
    durationLabel: 'Khi chơi cùng bạn',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: turnParent,
    simulationKey: 'conversation-turns',
    sourceIds: [],
    demo: {
      mode: 'simulation',
      title: 'Thực hành 3 bước: Dừng tay → Xòe tay/Nói “Cho con mượn” → Đổi đồ hoặc chờ đồng hồ',
      duration: '01:55',
      keyTakeaway:
        'Chặn nhẹ tay giật đồ rồi đưa ngay 2 cách hợp lệ: đưa đồ khác để đổi hoặc xoay đồng hồ cát chờ 30 giây.',
      chapters: [
        { time: '00:00', label: 'Dừng tay & giữ khoảng cách êm' },
        { time: '00:40', label: 'Đổi đồ hoặc xin mượn bằng lời/thẻ' },
        { time: '01:15', label: 'Giữ đúng lượt khi chuông reo' },
      ],
      subtitles: [
        'Nhiều trẻ giật đồ vì chưa kịp nhớ câu xin mượn chứ không phải ác ý bắt nạt bạn.',
        'Đưa ngay câu ngắn làm mẫu: “Cho con mượn” hoặc đưa món thứ hai cho con đề nghị đổi.',
        'Dùng đồng hồ 30 giây–1 phút để cả hai trẻ thấy rõ tới lượt mình rất công bằng.',
      ],
    },
    reading: {
      goal: 'Giúp con biết xin mượn, đề nghị đổi đồ và chờ tới lượt thay vì giật đồ hoặc chen ngang.',
      understand: {
        summary:
          'Khi thấy món đồ đẹp trên tay người khác, xung lực muốn lấy ngay thường chạy nhanh hơn ngôn ngữ.',
        details: [
          'Nếu người lớn chỉ nói “Không được giật, hư lắm!”, con vẫn chưa biết phải làm hành động gì thay thế.',
          'Tập ngay tại nhà trò chơi luân phiên 1–1 với bố mẹ hoặc thú bông trước khi mang ra công viên cùng bạn.',
        ],
      },
      practice: {
        startNow:
          'Luyện trò chơi chuyền bóng hoặc xin đồ ở nhà với đồng hồ cát 30 giây trước khi ra sân chơi.',
        steps: [
          'Khi con chồm tới định giật, nhẹ nhàng giữ món đồ ở giữa an toàn và nói bình tĩnh: “Tay giữ lại”.',
          'Đưa ngay câu mẫu ngắn vừa sức con (xòe bàn tay ngửa, chỉ thẻ hoặc nói: “Cho mượn nhé”).',
          'Nếu người giữ chưa đổi ngay, đặt đồng hồ 30 giây trong tầm mắt: “Hết cát là tới lượt con”.',
          'Đảm bảo đúng lúc đồng hồ hết phải trao lượt ngay để con tin vào quy tắc chờ lượt.',
        ],
        doList: [
          'Làm mẫu chính xác câu nói hoặc cái xòe tay xin mượn thay vì mắng chung chung',
          'Chuẩn bị thêm 1 món đồ tương đương để con thực hành “Đổi lấy nhé”',
        ],
        dontList: [
          'Không bắt con phải nhường hết mọi đồ chơi mình đang cầm cho người khác',
          'Không quên giữ lời đổi lượt khi đồng hồ báo hết giờ',
        ],
        visualCards: [
          { title: 'Tay giữ lại', cue: 'Không giật đồ khỏi tay bạn' },
          { title: 'Xòe tay / Xin mượn', cue: 'Đổi món hoặc hỏi nhẹ' },
          { title: 'Chờ 30 giây', cue: 'Đồng hồ reo là tới lượt' },
        ],
      },
      examples: [
        {
          id: 'ex-turn-taking-ball',
          title: 'Bóng đến lượt ai? Chơi chờ lượt cùng bố mẹ ở nhà',
          levelBadge: 'Thực hành chính',
          objectsToPrepare: ['1 quả bóng mềm hoặc xe đẩy chung', '1 đồng hồ nhỏ nếu cần chờ'],
          summary: 'Luyện thói quen nhìn tay người cầm bóng và xòe tay đợi lượt tới mình.',
          steps: [
            'Mẹ giữ bóng 3 giây rồi nói: “Lượt mẹ”, sau đó lăn sang: “Lượt con!”.',
            'Lần đầu chỉ chờ 3–5 giây rồi tăng dần lên 15–30 giây.',
            'Khuyến khích con xòe tay hoặc nói ngắn “Lượt con!” để nhận đồ.',
          ],
          cueText: 'Lượt mẹ... Giờ đến lượt con nè!',
          activityId: 'social-turn-ball',
          activityLabel: 'Bắt đầu cùng con',
        },
        {
          id: 'ex-trade-toy-strategy',
          title: 'Chiến lược “Đổi món” khi cả hai bạn cùng thích một xe',
          levelBadge: 'Ở sân chơi',
          summary:
            'Trao đổi một món hấp dẫn khác giảm tới 80% căng thẳng tranh giành so với đòi lại tay không.',
          steps: [
            'Nhắc con cầm món thứ hai tới bên cạnh bạn.',
            'Gợi câu mẫu: “Bạn chơi xe này, cho mình mượn xe đỏ nhé”.',
            'Nếu bạn chưa muốn đổi, cùng quay sang chọn góc chơi khác và hẹn chờ 1 phút.',
          ],
          cueText: 'Đổi món này lấy món kia nhé!',
        },
      ],
      observations: {
        items: [
          'Con biết khựng lại nhìn đồng hồ hoặc xòe bàn tay ngửa thay vì lao vào giật.',
          'Con chịu chơi luân phiên được 4–5 lượt liên tiếp với bố mẹ hoặc anh chị.',
        ],
      },
      sources: [
        {
          document: 'Tài liệu kỹ năng xã hội chơi nhóm & Hành vi mạnh tay nội bộ',
          location: 'Mục Thay thế hành vi giật đồ bằng Xòe tay xin mượn & Đổi lượt có đồng hồ',
          note: 'Liên kết trực tiếp với trò chơi Bóng đến lượt ai trong Góc của con.',
        },
      ],
    },
    quiz: [
      {
        question:
          'Khi con lao tới định giật món đồ trên tay bạn, bố mẹ nên phản ứng bước đầu ra sao?',
        options: [
          'Chặn tay êm ái giữ món ở giữa và làm mẫu hành động thay thế như xòe tay xin mượn hoặc đổi món.',
          'Quát to trước mặt cả sân chơi để con xấu hổ nhớ đời.',
          'Mặc kệ để các bé tự giằng co tranh giành.',
        ],
        correctIndex: 0,
        explanation: 'Dừng hành vi nhanh và dạy ngay cách thay thế mới là cách xây dựng kỹ năng.',
      },
      {
        question: 'Công cụ nào giúp trẻ hiểu rõ khái niệm “chờ một chút là tới lượt mình”?',
        options: [
          'Đồng hồ cát hoặc bộ đếm màu chạy ngắn 30 giây – 1 phút và thực hiện trao lượt đúng hẹn.',
          'Hứa suông “đợi tí nhé” rồi bỏ đi việc khác.',
          'Nói một bài giảng dài về tinh thần nhường nhịn.',
        ],
        correctIndex: 0,
        explanation: 'Thấy rõ thời gian trôi qua và nhận lượt đúng lúc tạo niềm tin chờ đợi.',
      },
      {
        question: 'Cách nào giúp con thực hành xin đồ dễ thành công hơn ở sân chơi?',
        options: [
          'Cầm theo một món đồ chơi khác để gợi ý trao đổi sòng phẳng với bạn.',
          'Cầm tay con giật lại món con thích.',
          'Chỉ đứng nhìn từ xa không cho chơi chung.',
        ],
        correctIndex: 0,
        explanation: 'Đổi món là quy tắc công bằng, trực quan và rất dễ được bạn bè đồng ý.',
      },
    ],
  },
  {
    id: 'lesson-check-hidden-pain-needs',
    topicId: 'self-injury',
    primaryProblemId: 'self-injury',
    matchedProblemIds: ['self-injury', 'feeding-gi'],
    title: 'Rà tìm đau ẩn và khó chịu',
    shortDescription: 'Kiểm tra đau răng, tai, bụng khi con tự làm đau.',
    methodTag: 'Tầm soát nguyên nhân cơ thể',
    durationLabel: 'Ngay khi bất thường',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: domainSelfInjury,
    simulationKey: 'spot-early-signs',
    sourceIds: [],
    demo: {
      mode: 'simulation',
      title: 'Rà bảng 5 vùng khó chịu cơ thể: Răng – Tai – Bụng – Da – Giấc ngủ khi con bùng nổ',
      duration: '01:55',
      keyTakeaway:
        'Khi trẻ chưa nói được chỗ đau, hành vi tự tát má, đập đầu hay cắn tay thường là tiếng kêu cứu đau cơ thể.',
      chapters: [
        { time: '00:00', label: 'Đối chiếu vị trí hành vi' },
        { time: '00:40', label: 'Kiểm tra 5 vùng cơ thể ẩn' },
        { time: '01:15', label: 'Ghi chú lịch sử để gặp bác sĩ' },
      ],
      subtitles: [
        'Tự tát má, kéo tai hoặc ấn đầu có thể liên quan sâu răng, mọc răng hàm hay viêm tai giữa.',
        'Cấu bụng, tỳ người và bứt rứt ban đêm dễ đi kèm táo bón, đầy hơi hoặc trào ngược.',
        'Ghi lại mốc giờ xuất hiện hành vi, bữa ăn và phân để trao đổi nhanh với bác sĩ Nhi.',
      ],
    },
    reading: {
      goal: 'Giúp bố mẹ nhận ra manh mối đau cơ thể ẩn phía sau hành vi tự làm đau đột ngột của con.',
      understand: {
        summary:
          'Nhiều trẻ tự làm đau không phải để “đòi hỏi” mà đang dùng tay tát hoặc ấn đúng vùng cơ thể đang nhức.',
        details: [
          'Khi trẻ chưa biết nói “Con đau răng quá” hay “Đau bụng quá”, cảm giác nhói khó chịu tích tụ dễ dẫn tới tự kích thích mạnh lên vùng đầu, mặt hoặc bụng.',
          'Loại trừ và điều trị đúng nguyên nhân y khoa thường giúp hành vi tự làm đau giảm mạnh rất nhanh.',
        ],
      },
      practice: {
        startNow:
          'Soi nhẹ kiểm tra khoang miệng, nhiệt độ, vết côn trùng cắn và nhật ký đi ngoài 3 ngày gần nhất.',
        safetyAlert:
          'Nếu hành vi tự làm đau xuất hiện đột ngột hoặc tăng vọt kèm sốt, bỏ ăn, mất ngủ, khóc thét kéo dài, cần đưa con đi khám bác sĩ Nhi ngay để kiểm tra nguyên nhân y khoa.',
        steps: [
          'Quan sát vị trí hay bị tác động: đập thái dương/má (nghi răng, tai, xoang), ưỡn/cấu bụng (nghi tiêu hóa).',
          'Kiểm tra nhanh tại nhà: thân nhiệt, nốt phát ban, vết hăm, móng chọc thịt hoặc tóc quấn ngón tay.',
          'Rà lại lịch ngủ và lịch đi vệ sinh (xem con có táo bón 3–4 ngày chưa đi hoặc đau khi rặn).',
          'Chụp hoặc ghi ngắn thời điểm xuất hiện hành vi để mang theo khi khám bác sĩ chuyên khoa.',
        ],
        doList: [
          'Kiểm tra răng hàm, tai và táo bón đầu tiên khi hành vi bỗng xuất hiện mới',
          'Dùng hình mặt người đơn giản cho con chỉ thử chỗ thấy khó chịu nếu con hợp tác',
        ],
        dontList: [
          'Không vội quy kết con “làm nũng” hay cố tình đập đầu gây chú ý',
          'Không tự ý dùng thuốc giảm đau kéo dài mà chưa có ý kiến bác sĩ',
        ],
        visualCards: [
          { title: 'Răng & Tai', cue: 'Liên hệ tát má, đập đầu' },
          { title: 'Táo bón & Bụng', cue: 'Liên hệ tỳ bụng, mất ngủ' },
          { title: 'Ghi chép đi khám', cue: 'Giờ bùng nổ & bữa ăn' },
        ],
      },
      examples: [
        {
          id: 'ex-hidden-pain-checklist',
          title: 'Bảng rà nhanh 5 nhóm đau ẩn khi con tự tát má hoặc đập đầu',
          levelBadge: 'Kiểm tra tại nhà',
          objectsToPrepare: ['Nhiệt kế', 'Sổ/điện thoại ghi chú giờ ngủ & đi tiêu'],
          summary:
            'Đối chiếu dấu hiệu sinh hoạt 48 giờ qua để kịp phát hiện đau thể chất đang bị bỏ sót.',
          steps: [
            'Xem con có né nhai đồ cứng, chảy dãi hoặc giật vành tai trong 2 ngày nay không.',
            'Hỏi xem con có đi ngoài phân cứng hoặc chướng bụng sau bữa tối không.',
            'Kiểm tra kỹ nhãn áo, vết muỗi đốt hay kẽ ngón chân trước khi kết luận do tâm lý.',
          ],
          cueText: 'Kiểm tra răng, tai, bụng trước tiên nhé!',
        },
        {
          id: 'ex-hidden-pain-body-card',
          title: 'Dùng hình cơ thể để hỏi “Con đau ở đâu?” thật dịu',
          levelBadge: 'Giao tiếp triệu chứng',
          summary:
            'Đặt một hình vẽ em bé đơn giản giúp con chỉ ngón tay nếu con đang thấy nhói chỗ nào.',
          steps: [
            'Đợi lúc con qua cơn căng thẳng và ngồi yên.',
            'Chỉ hình đầu, tai, răng, bụng và hỏi chậm: “Đau chỗ nào không con?”.',
            'Nếu con chỉ hoặc chạm lặp đi lặp lại một vùng, đặt lịch bác sĩ khám sớm.',
          ],
          cueText: 'Con chỉ cho mẹ chỗ nào thấy khó chịu nhé!',
        },
      ],
      observations: {
        items: [
          'Phát hiện kịp thời các vấn đề thực thể như mọc răng hàm, viêm tai, táo bón hoặc dị ứng da.',
          'Ghi chép được mối liên hệ rõ ràng giữa giờ bùng nổ với triệu chứng thể chất để bác sĩ xử trí đúng hướng.',
        ],
      },
      sources: [
        {
          document: 'Hướng dẫn Tự làm đau & Cảnh báo bùng nổ (Sức khỏe Nhi khoa) nội bộ',
          location: 'Mục Tầm soát đau ẩn (Răng – Tai – Tiêu hóa – Da liễu) ở trẻ khó diễn đạt',
          note: 'Nhấn mạnh thăm khám bác sĩ Nhi khi hành vi khởi phát cấp tính hoặc kèm dấu hiệu sinh tồn bất thường.',
        },
      ],
    },
    quiz: [
      {
        question:
          'Khi một trẻ vốn hiền lành bỗng nhiên liên tục tự tát má, kéo tai và bỏ ăn đồ cứng, điều gì cần nghĩ tới đầu tiên?',
        options: [
          'Kiểm tra ngay đau răng, viêm tai hoặc khó chịu vùng miệng – đầu và đưa đi khám sớm.',
          'Phạt úp mặt vào tường vì con bỗng nhiên hư.',
          'Ép con ăn nhiều đồ giòn cứng hơn nữa.',
        ],
        correctIndex: 0,
        explanation:
          'Hành vi tự tác động đột ngột vào đầu/mặt rất hay báo hiệu cơn đau răng hoặc tai ẩn.',
      },
      {
        question: 'Những thông tin nào bố mẹ nên ghi nhanh để mang cho bác sĩ Nhi xem?',
        options: [
          'Thời điểm xuất hiện hành vi, tình trạng ăn uống, giấc ngủ và số ngày đi ngoài.',
          'Chỉ nhớ mang máng vài câu trách móc.',
          'Không cần ghi gì cả.',
        ],
        correctIndex: 0,
        explanation:
          'Dữ liệu thực tế trong 2–3 ngày giúp bác sĩ nhanh chóng khoanh vùng nguyên nhân.',
      },
      {
        question:
          'Nếu hành vi tự làm đau đi kèm sốt, khóc thét kéo dài hoặc bỏ ngủ cả đêm, gia đình nên làm gì?',
        options: [
          'Đưa con đi khám y tế sớm thay vì cố giữ ở nhà tự đoán.',
          'Chờ hết một tháng xem có tự khỏi không.',
          'Tự mua thuốc uống theo lời truyền miệng.',
        ],
        correctIndex: 0,
        explanation: 'Các dấu hiệu toàn thân là cờ đỏ cần đánh giá bác sĩ kịp thời.',
      },
    ],
  },
  {
    id: 'lesson-safe-sensory-replacement',
    topicId: 'self-injury',
    primaryProblemId: 'self-injury',
    matchedProblemIds: ['self-injury', 'loud-force', 'sensory'],
    title: 'Dạy cách xả căng thẳng an toàn',
    shortDescription: 'Chuyển từ cắn tay, đập đầu sang bóp bóng hay ôm gối.',
    methodTag: 'Thay thế hành vi an toàn',
    durationLabel: 'Sau khi ổn định',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: towerChild,
    simulationKey: 'immediate-safety',
    sourceIds: [],
    demo: {
      mode: 'simulation',
      title:
        'Đặt ngay vòng cắn silicon y tế, bóng bóp hoặc gối dày vào tay khi con tìm cảm giác mạnh',
      duration: '01:55',
      keyTakeaway:
        'Lúc bùng nổ thì che chắn trước; lúc bình tĩnh mới tập chuyển sang công cụ an toàn đáp ứng đúng cảm giác con tìm.',
      chapters: [
        { time: '00:00', label: 'Đặt vật thay thế sát tầm tay' },
        { time: '00:40', label: 'Chuyển hướng khớp tay/miệng an toàn' },
        { time: '01:15', label: 'Khen ngay khi con chọn công cụ đúng' },
      ],
      subtitles: [
        'Không thể cấm “Đừng cắn!” tay không nếu miệng hoặc tay con đang cần giải tỏa cảm giác gấp.',
        'Đưa đúng thứ đáp ứng cảm giác đó: vòng silicon sạch cho nhu cầu nhai cắn, bóng xốp/gối ôm cho nhu cầu bóp đấm.',
        'Tập cho con tự cầm hộp đồ thay thế và thẻ “Con cần nghỉ” lúc tâm trạng đang êm.',
      ],
    },
    reading: {
      goal: 'Giúp con thay thế dần hành vi tự gây đau bằng công cụ cảm giác an toàn và tín hiệu xin giúp đỡ.',
      understand: {
        summary:
          'Cắn tay hay đập trán thường nhằm thỏa mãn một nhu cầu cảm giác gấp hoặc báo quá tải.',
        details: [
          'Chỉ khi có sẵn đồ thay thế an toàn ngay trong tay (đúng loại cảm giác miệng, bàn tay hay đầu cần), con mới bỏ được thói quen gây thương tích.',
          'Luôn dạy kỹ năng thay thế vào lúc con ĐÃ BÌNH TĨNH; trong cơn dữ dội chỉ tập trung che đệm giữ an toàn.',
        ],
      },
      practice: {
        startNow:
          'Chuẩn bị 1 chiếc gối êm đặt ghế và 1–2 đồ thay thế đúng kiểu hành vi của con (vòng cắn silicon sạch hoặc bóng xốp).',
        safetyAlert:
          'Luôn ưu tiên bảo vệ vùng đầu và tay bằng đệm mềm trước; không quát mắng hay ghì chặt kéo giằng tay gây tăng kích động hoặc chấn thương.',
        steps: [
          'Xác định cảm giác con đang tìm: cắn miệng, bóp cấu tay, hay ấn mạnh vùng đầu.',
          'Đặt sẵn vật thay thế an toàn ngay tại góc chơi và ba lô đi học (dây cắn silicon y tế sạch nếu hay cắn, bóng bóp xốp nếu hay cấu).',
          'Trong lúc bình tĩnh, chơi cùng con 2 phút mỗi ngày: “Căng quá thì bóp bóng thật chặt nè!”.',
          'Khi thấy dấu hiệu sắp bùng nổ sớm, đặt nhẹ vật thay thế hoặc thẻ “Nghỉ” vào tầm tay con và nói ngắn: “Bóp bóng / Ôm gối”.',
        ],
        doList: [
          'Chọn đồ thay thế an toàn đáp ứng đúng vùng cảm giác miệng hoặc tay',
          'Vệ sinh vòng nhai cắn sạch mỗi ngày và kiểm tra độ nguyên vẹn tránh rách nuốt',
        ],
        dontList: [
          'Không đợi tới lúc con đang mất kiểm soát mới giảng giải bài học mới',
          'Không giật phăng đồ vật trên tay con khi chưa có đệm che an toàn',
        ],
        visualCards: [
          { title: 'Cắn → Vòng silicon', cue: 'An toàn, sạch, khó rách' },
          { title: 'Cấu → Bóng bóp xốp', cue: 'Xả lực tay êm dịu' },
          { title: 'Tập lúc bình tĩnh', cue: 'Nhớ nhanh khi sắp căng' },
        ],
      },
      examples: [
        {
          id: 'ex-replace-chew-bite',
          title: 'Chuyển hướng hành vi cắn mu bàn tay sang dây cắn silicon hoặc đồ giòn ăn được',
          levelBadge: 'Thay thế cảm giác miệng',
          objectsToPrepare: [
            'Dây/vòng gặm silicon chuyên dụng đạt chuẩn an toàn',
            'Gương mặt bình tĩnh',
          ],
          summary: 'Đặt ngay vòng cắn sạch vào tay khi thấy con chuẩn bị đưa mu bàn tay lên miệng.',
          steps: [
            'Để dây đeo vòng cắn an toàn ngay cổ áo hoặc đặt cạnh góc bàn.',
            'Khi con đưa tay lên miệng lúc căng thẳng, nhẹ nhàng đưa đầu vòng silicon tới và nói ngắn: “Cắn vòng nè”.',
            'Khen ngay khi con chuyển sang ngậm vòng thay vì cắn da tay.',
          ],
          cueText: 'Cắn vào vòng này êm tay hơn nhé!',
        },
        {
          id: 'ex-replace-punch-pillow',
          title: 'Xả lực bực bội vào đệm gối lớn hoặc bóng mềm',
          levelBadge: 'Thay thế cảm giác tay/đầu',
          objectsToPrepare: ['1 chiếc gối tựa dày mềm hoặc bóng tập Yoga'],
          summary: 'Dạy con ấn đầu hoặc đập bàn tay lên chiếc gối dày mềm thay vì tường cứng.',
          steps: [
            'Lúc con vui, tập trò “Bàn tay siêu nhân đấm gối êm 1-2-3”.',
            'Khi con bắt đầu giơ tay lên tự tát hoặc đập bàn, trượt chiếc gối mềm vào giữa.',
            'Nói trầm gọn: “Đấm vào gối nè, tay an toàn”.',
          ],
          cueText: 'Bực mình thì đấm gối mềm nhé!',
        },
      ],
      observations: {
        items: [
          'Vết trầy xước hoặc hằn răng trên mu bàn tay, cánh tay con giảm rõ rệt.',
          'Con biết tự tìm cầm lấy vòng gặm, bóng bóp hoặc gối ôm khi bắt đầu thấy căng thẳng.',
        ],
      },
      sources: [
        {
          document: 'Hướng dẫn Hành vi Tự làm đau & An toàn cảm giác nội bộ',
          location: 'Chuyên đề Dạy kỹ năng thay thế (DRO/DRA) với vật liệu cảm giác an toàn',
          note: 'Luôn tuân thủ nguyên tắc an toàn vật lý trước, giữ vệ sinh vật nhai và không giữ ép.',
        },
      ],
    },
    quiz: [
      {
        question: 'Nên tập cho con sử dụng bóng bóp hoặc vòng silicon thay thế vào thời điểm nào?',
        options: [
          'Tập hằng ngày lúc con đang vui vẻ bình tĩnh, để khi sắp căng thẳng con nhớ dùng theo phản xạ.',
          'Chỉ lấy ra đưa lần đầu tiên đúng lúc con đang gào khóc cắn tay.',
          'Cất kỹ trong tủ khóa không cho con thấy.',
        ],
        correctIndex: 0,
        explanation:
          'Thói quen thay thế chỉ kích hoạt kịp khi con đã tập quen từ lúc tỉnh táo bình tĩnh.',
      },
      {
        question:
          'Khi con có xu hướng cắn mu bàn tay lúc hồi hộp hoặc tức giận, món nào thay thế hợp lý nhất?',
        options: [
          'Vòng gặm/cắn silicon chuyên dụng sạch sẽ và an toàn cho răng miệng.',
          'Đồ vật bằng nhựa cứng sắc cạnh.',
          'Đeo găng tay dày kín suốt cả ngày.',
        ],
        correctIndex: 0,
        explanation:
          'Vật thay thế phải đáp ứng đúng nhu cầu cảm giác miệng và đảm bảo an toàn y tế.',
      },
      {
        question:
          'Nếu trong cơn bùng nổ con lỡ lao tay đập về phía cạnh bàn, ưu tiên hàng đầu là gì?',
        options: [
          'Che chắn hoặc lót ngay gối mềm chắn cạnh cứng để bảo vệ thân thể an toàn trước.',
          'Đứng giảng đạo lý 5 phút rồi mới che.',
          'Quát thật lớn trách con tại sao lại đập tay.',
        ],
        correctIndex: 0,
        explanation: 'An toàn thể chất ngay trước mắt luôn là bước số 1 trước mọi hướng dẫn.',
      },
    ],
  },
];
