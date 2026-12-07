import appMusic from '@/assets/cards/app-music.svg';
import ballRoll from '@/assets/cards/ball-roll-eyelevel.svg';
import findToy from '@/assets/cards/find-toy.svg';
import greetingSay from '@/assets/cards/greeting-say.svg';
import greetingWave from '@/assets/cards/greeting-wave.svg';
import parentChildPlay from '@/assets/cards/parent-child-play.svg';
import peekabooChild from '@/assets/cards/peekaboo-child.svg';
import shoesStep1 from '@/assets/cards/shoes-step-1-takeoff.svg';
import sortBall from '@/assets/cards/sort-ball.svg';
import throwBall from '@/assets/cards/throw-ball.svg';
import towerChild from '@/assets/cards/tower-child.svg';
import toyBall from '@/assets/cards/toy-ball.svg';
import toyCar from '@/assets/cards/toy-car.svg';
import turnChild from '@/assets/cards/turn-child.svg';
import calmConversation from '@/assets/illustrations/domain-communication.jpg';
import demoVideo from '../../../../output/pdf/ca-16/v5/video-ca-16-v5.mp4';
import demoPoster from '../../../../output/pdf/ca-16/v5/assets/images/page-4-tired.jpg';
import type { StudyLesson } from '../types/studyLesson.types';

const demo = { src: demoVideo, poster: demoPoster };

