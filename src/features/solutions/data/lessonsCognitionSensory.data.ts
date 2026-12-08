import findToy from '@/assets/cards/find-toy.svg';
import mascotWithBall from '@/assets/cards/mascot-with-ball.svg';
import shoesPair from '@/assets/cards/shoes-step-2-pair.svg';
import sockBlueStripe from '@/assets/cards/sock-blue-stripe.svg';
import sortCar from '@/assets/cards/sort-car.svg';
import stickerPlace from '@/assets/cards/sticker-place.svg';
import tidyShelf from '@/assets/cards/tidy-shelf.svg';
import topicVisualCognition from '@/assets/cards/topic-visual-cognition.svg';
import towerChild from '@/assets/cards/tower-child.svg';
import washClean from '@/assets/cards/wash-clean.svg';
import domainFeedingGi from '@/assets/illustrations/domain-feeding-gi.jpg';
import domainRepetitive from '@/assets/illustrations/domain-repetitive.jpg';
import domainSensory from '@/assets/illustrations/domain-sensory.jpg';
import type { UnifiedLesson } from '../types/studyLesson.types';

export const LESSONS_COGNITION_SENSORY: UnifiedLesson[] = [
  {
    id: 'lesson-transition-prep',
    topicId: 'repetitive',
    primaryProblemId: 'repetitive',
    matchedProblemIds: ['repetitive'],
    title: 'Chuẩn bị khi đổi hoạt động',
    shortDescription: 'Báo trước bằng lịch ba thẻ và đồng hồ màu.',
    methodTag: 'TEACCH & Visual Timer',
    durationLabel: '5 phút chuyển việc',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: tidyShelf,
    simulationKey: 'transition-prep',
    sourceIds: ['sol-rep-1', 'sol-rep-2'],
    demo: {
      mode: 'simulation',
      title: 'Kết hợp lịch ba thẻ “Bây giờ – Tiếp theo – Đã xong” và đồng hồ màu 5p/1p',
      duration: '02:00',
      keyTakeaway:
        'Cho con nhìn trước lịch trình và đồng hồ thu hẹp giúp chuyển việc êm mà không giật đồ.',
      chapters: [
        { time: '00:00', label: 'Xếp dải lịch ba thẻ' },
        { time: '00:40', label: 'Nhắc vùng đệm 5 phút – 1 phút' },
        { time: '01:20', label: 'Thả thẻ vào hộp Đã xong' },
      ],
      subtitles: [
        'Đặt 3 thẻ theo chiều từ trái sang phải: Trước/Bây giờ → Tiếp theo → Đã xong.',
        'Đặt đồng hồ màu trong tầm mắt và nhắc dịu ở mốc 5 phút, 1 phút rồi đếm 3-2-1.',
        'Khi xong việc, để con tự tay thả thẻ vào hộp “Đã xong” rồi mới sang thẻ mới.',
      ],
    },
    reading: {
      goal: 'Giúp con dự đoán việc sắp diễn ra và chuyển hoạt động bình tĩnh không phản kháng.',
      understand: {
        summary: 'Trẻ xử lý hình ảnh và thời gian trực quan dễ hơn nhiều so với lời nhắc bất ngờ.',
        details: [
          'Ngắt ngang trò chơi đột ngột dễ khiến trẻ mất kiểm soát; vùng đệm 5 phút và 1 phút giúp não bộ chuẩn bị trước.',
          'Hai công cụ hỗ trợ tốt nhất là Lịch ba thẻ TEACCH (cho thứ tự việc) và Đồng hồ màu Visual Timer (cho thời lượng còn lại).',
        ],
      },
      practice: {
        startNow:
          'Đặt dải 3 thẻ ảnh thật hoặc đồng hồ màu ngay cạnh con trước khi bắt đầu giờ chơi.',
        steps: [
          'Chỉ vào thẻ đầu tiên và nói ngắn gọn: “Bây giờ: Xếp hình; Tiếp theo: Rửa tay”.',
          'Đặt đồng hồ màu trong tầm mắt với âm báo chuông dịu.',
          'Nhắc nhẹ ở mốc 5 phút và 1 phút, rồi cùng đếm ngược 3-2-1.',
          'Kết thúc việc cũ, mời con tự tay thả thẻ vào hộp “Đã xong” và khen ngay.',
        ],
        doList: [
          'Để con tự tay tháo thẻ bỏ hộp “Đã xong”',
          'Giữ thứ tự thẻ và vị trí bảng lịch cố định',
        ],
        dontList: [
          'Không giật ngang đồ chơi hoặc tắt thiết bị đột ngột khi chưa báo trước',
          'Không đổi lịch đột ngột mà không cùng con đổi thẻ',
        ],
        visualCards: [
          { title: 'Lịch ba thẻ', cue: 'Bây giờ → Tiếp theo → Xong' },
          { title: 'Còn 5 phút', cue: 'Đồng hồ màu báo trước' },
          { title: 'Hộp Đã xong', cue: 'Đóng việc cũ êm ái' },
        ],
      },
      examples: [
        {
          id: 'ex-rep-1-three-cards',
          title: 'Lịch ba thẻ TEACCH & Dọn đồ chơi',
          levelBadge: 'Ví dụ 1 · Lịch ba thẻ',
          objectsToPrepare: ['3 thẻ ảnh thật (Chơi, Dọn đồ, Nghỉ)', '1 hộp nhỏ dán chữ “Đã xong”'],
          summary: 'Xếp 3 thẻ từ trái sang phải, xong mỗi việc con tự bỏ thẻ vào hộp Đã xong.',
          steps: [
            'Chỉ thẻ đầu: “Bây giờ: Dọn đồ chơi”.',
            'Cùng con bỏ đồ vào hộp/kệ rồi thả thẻ vào hộp “Đã xong”.',
            'Chỉ thẻ tiếp theo: “Sau: Nghỉ ngơi”.',
          ],
          cueText: 'Bây giờ: Dọn đồ → Đã xong!',
          activityId: 'self-care-tidy-toys',
          activityLabel: 'Bắt đầu cùng con',
        },
        {
          id: 'ex-rep-2-visual-timer',
          title: 'Đồng hồ màu báo trước 5 phút / 1 phút',
          levelBadge: 'Ví dụ 2 · Đồng hồ màu',
          objectsToPrepare: ['Đồng hồ màu Visual Timer hoặc đồng hồ cát'],
          summary: 'Tạo vùng đệm thị giác và đếm ngược 3-2-1 để ngắt giờ chơi êm ái.',
          steps: [
            'Đặt đồng hồ trong tầm mắt trước khi chơi.',
            'Nhắc dịu ở mốc 5 phút: “Còn 5 phút nữa hết giờ”.',
            'Nhắc lại ở mốc 1 phút rồi cùng đếm 3-2-1 và khen khi con dừng đúng giờ.',
          ],
          cueText: 'Còn 5 phút... Còn 1 phút... 3-2-1!',
        },
      ],
      observations: {
        items: [
          'Con tự nhìn về đồng hồ màu hoặc thẻ lịch trình khi nghe nhắc mốc 5 phút.',
          'Mức độ phản kháng hoặc khóc khi dừng trò chơi giảm dần qua từng ngày.',
        ],
      },
      sources: [
        {
          document: 'Tài liệu cấu trúc TEACCH & Visual Timer nội bộ',
          location: 'Mục Lịch trình trực quan TEACCH & Vùng đệm chuyển tiếp 5p/1p',
          note: 'Tổng hợp từ dữ liệu hướng dẫn can thiệp hành vi lặp lại và chuyển tiếp.',
        },
      ],
    },
    quiz: [
      {
        question: 'Vai trò của chiếc hộp “Đã xong” ở cuối dải lịch ba thẻ TEACCH là gì?',
        options: [
          'Để con tự tháo thẻ vừa xong thả vào, nhận biết rõ việc cũ đã kết thúc.',
          'Để cất giấu đồ chơi bị hỏng.',
          'Để thay thế hoàn toàn đồng hồ trong nhà.',
        ],
        correctIndex: 0,
        explanation: 'Thao tác tự thả thẻ vào hộp giúp con đóng lại hoạt động cũ một cách rõ ràng.',
      },
      {
        question: 'Khi dùng đồng hồ màu, bố mẹ nên đặt đồng hồ ở đâu và báo trước vào lúc nào?',
        options: [
          'Cất trong túi xách và nhắc bất ngờ khi hết giờ.',
          'Đặt trong tầm mắt con, nhắc dịu ở mốc 5 phút và 1 phút rồi đếm 3-2-1.',
          'Giật đồ chơi ngay khi chuông kêu mà không báo trước.',
        ],
        correctIndex: 1,
        explanation: 'Hai vùng đệm 5p và 1p giúp con chuẩn bị tâm lý chuyển tiếp êm ái.',
      },
      {
        question: 'Nếu buộc phải thay đổi lịch trình trong ngày, bố mẹ nên làm gì?',
        options: [
          'Cứ thay đổi bất ngờ không cần nói.',
          'Báo trước bằng cách cùng con đổi thẻ trên dải lịch trực quan.',
          'Quát con phải nghe theo ngay.',
        ],
        correctIndex: 1,
        explanation: 'Thay thẻ trực quan cùng con giữ được sự dự đoán và giảm lo âu đột ngột.',
      },
    ],
  },
  {
    id: 'lesson-expand-play',
    topicId: 'repetitive',
    primaryProblemId: 'repetitive',
    matchedProblemIds: ['repetitive'],
    title: 'Mở rộng cách chơi',
    shortDescription: 'Chơi song song theo con rồi thêm một biến thể nhỏ.',
    methodTag: 'Join & Expand (ABA-NET)',
    durationLabel: '10–15 phút/ngày',
    ages: ['2-4', '4-6', '6-8'],
    illustration: towerChild,
    simulationKey: 'expand-play',
    sourceIds: ['sol-rep-3'],
    demo: {
      mode: 'simulation',
      title: 'Ngồi xếp xe song song rồi thêm đường hầm luân phiên (Join & Expand)',
      duration: '02:05',
      keyTakeaway:
        'Không phá hàng đồ chơi con xếp; hãy đồng điệu 1–2 phút trước rồi thêm 1 chi tiết nhỏ.',
      chapters: [
        { time: '00:00', label: 'Xếp song song cùng con' },
        { time: '00:45', label: 'Thêm 1 biến thể nhỏ' },
        { time: '01:30', label: 'Chờ con đón nhận & luân phiên' },
      ],
      subtitles: [
        'Ngồi bên cạnh và bắt chước đúng cách con đang xếp xe hoặc xếp khối gỗ.',
        'Sau 1–2 phút đồng điệu, thêm một đường hầm giấy nhỏ hoặc 1 khối lên tháp.',
        'Chờ con quan sát và mời con đẩy xe qua hầm hoặc đặt khối tiếp theo.',
      ],
    },
    reading: {
      goal: 'Giúp con mở rộng trò chơi lặp lại thành tương tác linh hoạt mà vẫn thấy an toàn.',
      understand: {
        summary: 'Sở thích lặp lại của con là cây cầu để người lớn bước vào thế giới của con.',
        details: [
          'Nếu người lớn giật bỏ hoặc phá hàng xe con vừa xếp, con sẽ mất an toàn và đóng cửa tương tác.',
          'Kỹ thuật Join & Expand bắt đầu bằng đồng điệu 100%, rồi mới thêm đúng 1 biến thể nhẹ nhàng.',
        ],
      },
      practice: {
        startNow:
          'Ngồi cạnh con với 1–2 món đồ giống món con đang chơi (xe, khối gỗ) và bắt chước cách con chơi.',
        steps: [
          'Chơi song song 1–2 phút theo đúng nhịp của con để tạo cảm giác an toàn.',
          'Thêm một biến thể nhỏ (đặt hộp giấy làm đường hầm cho xe chạy, hoặc xếp thêm tầng tháp).',
          'Chờ con chấp nhận và mời con chơi luân phiên cùng mình thật chậm.',
        ],
        doList: [
          'Tôn trọng sở thích của con làm cầu nối tương tác',
          'Thêm biến thể chậm rãi, mỗi lần chỉ 1 thay đổi nhỏ',
        ],
        dontList: [
          'Không phá hàng đồ chơi con vừa xếp hoặc kéo giật đồ ra khỏi tay con',
          'Không áp đặt cùng lúc nhiều luật chơi mới',
        ],
        visualCards: [
          { title: 'Chơi cùng con', cue: 'Đồng điệu 1–2 phút đầu' },
          { title: 'Thêm 1 chi tiết', cue: 'Đường hầm / xếp tháp' },
        ],
      },
      examples: [
        {
          id: 'ex-rep-3-join-expand',
          title: 'Xếp tháp & Mở rộng trò chơi luân phiên (Join & Expand)',
          levelBadge: 'Hoạt động tương tác',
          objectsToPrepare: ['Khối gỗ xếp tháp hoặc xe đồ chơi + hộp giấy làm hầm'],
          summary: 'Chơi song song với khối xếp/xe rồi mở rộng thành trò luân phiên cùng bố mẹ.',
          steps: [
            'Ngồi cạnh xếp giống con 1–2 phút.',
            'Thêm một khối mới hoặc chiếc cầu/đường hầm nhỏ và mời con luân phiên.',
          ],
          cueText: 'Tới lượt con đặt khối nhé!',
          activityId: 'social-build-block',
          activityLabel: 'Bắt đầu cùng con',
        },
      ],
      observations: {
        items: [
          'Con cho phép bố mẹ ngồi chơi cùng bên cạnh mà không đẩy ra.',
          'Con thử nhìn hoặc bắt chước biến thể nhỏ mới thêm vào trò chơi.',
        ],
      },
      sources: [
        {
          document: 'Tài liệu hướng dẫn Join & Expand (ABA-NET)',
          location: 'Mục Mở rộng trò chơi từ hành vi lặp lại',
          note: 'Kỹ thuật tham gia đồng điệu và mở rộng 1 biến thể nhỏ.',
        },
      ],
    },
    quiz: [
      {
        question: 'Bước đầu tiên của kỹ thuật Join & Expand khi con đang xếp xe thành hàng là gì?',
        options: [
          'Phá hàng xe để dạy con chơi trò khác.',
          'Ngồi cạnh xếp song song đồng điệu với con 1–2 phút.',
          'Giấu hết xe đi.',
        ],
        correctIndex: 1,
        explanation: 'Đồng điệu trước tạo cảm giác an toàn để con mở lòng đón nhận biến thể mới.',
      },
      {
        question: 'Biến thể nào phù hợp nhất khi con đang xếp hàng xe ô tô?',
        options: [
          'Đặt thêm một hộp giấy làm đường hầm cho xe chạy qua luân phiên.',
          'Chuyển sang học bảng chữ cái 20 phút.',
          'Đặt thêm 5 luật chơi phức tạp cùng lúc.',
        ],
        correctIndex: 0,
        explanation: 'Đường hầm giữ nguyên món đồ yêu thích và mở thêm tương tác nhẹ nhàng.',
      },
      {
        question: 'Điều gì tuyệt đối nên tránh khi tham gia trò chơi của con?',
        options: [
          'Khen ngắn gọn khi con chơi cùng.',
          'Phá hàng đồ chơi con vừa xếp.',
          'Chờ nhịp phản hồi của con.',
        ],
        correctIndex: 1,
        explanation: 'Phá hàng đồ chơi gây căng thẳng và làm con né tránh chơi chung.',
      },
    ],
  },
  {
    id: 'lesson-recognize-match-pairs',
    topicId: 'visual-cognition',
    primaryProblemId: 'repetitive',
    matchedProblemIds: ['repetitive'],
    title: 'Nhận biết và ghép đôi',
    shortDescription: 'Luyện quan sát và ghép đôi tất, thẻ hình, đồ vật quen.',
    methodTag: 'Nhận thức trực quan',
    durationLabel: '10 phút/ngày',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: topicVisualCognition,
    simulationKey: 'match-pairs',
    sourceIds: ['sol-cog-socks'],
    demo: {
      mode: 'simulation',
      title: 'Bày 1 chiếc tất mẫu trong giỏ và 2 lựa chọn khác biệt rõ bên dưới',
      duration: '01:55',
      keyTakeaway:
        'Giữ nguyên mẫu nếu con chọn nhầm lần đầu để con tự đối chiếu lại và thành công ngay.',
      chapters: [
        { time: '00:00', label: 'Đặt 1 mẫu rõ nét trên nền đơn giản' },
        { time: '00:45', label: 'Đưa 2 lựa chọn tương phản họa tiết' },
        { time: '01:25', label: 'Ghép thành đôi & mở rộng đồ thật' },
      ],
      subtitles: [
        'Chọn 2 đôi tất khác họa tiết rõ rệt (tất sọc xanh và tất chấm vàng) trên mặt bàn đơn giản.',
        'Đặt 1 chiếc tất mẫu trong giỏ và 2 lựa chọn bên dưới, hỏi ngắn “Con tìm chiếc giống mẫu nhé”.',
        'Nếu con chọn nhầm, giữ nguyên mẫu để con nhìn lại; khen ngay khi ghép thành đôi.',
      ],
    },
    reading: {
      goal: 'Giúp con quan sát đặc điểm màu sắc, hình dạng, họa tiết để ghép đúng hai vật giống nhau.',
      understand: {
        summary:
          'Kỹ năng ghép đôi trực quan là nền tảng để con phân loại đồ dùng và nhận diện thẻ hình.',
        details: [
          'Bắt đầu từ vật thật có họa tiết tương phản rõ trên nền bàn đơn giản giúp mắt trẻ không bị nhiễu thị giác.',
          'Đổi vị trí trái/phải của các lựa chọn giữa các lượt giúp kiểm tra con thực sự nhìn mẫu chứ không bấm theo vị trí quen.',
        ],
      },
      practice: {
        startNow:
          'Chuẩn bị 2 đôi tất khác họa tiết rõ (sọc xanh, chấm vàng) hoặc 2 cặp thẻ hình quen trên mặt bàn trống.',
        steps: [
          'Đặt 1 chiếc tất (hoặc 1 thẻ) làm mẫu ở vị trí dễ nhìn trong giỏ nhỏ.',
          'Đặt 2 lựa chọn khác biệt rõ ràng bên dưới cùng kích thước và hướng đặt.',
          'Mời con tìm chiếc giống mẫu; nếu nhầm, giữ nguyên mẫu và khích lệ con nhìn lại.',
          'Khen ngay khi con ghép thành đôi và đổi vị trí trái/phải ở lượt tiếp theo.',
        ],
        doList: [
          'Dùng đồ vật cùng kích thước, đặt trên nền trơn ít chi tiết nhiễu',
          'Cho con thử lại nhẹ nhàng trong cùng lượt khi chọn nhầm',
        ],
        dontList: [
          'Không bày quá nhiều mẫu giống nhau gần như y hệt lúc mới tập',
          'Không vội đổi mẫu khác ngay khi con chọn sai lần đầu',
        ],
        visualCards: [
          { title: 'Tất sọc xanh', cue: 'Nhìn sọc ngang rõ' },
          { title: 'Tất chấm vàng', cue: 'Nhìn chấm tròn vàng' },
          { title: 'Ghép thành đôi', cue: 'Đặt 2 chiếc cạnh nhau' },
        ],
      },
      examples: [
        {
          id: 'ex-match-socks',
          title: 'Ghép đôi tất giống nhau',
          levelBadge: 'Hoạt động chơi được',
          objectsToPrepare: [
            '2 đôi tất dễ phân biệt (tất sọc xanh & tất chấm vàng)',
            '1 chiếc giỏ nhỏ đựng chiếc tất mẫu',
          ],
          summary:
            'Con tìm chiếc tất có cùng màu sắc và họa tiết với chiếc tất mẫu (trên màn hình hoặc tất thật ở nhà).',
          steps: [
            'Đặt chiếc tất mẫu trong giỏ ở đầu bàn.',
            'Mời con chọn 1 trong 2 chiếc bên dưới hoặc ghép bằng tất thật ở nhà.',
            'Khi con chọn đúng, đặt 2 chiếc cạnh nhau thành đôi và khen ngợi.',
          ],
          cueText: 'Con tìm chiếc giống mẫu nhé!',
          image: sockBlueStripe,
          imageAlt: 'Chiếc tất sọc xanh minh họa bài ghép đôi',
          activityId: 'cog-match-socks',
          activityLabel: 'Bắt đầu cùng con',
        },
        {
          id: 'ex-match-cards',
          title: 'Ghép thẻ hình giống nhau',
          levelBadge: 'Ví dụ mở rộng · Thẻ hình',
          objectsToPrepare: ['2 cặp thẻ tranh đơn giản (ví dụ: 2 thẻ bóng, 2 thẻ xe)'],
          summary: 'Đặt 1 thẻ tranh làm mẫu, con tìm thẻ tranh giống hệt giữa 2–3 lựa chọn.',
          steps: [
            'Đặt thẻ hình quả bóng phía trên, bày thẻ quả bóng và chiếc xe ở dưới.',
            'Mời con đặt thẻ giống hệt lên hoặc cạnh thẻ mẫu rồi gọi tên “Bóng!”.',
          ],
          cueText: 'Bóng giống bóng nè!',
        },
        {
          id: 'ex-match-objects',
          title: 'Ghép đồ vật quen thuộc trong nhà',
          levelBadge: 'Ví dụ mở rộng · Đồ thật',
          objectsToPrepare: ['2 chiếc thìa giống nhau, 2 chiếc cốc giống nhau'],
          summary: 'Ứng dụng kỹ năng ghép đôi khi dọn bát đĩa hoặc sắp xếp giày dép.',
          steps: [
            'Đưa con 1 chiếc thìa và đặt trên bàn 1 chiếc thìa + 1 chiếc cốc.',
            'Mời con đặt 2 chiếc giống nhau vào cùng khay để tạo thói quen phân loại.',
          ],
          cueText: 'Thìa đi với thìa!',
        },
      ],
      observations: {
        items: [
          'Con tự nhìn đối chiếu chiếc mẫu trước khi chọn mà không chỉ bấm đại một bên.',
          'Con ghép đúng kể cả khi đổi vị trí trái/phải của hai đáp án.',
          'Con chuyển được từ ghép trên màn hình sang ghép tất thật hoặc thìa/dép thật ở nhà.',
        ],
      },
      sources: [
        {
          document: 'Thiết kế hoạt động Nhận thức nhóm 2 & Dữ liệu học liệu Góc Học Tập',
          location: 'Mục Nhận biết và ghép đôi (sol-cog-socks / cog-match-socks)',
          note: 'Chuẩn hóa từ hoạt động Tìm chiếc tất giống nhau và quy trình ghép đôi trực quan.',
        },
      ],
    },
    quiz: [
      {
        question: 'Cách bày dụng cụ hợp lý nhất khi dạy ghép đôi tất cho người mới bắt đầu là gì?',
        options: [
          'Bày 10 chiếc tất nhiều họa tiết giống nhau trên thảm hoa.',
          'Đặt 1 chiếc mẫu rõ họa tiết trong giỏ và 2 lựa chọn khác biệt rõ bên dưới trên nền đơn giản.',
          'Dùng 2 chiếc tất khác hẳn kích thước để con đoán.',
        ],
        correctIndex: 1,
        explanation:
          'Hai lựa chọn tương phản rõ trên nền đơn giản giúp mắt trẻ tập trung nhận diện đúng.',
      },
      {
        question: 'Nếu con chọn nhầm chiếc tất ở lần đầu tiên, bố mẹ nên làm gì?',
        options: [
          'Giữ nguyên chiếc mẫu, khích lệ con nhìn lại để thử tiếp trong cùng lượt.',
          'Vội đổi ngay chiếc mẫu khác.',
          'Tắt trò chơi ngay lập tức.',
        ],
        correctIndex: 0,
        explanation: 'Giữ nguyên mẫu giúp con có cơ hội tự đối chiếu và đạt thành công trong lượt.',
      },
      {
        question: 'Vì sao nên thỉnh thoảng đổi vị trí trái/phải của các lựa chọn?',
        options: [
          'Để chắc chắn con thật sự nhìn mẫu so sánh chứ không chọn theo vị trí cố định.',
          'Để làm con rối mắt hơn.',
          'Để rút ngắn thời gian chuẩn bị.',
        ],
        correctIndex: 0,
        explanation: 'Đổi vị trí giúp xác nhận kỹ năng nhận biết trực quan thực sự của con.',
      },
    ],
  },
  {
    id: 'lesson-notice-sensory-overload',
    topicId: 'sensory',
    primaryProblemId: 'sensory',
    matchedProblemIds: ['sensory'],
    title: 'Nhận biết quá tải giác quan',
    shortDescription: 'Tạo góc yên tĩnh giảm ồn sáng và thẻ xin nghỉ.',
    methodTag: 'OT / Sensory Safe',
    durationLabel: 'Khi quá tải',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: domainSensory,
    simulationKey: 'sensory-overload',
    sourceIds: ['sol-sen-1'],
    demo: {
      mode: 'simulation',
      title: 'Bố trí Góc yên tĩnh 1m² với gối êm, ánh sáng dịu và tai nghe chống ồn',
      duration: '02:00',
      keyTakeaway:
        'Góc yên tĩnh là nơi trú ẩn an toàn để con nạp lại năng lượng, tuyệt đối không phải góc phạt.',
      chapters: [
        { time: '00:00', label: 'Nhận dấu hiệu con quá tải ồn/sáng' },
        { time: '00:45', label: 'Thiết lập góc 1m² dịu mắt' },
        { time: '01:25', label: 'Dùng thẻ “Con muốn nghỉ”' },
      ],
      subtitles: [
        'Khi thấy con bịt tai, nheo mắt vì đèn chói hoặc khó chịu mác áo, hãy giảm ồn sáng ngay.',
        'Bố trí nệm nhỏ, gối ôm và tai nghe chống ồn ở góc yên tĩnh trong nhà.',
        'Đặt thẻ “Ồn quá / Con muốn nghỉ” trong tầm tay để con tự chọn nghỉ ngơi trước khi bùng nổ.',
      ],
    },
    reading: {
      goal: 'Giúp bố mẹ nhận sớm dấu hiệu con quá tải âm thanh, ánh sáng, xúc giác và tạo nơi trú ẩn an toàn.',
      understand: {
        summary:
          'Quá tải giác quan khiến hệ thần kinh bị choáng ngợp như đứng cạnh tiếng còi lớn liên tục.',
        details: [
          'Bịt tai, nheo mắt, gãi cổ vì mác vải cứng hay né chỗ đông người là tín hiệu quá tải, không phải bướng bỉnh.',
          'Góc yên tĩnh chỉ hiệu quả khi con được tự nguyện vào nghỉ chứ không bao giờ bị ép vào để chịu phạt.',
        ],
      },
      practice: {
        startNow:
          'Chọn một góc ít người qua lại trong nhà, đặt 1 tấm nệm nhỏ, gối mềm và cắt bỏ mác vải cứng trên áo con.',
        steps: [
          'Bố trí góc 1m² với ánh sáng dịu (tắt đèn trắng chói) và ít tiếng ồn.',
          'Chuẩn bị sẵn chụp tai chống ồn và 1–2 món đồ chơi bóp tay mềm.',
          'Đặt thẻ “Con muốn nghỉ” hoặc “Ồn quá” ở vị trí dễ lấy để con chủ động báo.',
          'Khi con dùng thẻ hoặc vào góc nghỉ, tôn trọng thời gian con tự điều hòa.',
        ],
        doList: [
          'Để con tự quyết định thời gian ngồi nghỉ ở góc yên tĩnh',
          'Cắt bỏ mác vải cứng gây ngứa rát trên quần áo con',
        ],
        dontList: [
          'Không biến góc yên tĩnh thành nơi úp mặt hay phạt lỗi',
          'Không ép con chịu đựng tiếng ồn kéo dài ở nơi đông người mà không có bảo vệ tai',
        ],
        safetyAlert:
          'Luôn dùng góc yên tĩnh như nơi an toàn tự nguyện; không khóa cửa hoặc giữ ép con bên trong.',
        visualCards: [
          { title: 'Ồn quá!', cue: 'Đeo tai nghe chống ồn' },
          { title: 'Góc yên tĩnh', cue: 'Nạp năng lượng 5 phút' },
        ],
      },
      examples: [
        {
          id: 'ex-sen-1-calm-corner',
          title: 'Thực hành chọn cách nghỉ tại Góc yên tĩnh',
          levelBadge: 'Hoạt động tương tác',
          objectsToPrepare: ['Nệm/gối mềm', 'Chụp tai chống ồn', 'Thẻ “Con muốn nghỉ”'],
          summary: 'Con chọn vào góc yên tĩnh, đeo tai nghe hoặc ôm gối khi cảm thấy ồn và mệt.',
          steps: [
            'Giới thiệu 3 lựa chọn nghỉ lúc con đang thoải mái.',
            'Khi có dấu hiệu quá tải, mời con chọn 1 cách nghỉ phù hợp.',
          ],
          cueText: 'Con chọn góc yên tĩnh!',
          activityId: 'sensory-rest-choice',
          activityLabel: 'Bắt đầu cùng con',
        },
      ],
      observations: {
        items: [
          'Con biết bịt tai hoặc chỉ thẻ “Con muốn nghỉ” trước khi khóc lớn.',
          'Nhịp thở và nét mặt con giãn ra sau 3–5 phút ở góc dịu sáng.',
        ],
      },
      sources: [
        {
          document: 'Tài liệu can thiệp Giác quan OT / Sensory Safe nội bộ',
          location: 'Mục Thiết lập Góc yên tĩnh (Calm Corner) & Giảm tải giác quan',
          note: 'Tổng hợp chuẩn hóa theo nguyên tắc tự điều hòa tự nguyện an toàn.',
        },
      ],
    },
    quiz: [
      {
        question: 'Nguyên tắc quan trọng nhất khi sử dụng Góc yên tĩnh (Calm Corner) là gì?',
        options: [
          'Là nơi trú ẩn tự nguyện giúp con hạ nhiệt và nạp lại năng lượng, tuyệt đối không phải góc phạt.',
          'Là góc để phạt con đứng úp mặt mỗi khi làm sai.',
          'Đặt ngay giữa phòng khách ồn ào bật tivi lớn.',
        ],
        correctIndex: 0,
        explanation:
          'Góc yên tĩnh phải gắn với cảm giác an toàn và tự nguyện thì con mới chịu sử dụng.',
      },
      {
        question: 'Dấu hiệu nào cho thấy con có thể đang bị quá tải giác quan?',
        options: [
          'Bịt tai vì tiếng ồn, nheo mắt tránh đèn sáng, bứt rứt kéo mác áo.',
          'Ngồi chơi xếp hình bình tĩnh.',
          'Cười đùa thoải mái với bạn.',
        ],
        correctIndex: 0,
        explanation: 'Nhận diện sớm tín hiệu bịt tai hoặc khó chịu giúp bố mẹ hạ tải kịp lúc.',
      },
      {
        question: 'Vật dụng nào nên chuẩn bị sẵn để hỗ trợ con khi đi qua nơi ồn ào?',
        options: [
          'Tai nghe/chụp tai chống ồn êm dịu và thẻ “Con muốn nghỉ”.',
          'Mở nhạc thật to trên loa điện thoại.',
          'Bắt con đứng yên không được bịt tai.',
        ],
        correctIndex: 0,
        explanation:
          'Giảm âm thanh đầu vào trực tiếp và cho phép xin nghỉ giúp phòng ngừa bùng nổ.',
      },
    ],
  },
  {
    id: 'lesson-choose-regulation-activity',
    topicId: 'sensory',
    primaryProblemId: 'sensory',
    matchedProblemIds: ['sensory', 'loud-force'],
    title: 'Chọn hoạt động điều hòa',
    shortDescription: 'Nạp cảm giác bản thể an toàn qua đẩy tường, bóp bóng.',
    methodTag: 'Sensory Diet & Heavy Work',
    durationLabel: '10 phút × 1–2 lần/ngày',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: findToy,
    simulationKey: 'regulation-activity',
    sourceIds: ['sol-sen-2', 'sol-loud-1'],
    demo: {
      mode: 'simulation',
      title: 'Thực đơn giác quan & Heavy Work: Đẩy tường 10s, bóp bóng mềm, nhào nặn',
      duration: '02:05',
      keyTakeaway:
        'Bài tập khớp–cơ vừa sức trước giờ học giúp con tự điều hòa lực và giảm nhu cầu hét hay va đập.',
      chapters: [
        { time: '00:00', label: 'Đẩy tường 10 giây (Wall push-ups)' },
        { time: '00:45', label: 'Bóp bóng & nhào đất nặn cứng' },
        { time: '01:25', label: 'Tôn trọng nhịp thoải mái của con' },
      ],
      subtitles: [
        'Mời con đứng đẩy hai tay vào tường 10 giây như trò chơi “đẩy tường” nếu con hợp tác.',
        'Cho con bóp bóng mềm, nhào đất nặn cứng hoặc đẩy/xách đồ nhẹ vừa sức 10–15 phút trước giờ học.',
        'Luôn quan sát nét mặt dễ chịu của con; dừng ngay nếu con lùi lại hoặc từ chối.',
      ],
    },
    reading: {
      goal: 'Cung cấp hoạt động điều hòa giác quan và nạp bản thể (Heavy Work) an toàn theo nhu cầu con.',
      understand: {
        summary:
          'Hệ cảm giác bản thể (khớp – cơ) nhận phản hồi yếu khiến trẻ hay lao va đập, ôm siết hoặc hét to để tự nạp tín hiệu.',
        details: [
          'Theo tài liệu nghiên cứu (Mục 3), cho trẻ thực hiện Heavy Work 10–15 phút trước giờ học hoặc khi đến nơi cần yên tĩnh giúp cơ thể êm dịu hơn.',
          'Hoạt động phải dựa trên sự hợp tác tự nguyện của con; không ép buộc hay giữ chặt.',
        ],
      },
      practice: {
        startNow:
          'Dành 10 phút trước giờ học hoặc trước khi ra ngoài cùng con thực hiện 1–2 trò đẩy tường, bóp bóng.',
        steps: [
          'Mời con đứng đẩy hai tay vào tường 10 giây như trò chơi vui.',
          'Cho con nhào đất nặn cứng, bóp bóng mềm hoặc đẩy xe/xách túi nhẹ vừa sức.',
          'Chuẩn bị thêm đồ nhai giòn an toàn (cà rốt, táo, bánh quy giòn) hoặc vòng nhai trị liệu nếu con hay tìm cảm giác vùng miệng.',
          'Dừng ngay và chuyển sang nghỉ ngơi nếu con tỏ ra khó chịu hoặc lùi lại.',
        ],
        doList: [
          'Duy trì đều 10–15 phút trước lúc con cần ngồi yên tĩnh',
          'Loại trừ viêm tai giữa ứ dịch nếu con thường xuyên hét to át tiếng',
        ],
        dontList: [
          'Không ép lực mạnh hay giữ chặt người con khi con lùi lại',
          'Không quát mắng khiến con căng thẳng và càng mất kiểm soát lực',
        ],
        safetyAlert:
          'Luôn chọn vận động vừa sức và tự nguyện; tuyệt đối không bó ép hoặc giữ chặt cơ thể.',
        visualCards: [
          { title: 'Đẩy tường 10s', cue: 'Nạp lực khớp–cơ êm' },
          { title: 'Bóp bóng / Đất nặn', cue: 'Thư giãn bàn tay' },
          { title: 'Đồ nhai giòn', cue: 'Cà rốt, táo an toàn' },
        ],
      },
      examples: [
        {
          id: 'ex-sen-2-wall-squeeze',
          title: 'Đẩy tường, bóp bóng và chọn cách thư giãn',
          levelBadge: 'Hoạt động tương tác',
          objectsToPrepare: ['Bóng bóp tay mềm hoặc gối ôm êm'],
          summary: 'Con tự chọn hoạt động giúp mình thấy dễ chịu và dừng khi thoải mái.',
          steps: [
            'Đẩy tường nhẹ 10 giây cùng bố mẹ nếu con vui vẻ tham gia.',
            'Chọn ôm gối mềm hoặc bóp bóng êm để điều hòa nhịp thở.',
          ],
          activityId: 'sensory-rest-choice',
          activityLabel: 'Bắt đầu cùng con',
        },
        {
          id: 'ex-loud-1-heavy-work',
          title: 'Chuỗi Heavy Work 10–15 phút trước giờ học',
          levelBadge: 'Điều hòa bản thể',
          objectsToPrepare: ['Đất nặn cứng', 'Túi nhẹ vừa sức', 'Cà rốt/táo giòn'],
          summary: 'Giúp trẻ tìm cảm giác bản thể giảm nhu cầu hét to hoặc xô đẩy mạnh tay.',
          steps: [
            'Cho con xách túi nhẹ vừa sức hoặc đẩy tường 10 giây.',
            'Nhào đất nặn cứng hoặc nhai đồ giòn an toàn trước giờ vào bàn học.',
          ],
        },
      ],
      observations: {
        items: [
          'Sau 10 phút Heavy Work, con ngồi học hoặc đi siêu thị bình tĩnh hơn.',
          'Con thích loại vận động nào nhất (đẩy tường, bóp bóng hay nhào đất nặn).',
        ],
        redFlags: [
          'Nếu trẻ đột ngột hét to kèm dụi tai, sốt hoặc khó chịu kéo dài, nên khám tai mũi họng để loại trừ viêm tai giữa ứ dịch.',
        ],
      },
      sources: [
        {
          document: 'Tài liệu nghiên cứu nội bộ (docs/nghiên cứu.docx)',
          location:
            'Mục 3: Hành vi Ồn ào — Nạp cảm giác bản thể an toàn (Heavy Work / Sensory Diet)',
          note: 'Đẩy tường, xách đồ vừa sức, nhào đất nặn, đồ nhai giòn an toàn và loại trừ viêm tai giữa.',
        },
      ],
    },
    quiz: [
      {
        question: 'Thời điểm nào thực hiện bài tập Heavy Work đạt hiệu quả phòng ngừa tốt nhất?',
        options: [
          '10–15 phút trước giờ học hoặc trước khi vào nơi cần yên tĩnh.',
          'Ngay sát phút chuẩn bị nhắm mắt đi ngủ.',
          'Chỉ làm khi con đã bùng nổ gào khóc.',
        ],
        correctIndex: 0,
        explanation: 'Nạp bản thể trước lúc cần tập trung giúp não bộ ổn định sẵn sàng.',
      },
      {
        question: 'Hoạt động nào thuộc nhóm Heavy Work an toàn tại nhà?',
        options: [
          'Đẩy tường 10 giây, nhào đất nặn cứng, bóp bóng mềm hoặc xách đồ nhẹ vừa sức.',
          'Quấn chặt chăn giữ cứng hai tay con.',
          'Chạy nhảy mất kiểm soát ngay trước giờ ngủ.',
        ],
        correctIndex: 0,
        explanation:
          'Các bài đẩy, bóp, nhào vừa sức giúp khớp-cơ nhận tín hiệu an toàn mà không cưỡng ép.',
      },
      {
        question: 'Nếu trẻ lùi lại không muốn đẩy tường hay ôm gối, bố mẹ nên làm gì?',
        options: [
          'Tôn trọng và dừng ngay, cho con chọn hoạt động nhẹ nhàng khác phù hợp hơn.',
          'Cố giữ vai con ấn sát vào tường.',
          'Quát bắt buộc con phải làm đủ 10 lần.',
        ],
        correctIndex: 0,
        explanation: 'Điều hòa giác quan chỉ có tác dụng khi dựa trên cảm giác thoải mái của trẻ.',
      },
    ],
  },
  {
    id: 'lesson-introduce-new-foods',
    topicId: 'feeding-gi',
    primaryProblemId: 'feeding-gi',
    matchedProblemIds: ['feeding-gi'],
    title: 'Làm quen món ăn mới',
    shortDescription: 'Làm quen qua 6 nấc SOS, Khay 80/20 và nối chuỗi.',
    methodTag: 'SOS Feeding & Food Chaining',
    durationLabel: '15 phút bữa ăn',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: washClean,
    simulationKey: 'introduce-foods',
    sourceIds: ['sol-gi-2', 'sol-gi-3'],
    demo: {
      mode: 'simulation',
      title: 'Khay 80/20 + Bát không cảm ơn & 6 nấc SOS + Nối chuỗi Food Chaining',
      duration: '02:10',
      keyTakeaway:
        'Giữ 80% món quen, mỗi lần chỉ đổi 1 đặc tính nhỏ và không ép ăn hay giấu món vào cơm.',
      chapters: [
        { time: '00:00', label: 'Khay 80/20 & tư thế 90–90–90' },
        { time: '00:45', label: '6 nấc SOS từ nhìn đến nếm thử' },
        { time: '01:30', label: 'Nối chuỗi từ món giòn quen' },
      ],
      subtitles: [
        'Giữ 80% khay là món quen con thích để riêng ngăn; đặt 20% mẩu rất nhỏ món mới kèm Bát không cảm ơn.',
        'Đi chậm qua 6 nấc SOS: trên đĩa → chạm thìa dĩa → ngửi → chạm tay/môi → liếm/nếm → nhai nuốt.',
        'Nối chuỗi (Food Chaining): giữ nguyên hình que giòn quen và chỉ đổi 1 đặc tính mỗi bước (khoai tây → khoai lang → cà rốt nướng que).',
      ],
    },
    reading: {
      goal: 'Giúp con giảm sợ món mới qua 6 nấc SOS không ép buộc và mở rộng thực đơn bằng Food Chaining.',
      understand: {
        summary:
          'Khoảng 70% trẻ tự kỷ kén ăn do quá tải giác quan và nhu cầu dự đoán ổn định, không phải do bướng.',
        details: [
          'Mayes & Zickgraf (2019, khảo sát 1.462 trẻ) ghi nhận 70,4% trẻ tự kỷ có ăn uống hạn hẹp, ưu tiên đồ khô/giòn/màu be (Beige Diet) vì cảm giác miệng luôn ổn định giống nhau.',
          'Mỗi miếng ăn kích hoạt đồng thời vị, mùi, xúc giác miệng, thị giác và âm thanh nhai; vì vậy trẻ cần 10–15 lần tiếp xúc không áp lực mới dần quen.',
        ],
      },
      practice: {
        startNow:
          'Chuẩn bị khay chia ngăn (80% món quen – 20% mẩu nhỏ món mới), thêm “Bát không cảm ơn” và ghế kê chân 90–90–90.',
        steps: [
          'Tắt điện thoại/TV trước bữa 5 phút; đặt bàn chân con chạm bệ kê vững 90–90–90 để ổn định cơ hàm.',
          'Đặt mẩu rất nhỏ món mới ở ngăn riêng cùng “Bát không cảm ơn” để con tự gạt/nhả nếu chưa sẵn sàng.',
          'Đồng hành qua 6 nấc SOS: (1) Trên bàn/đĩa → (2) Chạm thìa/dĩa → (3) Ngửi → (4) Chạm ngón tay/má/môi → (5) Liếm/nếm thử → (6) Nhai nuốt.',
          'Dùng Food Chaining từ đúng món con thích, mỗi lần đổi duy nhất 1 đặc tính (màu HOẶC vị HOẶC độ giòn).',
        ],
        doList: [
          'Khen cả những bước nhỏ như dám ngửi, chạm bằng thìa hoặc đặt vào bát học hỏi',
          'Giữ món quen không chạm vào món lạ trên khay chia ngăn',
        ],
        dontList: [
          'Không ép đút vào miệng hay vừa ăn vừa mở điện thoại',
          'Không lén trộn rau vào cơm trắng vì dễ làm con mất tin tưởng món an toàn',
        ],
        safetyAlert:
          'Nếu con ăn dưới 10–15 món, bỏ hẳn một nhóm chất, sụt cân hoặc hay nôn ói khi nuốt, cần khám Bác sĩ Nhi tiêu hóa/Dinh dưỡng và chuyên viên OT/SLP.',
        visualCards: [
          { title: 'Khay 80 / 20', cue: '80% quen • 20% làm quen' },
          { title: '6 nấc SOS', cue: 'Nhìn → Ngửi → Chạm → Nếm' },
          { title: 'Ngồi 90–90–90', cue: 'Chân chạm bệ vững' },
        ],
      },
      examples: [
        {
          id: 'ex-gi-2-sos-tray',
          title: 'Khay 80/20, Bát không cảm ơn & Báo nhu cầu bữa ăn',
          levelBadge: 'Hoạt động tương tác · SOS 6 nấc',
          objectsToPrepare: ['Khay chia ngăn', '1 bát nhỏ làm Bát không cảm ơn'],
          summary:
            'Con bày tỏ “tiếp tục”, “tạm nghỉ” hoặc “cần giúp” trong bữa ăn mà không bị chấm ăn nhiều hay ít.',
          steps: [
            'Bày 80% món quen an toàn và 1 mẩu nhỏ món mới ở ngăn riêng.',
            'Cho con thực hành chọn thẻ nhu cầu bữa ăn (ăn tiếp, nghỉ một chút, cần giúp).',
            'Tôn trọng ngay khi con đặt món chưa sẵn sàng vào Bát không cảm ơn.',
          ],
          cueText: 'Con chưa muốn thử, để vào Bát học hỏi nhé!',
          activityId: 'feeding-meal-needs',
          activityLabel: 'Bắt đầu cùng con',
        },
        {
          id: 'ex-gi-3-food-chaining',
          title: 'Nối chuỗi thực phẩm (Food Chaining) từ món giòn',
          levelBadge: 'Ví dụ Food Chaining',
          objectsToPrepare: ['Khoai tây que giòn', 'Khoai lang nướng que', 'Cà rốt áp chảo que'],
          summary:
            'Bắc cầu từ khoai tây chiên quen → khoai tây nướng nhà → khoai lang que → cà rốt nướng que.',
          steps: [
            'Giữ nguyên hình dáng que và độ giòn quen, đổi từ khoai tây đóng gói sang khoai tây tươi nướng giòn.',
            'Khi ổn định 5–7 bữa, đổi tiếp 1 bước sang khoai lang que rồi cà rốt/bí đỏ que.',
            'Với chuỗi đạm: gà viên quen → chả gà xay mịn trộn ít cà rốt tạo hình giống hệt.',
          ],
          cueText: 'Giữ hình que giòn quen, đổi 1 bước nhỏ!',
        },
      ],
      observations: {
        items: [
          'Con chấp nhận để món mới nằm trên bàn/khay mà không nôn ọe hay quay đi.',
          'Con tiến thêm 1 nấc SOS (từ nhìn sang chạm bằng thìa hoặc ngửi).',
        ],
        redFlags: [
          'Thực đơn thu hẹp dưới 10–15 món, bỏ hoàn toàn một nhóm chất, chậm tăng cân hoặc nôn ói liên tục khi nuốt: cần khám chuyên khoa Nhi/Dinh dưỡng.',
        ],
      },
      sources: [
        {
          document: 'Tài liệu nghiên cứu nội bộ (docs/nghiên cứu.docx)',
          location:
            'Mục 1: Kén ăn cực độ — Mayes & Zickgraf (2019), World J Clin Pediatr (2025), SOS Feeding & Food Chaining',
          note: 'Số liệu 70,4% kén ăn, Khay 80/20, Bát không cảm ơn, tư thế 90–90–90 và mốc khám chuyên khoa.',
        },
      ],
    },
    quiz: [
      {
        question: 'Theo quy tắc Khay 80/20 trong SOS Feeding, nên sắp xếp khay ăn thế nào?',
        options: [
          '80% món con quen ăn an toàn ở ngăn riêng và 20% lượng nhỏ món mới.',
          '100% toàn món mới để con buộc phải ăn.',
          'Trộn lẫn món mới vào thẳng bát cơm quen.',
        ],
        correctIndex: 0,
        explanation: 'Giữ 80% món quen riêng ngăn giúp con an tâm giảm phản xạ phòng vệ.',
      },
      {
        question: 'Khi con đẩy món mới sang “Bát không cảm ơn / Bát học hỏi”, bố mẹ nên làm gì?',
        options: [
          'Cố đút lại vào miệng con khi con xem điện thoại.',
          'Tôn trọng việc con để vào bát học hỏi và ghi nhận con đã dám nhìn/chạm.',
          'Cất hết toàn bộ món quen của con.',
        ],
        correctIndex: 1,
        explanation: 'Bát học hỏi giúp con kiểm soát sự an toàn và giảm nỗi sợ món mới.',
      },
      {
        question: 'Nguyên tắc cốt lõi của nối chuỗi thực phẩm (Food Chaining) là gì?',
        options: [
          'Nhảy vọt ngay từ đồ giòn sang canh rau luộc mềm.',
          'Bắt đầu từ món quen và mỗi lần chỉ thay đổi duy nhất 1 đặc tính nhỏ.',
          'Giấu rau vào món quen khi con không biết.',
        ],
        correctIndex: 1,
        explanation:
          'Chỉ đổi 1 đặc tính mỗi bước (màu hoặc vị hoặc độ giòn) giúp hệ giác quan thích nghi dần.',
      },
    ],
  },
  {
    id: 'lesson-track-eating-digestion',
    topicId: 'feeding-gi',
    primaryProblemId: 'feeding-gi',
    matchedProblemIds: ['feeding-gi'],
    title: 'Theo dõi ăn uống và tiêu hóa',
    shortDescription: 'Ghi thang Bristol, tập cơ miệng và theo dõi đau bụng.',
    methodTag: 'Trục Não–Ruột & Oral-motor',
    durationLabel: '5 phút/ngày',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: domainFeedingGi,
    simulationKey: 'track-digestion',
    sourceIds: ['sol-gi-1', 'sol-gi-4'],
    demo: {
      mode: 'simulation',
      title: 'Theo dõi thang phân Bristol, tập thổi cơ miệng và tư thế ngồi vệ sinh',
      duration: '02:00',
      keyTakeaway:
        'Táo bón và đau bụng ẩn thường biểu hiện qua cáu gắt hoặc tỳ bụng; tuyệt đối không tự ý kiêng khem cực đoan.',
      chapters: [
        { time: '00:00', label: 'Nhận diện dấu hiệu đau bụng ẩn' },
        { time: '00:40', label: 'Thang phân Bristol & chất xơ ẩn' },
        { time: '01:20', label: 'Trò thổi bong bóng luyện cơ miệng' },
      ],
      subtitles: [
        'Trẻ chưa nói được thường biểu hiện đau ruột qua việc tỳ bụng vào cạnh bàn, ưỡn người hoặc tỉnh đêm.',
        'Ghi nhanh nhật ký Bristol mỗi ngày, bổ sung chất xơ ẩn đúng kết cấu quen và kê ghế dưới chân khi đi vệ sinh.',
        'Chơi ngoài bữa ăn 5 phút: thổi bong bóng, thổi còi, hút sinh tố đặc để tăng lực cơ hàm.',
      ],
    },
    reading: {
      goal: 'Giúp bố mẹ theo dõi táo bón theo thang Bristol, phát hiện đau bụng ẩn và tăng lực cơ miệng ngoài bữa ăn.',
      understand: {
        summary:
          'Kén ăn tinh bột thiếu rau làm tăng nguy cơ táo bón, gây đau bụng và càng làm con chán ăn.',
        details: [
          'Tổng hợp nghiên cứu McElhanon et al. (2014, Pediatrics, 15 nghiên cứu) cho thấy trẻ tự kỷ có nguy cơ táo bón cao gấp 3,9 lần và đau bụng gấp 2,5 lần nhóm đối chứng.',
          'Cơ hàm và vận động miệng yếu cũng khiến trẻ tự né đồ dai hoặc nhiều xơ; luyện cơ miệng qua trò chơi ngoài bữa giúp nhai nuốt bền hơn.',
        ],
      },
      practice: {
        startNow:
          'Ghi nhanh số lần đi tiêu theo thang Bristol mỗi ngày và cho con uống đủ nước ấm.',
        steps: [
          'Chơi vận động miệng ngoài bữa 5 phút: thổi bong bóng xà phòng, thổi còi, hút sinh tố/sữa chua đặc bằng ống hút.',
          'Cho con sờ, phân loại hoặc rửa rau củ lúc chưa đói để giảm sợ kết cấu.',
          'Bổ sung chất xơ ẩn đúng kết cấu quen (yến mạch xay, hạt chia ngâm nở, bơ/bí đỏ nghiền mịn trong bánh hoặc sinh tố).',
          'Tập ngồi bồn cầu 5–10 phút sau bữa chính 15–20 phút có ghế kê chân cho đầu gối cao hơn hông.',
        ],
        doList: [
          'Uống đủ nước bằng cốc/ống hút yêu thích và massage bụng theo chiều kim đồng hồ',
          'Ghi nhật ký phân Bristol để trao đổi chính xác với bác sĩ nhi khi cần',
        ],
        dontList: [
          'Không tự ý áp dụng chế độ ăn kiêng cực đoan khi chưa có chỉ định của bác sĩ',
          'Không ép con nhai miếng to dai khi lực cơ hàm còn yếu',
        ],
        safetyAlert:
          'Cờ đỏ y khoa: táo bón kéo dài trên 2 tuần, phân cứng có máu, nôn trớ nhiều hoặc tỳ bụng đau dữ dội cần khám Bác sĩ Nhi/Tiêu hóa ngay.',
        visualCards: [
          { title: 'Thang Bristol', cue: 'Ghi nhận phân mỗi ngày' },
          { title: 'Thổi bong bóng', cue: 'Khỏe cơ miệng ngoài bữa' },
          { title: 'Ghế kê chân', cue: 'Ngồi bồn cầu sau bữa 15p' },
        ],
      },
      examples: [
        {
          id: 'ex-gi-1-bristol',
          title: 'Theo dõi thang phân Bristol & Dấu hiệu đau bụng ẩn',
          levelBadge: 'Theo dõi sức khỏe',
          objectsToPrepare: ['Bảng ghi nhanh Bristol', 'Cốc nước ấm'],
          summary:
            'Phân biệt cơn cáu gắt do khó chịu tiêu hóa (tỳ bụng, ưỡn người, tỉnh đêm) và hành vi.',
          steps: [
            'Ghi độ cứng/mềm theo thang Bristol mỗi lần đi tiêu.',
            'Cho uống nước ấm và massage bụng nhẹ theo chiều kim đồng hồ.',
            'Đưa đi khám Nhi nếu táo bón kéo dài hoặc có dấu hiệu đau thực thể.',
          ],
        },
        {
          id: 'ex-gi-4-oral-motor',
          title: 'Trò chơi cơ miệng & Chất xơ ẩn đúng kết cấu',
          levelBadge: 'Ngoài bữa ăn · 5–8 phút',
          objectsToPrepare: ['Lọ bong bóng hoặc ống hút lớn', 'Ghế kê chân nhà vệ sinh'],
          summary:
            'Luyện thổi bong bóng, hút sinh tố đặc và kê chân đi vệ sinh sau bữa 15–20 phút.',
          steps: [
            'Chơi thổi bong bóng hoặc thổi còi 5 phút lúc con thoải mái.',
            'Trộn yến mạch xay hoặc bí đỏ nghiền mịn vào món sệt/bánh quen.',
            'Ngồi bồn cầu 5–10 phút sau bữa ăn có ghế kê đầu gối cao hơn hông.',
          ],
        },
      ],
      observations: {
        items: [
          'Con hay tỳ bụng vào cạnh bàn/ghế, ưỡn người hoặc thức giấc đêm.',
          'Số lần đi tiêu trong tuần và mức độ dễ chịu khi ngồi bồn cầu có ghế kê chân.',
        ],
        redFlags: [
          'Táo bón > 2 tuần, nôn ói thường xuyên, đau bụng rõ hoặc sụt cân: cần khám Bác sĩ Nhi tiêu hóa ngay.',
          'Không tự ý kiêng sữa/tinh bột cực đoan khi chưa có tư vấn bác sĩ vì dễ gây thiếu chất.',
        ],
      },
      sources: [
        {
          document: 'Tài liệu nghiên cứu nội bộ (docs/nghiên cứu.docx)',
          location:
            'Mục 1: Liên hệ táo bón — McElhanon et al. (2014, Pediatrics), Oral-motor & Cắt vòng lặp táo bón',
          note: 'Số liệu táo bón gấp 3,9 lần, đau bụng gấp 2,5 lần, thang Bristol và mốc khám > 2 tuần.',
        },
      ],
    },
    quiz: [
      {
        question: 'Biểu hiện nào gợi ý trẻ chưa nói được có thể đang bị đau bụng hoặc trào ngược?',
        options: [
          'Hay tỳ bụng vào cạnh bàn/ghế, ưỡn người, cáu gắt hoặc tỉnh giấc đêm.',
          'Ngồi xếp hình yên tĩnh.',
          'Cười nói vui vẻ sau khi ăn.',
        ],
        correctIndex: 0,
        explanation: 'Tỳ bụng và ưỡn người là cách cơ thể phản ứng với khó chịu đường tiêu hóa ẩn.',
      },
      {
        question: 'Biện pháp nào giúp cải thiện lực cơ miệng và hỗ trợ tiêu hóa đúng cách?',
        options: [
          'Chơi thổi bong bóng/hút sinh tố ngoài bữa ăn và ngồi bồn cầu có ghế kê chân sau bữa 15–20p.',
          'Tự ý kiêng sạch tinh bột và sữa dù chưa hỏi bác sĩ.',
          'Ép con nuốt miếng thịt to dai ngay lập tức.',
        ],
        correctIndex: 0,
        explanation:
          'Luyện cơ miệng nhẹ nhàng và kê chân đúng tư thế hỗ trợ cả nhai nuốt lẫn đại tiện.',
      },
      {
        question: 'Khi nào phụ huynh cần đưa con đi khám Bác sĩ Nhi tiêu hóa?',
        options: [
          'Khi táo bón kéo dài trên 2 tuần, nôn ói, sụt cân hoặc thực đơn dưới 10–15 món.',
          'Khi con từ chối nếm một miếng cà rốt ở bữa đầu tiên.',
          'Khi con thích uống nước bằng ống hút.',
        ],
        correctIndex: 0,
        explanation: 'Đây là các cờ đỏ y khoa cần đánh giá chuyên sâu của bác sĩ chuyên khoa.',
      },
    ],
  },
  {
    id: 'lesson-respectful-stim-support',
    topicId: 'repetitive',
    primaryProblemId: 'repetitive',
    matchedProblemIds: ['repetitive', 'sensory'],
    title: 'Hiểu và điều hướng hành vi lặp',
    shortDescription: 'Nhận biết lúc con tự điều hòa và lúc cần chuyển hướng.',
    methodTag: 'Tôn trọng tự điều hòa',
    durationLabel: 'Quan sát hằng ngày',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: domainRepetitive,
    simulationKey: 'repetitive',
    sourceIds: [],
    demo: {
      mode: 'simulation',
      title: 'Phân biệt hành vi lặp an toàn với hành vi gây nguy hiểm hoặc cản trở sinh hoạt',
      duration: '01:55',
      keyTakeaway:
        'Không cấm đoán vẫy tay, nhón chân vô hại; chỉ chuyển hướng dịu nhẹ khi cản trở ăn, học hoặc gây đau.',
      chapters: [
        { time: '00:00', label: 'Quan sát mục đích hành vi' },
        { time: '00:40', label: 'Tôn trọng tự điều hòa an toàn' },
        { time: '01:15', label: 'Chuyển hướng sang tay bận hữu ích' },
      ],
      subtitles: [
        'Vẫy tay khi vui hay nhón chân giúp con tự cân bằng cảm giác; cấm gắt dễ làm con lo âu hơn.',
        'Hỏi xem hành vi có gây đau, nguy hiểm hay cản trở giao tiếp ngay lúc đó không.',
        'Khi cần chuyển hướng, đưa món thay thế giàu cảm giác an toàn thay vì giữ tay hay quát mắng.',
      ],
    },
    reading: {
      goal: 'Giúp bố mẹ phân biệt lúc nên tôn trọng hành vi lặp của con và lúc cần chuyển hướng dịu nhẹ.',
      understand: {
        summary:
          'Hành vi định hình (stimming) thường là cách hệ thần kinh của trẻ giải tỏa vui mừng hoặc căng thẳng.',
        details: [
          'Nếu người lớn liên tục giữ tay hoặc quát “Bỏ tay xuống!”, con không những căng thẳng hơn mà còn tìm cách khác mạnh hơn.',
          'Chỉ can thiệp chuyển hướng khi hành vi gây mất an toàn, ảnh hưởng sinh hoạt chung hoặc kéo dài tách biệt khỏi người thân.',
        ],
      },
      practice: {
        startNow: 'Dành 2 ngày ghi lại thời điểm con hay vẫy tay, nhón chân hoặc xoay bánh xe.',
        steps: [
          'Kiểm tra xem con đang vui phấn khích hay đang quá tải âm thanh, ánh sáng.',
          'Nếu hành vi an toàn (vẫy tay 10–15 giây lúc mừng), tôn trọng và hòa nhịp nói nhẹ cùng con.',
          'Nếu kéo dài làm con mất tập trung, mời con cầm một đồ chơi bóp mềm hoặc đẩy hộp nặng an toàn.',
          'Điều chỉnh môi trường (bớt ồn, bật thêm trò chơi tương tác) để giảm dần nhu cầu lặp máy móc.',
        ],
        doList: [
          'Cho phép con tự điều hòa an toàn trong không gian thoải mái',
          'Thay thế bằng hoạt động vận động khớp/tay có ý nghĩa khi cần chuyển hướng',
        ],
        dontList: [
          'Không trêu chọc, giữ chặt tay hay quát mắng làm con xấu hổ',
          'Không cấm đoán mọi chuyển động lặp khi con đang quá tải',
        ],
        visualCards: [
          { title: 'Tìm nguyên nhân', cue: 'Vui sướng hay đang mệt?' },
          { title: 'An toàn = Tôn trọng', cue: 'Không cấm vẫy tay vô hại' },
          { title: 'Đổi việc cho tay', cue: 'Bóp bóng hoặc đẩy giỏ' },
        ],
      },
      examples: [
        {
          id: 'ex-stim-hand-flapping',
          title: 'Khi con vẫy tay lúc xem món đồ thích',
          levelBadge: 'Tình huống an toàn',
          summary:
            'Đây là biểu hiện phấn khích tự nhiên; bố mẹ gọi tên cảm xúc và tham gia nhẹ cùng con.',
          steps: [
            'Mỉm cười gọi tên trạng thái: “Ồ, con đang rất thích chiếc xe này!”.',
            'Không giữ tay con xuống mà đưa thêm lựa chọn cùng chơi đẩy xe.',
            'Khi con dịu xuống, tiếp tục lượt chơi tương tác.',
          ],
          cueText: 'Con thích quá phải không nào!',
        },
        {
          id: 'ex-stim-toe-walking',
          title: 'Khi con đi nhón chân liên tục trong phòng',
          levelBadge: 'Chuyển hướng cảm giác',
          objectsToPrepare: ['Thảm gai êm hoặc gối đệm đặt trên sàn'],
          summary:
            'Bổ sung cảm giác bàn chân bằng đi bộ chân trần trên thảm khác chất liệu hoặc đẩy đồ nặng.',
          steps: [
            'Rủ con đi “chân gấu bước nặng” qua các tấm thảm có độ nhám khác nhau.',
            'Cho con đẩy giỏ sách hoặc thú bông nặng qua phòng.',
            'Theo dõi thêm với bác sĩ nếu con nhón chân cứng kéo dài không hạ gót được.',
          ],
          cueText: 'Bước chân gấu thật chắc nhé!',
        },
      ],
      observations: {
        items: [
          'Bố mẹ phân biệt được lúc con lặp do phấn khích với lúc lặp do quá tải giác quan.',
          'Con giảm căng thẳng rõ rệt khi không bị quát mắng lúc tự điều hòa.',
        ],
      },
      sources: [
        {
          document: 'Tài liệu can thiệp hành vi lặp lại & tự điều hòa nội bộ',
          location: 'Nhóm Hành vi lặp lại · Nguyên tắc tôn trọng stimming an toàn',
          note: 'Không sử dụng cưỡng ép thể chất; ưu tiên điều chỉnh môi trường và thay thế có chức năng.',
        },
      ],
    },
    quiz: [
      {
        question:
          'Khi con vẫy tay vui mừng trong 10 giây vì nhìn thấy bong bóng, bố mẹ nên làm gì?',
        options: [
          'Tôn trọng cảm xúc vui của con, gọi tên niềm vui và chơi tiếp cùng con.',
          'Giữ chặt hai tay con lại và bắt khoanh tay ngay.',
          'Thu hồi bong bóng để phạt.',
        ],
        correctIndex: 0,
        explanation: 'Vẫy tay khi vui là phản ứng tự điều hòa an toàn, không cần cấm đoán.',
      },
      {
        question: 'Khi nào hành vi lặp cần được hỗ trợ chuyển hướng dịu nhẹ?',
        options: [
          'Khi hành vi gây đau, mất an toàn hoặc kéo dài làm con tách biệt khỏi bữa ăn/giờ học.',
          'Mỗi khi có người khác nhìn thấy.',
          'Bất kỳ lúc nào con cử động tay chân.',
        ],
        correctIndex: 0,
        explanation:
          'Chỉ chuyển hướng khi liên quan an toàn hoặc cản trở nhu cầu sinh hoạt thiết yếu.',
      },
      {
        question: 'Cách chuyển hướng hành vi nhón chân tốt nhất tại nhà là gì?',
        options: [
          'Rủ con đi chân trần trên thảm kết cấu khác nhau hoặc đẩy hộp đồ nhẹ.',
          'Mắng con mỗi bước đi.',
          'Bắt con ngồi yên một chỗ suốt buổi chiều.',
        ],
        correctIndex: 0,
        explanation:
          'Bổ sung cảm giác bàn chân và vận động lực nặng đáp ứng đúng nhu cầu giác quan của con.',
      },
    ],
  },
  {
    id: 'lesson-flexible-daily-changes',
    topicId: 'repetitive',
    primaryProblemId: 'repetitive',
    matchedProblemIds: ['repetitive', 'emotion-sleep'],
    title: 'Giúp con quen dần thay đổi nhỏ',
    shortDescription: 'Tập thêm một chi tiết mới nhẹ nhàng trên nếp quen.',
    methodTag: 'Linh hoạt hóa từng bước',
    durationLabel: '10 phút/ngày',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: shoesPair,
    simulationKey: 'transition-prep',
    sourceIds: [],
    demo: {
      mode: 'simulation',
      title: 'Thêm thẻ “Biến thể mới” vào lịch quen để con luyện thích nghi không hoảng sợ',
      duration: '01:50',
      keyTakeaway: 'Giữ 80% trình tự quen thuộc và chỉ đổi 1 chi tiết nhỏ có báo trước.',
      chapters: [
        { time: '00:00', label: 'Giữ khung quen làm điểm tựa' },
        { time: '00:40', label: 'Gắn dấu chấm hỏi “Điều mới”' },
        { time: '01:15', label: 'Khen ngay khi con chấp nhận thử' },
      ],
      subtitles: [
        'Bắt đầu tập thay đổi vào ngày con khỏe, ngủ đủ và tinh thần thoải mái.',
        'Đặt 1 thẻ nhỏ “Hôm nay đổi 1 xíu” vào lịch quen thay vì đảo lộn cả ngày.',
        'Khen thật ấm áp khi con chấp nhận thử 1 chi tiết mới dù chỉ trong vài giây.',
      ],
    },
    reading: {
      goal: 'Giúp con tăng dần khả năng chấp nhận thay đổi nhỏ về đường đi, đồ dùng hoặc thứ tự quen thuộc.',
      understand: {
        summary:
          'Thói quen cứng nhắc mang lại cho trẻ cảm giác kiểm soát; thay đổi quá nhiều cùng lúc dễ gây sụp đổ.',
        details: [
          'Thay đổi hiệu quả nhất khi 80% lịch trình vẫn giữ nguyên ổn định, chỉ điều chỉnh 1 yếu tố nhỏ có báo trước.',
          'Dùng ký hiệu “Bất ngờ vui” hoặc “Thay đổi nhỏ” giúp con biến tình huống bất ngờ thành thứ có thể đoán được.',
        ],
      },
      practice: {
        startNow:
          'Chọn 1 chi tiết rất nhỏ để tập đổi hôm nay (ví dụ: đổi màu cốc uống nước hoặc ngồi ghế kế bên).',
        steps: [
          'Chọn thời điểm con thoải mái, không đói, không buồn ngủ.',
          'Báo trước bằng ảnh hoặc lời ngắn: “Hôm nay mình thử dùng cốc xanh nhé”.',
          'Giữ toàn bộ phần còn lại của sinh hoạt y như cũ để con thấy an tâm.',
          'Khen ngợi cụ thể nỗ lực thích nghi của con ngay sau khi hoàn tất.',
        ],
        doList: [
          'Báo trước sự thay đổi nhỏ trên lịch hoặc bằng lời ngắn rõ',
          'Chỉ đổi 1 chi tiết mỗi lần (cốc uống, chỗ ngồi, hoặc 1 ngã rẽ quen)',
        ],
        dontList: [
          'Không đánh úp đổi nhiều thói quen cùng lúc trong một ngày',
          'Không ép đổi khi con đang mệt, ốm hoặc vừa trải qua căng thẳng',
        ],
        visualCards: [
          { title: 'Giữ 80% quen', cue: 'Nền nếp tạo an tâm' },
          { title: 'Đổi 1 chi tiết', cue: 'Báo trước nhẹ nhàng' },
          { title: 'Thẻ Thay đổi nhỏ', cue: 'Tập dần khi con khỏe' },
        ],
      },
      examples: [
        {
          id: 'ex-flex-new-cup-seat',
          title: 'Đổi cốc uống nước hoặc vị trí ghế quen có báo trước',
          levelBadge: 'Mức nhẹ',
          objectsToPrepare: ['2 chiếc cốc màu khác nhau', 'Thẻ ảnh chiếc cốc mới'],
          summary:
            'Giữ nguyên giờ uống nước và món nước con thích, chỉ đổi chiếc cốc có báo trước.',
          steps: [
            'Đặt cả cốc cũ và cốc mới cạnh nhau cho con làm quen mắt.',
            'Nói: “Hôm nay mình thử uống nước bằng cốc xanh nhé”.',
            'Cho con tự tay rót hoặc cầm cốc rồi khen ngay.',
          ],
          cueText: 'Hôm nay mình đổi cốc mới một xíu nhé!',
        },
        {
          id: 'ex-flex-route-home',
          title: 'Đi thử một ngã rẽ mới trên đường về nhà',
          levelBadge: 'Mở rộng bối cảnh',
          summary: 'Báo trước trên đường về bằng câu ngắn để con không giật mình khi rẽ lối khác.',
          steps: [
            'Trước khi rẽ, báo trước: “Hôm nay mình đi đường qua công viên rồi về nhà nhé”.',
            'Chỉ 1 điểm thú vị trên đường mới (cây xanh, bảng hiệu) để chuyển chú ý tích cực.',
            'Khi về tới cổng nhà quen, nhấn mạnh: “Về tới nhà quen rồi!”.',
          ],
          cueText: 'Đi đường mới xíu rồi về nhà mình nè!',
        },
      ],
      observations: {
        items: [
          'Thời gian bồn chồn khi gặp chi tiết thay đổi giảm dần từ vài phút xuống còn vài giây.',
          'Con sẵn sàng chạm hoặc thử đồ dùng mới khi được báo trước nhẹ nhàng.',
        ],
      },
      sources: [
        {
          document: 'Tài liệu cấu trúc TEACCH & Linh hoạt hành vi nội bộ',
          location: 'Chuyên đề Giảm cứng nhắc thói quen từng bước nhỏ',
          note: 'Nguyên tắc giữ nền ổn định và đưa thay đổi đơn lẻ có báo trước.',
        },
      ],
    },
    quiz: [
      {
        question: 'Nguyên tắc an toàn khi tập cho con làm quen thay đổi hàng ngày là gì?',
        options: [
          'Giữ nguyên phần lớn thói quen an toàn, chỉ đổi 1 chi tiết nhỏ và báo trước.',
          'Đổi toàn bộ đường đi, đồ ăn và giờ ngủ trong cùng một ngày.',
          'Giấu kín không cho con biết trước.',
        ],
        correctIndex: 0,
        explanation:
          'Thay đổi đơn lẻ trên nền nếp ổn định giúp con học thích nghi mà không bị choáng ngợp.',
      },
      {
        question: 'Thời điểm nào KHÔNG nên tập đổi thói quen mới cho con?',
        options: [
          'Khi con đang ốm, đói, thiếu ngủ hoặc vừa trải qua cơn căng thẳng.',
          'Vào buổi sáng cuối tuần khi con vui vẻ, khỏe khoắn.',
          'Khi cả nhà có nhiều thời gian bình tĩnh.',
        ],
        correctIndex: 0,
        explanation: 'Trẻ cần đủ năng lượng cảm xúc để đón nhận điều mới nhẹ nhàng.',
      },
      {
        question: 'Câu nói nào giúp con giảm lo âu khi buộc phải đổi đường về nhà?',
        options: [
          '“Hôm nay mình qua ngã rẽ có hàng cây rồi về nhà mình nhé!”',
          '“Im lặng ngồi yên, đi đường nào kệ bố!”',
          'Không nói gì cho tới khi con khóc mới giải thích.',
        ],
        correctIndex: 0,
        explanation: 'Báo trước rõ điểm đến cuối cùng giúp con duy trì cảm giác an toàn.',
      },
    ],
  },
  {
    id: 'lesson-sort-familiar-groups',
    topicId: 'visual-cognition',
    primaryProblemId: 'repetitive',
    matchedProblemIds: ['repetitive', 'communication'],
    title: 'Phân loại đồ vật theo nhóm',
    shortDescription: 'Cho con chia bóng, xe hay áo quần vào hai giỏ.',
    methodTag: 'Nhận thức trực quan · Phân nhóm',
    durationLabel: '10 phút/ngày',
    ages: ['2-4', '4-6', '6-8'],
    illustration: sortCar,
    simulationKey: 'match-pairs',
    sourceIds: [],
    demo: {
      mode: 'simulation',
      title: 'Chia hai giỏ rõ ràng để con phân biệt bóng – ô tô hoặc đỏ – xanh',
      duration: '01:50',
      keyTakeaway:
        'Bắt đầu với 2 giỏ có vật mẫu gắn sẵn trước giỏ để con nhìn một lần là hiểu ngay.',
      chapters: [
        { time: '00:00', label: 'Đặt 2 giỏ có vật mẫu' },
        { time: '00:35', label: 'Làm mẫu 1 món đầu tiên' },
        { time: '01:10', label: 'Con tự phân loại vào đúng giỏ' },
      ],
      subtitles: [
        'Bắt đầu từ đúng 2 nhóm khác biệt hẳn nhau: Quả bóng và Xe ô tô.',
        'Đặt sẵn 1 quả bóng trong giỏ trái và 1 ô tô trong giỏ phải làm dấu hiệu trực quan.',
        'Đưa từng món vào tay con để con tự thả đúng giỏ, giảm sửa sai bằng lời.',
      ],
    },
    reading: {
      goal: 'Giúp con nhận biết đặc điểm chung của đồ vật và chia gọn vào 2–3 nhóm quen thuộc.',
      understand: {
        summary:
          'Sau kỹ năng ghép hai món y hệt nhau, phân loại theo nhóm giúp con hiểu khái niệm tên gọi chung.',
        details: [
          'Nhiều trẻ biết xếp thành hàng dài nhưng chưa biết chia đồ theo công dụng hoặc loại vật.',
          'Dùng 2 giỏ hoặc khay rổ thật kết hợp 1 vật mẫu đặt sẵn giúp con tự hiểu luật chơi không cần giải thích dài.',
        ],
      },
      practice: {
        startNow: 'Chuẩn bị 2 chiếc giỏ nhỏ đặt ngang trước mặt, mỗi giỏ bỏ sẵn 1 món mẫu thật.',
        steps: [
          'Chọn 2 nhóm thật rõ ràng (bóng mềm và xe đồ chơi, hoặc thìa và cốc).',
          'Mẹ làm mẫu trước 1 món: “Bóng → giỏ bóng!” và thả nhẹ vào giỏ trái.',
          'Đưa từng món tiếp theo cho con (mỗi nhóm 3–4 món) để con thả đúng bên.',
          'Khi con thả nhầm, nhẹ nhàng đưa tay chỉ vật mẫu ở giỏ kia cho con tự sửa.',
        ],
        doList: [
          'Bắt đầu bằng đồ thật trước khi sang thẻ hình phẳng',
          'Giữ số lượng gọn 6–8 món cho mỗi lượt chơi 5 phút',
        ],
        dontList: [
          'Không trộn 4–5 nhóm cùng lúc ngay buổi đầu làm con rối mắt',
          'Không vội giật đồ ra khi con vừa thả nhầm mà hãy chỉ vật mẫu',
        ],
        visualCards: [
          { title: '2 nhóm thật rõ', cue: 'Bóng và Ô tô' },
          { title: 'Đặt sẵn 1 mẫu', cue: 'Nhìn giỏ là hiểu ngay' },
          { title: 'Từng món một', cue: 'Đưa tay tránh rối mắt' },
        ],
      },
      examples: [
        {
          id: 'ex-sort-balls-cars',
          title: 'Phân loại bóng và ô tô vào hai giỏ',
          levelBadge: 'Thực hành chính',
          objectsToPrepare: ['2 chiếc giỏ/hộp vừa tay', '3 quả bóng và 3 ô tô đồ chơi'],
          summary:
            'Đặt 1 bóng mẫu bên trái, 1 ô tô mẫu bên phải để con phân loại và dọn đồ chơi luôn.',
          steps: [
            'Đặt sẵn 1 bóng vào giỏ trái và 1 xe vào giỏ phải.',
            'Đưa từng đồ chơi còn lại để con bỏ đúng giỏ.',
            'Hoàn thành hết cả 6 món thì vỗ tay khen: “Xong hết rồi!”.',
          ],
          cueText: 'Bóng giỏ trái, ô tô giỏ phải!',
          activityId: 'cog-sort-two-baskets',
          activityLabel: 'Bắt đầu cùng con',
        },
        {
          id: 'ex-sort-laundry-family',
          title: 'Chia tất và áo vào hai rổ lúc gấp đồ',
          levelBadge: 'Sinh hoạt cùng mẹ',
          summary: 'Tận dụng giờ gấp quần áo để con vừa giúp mẹ vừa rèn phân nhóm đồ dùng.',
          steps: [
            'Đặt 2 rổ thấp trên giường: 1 rổ để tất, 1 rổ để áo.',
            'Đưa cho con từng chiếc tất hoặc áo nhỏ.',
            'Gọi tên ngắn gọn theo tay con: “Tất nè!”, “Áo nè!”.',
          ],
          cueText: 'Chiếc tất vào rổ nhỏ nhé!',
        },
      ],
      observations: {
        items: [
          'Con liếc nhìn vật mẫu trong giỏ rồi mới thả đồ vào đúng bên.',
          'Con giữ được chú ý hoàn thành trọn bộ 6–8 món liên tiếp.',
        ],
      },
      sources: [
        {
          document: 'Hệ thống học liệu Nhận thức trực quan & TEACCH nội bộ',
          location: 'Cấu trúc phân loại 2 rổ có vật mẫu (2-Basket Visual Sorting)',
          note: 'Đồng bộ với trò chơi trực quan Phân loại bóng và ô tô trong Góc của con.',
        },
      ],
    },
    quiz: [
      {
        question:
          'Khi mới tập phân loại đồ vật, bố mẹ nên chuẩn bị tối đa bao nhiêu nhóm và cách nào dễ hiểu nhất?',
        options: [
          '2 nhóm khác biệt hẳn nhau (như Bóng và Xe), mỗi giỏ đặt sẵn 1 vật mẫu.',
          '5 nhóm màu sắc gần giống nhau rải đầy sàn.',
          'Nói miệng quy tắc dài 1 phút trước khi đưa đồ.',
        ],
        correctIndex: 0,
        explanation: 'Hai giỏ có vật mẫu giúp con hiểu ngay bằng thị giác mà không bị quá tải.',
      },
      {
        question: 'Nếu con thả chiếc xe vào giỏ đựng bóng, bố mẹ nên hỗ trợ thế nào?',
        options: [
          'Cầm lại nhẹ nhàng và chỉ tay vào chiếc xe mẫu ở giỏ đúng cho con tự sửa.',
          'Nói “Sai rồi” thật to và dừng trò chơi.',
          'Tự làm hết phần còn lại thay con.',
        ],
        correctIndex: 0,
        explanation: 'Gợi ý trực quan bằng vật mẫu giúp con tự sửa sai và ghi nhớ tốt hơn.',
      },
      {
        question: 'Vì sao nên tận dụng lúc gấp quần áo để tập phân loại?',
        options: [
          'Vì đồ vật quen thuộc, an toàn và gắn trực tiếp với sinh hoạt gia đình.',
          'Vì quần áo luôn chỉ có một màu.',
          'Vì không cần phải nói chuyện với con.',
        ],
        correctIndex: 0,
        explanation:
          'Thực hành ngay trên đồ dùng thật hằng ngày giúp kỹ năng dễ áp dụng vào đời sống.',
      },
    ],
  },
  {
    id: 'lesson-find-hidden-memory',
    topicId: 'visual-cognition',
    primaryProblemId: 'communication',
    matchedProblemIds: ['communication', 'repetitive'],
    title: 'Tìm đồ vật và nhớ vị trí',
    shortDescription: 'Giấu đồ dưới khăn giúp rèn nhìn quét và ghi nhớ.',
    methodTag: 'Trí nhớ thị giác · Trò chơi tìm kiếm',
    durationLabel: '5–10 phút/ngày',
    ages: ['2-4', '4-6'],
    illustration: findToy,
    simulationKey: 'match-pairs',
    sourceIds: [],
    demo: {
      mode: 'simulation',
      title: 'Trò chơi ú òa giấu món đồ quen dưới 1 hoặc 2 chiếc khăn',
      duration: '01:45',
      keyTakeaway:
        'Để hở một góc đồ chơi ở lượt đầu để tạo hứng thú, rồi mới che kín dần dưới 2 khăn.',
      chapters: [
        { time: '00:00', label: 'Cho con nhìn rõ món giấu' },
        { time: '00:35', label: 'Phủ khăn chậm ngay trước mặt' },
        { time: '01:10', label: 'Hỏi “Đâu rồi?” & vỗ tay khi tìm thấy' },
      ],
      subtitles: [
        'Bắt đầu từ món đồ chơi con thích nhất như chú vịt hoặc quả bóng màu.',
        'Ở 2 lượt đầu, cố ý để lộ một phần món đồ dưới khăn cho con mở dễ dàng.',
        'Khi con quen, dùng 2 chiếc khăn khác màu để con nhớ món đồ đang nằm bên nào.',
      ],
    },
    reading: {
      goal: 'Giúp con rèn chú ý nhìn theo chuyển động tay, ghi nhớ vị trí đồ vật và giao tiếp lúc tìm ra.',
      understand: {
        summary:
          'Khả năng nhớ món đồ vẫn còn tồn tại dù bị che khuất là nền tảng của tư duy và tìm kiếm ngôn ngữ.',
        details: [
          'Khi con nhìn bố mẹ giấu đồ chơi dưới khăn, ánh mắt con tự nhiên bám theo tay người lớn và chờ đợi.',
          'Khoảnh khắc lật khăn tìm thấy tạo niềm vui chung tự nhiên (chia sẻ ánh mắt và nụ cười).',
        ],
      },
      practice: {
        startNow: 'Chuẩn bị 1 chiếc khăn vải nhỏ màu trơn và 1 món đồ chơi con yêu thích.',
        steps: [
          'Đặt món đồ ngay trước mặt con để con nhìn thấy rõ và hứng thú.',
          'Phủ chiếc khăn lên (lượt đầu để lộ 1 góc nhỏ), hỏi vui: “Ồ, bóng đâu rồi?”.',
          'Đợi 3 giây cho con tự vươn tay lật khăn lên; nếu cần, khẽ nhấc mép khăn gợi ý.',
          'Khi con tìm ra, reo vui ngắn “A! Đây rồi!” và đưa ánh mắt chia sẻ cùng con.',
        ],
        doList: [
          'Tăng dần từ 1 khăn che hở → 1 khăn che kín → 2 khăn chọn 1',
          'Chơi cùng món đồ có âm thanh hoặc màu rực rỡ để hút mắt',
        ],
        dontList: [
          'Không giấu lén lúc con không nhìn thấy trong giai đoạn đầu',
          'Không cất mất món đồ con vừa mất công tìm thấy ngay lập tức',
        ],
        visualCards: [
          { title: 'Nhìn tay giấu', cue: 'Bám sát đồ chơi trước mặt' },
          { title: 'Lộ góc nhỏ', cue: 'Giúp con thắng dễ lượt đầu' },
          { title: 'A! Đây rồi!', cue: 'Chia sẻ niềm vui ánh mắt' },
        ],
      },
      examples: [
        {
          id: 'ex-find-under-towel',
          title: 'Tìm đồ vật giấu dưới khăn',
          levelBadge: 'Thực hành chính',
          objectsToPrepare: ['1–2 chiếc khăn mềm trơn màu', '1 đồ chơi nhỏ con thích'],
          summary: 'Luyện nhìn theo tay giấu đồ và nhớ vị trí chiếc khăn bên trái hay bên phải.',
          steps: [
            'Cho con nhìn quả bóng, rồi phủ khăn lên ngay trước mắt con.',
            'Hỏi: “Bóng đâu rồi con?” và đợi con tự kéo khăn ra.',
            'Nâng độ khó lên 2 khăn khi con đã làm được 3 lượt liên tiếp.',
          ],
          cueText: 'Ồ! Đồ chơi trốn đâu rồi ta?',
          activityId: 'cog-memory-hide',
          activityLabel: 'Bắt đầu cùng con',
        },
        {
          id: 'ex-find-cups-shell',
          title: 'Tìm hạt đậu hoặc bóng nhỏ dưới 2 chiếc cốc úp',
          levelBadge: 'Nâng cao ghi nhớ',
          summary: 'Đặt 2 chiếc cốc giấy khác màu, giấu bóng nhỏ vào 1 cốc để con nhớ vị trí.',
          steps: [
            'Đặt viên bi bông to hoặc nắp chai màu dưới 1 cốc đỏ khi con đang nhìn.',
            'Đếm 1–2–3 rồi hỏi: “Nằm ở cốc nào?”.',
            'Cho con tự nhấc cốc lấy lại món đồ để ăn mừng.',
          ],
          cueText: 'Tìm xem nằm ở cốc nào nhé!',
        },
      ],
      observations: {
        items: [
          'Ánh mắt con theo dõi được đường tay bố mẹ đặt đồ xuống dưới khăn.',
          'Con biết mở thẳng chiếc khăn đúng bên và nhìn lên mặt bố mẹ cười khi tìm ra.',
        ],
      },
      sources: [
        {
          document: 'Sách Đánh thức ngôn ngữ ở trẻ tự kỷ & Ngữ liệu Nhận thức sớm',
          location: 'Tập 1 · Chú ý nhìn theo vật, tính hằng định đồ vật và trò chơi ú òa tìm kiếm',
          note: 'Liên kết trực tiếp với trò chơi Tìm đồ vật giấu dưới khăn trong Góc của con.',
        },
      ],
    },
    quiz: [
      {
        question:
          'Ở hai lượt đầu của trò tìm đồ dưới khăn, bố mẹ nên giấu thế nào để con không nản?',
        options: [
          'Phủ chậm ngay trước mắt con và cố ý để hở một góc đồ chơi ra ngoài.',
          'Giấu ra sau lưng lúc con không để ý.',
          'Dùng 5 chiếc hộp tráo nhanh liên tục.',
        ],
        correctIndex: 0,
        explanation: 'Tạo thành công dễ ở lượt đầu giúp con hiểu luật chơi và hào hứng tiếp tục.',
      },
      {
        question: 'Ngoài rèn trí nhớ vị trí, trò chơi giấu khăn còn rèn kỹ năng giao tiếp nào?',
        options: [
          'Kỹ năng nhìn theo tay người lớn và chia sẻ niềm vui ánh mắt khi tìm thấy.',
          'Kỹ năng đọc thuộc lòng bảng chữ cái.',
          'Kỹ năng ngồi im không cử động.',
        ],
        correctIndex: 0,
        explanation:
          'Khoảnh khắc “A! Đây rồi!” là cơ hội vàng để con kết nối ánh mắt và âm thanh với bố mẹ.',
      },
      {
        question: 'Khi nào có thể tăng độ khó từ 1 khăn lên 2 khăn?',
        options: [
          'Khi con tìm nhanh dưới 1 khăn che kín qua 3 lượt liên tiếp mà không cần gợi ý.',
          'Ngay từ giây đầu tiên dù con chưa từng chơi.',
          'Khi con đang quay đi chỗ khác.',
        ],
        correctIndex: 0,
        explanation: 'Chỉ tăng thêm lựa chọn khi con đã vững bước nền tảng.',
      },
    ],
  },
  {
    id: 'lesson-visual-daily-sequence',
    topicId: 'visual-cognition',
    primaryProblemId: 'repetitive',
    matchedProblemIds: ['repetitive', 'communication'],
    title: 'Xếp trình tự sinh hoạt bằng tranh',
    shortDescription: 'Sắp xếp các bước rửa tay, cất giày theo hình trực quan.',
    methodTag: 'Trình tự trực quan TEACCH',
    durationLabel: 'Theo nhịp sinh hoạt',
    ages: ['2-4', '4-6', '6-8'],
    illustration: washClean,
    simulationKey: 'transition-prep',
    sourceIds: [],
    demo: {
      mode: 'simulation',
      title: 'Dán dải 3 bước “Làm ướt → Xà phòng → Lau khô” cạnh bồn rửa và kệ giày',
      duration: '01:55',
      keyTakeaway:
        'Đặt dải tranh 3 bước ngay tại nơi thực hiện giúp con tự lập dần mà không cần nhắc nhiều lời.',
      chapters: [
        { time: '00:00', label: 'Đặt 3 tranh đúng trình tự' },
        { time: '00:40', label: 'Chỉ tranh thay cho nhắc dồn' },
        { time: '01:15', label: 'Hoàn tất bước cuối ăn mừng' },
      ],
      subtitles: [
        'In hoặc vẽ 3–4 tranh đơn giản dán đúng tầm mắt con ngay kệ giày hoặc bồn rửa.',
        'Mỗi bước xong, chỉ nhẹ vào bức tranh kế tiếp để con tự làm chủ tiến trình.',
        'Dần dần bố mẹ lùi lại một bước để con tự nhìn dải tranh và hoàn thành trọn vẹn.',
      ],
    },
    reading: {
      goal: 'Giúp con ghi nhớ thứ tự 3–4 bước sinh hoạt tự lập quen thuộc qua dải tranh trực quan.',
      understand: {
        summary:
          'Trẻ dễ quên bước giữa (như quên lau tay hoặc không xếp giày gọn) nếu chỉ nghe người lớn nhắc miệng.',
        details: [
          'Dải tranh đặt cố định ngay vị trí sinh hoạt giúp mắt con quét từ trái sang phải (1 → 2 → 3).',
          'Nhờ nhìn tranh tự làm, con ít phụ thuộc vào nhắc tay người lớn và tăng tự tin tự lập.',
        ],
      },
      practice: {
        startNow:
          'Chọn 1 góc sinh hoạt hằng ngày (kệ giày hoặc bồn rửa tay) và chuẩn bị dải 3 tranh ngang tầm mắt.',
        steps: [
          'Dán cố định 3 bước từ trái sang phải ngay nơi thực hiện (ví dụ: Tháo giày → Xếp đôi → Đặt kệ).',
          'Chỉ từng tranh khi cùng con thực hiện: “Số 1: tháo giày nào”.',
          'Ở các ngày tiếp theo, giữ im lặng vài giây và chỉ ngón tay vào bức tranh tiếp theo nếu con khựng lại.',
          'Khen rõ tên việc con tự làm được: “Con tự rửa tay sạch thơm rồi!”.',
        ],
        doList: [
          'Gắn tranh đúng tầm mắt của con tại chính nơi thực hiện việc đó',
          'Giữ số lượng tối đa 3–4 bước ngắn rõ mỗi bảng',
        ],
        dontList: [
          'Không đứng cạnh nhắc miệng liên tục từng giây át cả bảng tranh',
          'Không thay đổi thứ tự ảnh giữa chừng khi con chưa thành thạo',
        ],
        visualCards: [
          { title: 'Dán đúng chỗ', cue: 'Ngay bồn rửa & kệ giày' },
          { title: 'Chỉ tranh nhẹ', cue: 'Thay cho nhắc lời dồn' },
          { title: 'Từng bước 1→3', cue: 'Trái sang phải dễ nhìn' },
        ],
      },
      examples: [
        {
          id: 'ex-seq-wash-hands',
          title: 'Trình tự 3–4 bước Rửa tay sạch trước khi ăn',
          levelBadge: 'Tự lập · Bồn rửa',
          objectsToPrepare: ['Dải tranh 4 bước dán gần gương/bồn rửa', 'Khăn lau tay treo vừa tầm'],
          summary:
            'Con nhìn tranh làm ướt tay → xoa xà phòng → tráng sạch → lau khô bằng khăn riêng.',
          steps: [
            'Chỉ tranh 1: mở vòi nhẹ làm ướt hai tay.',
            'Chỉ tranh 2: lấy 1 giọt xà phòng xoa bọt.',
            'Chỉ tranh 3 & 4: rửa sạch bọt và lau khô tay rồi khen ngay.',
          ],
          cueText: 'Làm ướt → Xà phòng → Rửa sạch → Lau khô!',
          activityId: 'self-care-wash-hands',
          activityLabel: 'Bắt đầu cùng con',
        },
        {
          id: 'ex-seq-tidy-shoes',
          title: 'Trình tự Cất giày khi về nhà (Tháo → Xếp đôi → Đặt kệ)',
          levelBadge: 'Tự lập · Cửa ra vào',
          objectsToPrepare: ['Thảm đặt giày có đánh dấu mũi chân', 'Kệ thấp ngang tay con'],
          summary: 'Giúp con tạo thói quen gọn gàng ngay lúc vừa đi học hoặc đi chơi về.',
          steps: [
            'Đứng ở thảm cửa: “Số 1: tháo giày”.',
            'Chỉ tranh 2: xếp hai chiếc sát nhau thành đôi.',
            'Chỉ tranh 3: đặt lên ngăn kệ quen của con.',
          ],
          cueText: 'Tháo giày → Xếp đôi → Lên kệ!',
          activityId: 'self-care-shoes',
          activityLabel: 'Bắt đầu cùng con',
        },
      ],
      observations: {
        items: [
          'Con tự nhìn vào tranh dán tường để nhớ bước tiếp theo mà không đợi giục.',
          'Số lần bố mẹ phải nhắc miệng ở giờ rửa tay hoặc cất giày giảm đáng kể.',
        ],
      },
      sources: [
        {
          document: 'Tài liệu cấu trúc thị giác TEACCH & Sinh hoạt tự lập nội bộ',
          location: 'Chuỗi trình tự hình ảnh 3–4 bước (Visual Task Analysis)',
          note: 'Kết nối trực tiếp với các bài tự lập Rửa tay và Cất giày trong Góc của con.',
        },
      ],
    },
    quiz: [
      {
        question: 'Nên dán bảng trình tự rửa tay bằng tranh ở vị trí nào là hiệu quả nhất?',
        options: [
          'Ngay sát bồn rửa tay, ngang tầm mắt con theo chiều từ trái sang phải.',
          'Để trong cặp sách hoặc phòng ngủ.',
          'Dán tít trên cao gần trần nhà.',
        ],
        correctIndex: 0,
        explanation: 'Đặt đúng nơi hành động giúp con nhìn vào là nhớ ngay bước tiếp theo.',
      },
      {
        question: 'Nếu con rửa xong xà phòng rồi đứng quên bước lau khô, bố mẹ nên nhắc thế nào?',
        options: [
          'Chỉ tay nhẹ vào bức tranh bước lau khô hoặc chiếc khăn, đợi con tự làm.',
          'Làm hết hộ con cho nhanh rồi bế đi ngay.',
          'Nói một tràng dài trách móc con hay quên.',
        ],
        correctIndex: 0,
        explanation: 'Gợi ý chỉ tranh giữ quyền chủ động giúp con ghi nhớ bước tự lập.',
      },
      {
        question:
          'Một dải tranh sinh hoạt cho trẻ 2–6 tuổi nên có tối đa bao nhiêu bước để đỡ rối?',
        options: [
          'Khoảng 3 đến 4 bước rõ ràng, mỗi tranh một hành động.',
          '12 bước chi tiết nhỏ li ti trên một trang.',
          'Chỉ toàn chữ viết không có hình.',
        ],
        correctIndex: 0,
        explanation: 'Tranh đơn giản 3–4 bước giúp mắt con quét nhanh và làm theo tự tin.',
      },
    ],
  },
  {
    id: 'lesson-tactile-desensitization',
    topicId: 'sensory',
    primaryProblemId: 'sensory',
    matchedProblemIds: ['sensory', 'loud-force'],
    title: 'Làm dịu nhạy cảm xúc giác',
    shortDescription: 'Giúp con bớt khó chịu mác áo, chải đầu, cắt tóc êm.',
    methodTag: 'Khử nhạy xúc giác · Áp lực sâu',
    durationLabel: '5–10 phút/ngày',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: domainSensory,
    simulationKey: 'sensory-overload',
    sourceIds: [],
    demo: {
      mode: 'simulation',
      title: 'Cắt mác áo êm dịu & tập chải đầu bằng lược răng thưa theo nhịp đếm',
      duration: '01:55',
      keyTakeaway:
        'Dùng cái chạm chắc tay (áp lực sâu) thay vì chạm lướt nhột và tập làm quen từ xa tới gần.',
      chapters: [
        { time: '00:00', label: 'Loại bỏ kích ứng mác, đường may' },
        { time: '00:40', label: 'Chạm chắc tay từ vai lên cổ' },
        { time: '01:15', label: 'Tập chải hoặc cắt theo nhịp 1–5' },
      ],
      subtitles: [
        'Cắt sát đường may mác cổ áo hoặc lộn mặt trái áo mềm để giảm cọ xát khó chịu.',
        'Trẻ nhạy cảm xúc giác thường sợ chạm lướt nhẹ nhột; cái ôm hoặc ấn vai chắc tay dễ chịu hơn.',
        'Đếm nhịp rõ ràng “1–2–3–4–5 rồi dừng” khi chải tóc hay rửa mặt để con dự đoán được điểm kết thúc.',
      ],
    },
    reading: {
      goal: 'Giúp con giảm khó chịu trước quần áo, nhãn mác, chải đầu và tiếp xúc bề mặt hàng ngày.',
      understand: {
        summary:
          'Hệ thần kinh quá nhạy có thể cảm nhận đường may áo hoặc đầu răng lược sắc như đang bị cào xước.',
        details: [
          'Chạm nhẹ phớt qua da dễ kích hoạt phản xạ phòng vệ hơn là lực ấn chắc, đều và ấm.',
          'Việc đếm nhịp (“Chải 5 cái rồi nghỉ”) giúp con biết chắc hành động khó chịu sắp kết thúc.',
        ],
      },
      practice: {
        startNow: 'Kiểm tra mác cổ, đường may tất của áo con mặc hôm nay và chọn loại cotton mềm.',
        steps: [
          'Cắt bỏ gọn nhãn mác cứng ở cổ và hông áo; ưu tiên vải cotton thoáng, không cộm.',
          'Trước khi mặc áo hoặc chải đầu, đặt tay ấn chắc nhẹ lên hai vai con 3–5 giây cho con thấy an toàn.',
          'Cho con tự cầm lược chải lên tay búp bê hoặc cánh tay mình trước khi chải lên tóc.',
          'Thực hiện theo nhịp đếm ngắn (“1-2-3-4-5 xong!”) và khen ngay khi con giữ bình tĩnh.',
        ],
        doList: [
          'Báo trước nơi sắp chạm và dùng lực ấn vừa phải chắc tay',
          'Cho con tự chọn giữa 2 chiếc áo mềm để giữ quyền chủ động',
        ],
        dontList: [
          'Không cù nhẹ hoặc chạm bất ngờ từ phía sau lưng con',
          'Không giữ ghì đầu con khi con đang khóc hoảng vì tiếng kéo cắt tóc',
        ],
        visualCards: [
          { title: 'Cắt mác cứng', cue: 'Ưu tiên vải cotton mềm' },
          { title: 'Chạm chắc tay', cue: 'Tránh chạm phớt gây nhột' },
          { title: 'Đếm 1–5 xong', cue: 'Biết rõ điểm dừng' },
        ],
      },
      examples: [
        {
          id: 'ex-tactile-shirt-tags',
          title: 'Khắc phục khó chịu mác áo & viền tất ở trẻ nhạy da',
          levelBadge: 'Trang phục hằng ngày',
          objectsToPrepare: ['Áo cotton mềm không cổ cứng', 'Tất trơn đường may phẳng'],
          summary: 'Giảm kích thích ma sát trước khi mặc đồ để cả buổi sáng của con nhẹ nhàng hơn.',
          steps: [
            'Lộn thử áo hoặc cắt sát mác sau gáy bằng kéo đầu tù trước giờ mặc.',
            'Đưa 2 chiếc áo con đều chịu được để con chỉ tay chọn 1 cái.',
            'Ấn vai chắc nhẹ 3 giây sau khi mặc xong để ổn định cảm giác.',
          ],
          cueText: 'Chọn áo mềm con thích nhé!',
        },
        {
          id: 'ex-tactile-hairbrush-count',
          title: 'Tập chải đầu và cắt tóc theo nhịp đếm 5 tiếng',
          levelBadge: 'Chăm sóc cá nhân',
          objectsToPrepare: ['Lược răng thưa đầu tròn', 'Đồng hồ đếm 5 giây'],
          summary: 'Cho con nắm tay điều khiển cùng mẹ và đếm rõ 1 đến 5 rồi cho nghỉ ngay.',
          steps: [
            'Cho con tự chải 3 lượt lên mái tóc giả hoặc tay mẹ.',
            'Hỏi phép trước: “Mẹ chải 1-2-3-4-5 rồi nghỉ nhé”.',
            'Dừng đúng tiếng thứ 5 dù chưa xong hết, rồi mới hỏi xin lượt tiếp theo.',
          ],
          cueText: '1, 2, 3, 4, 5... Xong rồi nè!',
        },
      ],
      observations: {
        items: [
          'Con giảm gãi cổ, giật áo hoặc khóc mỗi buổi sáng khi thay quần áo.',
          'Con chấp nhận ngồi chải tóc hoặc cắt móng theo nhịp đếm 5 tiếng ngắn.',
        ],
      },
      sources: [
        {
          document: 'Sổ tay Xử lý giác quan & Hướng dẫn chăm sóc hàng ngày nội bộ',
          location: 'Nhóm Xử lý giác quan · Khử nhạy xúc giác và nguyên tắc áp lực sâu',
          note: 'Giải quyết trực tiếp dấu hiệu khó chịu mác vải, chải đầu, cắt tóc êm ái.',
        },
      ],
    },
    quiz: [
      {
        question: 'Kiểu chạm nào thường khiến trẻ nhạy cảm xúc giác cảm thấy dễ chịu hơn?',
        options: [
          'Bàn tay đặt áp chắc, đều, ấm vào vai hoặc lưng có báo trước.',
          'Gãi nhẹ phớt qua da thật bất ngờ từ phía sau.',
          'Vừa chạm vừa kéo mạnh đột ngột.',
        ],
        correctIndex: 0,
        explanation:
          'Lực ấn chắc vừa phải (áp lực sâu) làm dịu hệ thần kinh tốt hơn cái chạm lướt nhột.',
      },
      {
        question: 'Vì sao nên đếm rõ “1–2–3–4–5 rồi dừng” khi chải đầu hoặc cắt móng tay?',
        options: [
          'Giúp con dự đoán được thời điểm kết thúc để yên tâm hợp tác.',
          'Để mẹ chải nhanh hơn.',
          'Vì trẻ chỉ đếm được tới 5.',
        ],
        correctIndex: 0,
        explanation: 'Khi biết chắc sắp được dừng nghỉ, trẻ giảm hoảng sợ và chịu hợp tác dần.',
      },
      {
        question:
          'Việc đầu tiên nên làm nếu con thường xuyên kéo cổ áo và cáu gắt sau khi mặc đồ là gì?',
        options: [
          'Kiểm tra và cắt gọn nhãn mác cứng, chọn chất liệu vải mềm không cộm.',
          'Mắng con không được cởi áo.',
          'Mặc thêm thật nhiều lớp áo len dày.',
        ],
        correctIndex: 0,
        explanation:
          'Loại bỏ trực tiếp kích thích từ nhãn mác và đường may cộm giải quyết đúng gốc khó chịu.',
      },
    ],
  },
  {
    id: 'lesson-create-calm-corner',
    topicId: 'sensory',
    primaryProblemId: 'sensory',
    matchedProblemIds: ['sensory', 'emotion-sleep'],
    title: 'Thiết kế góc bình tĩnh tại nhà',
    shortDescription: 'Tạo góc ánh sáng dịu, ít ồn và gối ôm hạ tải.',
    methodTag: 'Môi trường ít kích thích',
    durationLabel: 'Sử dụng khi cần',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: mascotWithBall,
    simulationKey: 'sensory-overload',
    sourceIds: [],
    demo: {
      mode: 'simulation',
      title: 'Sắp xếp một góc phòng ít ánh sáng gắt, gối ôm mềm và thẻ “Con cần nghỉ”',
      duration: '01:55',
      keyTakeaway:
        'Góc bình tĩnh là nơi nạp lại năng lượng êm ái theo chọn lựa của con, tuyệt đối không dùng làm góc phạt.',
      chapters: [
        { time: '00:00', label: 'Chọn góc yên ít người qua lại' },
        { time: '00:40', label: 'Bày gối ôm, tai nghe dịu & hộp đồ êm' },
        { time: '01:15', label: 'Tập ghé góc lúc con đang vui' },
      ],
      subtitles: [
        'Chọn một góc tường khuất tivi và đèn chói, lót thảm mềm hoặc lều vải nhỏ.',
        'Đặt sẵn 2–3 món điều hòa như gối ôm, tai nghe giảm ồn, bình nước lấp lánh.',
        'Hướng dẫn con ghé vào góc đọc sách lúc đang vui để con thấy đây là nơi an toàn.',
      ],
    },
    reading: {
      goal: 'Giúp gia đình có sẵn một không gian ít kích thích để con chủ động hạ tải trước khi quá sức.',
      understand: {
        summary:
          'Một góc nhỏ giảm sáng và giảm ồn giúp hệ thần kinh của con bớt phải xử lý hàng chục tín hiệu cùng lúc.',
        details: [
          'Góc bình tĩnh khác hoàn toàn “góc úp mặt phạt lỗi”: trẻ đến đây khi cần nghỉ hoặc tự lấy lại cân bằng.',
          'Chỉ cần vài món quen thuộc sạch đẹp là đủ; bày quá nhiều đồ chơi kích thích lại khiến con tỉnh táo quá mức.',
        ],
      },
      practice: {
        startNow: 'Chọn một góc phòng ít tiếng ồn và trải 1 tấm đệm êm cùng 1 chiếc gối ôm.',
        steps: [
          'Giảm ánh đèn chói trực diện bằng đèn vàng nhẹ hoặc kéo rèm dịu mắt.',
          'Đặt 1 hộp nhỏ gồm 2–3 đồ điều hòa quen (tai nghe chụp tai, bóng bóp mềm, thẻ nghỉ).',
          'Đặt tên dễ thương cùng con (ví dụ: “Góc Cầu Vồng” hoặc “Ổ gấu êm”).',
          'Tập rủ con vào ngồi cùng 2 phút ngay cả lúc bình thường để tạo ấn tượng an toàn.',
        ],
        doList: [
          'Để con tự quyết định khi nào cần vào hoặc ra khỏi góc nghỉ',
          'Dán sẵn hình “Con chọn cách nghỉ” để con chỉ chọn món giúp dịu lại',
        ],
        dontList: [
          'Không bao giờ đẩy con vào đây rồi đóng cửa làm hình phạt',
          'Không nhồi nhét hàng chục đồ chơi phát đèn chớp nháy trong góc này',
        ],
        visualCards: [
          { title: 'Ít đèn, ít ồn', cue: 'Khuất lối đi và tivi' },
          { title: '2–3 món êm dịu', cue: 'Gối ôm, tai nghe, bóng mềm' },
          { title: 'Không phải góc phạt', cue: 'Chốn an toàn của con' },
        ],
      },
      examples: [
        {
          id: 'ex-calm-corner-choice',
          title: 'Con chọn cách nghỉ trong góc bình tĩnh',
          levelBadge: 'Thực hành chính',
          objectsToPrepare: ['1 tấm đệm hoặc lều nhỏ', '1 tai nghe giảm ồn + 1 gối ôm'],
          summary: 'Cho con tập chọn xem hôm nay muốn ôm gối, đeo tai nghe hay ngồi hít thở chậm.',
          steps: [
            'Mở 2 lựa chọn hình: Ôm gối mềm hoặc Đeo tai nghe yên tĩnh.',
            'Đợi con chỉ tay vào cách con muốn thử lúc mệt hoặc sau giờ đi chơi ồn.',
            'Ngồi cạnh giữ im lặng an toàn 2–3 phút rồi mời con ra nhẹ nhàng.',
          ],
          cueText: 'Con muốn ôm gối hay đeo tai nghe nghỉ một xíu?',
          activityId: 'sensory-rest-choice',
          activityLabel: 'Bắt đầu cùng con',
        },
        {
          id: 'ex-calm-corner-transition',
          title: 'Dùng góc bình tĩnh làm trạm dừng 5 phút khi đi học về',
          levelBadge: 'Nhịp sinh hoạt',
          summary:
            'Sau một ngày nhiều âm thanh ở lớp, 5 phút nghỉ êm giúp con tránh cáu gắt buổi chiều.',
          steps: [
            'Về tới nhà, cất giày rồi mời con uống ngụm nước mát.',
            'Đề nghị vào góc êm 5 phút trước khi hỏi bài hay đòi nói chuyện nhiều.',
            'Chỉ trò chuyện vui lại khi con tự bước ra với nét mặt thư giãn.',
          ],
          cueText: 'Mình nghỉ ở ổ gấu 5 phút nhé!',
        },
      ],
      observations: {
        items: [
          'Con tự đi vào góc bình tĩnh hoặc chỉ về hướng góc khi thấy quá ồn.',
          'Thời gian hạ nhiệt sau giờ đi chơi hoặc đi học về rút ngắn rõ rệt.',
        ],
      },
      sources: [
        {
          document: 'Sách Đánh thức ngôn ngữ ở trẻ tự kỷ & Tài liệu Sensory Diet nội bộ',
          location: 'Chuyên đề Góc yên tĩnh giảm tải giác quan (Calm-down Space)',
          note: 'Liên kết với hoạt động Con chọn cách nghỉ trong Góc của con.',
        },
      ],
    },
    quiz: [
      {
        question: 'Nguyên tắc quan trọng nhất khi thiết lập góc bình tĩnh tại nhà là gì?',
        options: [
          'Đây là không gian an toàn để con tự nguyện nghỉ ngơi, tuyệt đối không dùng để phạt lỗi.',
          'Khóa cửa ngoài để con ở một mình khi khóc.',
          'Đặt ngay cạnh tivi đang mở âm lượng lớn.',
        ],
        correctIndex: 0,
        explanation:
          'Trẻ chỉ chủ động tìm đến góc hạ tải khi gắn nó với cảm giác được an toàn và tôn trọng.',
      },
      {
        question: 'Trong hộp đồ của góc bình tĩnh nên bày bao nhiêu món đồ chơi?',
        options: [
          'Chỉ 2–3 món êm dịu quen thuộc như gối ôm, tai nghe chống ồn hoặc bóng bóp mềm.',
          'Đổ cả thùng đồ chơi phát nhạc và đèn nhấp nháy.',
          'Trống trơn không có gối đệm.',
        ],
        correctIndex: 0,
        explanation: 'Ít đồ vật êm dịu giúp thị giác và thính giác được nghỉ ngơi đúng nghĩa.',
      },
      {
        question: 'Nên giới thiệu góc bình tĩnh cho con vào lúc nào là tốt nhất?',
        options: [
          'Lúc con đang vui vẻ, thoải mái để con khám phá trước cùng bố mẹ.',
          'Chỉ lôi con vào đúng lúc con đang bùng nổ dữ dội lần đầu.',
          'Vào lúc nửa đêm tối đen.',
        ],
        correctIndex: 0,
        explanation: 'Làm quen khi tâm trạng ổn định giúp con nhớ và tự sử dụng khi cần.',
      },
    ],
  },
  {
    id: 'lesson-food-chaining-steps',
    topicId: 'feeding-gi',
    primaryProblemId: 'feeding-gi',
    matchedProblemIds: ['feeding-gi'],
    title: 'Nối chuỗi từ món con quen',
    shortDescription: 'Mở rộng món ăn theo màu, hình dáng và độ giòn quen.',
    methodTag: 'Food Chaining · SOS Feeding',
    durationLabel: 'Trong bữa phụ / chính',
    ages: ['2-4', '4-6', '6-8', 'over-8'],
    illustration: domainFeedingGi,
    simulationKey: 'introduce-foods',
    sourceIds: [],
    demo: {
      mode: 'simulation',
      title: 'Đặt 1 lát đồ ăn mới giống màu và độ giòn của món quen ngay cạnh đĩa quen',
      duration: '01:55',
      keyTakeaway:
        'Mỗi bước chỉ đổi 1 đặc điểm nhỏ (hình dạng, độ giòn hoặc mùi vị) từ món con đang ăn tốt.',
      chapters: [
        { time: '00:00', label: 'Chọn 1 món gốc con ăn tốt' },
        { time: '00:40', label: 'Đặt món kế cận giống màu/giòn' },
        { time: '01:15', label: 'Cho làm quen không ép nuốt' },
      ],
      subtitles: [
        'Bắt đầu từ món “mỏ neo” con đã chịu ăn (ví dụ: bánh quy giòn hoặc khoai chiên giòn).',
        'Tìm một món hàng xóm chỉ khác rất ít, chẳng hạn bánh gạo nướng cùng độ giòn tan.',
        'Cho con nhìn, chạm hoặc liếm thử đầu lưỡi trước khi kỳ vọng con cắn nhai trọn miếng.',
      ],
    },
    reading: {
      goal: 'Giúp trẻ kén ăn mở rộng dần thực đơn an toàn bằng cách bắc cầu từ chính món con đang thích.',
      understand: {
        summary:
          'Khoảng cách từ bánh quy giòn đến bát súp rau quá xa nên trẻ dễ buồn nôn và từ chối ngay.',
        details: [
          'Nối chuỗi thức ăn (Food Chaining) đi từng cầu nhỏ: Bánh quy giòn → Bánh gạo giòn → Khoai tây nướng giòn → Bí đỏ áp chảo mềm giòn.',
          'Chỉ thay đổi đúng 1 đặc điểm mỗi chặng (hình dạng, độ giòn, hoặc hương vị nhẹ) giúp não bộ bớt báo động.',
        ],
      },
      practice: {
        startNow:
          'Viết ra 1 món con ăn rất chắc rồi tìm 1 món khác gần giống nhất về màu sắc và độ giòn.',
        safetyAlert:
          'Luôn kiểm tra kỹ nguy cơ dị ứng, cắt kích thước vừa miệng an toàn tránh hóc sặc, và không ép nhét thức ăn vào miệng con.',
        steps: [
          'Giữ món gốc quen thuộc ở góc đĩa lớn để con luôn cảm thấy bữa ăn an toàn.',
          'Đặt 1–2 miếng tí hon món cầu nối bên đĩa nhỏ kế bên (hoặc khay “Tìm hiểu”).',
          'Mẹ cầm làm mẫu: “Cắn giòn rộp giống bánh quy nè!” và mô tả âm thanh nhai.',
          'Chấp nhận nếu hôm nay con chỉ chịu ngửi hoặc chạm vào đầu lưỡi, rồi thử lại sau 2–3 ngày.',
        ],
        doList: [
          'Thay đổi mỗi lần chỉ 1 thuộc tính (độ giòn, hình cắt hoặc màu sắc)',
          'Để món quen luôn có mặt ổn định bên cạnh món thử mới',
        ],
        dontList: [
          'Không lén giấu rau lạ vào bên trong món quen làm con mất lòng tin',
          'Không nhảy cóc từ đồ khô giòn sang súp nhớt trơn đột ngột',
        ],
        visualCards: [
          { title: '1 món mỏ neo', cue: 'Món con ăn chắc nhất' },
          { title: 'Đổi 1 đặc điểm', cue: 'Cùng màu hoặc độ giòn' },
          { title: 'Cho sờ và ngửi', cue: 'Chưa cần nuốt ngay' },
        ],
      },
      examples: [
        {
          id: 'ex-chain-crispy-chain',
          title: 'Chuỗi món giòn: Bánh quy → Bánh gạo → Khoai lát nướng',
          levelBadge: 'Ví dụ 1 · Nhóm giòn',
          objectsToPrepare: [
            '2 lát bánh con quen ăn',
            '1 lát mỏng món nối chuỗi cùng tông màu vàng nhạt',
          ],
          summary:
            'Giữ nguyên cảm giác “cắn giòn rộp” mà đổi nhẹ nguyên liệu sang khoai tây hoặc bí đỏ nướng khô.',
          steps: [
            'Ăn chung 2 miếng bánh quy hoặc bánh gạo quen trước.',
            'Đưa miếng khoai lát nướng giòn rất mỏng cho con bẻ thử bằng tay nghe tiếng “rắc”.',
            'Khen khi con đưa lên ngửi hoặc chạm nhẹ vào môi.',
          ],
          cueText: 'Nghe tiếng giòn rộp rộp vui tai nè!',
        },
        {
          id: 'ex-chain-shape-pasta',
          title: 'Giữ nguyên vị quen, đổi nhẹ hình cắt hoặc kích thước mới',
          levelBadge: 'Ví dụ 2 · Đổi hình',
          summary:
            'Nếu con chỉ ăn mì ống hoặc bánh mì cắt vuông, đổi nhẹ sang hình tam giác cùng vị quen.',
          steps: [
            'Dùng chính loại bánh mì hoặc mì con hay ăn nhưng cắt thành hình thanh dài nhỏ.',
            'Cho con tự nhặt xếp thành ngôi sao trên đĩa cùng mẹ.',
            'Mời con cắn thử 1 đầu nhỏ xem có giống vị mọi ngày không.',
          ],
          cueText: 'Vị y hệt hôm qua, chỉ đổi hình thanh dài thôi nè!',
        },
      ],
      observations: {
        items: [
          'Con không đẩy khay hay nôn ọe khi nhìn thấy món nối chuỗi đặt cạnh món quen.',
          'Sau 5–10 lần làm quen tự nhiên, con dám cắn thử một góc nhỏ món mới.',
        ],
      },
      sources: [
        {
          document: 'Tài liệu can thiệp Ăn uống SOS Feeding 6 nấc & Food Chaining nội bộ',
          location: 'Mục Nối chuỗi thức ăn theo thuộc tính cảm giác và quy tắc 1 biến đổi',
          note: 'Giữ nguyên cảnh báo an toàn hóc sặc, dị ứng và không ép ăn.',
        },
      ],
    },
    quiz: [
      {
        question: 'Nguyên tắc cốt lõi của Food Chaining (Nối chuỗi món ăn) là gì?',
        options: [
          'Xuất phát từ món con ăn quen, mỗi bước chỉ thay đổi 1 đặc điểm gần gũi như độ giòn hoặc hình dáng.',
          'Trộn nhiều loại rau có mùi hăng vào giữa nắm cơm con thích để giấu đi.',
          'Bắt con bỏ đói hoàn toàn nếu không ăn món mới ngay.',
        ],
        correctIndex: 0,
        explanation:
          'Thay đổi nhỏ có kiểm soát giữ niềm tin và giúp hệ cảm giác miệng thích nghi dần.',
      },
      {
        question: 'Vì sao không nên giấu bí mật nguyên liệu lạ bên trong món ăn quen của con?',
        options: [
          'Khi phát hiện kết cấu hoặc mùi khác lạ, con có thể sợ và bỏ luôn cả món gốc quen duy nhất.',
          'Vì mất thời gian nấu nướng.',
          'Vì trẻ không bao giờ nhận ra sự khác biệt.',
        ],
        correctIndex: 0,
        explanation: 'Trẻ rất nhạy kết cấu; minh bạch món trên đĩa giúp con an tâm ăn uống.',
      },
      {
        question:
          'Nếu trong 3 lần đầu đặt món cầu nối cạnh đĩa, con mới chỉ nhìn và chạm tay, điều đó có tốt không?',
        options: [
          'Rất tốt — chạm và ngửi là những nấc làm quen bình thường trước khi dám nếm.',
          'Thất bại hoàn toàn, nên ép mở miệng con ra.',
          'Không cần đặt món quen bên cạnh nữa.',
        ],
        correctIndex: 0,
        explanation:
          'Theo lộ trình SOS Feeding, làm quen bằng mắt, tay và mũi là bước đệm không thể thiếu.',
      },
    ],
  },
  {
    id: 'lesson-calm-mealtime-routine',
    topicId: 'feeding-gi',
    primaryProblemId: 'feeding-gi',
    matchedProblemIds: ['feeding-gi', 'emotion-sleep'],
    title: 'Xây nếp ngồi ăn nhẹ nhàng',
    shortDescription: 'Giữ giờ ăn đều 15–20 phút, giảm xao nhãng và không ép.',
    methodTag: 'Cấu trúc bữa ăn tích cực',
    durationLabel: 'Mỗi bữa ăn',
    ages: ['2-4', '4-6', '6-8'],
    illustration: stickerPlace,
    simulationKey: 'introduce-foods',
    sourceIds: [],
    demo: {
      mode: 'simulation',
      title: 'Khung giờ ăn 15–20 phút tắt màn hình, ghế kê chân vững và thẻ báo trong bữa',
      duration: '01:55',
      keyTakeaway:
        'Chân chạm chỗ tựa vững, thời lượng gọn 15–20 phút và thẻ báo “Hết rồi / Xin thêm” giúp bữa ăn bớt nước mắt.',
      chapters: [
        { time: '00:00', label: 'Kê chân vững & tắt màn hình' },
        { time: '00:40', label: 'Đĩa chia ngăn + 1 thẻ giao tiếp' },
        { time: '01:15', label: 'Dừng bữa nhẹ nhàng sau 15–20p' },
      ],
      subtitles: [
        'Đặt ghế kê chân vững giúp cơ hàm và cơ bụng con ổn định tốt hơn khi nhai nuốt.',
        'Chuẩn bị sẵn thẻ nhỏ “Xin thêm / Đủ rồi” để con không phải gào khóc hay hất bát xuống sàn.',
        'Kết thúc bữa nhẹ nhàng sau 15–20 phút với chiếc khay “Chưa ăn hôm nay”.',
      ],
    },
    reading: {
      goal: 'Giúp con ngồi bàn ăn ổn định, giảm chống đối và giao tiếp lịch sự nhu cầu trong bữa ăn.',
      understand: {
        summary:
          'Bữa ăn kéo dài hàng giờ, vừa ăn vừa xem điện thoại hoặc rượt đút khiến trẻ mất cảm giác no đói tự nhiên.',
        details: [
          'Bàn chân lơ lửng không điểm tựa làm trẻ nhanh mỏi lưng, khó giữ thăng bằng hàm để nhai.',
          'Khoảng trống 2,5–3 giờ giữa các bữa giúp con vào bàn với cơn đói thật sự nhẹ nhàng.',
        ],
      },
      practice: {
        startNow:
          'Kiểm tra chiếc ghế ăn của con để đảm bảo bàn chân đặt vững trên thanh gác hoặc hộp kê.',
        steps: [
          'Tắt tivi, điện thoại trước giờ ăn 10 phút; rửa tay sạch và ngồi vào bàn cùng gia đình.',
          'Dùng đĩa chia ngăn rõ ràng (ngăn món quen + ngăn nhỏ món mới) kèm thẻ “Đủ rồi / Xin thêm”.',
          'Đặt đồng hồ 15–20 phút để bữa ăn diễn ra thư thái, không giục dồn dập.',
          'Khi hết giờ hoặc con báo đủ, cho con tự bỏ miếng dư vào “bát tạm biệt” rồi đứng lên vui vẻ.',
        ],
        doList: [
          'Kê chân vững cho con ở ghế ăn (góc gối khoảng 90 độ)',
          'Giữ lịch bữa chính – bữa phụ cách nhau khoảng 2,5–3 giờ chỉ uống nước lọc ở giữa',
        ],
        dontList: [
          'Không bế đi rong rượt đút hay mở video khi con ngậm cơm',
          'Không ép ăn cố miếng cuối khi con đã quay đầu hoặc báo “Đủ rồi”',
        ],
        visualCards: [
          { title: 'Kê chân vững', cue: 'Nhanh mỏi nếu chân lơ lửng' },
          { title: 'Không màn hình', cue: 'Tập trung cảm nhận món' },
          { title: 'Gọn 15–20 phút', cue: 'Bữa ăn vui và nhẹ' },
        ],
      },
      examples: [
        {
          id: 'ex-meal-needs-card',
          title: 'Dùng thẻ giao tiếp: Trong bữa ăn con muốn nói gì',
          levelBadge: 'Thực hành chính',
          objectsToPrepare: ['Thẻ “Xin thêm” và “Đủ rồi / Nghỉ ăn”', '1 đĩa chia ngăn quen thuộc'],
          summary: 'Dạy con chỉ thẻ hoặc nói ngắn thay vì hất thìa, đẩy khay cơm xuống đất.',
          steps: [
            'Đặt 2 thẻ ép nhựa sạch ngay góc khay ăn của con.',
            'Khi thấy con bắt đầu quay mặt hoặc nhăn mặt, gợi ý ngay: “Con đủ rồi à? Chỉ thẻ Nghỉ nhé”.',
            'Đáp ứng cất bát ngay khi con chỉ thẻ đúng để con tin không cần quấy khóc.',
          ],
          cueText: 'Con muốn thêm hay đủ rồi thì chỉ thẻ nhé!',
          activityId: 'feeding-meal-needs',
          activityLabel: 'Bắt đầu cùng con',
        },
        {
          id: 'ex-meal-footrest-setup',
          title: 'Chỉnh tư thế ghế ăn 90–90–90 và bát tạm biệt thức ăn',
          levelBadge: 'Chuẩn bị bàn ăn',
          summary: 'Chân chạm mặt phẳng vững làm con ngồi yên lâu hơn hẳn mà không ngọ nguậy.',
          steps: [
            'Kê thêm hộp gỗ hoặc ghế nhỏ dưới chân con sao cho bàn chân đặt phẳng.',
            'Đặt thêm 1 chiếc chén nhỏ góc bàn làm “bát tạm biệt” cho món con chưa muốn chạm.',
            'Cuối bữa cùng con bỏ 1 miếng dư vào bát tạm biệt và nói: “Tạm biệt nhé!”.',
          ],
          cueText: 'Chân chạm vững rồi, mình ngồi ăn nhé!',
        },
      ],
      observations: {
        items: [
          'Con ngồi yên trên ghế ăn được từ 10–15 phút mà không leo xuống liên tục.',
          'Hành vi hất đĩa hoặc khóc đòi ra khỏi bàn giảm nhờ có thẻ “Đủ rồi”.',
        ],
      },
      sources: [
        {
          document: 'Sách Đánh thức ngôn ngữ ở trẻ tự kỷ & Hướng dẫn cấu trúc bàn ăn nội bộ',
          location: 'Chuyên đề Tư thế 90–90–90, giới hạn bữa 20 phút & thẻ nhu cầu bữa ăn',
          note: 'Liên kết với hoạt động Trong bữa ăn con muốn nói gì trong Góc của con.',
        },
      ],
    },
    quiz: [
      {
        question: 'Vì sao kê điểm tựa vững dưới bàn chân lại giúp trẻ ăn uống tốt hơn?',
        options: [
          'Giúp thân mình ổn định vững chắc, từ đó hỗ trợ kiểm soát cơ hàm khi nhai nuốt.',
          'Vì nhìn chiếc ghế đẹp hơn.',
          'Để con nhảy lên ghế dễ hơn.',
        ],
        correctIndex: 0,
        explanation:
          'Thân mình vững chắc là nền tảng trực tiếp giúp trẻ tập trung nhai nuốt an toàn.',
      },
      {
        question:
          'Cách tốt nhất để giảm hành vi hất bát đồ ăn xuống sàn khi con không muốn ăn nữa là gì?',
        options: [
          'Dạy con chỉ thẻ “Đủ rồi” hoặc bỏ miếng đó vào bát tạm biệt rồi tôn trọng kết thúc bữa.',
          'Giữ chặt tay con và đút cố thêm 3 thìa nữa.',
          'Bật điện thoại thật to để con quên mất đang ăn.',
        ],
        correctIndex: 0,
        explanation: 'Cho con tín hiệu từ chối hợp lệ thay thế hoàn toàn nhu cầu phải hất đổ khay.',
      },
      {
        question:
          'Khoảng thời gian hợp lý cho một bữa ăn chính không áp lực của trẻ nhỏ là bao lâu?',
        options: [
          'Khoảng 15–20 phút trong không khí thoải mái, không màn hình.',
          'Kéo dài liên tục 90 phút trên khắp nhà.',
          'Chỉ 2 phút phải nuốt xong ngay.',
        ],
        correctIndex: 0,
        explanation: 'Bữa ăn gọn 15–20 phút giữ được sự hứng thú và nhịp đói no tự nhiên.',
      },
    ],
  },
];