export const STUDY_LESSONS: StudyLesson[] = [
  {
    id: 'study-xin-do-choi',
    group: 'communication',
    ages: ['2-4', '4-6', '6-8'],
    title: 'Xin đồ chơi hoặc xin chơi tiếp',
    goal: 'Chỉ, đưa thẻ hoặc nói để xin đồ hay chơi tiếp.',
    illustration: toyCar,
    video: demo,
    referenceCodes: ['BT02', 'BT17', 'CA01', 'CA03', 'CA26'],
    reading: {
      paragraphs: [
        'Bé muốn chiếc xe mà mẹ đang cầm. Mẹ chờ bé nhìn về phía xe rồi chỉ vào xe, đưa thẻ hình xe hoặc thử gọi tên. Mẹ nhận ra lời xin và đưa xe cho bé chơi.',
        'Khi thổi bong bóng, bố dừng một nhịp để bé có cơ hội xin tiếp. Nếu bé cần gợi ý, bố làm mẫu một tiếng “nữa”. Khi bé ra dấu hoặc thử nói, bố thổi tiếp rồi giảm gợi ý ở các lượt sau.',
      ],
      sources: [
        { volume: 1, pages: '19–20' },
        { volume: 1, pages: '27–28' },
        { volume: 2, pages: '182–183' },
        { volume: 2, pages: '194' },
      ],
    },
    quiz: [
      {
        prompt: 'Bé chỉ vào chiếc xe muốn chơi. Mẹ làm gì tiếp theo?',
        options: [
          'Đợi đến khi bé nói một câu đầy đủ.',
          'Đưa chiếc xe cho bé ngay.',
          'Chuyển bé sang một trò khác.',
        ],
        correctIndex: 1,
        explanation: 'Đưa xe ngay giúp bé nhận ra cử chỉ chỉ tay đã truyền được lời xin.',
        source: { volume: 2, pages: '183' },
      },
      {
        prompt: 'Để bé có cơ hội xin chơi tiếp, bố nên làm gì khi vừa thổi bong bóng?',
        options: [
          'Thổi liên tục cho đến khi hết lượt.',
          'Giữ lọ và yêu cầu bé nói thật to.',
          'Dừng một nhịp, gợi “nữa” nếu cần rồi thổi tiếp khi bé xin.',
        ],
        correctIndex: 2,
        explanation:
          'Khoảng dừng tạo cơ hội xin thêm. Lượt thổi tiếp là phản hồi trực tiếp cho lời xin.',
        source: { volume: 2, pages: '194' },
      },
    ],
  },
  {
    id: 'study-chia-se-dieu-con-thay',
    group: 'communication',
    ages: ['2-4', '4-6'],
    title: 'Chia sẻ điều con thấy',
    goal: 'Chỉ hoặc đưa vật để hai người cùng chú ý.',
    illustration: parentChildPlay,
    video: demo,
    referenceCodes: ['BT03', 'CA01', 'CA21'],
    reading: {
      paragraphs: [
        'Hai mẹ con cùng thấy bong bóng bay qua cửa sổ. Khi bé chỉ về phía bong bóng, mẹ nhìn theo và nói “Bong bóng bay kìa!”. Hai người có thể cùng quan sát trong vài giây.',
        'Nếu bé chưa quen chia sẻ điều mình thấy, mẹ chỉ nhẹ và làm mẫu “Xem này!”. Hai mẹ con cũng có thể cùng xem mẹ mở hộp nhạc, hoặc nhìn một con chim đậu gần nhà.',
      ],
      sources: [
        { volume: 1, pages: '98' },
        { volume: 2, pages: '183–184' },
      ],
    },
    quiz: [
      {
        prompt: 'Bé chỉ về phía bong bóng để khoe. Mẹ có thể đáp lại thế nào?',
        options: [
          'Nhìn theo tay bé và nói ngắn về bong bóng.',
          'Cất lọ bong bóng rồi yêu cầu bé chọn một món đồ.',
          'Chỉ hỏi bé có muốn lấy lọ bong bóng hay không.',
        ],
        correctIndex: 0,
        explanation: 'Nhìn theo và bình luận về cùng một vật giúp hai người chia sẻ sự chú ý.',
        source: { volume: 2, pages: '183–184' },
      },
      {
        prompt: 'Lần tới có thể luyện lại kỹ năng chia sẻ sự chú ý bằng cách nào?',
        options: [
          'Chỉ thực hành lại khi thấy đúng lọ bong bóng cũ.',
          'Đổi sang một việc không có gì để hai người cùng nhìn.',
          'Cùng để ý một vật thú vị khác, chẳng hạn một con chim.',
        ],
        correctIndex: 2,
        explanation: 'Thực hành với vật khác giúp bé dùng cử chỉ chia sẻ trong nhiều tình huống.',
        source: { volume: 2, pages: '184' },
      },
    ],
  },
  {
    id: 'study-goi-nguoi-lon',
    group: 'communication',
    ages: ['2-4'],
    title: 'Gọi người lớn lại gần',
    goal: 'Dùng âm, lời hoặc cử chỉ để gọi người lớn.',
    illustration: greetingWave,
    video: demo,
    referenceCodes: ['BT08', 'CA02', 'CA33'],
    reading: {
      paragraphs: [
        'Bố và bé đang thổi bong bóng. Bố dừng lại, ở gần và chờ bé hướng về mình hoặc phát một tiếng để gọi. Nếu bé chưa thử, bố làm mẫu một âm đơn giản.',
        'Khi bé bật một tiếng có chủ ý, bố quay về phía bé, đáp “Bố đây” và thổi tiếp. Bố ghi nhận cả âm còn chưa rõ, rồi chờ lâu hơn một chút ở lượt sau để bé có cơ hội tự gọi.',
      ],
      sources: [
        { volume: 1, pages: '23–24' },
        { volume: 2, pages: '136' },
        { volume: 2, pages: '187–188' },
      ],
    },
    quiz: [
      {
        prompt: 'Bé phát một tiếng nhỏ để gọi bố trong lúc chơi. Bố nên đáp thế nào?',
        options: [
          'Chờ đến khi bé phát âm đúng cả một từ.',
          'Yêu cầu bé lặp lại thật to nhiều lần.',
          'Quay về phía bé, đáp lời và tiếp tục trò chơi.',
        ],
        correctIndex: 2,
        explanation: 'Đáp lại ngay giúp bé hiểu âm có chủ ý có thể thu hút sự chú ý.',
        source: { volume: 2, pages: '136' },
      },
      {
        prompt: 'Bé im lặng khi trò chơi vừa dừng. Bố có thể gợi ý ra sao?',
        options: [
          'Làm mẫu một âm ngắn rồi chờ bé thử.',
          'Đọc cả một câu dài cho bé lặp ngay.',
          'Tiếp tục trò chơi liên tục để bé không cần gọi.',
        ],
        correctIndex: 0,
        explanation: 'Âm ngắn dễ thử. Một nhịp chờ dành chỗ cho bé chủ động đáp.',
        source: { volume: 2, pages: '187' },
      },
    ],
  },
  {
    id: 'study-bao-nhu-cau',
    group: 'participation',
    ages: ['2-4', '4-6'],
    title: 'Báo nhu cầu khi đang khó chịu',
    goal: 'Dùng tín hiệu dễ hiểu để báo điều bé cần.',
    illustration: findToy,
    video: demo,
    referenceCodes: ['BT09', 'CA02', 'CA03', 'CA36'],
    reading: {
      paragraphs: [
        'Bé đang khó chịu khi tìm chiếc xe mình muốn. Mẹ quan sát và cho bé một cách dễ để báo điều cần, chẳng hạn chỉ về phía xe hoặc gật đầu khi mẹ đưa xe ra.',
        'Nếu bé dễ dùng tranh hơn, mẹ để thẻ hình xe trong tầm với để bé chọn và trao. Khi hiểu tín hiệu, mẹ đáp ứng ngay rồi giảm dần lời nhắc trong những lần tập sau.',
      ],
      sources: [
        { volume: 1, pages: '26–28' },
        { volume: 2, pages: '144–145' },
        { volume: 2, pages: '188' },
      ],
    },
    quiz: [
      {
        prompt: 'Khi chưa nói được, bé có thể làm gì để báo muốn chiếc xe?',
        options: [
          'Nói một câu đủ chủ ngữ và vị ngữ.',
          'Chỉ vào xe hoặc gật đầu khi thấy xe.',
          'Đọc tên tất cả những món đồ đang có.',
        ],
        correctIndex: 1,
        explanation: 'Một cử chỉ dễ làm như chỉ hoặc gật có thể truyền điều bé đang cần.',
        source: { volume: 2, pages: '188' },
      },
      {
        prompt: 'Bé tự đưa đúng thẻ hình xe. Mẹ nên đáp lại thế nào?',
        options: [
          'Nhận thẻ và đưa xe cho bé ngay.',
          'Cất thẻ rồi đòi bé nhắc lại một câu dài.',
          'Đợi đến lượt chơi sau mới đưa xe.',
        ],
        correctIndex: 0,
        explanation: 'Việc đáp ứng ngay cho bé thấy lựa chọn và trao thẻ có tác dụng giao tiếp.',
        source: { volume: 2, pages: '144' },
      },
    ],
  },
  {
    id: 'study-tu-choi-xin-nghi',
    group: 'participation',
    ages: ['6-8', 'over-8'],
    title: 'Từ chối hoặc xin nghỉ',
    goal: 'Dùng lời hoặc tín hiệu để từ chối và xin nghỉ.',
    illustration: calmConversation,
    video: demo,
    referenceCodes: ['BT18', 'BT27', 'BT36', 'CA16', 'CA41'],
    reading: {
      paragraphs: [
        'An mệt khi đang chơi nhưng vẫn nói “Con khỏe” như mọi lần. Người lớn hỏi chậm, cho An chọn giữa chơi tiếp và nghỉ. Khi cần, người lớn dùng tranh và làm mẫu “Con muốn nghỉ”. An nói hoặc chỉ tranh nghỉ, rồi được nghỉ.',
        'Lúc bé không muốn một món đồ, người lớn có thể làm mẫu một từ “Không”. Khi hiểu bé từ chối, người lớn cất món đồ đi để bé thấy lời mình được lắng nghe.',
      ],
      sources: [
        { volume: 1, pages: '76–79' },
        { volume: 2, pages: '194–195' },
      ],
    },
    quiz: [
      {
        prompt: 'An đã mệt và muốn dừng. Câu nào giúp An nói điều mình cần?',
        options: ['Con muốn nghỉ.', 'Con muốn chơi tiếp.', 'Con khỏe.'],
        correctIndex: 0,
        explanation: 'Câu “Con muốn nghỉ” diễn đạt đúng điều An cần khi đang mệt.',
        source: { volume: 1, pages: '76–78' },
      },
      {
        prompt: 'Bé nói “Không” khi được đưa một món đồ. Người lớn nên làm gì?',
        options: [
          'Giữ món đồ trước mặt cho đến khi bé chịu nhận.',
          'Cất món đồ đi và ghi nhận lời từ chối của bé.',
          'Yêu cầu bé giải thích bằng cả một câu trước.',
        ],
        correctIndex: 1,
        explanation: 'Cất món đồ đi cho bé thấy lời từ chối được hiểu và tôn trọng.',
        source: { volume: 2, pages: '194–195' },
      },
    ],
  },
  {
    id: 'study-tham-gia-lai',
    group: 'participation',
    ages: ['4-6', 'over-8'],
    title: 'Tham gia lại khi bài quá khó',
    goal: 'Quay lại với một lượt chơi vừa sức.',
    illustration: towerChild,
    video: demo,
    referenceCodes: ['BT15', 'CA29', 'CA41'],
    reading: {
      paragraphs: [
        'Bé thường chơi vui nhưng muốn dừng khi bị yêu cầu nói một câu dài. Bố ngừng nhắc lặp lại và mời bé trở lại bằng một lượt chơi quen. Bố nêu một mẫu ngắn vừa với khả năng của bé.',
        'Bé thử một tiếng hoặc một từ trong lúc lăn bóng. Bố ghi nhận nỗ lực và đưa bóng trở lại ngay. Khi bé đã thoải mái tham gia, bố mới thêm từng bước nhỏ.',
      ],
      sources: [
        { volume: 2, pages: '123–124' },
        { volume: 2, pages: '157–158' },
      ],
    },
    quiz: [
      {
        prompt:
          'Bé rời trò chơi khi được yêu cầu nói nhiều từ. Bố có thể mời bé tham gia lại bằng cách nào?',
        options: [
          'Lặp lại nguyên câu dài nhiều lần.',
          'Đổi ngay sang một trò khó hơn để bé chú ý.',
          'Mời bé thử một lượt chơi quen với một mẫu lời ngắn.',
        ],
        correctIndex: 2,
        explanation: 'Một lượt quen và vừa sức giúp bé có cơ hội tham gia trở lại mà bớt áp lực.',
        source: { volume: 2, pages: '123–124' },
      },
      {
        prompt: 'Bé thử nói một từ ngắn khi lăn bóng. Bố nên làm gì?',
        options: [
          'Ghi nhận nỗ lực và lăn bóng lại ngay.',
          'Đợi bé nói rõ toàn bộ câu rồi mới chơi tiếp.',
          'Tạm dừng trò chơi để chuyển sang hỏi thêm từ.',
        ],
        correctIndex: 0,
        explanation:
          'Phản hồi ngay trong trò chơi giúp bé thấy việc giao tiếp mang lại một lượt vui.',
        source: { volume: 2, pages: '157' },
      },
    ],
  },
  {
    id: 'study-quay-ve-phia-nguoi-goi',
    group: 'understanding',
    ages: ['2-4'],
    title: 'Quay về phía người gọi',
    goal: 'Quay đầu hoặc hướng chú ý khi nghe tên mình.',
    illustration: peekabooChild,
    video: demo,
    referenceCodes: ['BT06', 'CA10'],
    reading: {
      paragraphs: [
        'Mẹ ở gần bé và gọi tên một lần bằng giọng rõ, vừa phải. Mẹ dừng để bé có thời gian phản ứng. Bé quay đầu hoặc hướng về phía tiếng gọi, mẹ mỉm cười và đáp lại bằng một lượt chơi bé thích.',
        'Khi bé đã quen, người thân khác có thể thay phiên gọi. Gia đình thay đổi khoảng cách từ từ để bé có cơ hội nhận ra tên mình qua nhiều giọng.',
      ],
      sources: [
        { volume: 1, pages: '55–56' },
        { volume: 2, pages: '186' },
      ],
    },
    quiz: [
      {
        prompt: 'Khi tập quay về phía người gọi, mẹ nên bắt đầu thế nào?',
        options: [
          'Gọi dồn dập khi đứng ở xa.',
          'Gọi rõ từ gần rồi chờ bé phản ứng.',
          'Đổi tên gọi sau mỗi lần thử.',
        ],
        correctIndex: 1,
        explanation: 'Gọi rõ từ gần và để một nhịp chờ giúp bé có thời gian nhận ra tiếng gọi.',
        source: { volume: 2, pages: '186' },
      },
      {
        prompt: 'Bé quay về phía mẹ ngay sau khi nghe tên. Mẹ nên làm gì?',
        options: [
          'Đáp lại ngay bằng một nụ cười hoặc lượt chơi bé thích.',
          'Gọi lại từ xa trước khi đáp lại bé.',
          'Đợi hết trò chơi rồi mới ghi nhận.',
        ],
        correctIndex: 0,
        explanation: 'Phản hồi ngay giúp bé kết nối việc quay lại với một tương tác dễ chịu.',
        source: { volume: 1, pages: '56' },
      },
    ],
  },
  {
    id: 'study-lam-theo-mot-buoc',
    group: 'understanding',
    ages: ['2-4', '4-6'],
    title: 'Làm theo yêu cầu một bước',
    goal: 'Thực hiện một yêu cầu ngắn với đồ vật quen.',
    illustration: toyBall,
    video: demo,
    referenceCodes: ['BT10', 'BT20', 'BT30', 'CA09', 'CA12', 'CA24'],
    reading: {
      paragraphs: [
        'Bố đặt quả bóng quen cạnh bé và nói “Đưa bóng cho bố”. Bố dừng một nhịp để bé thử làm. Nếu bé chưa hiểu, bố chỉ vào bóng hoặc mở lòng bàn tay để gợi ý.',
        'Khi bé đưa bóng, bố ghi nhận. Những lần sau, bố giảm dấu tay và đổi sang một vật quen khác. Bé tập chắc từng yêu cầu một bước trước khi ghép hai việc lại.',
      ],
      sources: [
        { volume: 1, pages: '52–54' },
        { volume: 2, pages: '189' },
        { volume: 2, pages: '196' },
      ],
    },
    quiz: [
      {
        prompt: 'Yêu cầu nào thích hợp để bắt đầu bài một bước?',
        options: [
          'Lấy bóng, cất hộp rồi ngồi xuống.',
          'Dọn hết đồ chơi và lấy một cuốn sách.',
          'Đưa bóng cho bố.',
        ],
        correctIndex: 2,
        explanation: 'Đưa bóng là một hành động cụ thể với vật bé đã quen.',
        source: { volume: 2, pages: '189' },
      },
      {
        prompt: 'Bé chưa làm sau khi nghe yêu cầu một bước. Bố có thể hỗ trợ ra sao?',
        options: [
          'Chỉ hoặc mở tay để minh họa, rồi giảm gợi ý khi bé quen.',
          'Nói thêm một yêu cầu nữa cho đủ hai bước.',
          'Thay bằng một câu dài với nhiều chỉ dẫn.',
        ],
        correctIndex: 0,
        explanation:
          'Cử chỉ làm rõ việc cần làm. Giảm dần cử chỉ giúp bé đáp lại lời nói độc lập hơn.',
        source: { volume: 1, pages: '53' },
      },
    ],
  },
  {
    id: 'study-hieu-cau-hoi-do-vat',
    group: 'understanding',
    ages: ['4-6'],
    title: 'Hiểu câu hỏi về đồ vật',
    goal: 'Nhận ra và trả lời về đồ vật quen.',
    illustration: sortBall,
    video: demo,
    referenceCodes: ['BT11', 'BT29', 'CA11'],
    reading: {
      paragraphs: [
        'Mẹ giơ chiếc cốc quen và hỏi “Cái gì đây?”. Mẹ chờ bé nhìn hoặc thử trả lời. Nếu cần hỗ trợ, mẹ cho bé chọn giữa hai tranh quen rồi nói tên vật. Khi bé đã quen, mẹ chỉ giữ một tranh.',
        'Mẹ đưa quả bóng đỏ và hỏi lại. Bé nói “Bóng”. Mẹ nhắc lại và làm mẫu “Bóng đỏ” để bé thử thêm một từ.',
      ],
      sources: [
        { volume: 1, pages: '58–59' },
        { volume: 2, pages: '189–190' },
        { volume: 2, pages: '202' },
      ],
    },
    quiz: [
      {
        prompt: 'Bé chưa biết trả lời “Cái gì đây?”. Mẹ có thể hỗ trợ ra sao?',
        options: [
          'Đưa hai tranh quen để bé chọn rồi nói mẫu tên vật.',
          'Thay bằng một món đồ lạ bé chưa từng thấy.',
          'Hỏi liên tục nhiều câu khác nhau rồi yêu cầu bé đáp ngay.',
        ],
        correctIndex: 0,
        explanation: 'Hai tranh quen cho bé gợi ý để chọn trước khi tự nói tên đồ vật.',
        source: { volume: 1, pages: '58–59' },
      },
      {
        prompt: 'Khi bé đã gọi đúng tên quả bóng đỏ, mẹ có thể gợi câu trả lời dài thêm thế nào?',
        options: [
          'Yêu cầu kể một câu chuyện về quả bóng.',
          'Làm mẫu “Bóng đỏ” cho bé thử.',
          'Đổi ngay sang một chủ đề không liên quan.',
        ],
        correctIndex: 1,
        explanation: '“Bóng đỏ” giữ đúng tên đồ vật và thêm một chi tiết bé nhìn thấy.',
        source: { volume: 2, pages: '202' },
      },
    ],
  },
  {
    id: 'study-tu-don-len-cum',
    group: 'expression',
    ages: ['2-4', '4-6'],
    title: 'Từ đơn lên cụm để yêu cầu',
    goal: 'Thêm một từ để bé nói rõ lời xin.',
    illustration: greetingSay,
    video: demo,
    referenceCodes: ['BT11', 'BT21', 'BT31', 'CA13', 'CA27', 'CA34'],
    reading: {
      paragraphs: [
        'Bé thấy bánh và nói “Bánh”. Mẹ nhắc lại rồi thêm từ phù hợp với điều bé muốn làm: “Ăn bánh”. Mẹ chờ bé thử và đưa bánh để đáp lại lời xin.',
        'Ở tình huống khác, mẹ có thể làm mẫu “Uống nước” khi bé nói “Nước”. Mẹ giảm dần lời nhắc để bé có cơ hội tự ghép hai từ.',
      ],
      sources: [
        { volume: 1, pages: '67–68' },
        { volume: 2, pages: '137–138' },
        { volume: 2, pages: '196–197' },
      ],
    },
    quiz: [
      {
        prompt: 'Bé nói “Bánh” khi muốn ăn. Mẹ nên làm mẫu cụm từ nào trước?',
        options: ['Con muốn ăn thêm một miếng bánh nữa.', 'Màu vàng ở đằng kia.', 'Ăn bánh.'],
        correctIndex: 2,
        explanation: 'Cụm “Ăn bánh” thêm đúng một từ vào lời xin mà bé đã dùng.',
        source: { volume: 2, pages: '197' },
      },
      {
        prompt: 'Bé đã tự ghép được hai từ trong vài lượt. Mẹ có thể làm gì trong lượt sau?',
        options: [
          'Đợi bé tự thử trước khi nhắc mẫu.',
          'Nhắc đủ hai từ trước khi bé có cơ hội nói.',
          'Yêu cầu bé luôn chuyển ngay sang câu dài.',
        ],
        correctIndex: 0,
        explanation: 'Giảm lời nhắc dần cho bé cơ hội chủ động dùng cụm từ để yêu cầu.',
        source: { volume: 2, pages: '197' },
      },
    ],
  },
  {
    id: 'study-noi-am-qua-choi',
    group: 'expression',
    ages: ['4-6'],
    title: 'Nói âm rõ hơn qua chơi',
    goal: 'Thử bắt chước âm quen trong lúc chơi.',
    illustration: appMusic,
    video: demo,
    referenceCodes: ['BT04', 'CA14', 'CA25'],
    reading: {
      paragraphs: [
        'Bố đẩy chiếc xe đồ chơi và làm tiếng “Bíp bíp”. Bố nói chậm, dừng xe một lúc rồi để bé thử bắt chước âm.',
        'Nếu âm của bé chỉ gần giống, bố vẫn ghi nhận rồi đẩy xe tiếp. Bố lặp lại cùng âm trong các lượt ngắn để bé nghe và thử thêm.',
      ],
      sources: [
        { volume: 1, pages: '71' },
        { volume: 2, pages: '184–185' },
      ],
    },
    quiz: [
      {
        prompt: 'Khi bé thử một âm chưa thật giống tiếng xe, bố nên làm gì?',
        options: [
          'Dừng chơi cho tới khi bé nói giống hệt.',
          'Ghi nhận âm bé vừa thử và cho xe chạy tiếp.',
          'Đổi sang yêu cầu bé kể tên nhiều loại xe.',
        ],
        correctIndex: 1,
        explanation: 'Tiếp tục chơi ngay ghi nhận lần thử, kể cả khi âm mới gần giống.',
        source: { volume: 1, pages: '71' },
      },
      {
        prompt: 'Bố có thể tạo cơ hội bắt chước âm như thế nào?',
        options: [
          'Làm tiếng xe rồi dừng một nhịp để bé thử.',
          'Nói nhiều âm khác nhau liên tiếp mà không dừng.',
          'Yêu cầu bé nói lại khi chưa nghe âm mẫu.',
        ],
        correctIndex: 0,
        explanation: 'Một âm quen gắn với đồ chơi và một nhịp chờ giúp bé biết lúc nào có thể thử.',
        source: { volume: 2, pages: '184' },
      },
    ],
  },
  {
    id: 'study-ke-mot-viec',
    group: 'expression',
    ages: ['6-8'],
    title: 'Kể một việc vừa làm',
    goal: 'Dùng một hoặc hai câu kể việc vừa làm.',
    illustration: throwBall,
    video: demo,
    referenceCodes: ['BT32', 'BT35', 'CA15'],
    reading: {
      paragraphs: [
        'Vừa đá bóng xong, bé và bố cùng nhìn ảnh chụp lúc chơi. Bố hỏi “Con vừa làm gì?”. Bé nói “Đá bóng”. Bố nhắc lại trọn ý: “Con đá bóng”.',
        'Khi bé đã kể được việc chính, bố có thể hỏi “Con chơi với ai?” và thêm chi tiết “Con đá bóng với bố”. Những lần sau, bố dùng ít lời gợi hơn để bé tự kể.',
      ],
      sources: [
        { volume: 1, pages: '73–74' },
        { volume: 2, pages: '206–207' },
      ],
    },
    quiz: [
      {
        prompt: 'Vừa chơi xong, vật nào giúp bé nhớ để kể lại?',
        options: [
          'Ảnh của một trò bé chưa chơi.',
          'Một tờ giấy trắng không có gợi ý.',
          'Ảnh bé đang chơi bóng lúc nãy.',
        ],
        correctIndex: 2,
        explanation: 'Ảnh của việc vừa làm giúp bé nhớ lại hành động để nói về nó.',
        source: { volume: 1, pages: '74' },
      },
      {
        prompt: 'Bé kể “Con đá bóng”. Bố nên hỏi gì để bé thêm một chi tiết liên quan?',
        options: [
          'Con chơi với ai?',
          'Ngày mai con muốn ăn gì?',
          'Con kể mọi việc trong tuần được không?',
        ],
        correctIndex: 0,
        explanation: 'Hỏi về người cùng chơi giúp bé thêm đúng một chi tiết trong việc vừa kể.',
        source: { volume: 2, pages: '206' },
      },
    ],
  },
  {
    id: 'study-cho-luot',
    group: 'conversation',
    ages: ['4-6', '6-8'],
    title: 'Chờ lượt và nói qua lại',
    goal: 'Dừng, chờ và đáp lại trong lượt chơi chung.',
    illustration: turnChild,
    video: demo,
    referenceCodes: ['BT07', 'BT38', 'CA17', 'CA23', 'CA28'],
    reading: {
      paragraphs: [
        'Hai người lăn bóng qua lại. Bố làm một lượt rồi dừng và báo “Đến lượt con”. Khi bé lăn lại, bố để bé nhìn hoặc chỉ thẻ lượt nếu cần nhắc ai chơi tiếp.',
        'Khi bé đã quen chờ, hai người thử nói qua lại về trò chơi. Bố hỏi một câu ngắn, nghe bé trả lời rồi hỏi tiếp một ý về cùng trò chơi. Hai người bắt đầu với ít lượt và thêm dần.',
      ],
      sources: [
        { volume: 1, pages: '82–83' },
        { volume: 2, pages: '122' },
        { volume: 2, pages: '186–187' },
        { volume: 2, pages: '208–209' },
      ],
    },
    quiz: [
      {
        prompt: 'Bố vừa lăn bóng xong. Bố nên làm gì để báo đã đến lượt bé?',
        options: [
          'Tiếp tục lăn hết các lượt cho nhanh.',
          'Dừng lại, nói “Đến lượt con” và chờ.',
          'Đổi sang một trò mới ngay.',
        ],
        correctIndex: 1,
        explanation: 'Một tín hiệu rõ cùng khoảng chờ cho bé biết khi nào đến lượt mình.',
        source: { volume: 2, pages: '186–187' },
      },
      {
        prompt: 'Bé trả lời “Con chơi bóng”. Cách nào giúp hai người nói qua lại?',
        options: [
          'Hỏi “Con chơi bóng với ai?” rồi chờ bé trả lời.',
          'Đổi chủ đề ngay sang chuyện khác.',
          'Hỏi liên tiếp nhiều câu mà không chờ.',
        ],
        correctIndex: 0,
        explanation: 'Một câu hỏi nối tiếp cùng chủ đề cho bé một lượt đáp có ý nghĩa.',
        source: { volume: 2, pages: '208–209' },
      },
    ],
  },
  {
    id: 'study-mo-loi-chao-ket',
    group: 'conversation',
    ages: ['6-8'],
    title: 'Mở lời, giữ chủ đề và chào kết',
    cardTitle: 'Mở lời, giữ chủ đề, chào kết',
    goal: 'Bắt đầu, nối ý và chào khi kết thúc.',
    illustration: greetingWave,
    video: demo,
    referenceCodes: ['BT26', 'BT37', 'BT39', 'BT40', 'CA18', 'CA19', 'CA38'],
    reading: {
      paragraphs: [
        'Khi muốn tham gia trò chơi, bé có thể đến gần và hỏi “Bạn chơi gì vậy?”. Bé nghe bạn trả lời rồi nói hoặc hỏi tiếp về cùng hoạt động. Nếu bí ý, hai bạn có thể nhìn một bức tranh để nhớ đang nói về chuyện gì.',
        'Khi sắp rời trò chơi, bé có thể nói “Tạm biệt bạn”. Người lớn có thể đóng vai một người bạn và tập ngắn cả lúc gặp, lúc trò chuyện và lúc chào ra về.',
      ],
      sources: [
        { volume: 1, pages: '86–89' },
        { volume: 2, pages: '148–149' },
        { volume: 2, pages: '208–210' },
      ],
    },
    quiz: [
      {
        prompt: 'Bạn đang xếp hình. Cách nào vừa mở lời vừa giúp giữ chủ đề?',
        options: [
          'Hỏi “Bạn đang xếp gì?”, nghe câu trả lời rồi hỏi thêm về hình bạn xếp.',
          'Nói ngay về một trò khác mà chưa nghe bạn.',
          'Hỏi một câu rồi rời đi trước khi bạn đáp.',
        ],
        correctIndex: 0,
        explanation: 'Lời mở đầu dựa vào điều bạn đang làm. Câu hỏi nối ý cho bạn cơ hội tiếp tục.',
        source: { volume: 2, pages: '208–209' },
      },
      {
        prompt: 'Khi tới giờ rời trò chơi, bé có thể nói gì?',
        options: [
          'Bạn đang chơi gì?',
          'Tạm biệt bạn, mai gặp lại nhé.',
          'Cho tớ chơi thêm một lượt.',
        ],
        correctIndex: 1,
        explanation: 'Một lời chào ngắn báo cho bạn biết cuộc trò chuyện đã kết thúc.',
        source: { volume: 2, pages: '210' },
      },
    ],
  },
  {
    id: 'study-dung-loi-xin-nhieu-noi',
    group: 'everyday',
    ages: ['2-4', '4-6'],
    title: 'Dùng một lời xin ở nhiều nơi',
    goal: 'Dùng lời xin quen với người và nơi khác.',
    illustration: shoesStep1,
    video: demo,
    referenceCodes: ['BT21', 'BT31', 'CA30', 'CA31', 'CA43'],
    reading: {
      paragraphs: [
        'Bé đã biết nói “Mở cửa” với cô ở phòng học. Khi về nhà, bố cho bé cơ hội dùng đúng lời xin ấy trước lúc vào phòng. Bố chờ, gợi nhẹ nếu cần và mở cửa khi nhận ra lời xin.',
        'Ở lớp, một người khác có thể làm tương tự. Cụm từ vẫn quen, còn người nghe hoặc nơi sử dụng thay đổi từng chút. Khi bé bắt đầu tự xin, người lớn giảm lời nhắc.',
      ],
      sources: [
        { volume: 2, pages: '126–130' },
        { volume: 2, pages: '162–163' },
        { volume: 2, pages: '171' },
      ],
    },
    quiz: [
      {
        prompt: 'Bé nói “Mở cửa” ở lớp. Cách nào giúp bé dùng lời xin ấy ở nhà?',
        options: [
          'Chỉ luyện lại ở đúng căn phòng trong lớp.',
          'Thay bằng một câu hoàn toàn mới ở nhà.',
          'Tạo dịp mở cửa ở nhà để bé dùng đúng lời xin quen.',
        ],
        correctIndex: 2,
        explanation:
          'Giữ lời xin và đổi nơi dùng giúp bé nhận ra lời nói có tác dụng trong bối cảnh mới.',
        source: { volume: 2, pages: '171' },
      },
      {
        prompt: 'Bé nói gần đúng lời xin với bố ở nhà. Bố nên đáp thế nào?',
        options: [
          'Mở cửa và ghi nhận lời xin của bé.',
          'Chờ tới buổi học sau mới đáp lại.',
          'Đề nghị bé gọi cô đến để xin lại.',
        ],
        correctIndex: 0,
        explanation: 'Đáp lại ngay trong bối cảnh mới giúp bé thấy lời xin quen vẫn truyền được ý.',
        source: { volume: 2, pages: '127' },
      },
    ],
  },
  {
    id: 'study-noi-voi-ban-trong-nhom',
    group: 'everyday',
    ages: ['4-6', '6-8'],
    title: 'Nói với bạn trong hoạt động nhóm',
    goal: 'Nói một câu ngắn hoặc chơi một lượt với bạn.',
    illustration: ballRoll,
    video: demo,
    referenceCodes: ['BT37', 'BT38', 'CA32', 'CA45'],
    reading: {
      paragraphs: [
        'Cô chọn trò chuyền bóng quen với một hoặc hai bạn. Bé có thể nói một câu ngắn với bạn cạnh mình, chẳng hạn “Tớ chuyền bóng nhé”, rồi chuyền bóng và chờ bạn đáp lại.',
        'Khi cần, cô làm mẫu câu hoặc báo lượt. Khi các bạn đã bắt đầu gọi và chuyền cho nhau, cô dần giảm gợi ý để các bạn tự chơi và đáp lời.',
      ],
      sources: [
        { volume: 2, pages: '131–133' },
        { volume: 2, pages: '168–170' },
        { volume: 2, pages: '208–209' },
      ],
    },
    quiz: [
      {
        prompt: 'Cô nên bắt đầu thế nào để bé tập nói trực tiếp với bạn?',
        options: [
          'Yêu cầu bé kể một chuyện dài trước cả lớp.',
          'Chơi chuyền bóng với một hoặc hai bạn và làm mẫu một câu ngắn.',
          'Chỉ tập riêng với cô, không có lượt để bạn đáp.',
        ],
        correctIndex: 1,
        explanation:
          'Trò quen trong nhóm nhỏ có lượt rõ dành cho lời nói và phản hồi giữa các bạn.',
        source: { volume: 2, pages: '169' },
      },
      {
        prompt: 'Khi bé nói với bạn và bạn đáp lại bằng cách chuyền bóng, cô nên làm gì?',
        options: [
          'Nói thay bé ở mọi lượt sau.',
          'Dừng trò chơi để hỏi lại lời bé vừa nói.',
          'Để các bạn tiếp tục trò chơi và giảm dần lời nhắc.',
        ],
        correctIndex: 2,
        explanation:
          'Lượt chuyền của bạn là phản hồi tự nhiên. Giảm lời nhắc giúp hai bạn chủ động tương tác.',
        source: { volume: 2, pages: '132–133' },
      },
    ],
  },
];
