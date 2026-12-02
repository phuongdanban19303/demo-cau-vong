import { CARD_ILLUSTRATIONS } from '@/assets/illustrations';
import type {
  ActivityCardOption,
  ActivityDefinition,
  BallRollOutcome,
  CommunicationModality,
  PlayMode,
  SkillGroupDefinition,
  SkillGroupId,
  StepSupportSummary,
  SupportLevel,
} from '../types/activity.types';

export const SUPPORT_LEVEL_OPTIONS: Array<{ value: SupportLevel; label: string }> = [
  { value: 'independent', label: 'Con tự làm' },
  { value: 'prompted', label: 'Có gợi ý' },
  { value: 'not-done', label: 'Chưa thực hiện' },
];

export const MODALITY_OPTIONS: Array<{ value: CommunicationModality; label: string }> = [
  { value: 'touch-card', label: 'Chạm thẻ trên màn hình' },
  { value: 'point-real', label: 'Chỉ đồ thật' },
  { value: 'spoken', label: 'Nói / phát âm' },
];

export const BALL_OUTCOME_OPTIONS: Array<{ value: BallRollOutcome; label: string }> = [
  { value: 'rolled-towards', label: 'Bóng lăn về phía rổ (chưa tới đích)' },
  { value: 'reached-basket', label: 'Bóng lăn tới rổ' },
];

export const SKILL_GROUPS: SkillGroupDefinition[] = [
  {
    id: 'comm-language',
    title: 'Giao tiếp và ngôn ngữ',
    childTitle: 'Con muốn nói',
    childImage: CARD_ILLUSTRATIONS.ball,
    description: 'Giúp con bày tỏ lựa chọn, chào hỏi và xin đồ vật cùng bố mẹ.',
    status: 'ready',
    previewActivityTitle: 'Con muốn chơi gì?',
    primaryActivityId: 'comm-what-to-play',
    activityIds: ['comm-what-to-play', 'comm-greet-wave', 'comm-point-need', 'feeding-meal-needs'],
    toneClass: 'domain-communication',
  },
  {
    id: 'cognition',
    title: 'Nhận thức',
    childTitle: 'Con tìm hình',
    childImage: CARD_ILLUSTRATIONS.sockBlueStripe,
    description: 'Ghép đôi, phân loại vào giỏ và ghi nhớ đồ vật quen thuộc cùng bố mẹ.',
    status: 'ready',
    previewActivityTitle: 'Tìm chiếc tất giống nhau',
    primaryActivityId: 'cog-match-socks',
    activityIds: ['cog-match-socks', 'cog-sort-two-baskets', 'cog-memory-hide'],
    toneClass: 'domain-repetitive',
  },
  {
    id: 'motor',
    title: 'Vận động tinh và thô',
    childTitle: 'Con vận động',
    childImage: CARD_ILLUSTRATIONS.ballRollEyeLevel,
    description: 'Phối hợp tay mắt qua dán hình, gắp vật, lăn bóng và ném bóng ngoài đời.',
    status: 'ready',
    previewActivityTitle: 'Dán hình vào ô & Lăn bóng tới rổ',
    primaryActivityId: 'motor-fine-sticker',
    activityIds: [
      'motor-fine-sticker',
      'motor-gross-roll-ball',
      'motor-fine-pinch',
      'motor-gross-throw-basket',
    ],
    toneClass: 'domain-sensory',
  },
  {
    id: 'self-care',
    title: 'Tự lập cá nhân',
    childTitle: 'Con tự làm',
    childImage: CARD_ILLUSTRATIONS.shoesDoneNeat,
    description: 'Thực hiện từng bước cất giày, rửa tay và dọn đồ chơi cùng bố mẹ.',
    status: 'ready',
    previewActivityTitle: 'Cất giày khi về nhà',
    primaryActivityId: 'self-care-shoes',
    activityIds: [
      'self-care-shoes',
      'self-care-wash-hands',
      'self-care-tidy-toys',
      'sensory-rest-choice',
      'emotion-bedtime-sequence',
    ],
    toneClass: 'domain-feeding-gi',
  },
  {
    id: 'social-play',
    title: 'Chơi cùng nhau',
    childTitle: 'Chơi cùng nhau',
    childImage: CARD_ILLUSTRATIONS.turnChild,
    description: 'Nhận và trao lượt qua lại, ú òa và xếp tháp khi chơi cùng bố mẹ.',
    status: 'ready',
    previewActivityTitle: 'Bóng đến lượt ai?',
    primaryActivityId: 'social-turn-ball',
    activityIds: ['social-turn-ball', 'social-peekaboo', 'social-build-block'],
    toneClass: 'domain-emotion-sleep',
  },
];

export const ACTIVITIES: ActivityDefinition[] = [
  {
    id: 'comm-what-to-play',
    groupId: 'comm-language',
    kind: 'choice',
    title: 'Con muốn chơi gì?',
    childTitle: 'Chọn đồ chơi',
    childImage: CARD_ILLUSTRATIONS.ball,
    childPrepPrompt: 'Con lấy quả bóng và chiếc ô tô rủ bố mẹ nhé!',
    subtitle: 'Chọn một món đồ chơi và nhận đáp ứng ngay từ bố mẹ',
    goal: 'Trẻ bày tỏ một lựa chọn giữa quả bóng và ô tô đồ chơi, thấy người lớn đáp lại đúng lựa chọn đó.',
    prepMaterials: ['1 quả bóng quen thuộc của con', '1 chiếc ô tô đồ chơi'],
    parentInstruction:
      'Đặt quả bóng và chiếc ô tô trước mặt trong tầm nhìn của con, rồi bấm Bắt đầu cùng con.',
    childPrompt: 'Con muốn chơi gì?',
    parentActionReminder:
      'Hãy đưa đúng món đồ thật cho con ngay lúc này (quả bóng hoặc chiếc ô tô) để con thấy lựa chọn của mình được đáp lại.',
    linkedMaterialIds: ['sol-comm-2'],
    options: [
      {
        id: 'ball',
        label: 'Bóng',
        parentLabel: 'Quả bóng',
        nounPhrase: 'quả bóng',
        image: CARD_ILLUSTRATIONS.ball,
        alt: 'Bóng đồ chơi',
      },
      {
        id: 'car',
        label: 'Ô tô',
        parentLabel: 'Chiếc ô tô',
        nounPhrase: 'ô tô',
        image: CARD_ILLUSTRATIONS.car,
        alt: 'Ô tô đồ chơi',
      },
    ],
  },
  {
    id: 'cog-match-socks',
    groupId: 'cognition',
    kind: 'match-pair',
    supportsRealObjects: true,
    title: 'Tìm chiếc tất giống nhau',
    childTitle: 'Ghép tất',
    childImage: CARD_ILLUSTRATIONS.sockBlueStripe,
    childPrepPrompt: 'Con chuẩn bị tìm đôi tất giống nhau cùng bố mẹ nhé!',
    subtitle: 'Ghép hai chiếc tất có cùng màu sắc và họa tiết thành một đôi',
    goal: 'Ghép hai vật có cùng hình mẫu và màu sắc trong cùng một lượt chơi.',
    prepMaterials: [
      '2 đôi tất dễ phân biệt (tất sọc xanh và tất chấm vàng, hoặc 2 đôi tất thật ở nhà)',
      '1 chiếc giỏ nhỏ đựng chiếc tất mẫu nếu chơi bằng tất thật',
    ],
    parentInstruction:
      'Đặt chiếc tất mẫu để con tìm chiếc giống mẫu bên dưới, hoặc chọn “Chơi bằng tất thật” nếu dùng tất ở nhà.',
    childPrompt: 'Con tìm chiếc giống mẫu nhé',
    parentActionReminder:
      'Khen con khi ghép được đôi tất, hoặc xác nhận điều quan sát được nếu gia đình chơi bằng tất thật.',
    linkedMaterialIds: ['sol-cog-socks'],
    options: [
      {
        id: 'sock-blue-stripe',
        label: 'Tất sọc xanh',
        parentLabel: 'Đôi tất sọc xanh',
        nounPhrase: 'tất sọc xanh',
        image: CARD_ILLUSTRATIONS.sockBlueStripe,
        alt: 'Chiếc tất sọc xanh',
      },
      {
        id: 'sock-yellow-dot',
        label: 'Tất chấm vàng',
        parentLabel: 'Đôi tất chấm vàng',
        nounPhrase: 'tất chấm vàng',
        image: CARD_ILLUSTRATIONS.sockYellowDot,
        alt: 'Chiếc tất chấm vàng',
      },
    ],
  },
  {
    id: 'motor-fine-sticker',
    groupId: 'motor',
    kind: 'real-world-guide',
    badgeLabel: 'Tinh',
    title: 'Dán hình vào ô',
    childTitle: 'Dán hình',
    childImage: CARD_ILLUSTRATIONS.stickerPeel,
    childPrepPrompt: 'Con lấy hình dán và tờ giấy rủ bố mẹ cùng làm nhé!',
    subtitle: 'Thực hành vận động tay: bóc hình dán lớn và dán vào ô đích trên giấy',
    goal: 'Rèn phối hợp ngón tay và mắt qua hai bước thực hành ngoài đời: bóc hình và dán vào ô.',
    prepMaterials: [
      '1 hình dán lớn dễ cầm bằng đầu ngón tay',
      '1 tờ giấy có vẽ sẵn ô đích rõ ràng',
    ],
    parentInstruction:
      'Đặt hình dán và tờ giấy trước mặt con. Bố mẹ có thể bóc sẵn một góc để con tự dán, rồi ghi nhận từng động tác.',
    childPrompt: 'Con bóc hình rồi dán vào ô nhé',
    parentActionReminder:
      'Quan sát con bóc hình và dán vào ô trên giấy thật, sau đó chọn mức hỗ trợ riêng cho từng động tác.',
    linkedMaterialIds: [],
    options: [],
    guideSteps: [
      {
        id: 'peel',
        title: 'Bước 1: Bóc hình',
        caption: 'Nhẹ nhàng nhấc một góc hình dán ra khỏi tờ giấy nền.',
        image: CARD_ILLUSTRATIONS.stickerPeel,
        alt: 'Cận cảnh bàn tay bóc hình dán',
      },
      {
        id: 'place',
        title: 'Bước 2: Dán vào ô',
        caption: 'Đưa hình dán đặt gọn vào ô đích trên cùng tờ giấy.',
        image: CARD_ILLUSTRATIONS.stickerPlace,
        alt: 'Cận cảnh bàn tay dán hình vào ô',
      },
    ],
    subSteps: [
      { id: 'peel', label: 'Động tác bóc hình' },
      { id: 'place', label: 'Động tác dán vào ô' },
    ],
  },
  {
    id: 'motor-gross-roll-ball',
    groupId: 'motor',
    kind: 'real-world-guide',
    badgeLabel: 'Thô',
    supportsBallOutcome: true,
    title: 'Lăn bóng tới rổ',
    childTitle: 'Lăn bóng',
    childImage: CARD_ILLUSTRATIONS.ballRollEyeLevel,
    childPrepPrompt: 'Con lấy quả bóng mềm và chiếc rổ rủ bố mẹ nhé!',
    subtitle: 'Thực hành lăn bóng mềm trên sàn từ điểm bắt đầu về phía chiếc rổ',
    goal: 'Rèn lực tay và định hướng không gian khi lăn bóng thật về phía rổ.',
    prepMaterials: ['1 quả bóng mềm vừa tay trẻ', '1 chiếc rổ đặt nằm ngang trên sàn làm đích'],
    parentInstruction:
      'Cho con xem hình vị trí bắt đầu và chiếc rổ, rồi đặt điện thoại xuống để con lăn bóng thật trên sàn.',
    childPrompt: 'Con lăn bóng về phía rổ nhé',
    parentActionReminder:
      'Sau khi đặt điện thoại xuống và quan sát con lăn bóng ngoài đời, xác nhận kết quả (dù bóng chưa vào rổ vẫn tính là đã thực hiện).',
    linkedMaterialIds: [],
    options: [],
    guideSteps: [
      {
        id: 'roll',
        title: 'Đặt bóng ở điểm bắt đầu và lăn về phía rổ',
        caption: 'Đặt điện thoại xuống, ngồi cùng con trên sàn và lăn bóng về phía chiếc rổ.',
        image: CARD_ILLUSTRATIONS.ballRollEyeLevel,
        alt: 'Hình minh họa ngang tầm nhìn lăn bóng từ điểm bắt đầu về phía rổ',
      },
    ],
  },
  {
    id: 'self-care-shoes',
    groupId: 'self-care',
    kind: 'real-world-guide',
    defaultStepSupport: 'not-done',
    prevLabel: 'Xem lại',
    nextLabel: 'Sang bước kế tiếp',
    title: 'Cất giày khi về nhà',
    childTitle: 'Cất giày',
    childImage: CARD_ILLUSTRATIONS.shoesDoneNeat,
    childPrepPrompt: 'Con ra góc cửa lấy đôi giày cùng bố mẹ nhé!',
    subtitle: 'Thực hiện chuỗi 3 bước quen thuộc ở góc cửa ra vào',
    goal: 'Thực hiện một việc tự lập quen thuộc theo trình tự: tháo giày, xếp thành đôi, đặt lên kệ.',
    prepMaterials: [
      'Đôi giày quen thuộc của con ở góc cửa ra vào',
      'Chiếc kệ giày thấp vừa tầm với của con',
    ],
    parentInstruction:
      'Cho con xem từng ảnh theo trình tự ở góc cửa ra vào. Gia đình có thể dừng sớm bất cứ lúc nào và ghi nhận từng bước đã quan sát.',
    childPrompt: 'Mình cùng cất giày gọn gàng nhé',
    parentActionReminder:
      'Ghi nhận mức hỗ trợ cho từng bước con đã làm (bấm qua ảnh không tự đánh dấu xong; có thể kết thúc sớm và lưu phần đã làm).',
    linkedMaterialIds: [],
    options: [],
    guideSteps: [
      {
        id: 'takeoff',
        title: 'Tháo giày',
        caption: 'Ngồi ở cửa và tháo từng chiếc giày ra khỏi chân.',
        image: CARD_ILLUSTRATIONS.shoesTakeOff,
        alt: 'Tháo giày ở góc cửa ra vào',
      },
      {
        id: 'pair',
        title: 'Xếp thành đôi',
        caption: 'Đưa hai chiếc giày đặt cạnh nhau cho ngay ngắn.',
        image: CARD_ILLUSTRATIONS.shoesPair,
        alt: 'Xếp hai chiếc giày thành đôi',
      },
      {
        id: 'rack',
        title: 'Đặt lên kệ',
        caption: 'Cầm đôi giày đặt lên chiếc kệ thấp ở góc cửa.',
        image: CARD_ILLUSTRATIONS.shoesRack,
        alt: 'Đặt đôi giày lên kệ thấp',
      },
    ],
    guideCompletion: {
      id: 'done',
      title: 'Đôi giày đã nằm ngay ngắn trên kệ!',
      caption: 'Hoan hô! Góc cửa ra vào đã sạch sẽ và gọn gàng rồi.',
      image: CARD_ILLUSTRATIONS.shoesDoneNeat,
      alt: 'Đôi giày đã nằm ngay ngắn trên kệ',
    },
    subSteps: [
      { id: 'takeoff', label: 'Tháo giày' },
      { id: 'pair', label: 'Xếp thành đôi' },
      { id: 'rack', label: 'Đặt lên kệ' },
    ],
  },
  {
    id: 'social-turn-ball',
    groupId: 'social-play',
    kind: 'turn-taking',
    turnInstructions: {
      object: 'Quả bóng mềm',
      image: CARD_ILLUSTRATIONS.ball,
      cue: 'Hai người lăn bóng thật cho nhau rồi bấm Đổi lượt',
      action: 'nhận và trao lượt lăn bóng',
      observations: [
        'Con lăn bóng lại cho mẹ sau một lần nhắc',
        'Con chờ tới lượt và tự lăn bóng sang cho bố/mẹ',
      ],
    },
    badgeLabel: 'Luân phiên',
    title: 'Bóng đến lượt ai?',
    childTitle: 'Chơi bóng',
    childImage: CARD_ILLUSTRATIONS.turnChild,
    childPrepPrompt: 'Con lấy bóng và rủ bố mẹ nhé!',
    subtitle: 'Ngồi đối diện nhau, nhận biết lượt và lăn bóng qua lại giữa hai người',
    goal: 'Trẻ nhận biết lượt của mình, lăn bóng qua lại cùng người lớn và chờ tới lượt.',
    prepMaterials: [
      '1 quả bóng mềm vừa tay trẻ (cùng quả bóng từ bài vận động)',
      'Hai thẻ lượt: “Lượt con” và “Lượt bố/mẹ”',
    ],
    parentInstruction:
      'Hai người ngồi đối diện nhau với quả bóng mềm, chọn người bắt đầu bên dưới rồi bấm Bắt đầu cùng con.',
    childPrompt: 'Bóng đến lượt ai?',
    parentActionReminder:
      'Xác nhận điều quan sát được khi hai người chuyền bóng ngoài đời (số lần bấm Đổi lượt chỉ dùng để dẫn trò chơi).',
    linkedMaterialIds: [],
    options: [
      {
        id: 'child',
        label: 'Lượt con',
        parentLabel: 'Lượt con',
        nounPhrase: 'con',
        image: CARD_ILLUSTRATIONS.turnChild,
        alt: 'Hình trẻ — Lượt con',
      },
      {
        id: 'parent',
        label: 'Lượt bố/mẹ',
        parentLabel: 'Lượt bố/mẹ',
        nounPhrase: 'bố/mẹ',
        image: CARD_ILLUSTRATIONS.turnParent,
        alt: 'Hình người lớn — Lượt bố/mẹ',
      },
    ],
  },
  {
    id: 'comm-greet-wave',
    groupId: 'comm-language',
    kind: 'choice',
    badgeLabel: 'Tương tác',
    title: 'Chào hỏi & Vẫy tay cùng bố mẹ',
    childTitle: 'Chào bố mẹ',
    childImage: CARD_ILLUSTRATIONS.greetingWave,
    childPrepPrompt: 'Con nhìn bố mẹ rồi vẫy tay chào nhé!',
    subtitle: 'Giao tiếp mắt, vẫy tay hoặc nói “Xin chào” khi tương tác 1-1',
    goal: 'Tạo phản xạ chào hỏi tự nhiên khi gặp hoặc tạm biệt người thân.',
    prepMaterials: ['Bố mẹ ngồi ngang tầm mắt với con', 'Không gian yên tĩnh, ít gây xao nhãng'],
    parentInstruction:
      'Bố mẹ vẫy tay tươi cười và nói “Xin chào” trước mặt con, chờ 5 giây để con đáp lại rồi ghi nhận.',
    childPrompt: 'Con chào bố mẹ thế nào nhỉ?',
    parentActionReminder:
      'Hãy vẫy tay và khen ngợi ngay khi con nhìn mắt, giơ tay chào hoặc bật âm đáp lại.',
    linkedMaterialIds: [],
    options: [
      {
        id: 'wave-hand',
        label: 'Vẫy tay chào',
        parentLabel: 'Vẫy tay chào',
        nounPhrase: 'vẫy tay chào',
        image: CARD_ILLUSTRATIONS.greetingWave,
        alt: 'Bé vẫy tay chào',
      },
      {
        id: 'say-hello',
        label: 'Nói Xin chào',
        parentLabel: 'Nói Xin chào',
        nounPhrase: 'nói xin chào',
        image: CARD_ILLUSTRATIONS.greetingSay,
        alt: 'Bé và bố mẹ chào nhau',
      },
    ],
  },
  {
    id: 'comm-point-need',
    groupId: 'comm-language',
    kind: 'choice',
    badgeLabel: 'Tương tác',
    title: 'Chỉ tay xin món con thích',
    childTitle: 'Xin món thích',
    childImage: CARD_ILLUSTRATIONS.ball,
    childPrepPrompt: 'Con chỉ tay vào món con muốn xin bố mẹ nhé!',
    subtitle: 'Tập giao tiếp bằng chỉ tay kết hợp nhìn mắt bố mẹ trước khi nhận đồ',
    goal: 'Khuyến khích trẻ chủ động chỉ tay thay vì kéo tay bố mẹ hay khóc.',
    prepMaterials: ['1 quả bóng quen thuộc của con', '1 chiếc ô tô hoặc món đồ chơi con yêu thích'],
    parentInstruction:
      'Bố mẹ giơ hai món đồ ở tầm mắt nhưng hơi xa tay với một chút để khuyến khích con chỉ tay xin.',
    childPrompt: 'Con muốn xin món nào?',
    parentActionReminder:
      'Trao ngay món đồ cho con khi con chỉ tay hoặc chạm thẻ và gọi tên rõ ràng.',
    linkedMaterialIds: [],
    options: [
      {
        id: 'ask-ball',
        label: 'Xin quả bóng',
        parentLabel: 'Xin quả bóng',
        nounPhrase: 'quả bóng',
        image: CARD_ILLUSTRATIONS.ball,
        alt: 'Xin quả bóng',
      },
      {
        id: 'ask-car',
        label: 'Xin chiếc ô tô',
        parentLabel: 'Xin chiếc ô tô',
        nounPhrase: 'chiếc ô tô',
        image: CARD_ILLUSTRATIONS.car,
        alt: 'Xin chiếc ô tô',
      },
    ],
  },
  {
    id: 'cog-sort-two-baskets',
    groupId: 'cognition',
    kind: 'real-world-guide',
    badgeLabel: 'Tương tác',
    title: 'Phân loại bóng và ô tô vào hai giỏ',
    childTitle: 'Chia hai giỏ',
    childImage: CARD_ILLUSTRATIONS.sortBall,
    childPrepPrompt: 'Con cùng bố mẹ chia bóng và ô tô vào hai giỏ nhé!',
    subtitle: 'Phân loại đồ chơi thật theo 2 nhóm quen thuộc cùng bố mẹ',
    goal: 'Rèn kỹ năng quan sát, phân nhóm và làm theo hướng dẫn 2 bước ngoài đời.',
    prepMaterials: [
      '2–3 quả bóng và 2–3 chiếc ô tô trộn lẫn trên thảm',
      '2 chiếc giỏ hoặc hộp đặt cạnh nhau',
    ],
    parentInstruction:
      'Đặt một quả bóng làm mẫu vào giỏ trái, một chiếc ô tô vào giỏ phải, rồi mời con nhặt tiếp từng món.',
    childPrompt: 'Mình cùng chia bóng và ô tô vào hai giỏ nhé',
    parentActionReminder:
      'Quan sát con đặt từng món vào giỏ tương ứng rồi chọn mức hỗ trợ bên dưới.',
    linkedMaterialIds: [],
    options: [],
    guideSteps: [
      {
        id: 'sort-ball',
        title: 'Bỏ bóng vào giỏ bên trái',
        caption: 'Con cầm quả bóng thả vào chiếc giỏ bên trái cùng bố mẹ.',
        image: CARD_ILLUSTRATIONS.sortBall,
        alt: 'Quả bóng vào giỏ trái',
      },
      {
        id: 'sort-car',
        title: 'Bỏ ô tô vào giỏ bên phải',
        caption: 'Con cầm chiếc ô tô đặt vào chiếc giỏ bên phải.',
        image: CARD_ILLUSTRATIONS.sortCar,
        alt: 'Ô tô vào giỏ phải',
      },
    ],
    subSteps: [
      { id: 'sort-ball', label: 'Chọn đúng giỏ bóng' },
      { id: 'sort-car', label: 'Chọn đúng giỏ ô tô' },
    ],
  },
  {
    id: 'cog-memory-hide',
    groupId: 'cognition',
    kind: 'real-world-guide',
    badgeLabel: 'Tương tác',
    title: 'Tìm đồ vật giấu dưới khăn',
    childTitle: 'Tìm dưới khăn',
    childImage: CARD_ILLUSTRATIONS.findToy,
    childPrepPrompt: 'Con nhìn kỹ xem bố mẹ giấu đồ chơi dưới khăn nào nhé!',
    subtitle: 'Ghi nhớ vị trí món đồ chơi quen thuộc được bố mẹ phủ khăn',
    goal: 'Phát triển trí nhớ làm việc và sự chú ý thị giác khi tương tác với người lớn.',
    prepMaterials: ['1 chiếc ô tô hoặc quả bóng nhỏ', '1 chiếc khăn mỏng sạch'],
    parentInstruction:
      'Cho con nhìn rõ món đồ chơi, đặt khăn phủ lên trước mặt con rồi hỏi “Ô tô đâu rồi?” để con mở khăn.',
    childPrompt: 'Đồ chơi trốn dưới khăn rồi, con tìm giúp bố mẹ nhé!',
    parentActionReminder:
      'Ghi nhận phản ứng của con khi lật khăn tìm đồ và niềm vui tương tác cùng bố mẹ.',
    linkedMaterialIds: [],
    options: [],
    guideSteps: [
      {
        id: 'watch-hide',
        title: 'Nhìn bố mẹ giấu đồ chơi',
        caption: 'Hai người cùng nhìn chiếc ô tô được đặt gọn dưới tấm khăn.',
        image: CARD_ILLUSTRATIONS.hideToy,
        alt: 'Nhìn giấu chiếc ô tô',
      },
      {
        id: 'find-under',
        title: 'Mở khăn tìm đồ chơi',
        caption: 'Con dùng tay nhấc chiếc khăn lên và reo vui khi thấy đồ chơi.',
        image: CARD_ILLUSTRATIONS.findToy,
        alt: 'Tìm thấy đồ chơi vui vẻ',
      },
    ],
  },
  {
    id: 'motor-fine-pinch',
    groupId: 'motor',
    kind: 'real-world-guide',
    badgeLabel: 'Tinh',
    title: 'Gắp vật nhỏ bỏ vào hộp',
    childTitle: 'Gắp vào hộp',
    childImage: CARD_ILLUSTRATIONS.pinchPiece,
    childPrepPrompt: 'Con dùng hai ngón tay nhặt từng món bỏ vào hộp nhé!',
    subtitle: 'Rèn lực kẹp ngón cái – ngón trỏ khi nhặt thả vật cùng bố mẹ',
    goal: 'Tăng khéo léo bàn tay và phối hợp tay mắt qua hoạt động thả vào hộp.',
    prepMaterials: [
      '5–6 cục bông mềm hoặc miếng xếp hình lớn an toàn',
      '1 chiếc hộp nhựa miệng rộng',
    ],
    parentInstruction:
      'Ngồi cạnh con, làm mẫu dùng 2 ngón tay nhặt từng món thả vào hộp cho con nghe tiếng vui tai.',
    childPrompt: 'Con dùng hai ngón tay bỏ vào hộp cùng bố mẹ nhé',
    parentActionReminder: 'Ghi nhận mức hỗ trợ lúc con nhặt bằng ngón tay và lúc thả vào hộp.',
    linkedMaterialIds: [],
    options: [],
    guideSteps: [
      {
        id: 'pinch',
        title: 'Nhặt bằng hai đầu ngón tay',
        caption: 'Dùng ngón cái và ngón trỏ giữ nhẹ món đồ chơi nhỏ.',
        image: CARD_ILLUSTRATIONS.pinchPiece,
        alt: 'Dùng hai ngón tay nhặt',
      },
      {
        id: 'drop',
        title: 'Thả gọn vào trong hộp',
        caption: 'Đưa tay qua miệng hộp và mở ngón tay thả xuống.',
        image: CARD_ILLUSTRATIONS.dropPiece,
        alt: 'Thả vào hộp',
      },
    ],
    subSteps: [
      { id: 'pinch', label: 'Nhặt bằng hai ngón' },
      { id: 'drop', label: 'Thả gọn vào hộp' },
    ],
  },
  {
    id: 'motor-gross-throw-basket',
    groupId: 'motor',
    kind: 'real-world-guide',
    badgeLabel: 'Thô',
    supportsBallOutcome: true,
    ballAction: 'ném',
    title: 'Ném bóng mềm vào rổ cùng bố mẹ',
    childTitle: 'Ném bóng rổ',
    childImage: CARD_ILLUSTRATIONS.throwBall,
    childPrepPrompt: 'Con đứng gần rổ rồi tung bóng vào rổ cùng bố mẹ nhé!',
    subtitle: 'Vận động toàn thân và định hướng khoảng cách khi ném bóng thật',
    goal: 'Phối hợp tay – vai – mắt và chia sẻ niềm vui vận động cùng bố mẹ.',
    prepMaterials: ['1 quả bóng mềm nhẹ', '1 chiếc rổ đặt cách con khoảng 1 mét'],
    parentInstruction:
      'Giữ rổ hoặc đứng cổ vũ bên cạnh, khen con cố gắng dù bóng chạm vành rổ hay rơi gần rổ.',
    childPrompt: 'Con ném bóng vào rổ nhé!',
    parentActionReminder:
      'Xác nhận kết quả quan sát được sau khi con và bố mẹ thực hành ném bóng ngoài đời.',
    linkedMaterialIds: [],
    options: [],
    guideSteps: [
      {
        id: 'aim-throw',
        title: 'Nhìn rổ và tung nhẹ bóng',
        caption: 'Cầm bóng bằng hai tay, nhìn vào chiếc rổ trước mặt rồi tung nhẹ về phía trước.',
        image: CARD_ILLUSTRATIONS.throwBall,
        alt: 'Ném bóng mềm về phía rổ',
      },
    ],
  },
  {
    id: 'self-care-wash-hands',
    groupId: 'self-care',
    kind: 'real-world-guide',
    badgeLabel: 'Tự lập',
    defaultStepSupport: 'not-done',
    prevLabel: 'Xem lại',
    nextLabel: 'Sang bước kế tiếp',
    title: 'Rửa tay sạch trước khi ăn',
    childTitle: 'Rửa tay sạch',
    childImage: CARD_ILLUSTRATIONS.washWet,
    childPrepPrompt: 'Con ra bồn rửa tay cùng bố mẹ trước giờ ăn nhé!',
    subtitle: 'Thực hiện trình tự 3 bước vệ sinh tay cùng người lớn',
    goal: 'Hình thành thói quen rửa tay theo đúng trình tự trước bữa ăn.',
    prepMaterials: ['Bồn rửa tay có ghế kê vừa tầm con', 'Xà phòng dịu nhẹ và khăn lau tay'],
    parentInstruction:
      'Hướng dẫn con theo từng bước bên dưới, hỗ trợ khi mở vòi nước và lau tay khô.',
    childPrompt: 'Mình cùng rửa tay thật sạch nhé!',
    parentActionReminder: 'Ghi nhận mức hỗ trợ theo từng bước rửa tay thực tế của con.',
    linkedMaterialIds: [],
    options: [],
    guideSteps: [
      {
        id: 'wet',
        title: 'Làm ướt hai bàn tay',
        caption: 'Đưa hai tay vào dòng nước mát cho ướt đều lòng bàn tay.',
        image: CARD_ILLUSTRATIONS.washWet,
        alt: 'Làm ướt tay',
      },
      {
        id: 'soap',
        title: 'Xoa xà phòng tạo bọt',
        caption: 'Chà hai lòng bàn tay vào nhau cùng bố mẹ trong 10 giây.',
        image: CARD_ILLUSTRATIONS.washSoap,
        alt: 'Xoa xà phòng',
      },
      {
        id: 'dry',
        title: 'Rửa sạch và lau khô tay',
        caption: 'Rửa hết bọt xà phòng rồi lau hai bàn tay vào chiếc khăn quen.',
        image: CARD_ILLUSTRATIONS.washDry,
        alt: 'Lau khô tay sạch sẽ',
      },
    ],
    guideCompletion: {
      id: 'done-wash',
      title: 'Bàn tay con đã sạch thơm rồi!',
      caption: 'Hoan hô! Con đã hoàn thành cả 3 bước rửa tay cùng bố mẹ.',
      image: CARD_ILLUSTRATIONS.washClean,
      alt: 'Hoàn thành rửa tay',
    },
    subSteps: [
      { id: 'wet', label: 'Làm ướt tay' },
      { id: 'soap', label: 'Xoa xà phòng' },
      { id: 'dry', label: 'Rửa sạch & lau khô' },
    ],
  },
  {
    id: 'self-care-tidy-toys',
    groupId: 'self-care',
    kind: 'real-world-guide',
    badgeLabel: 'Tự lập',
    defaultStepSupport: 'not-done',
    prevLabel: 'Xem lại',
    nextLabel: 'Sang bước kế tiếp',
    title: 'Thu dọn đồ chơi vào giỏ',
    childTitle: 'Dọn đồ chơi',
    childImage: CARD_ILLUSTRATIONS.tidyShelf,
    childPrepPrompt: 'Chơi xong rồi, con cùng bố mẹ cất đồ chơi vào giỏ nhé!',
    subtitle: 'Tập thói quen dọn dẹp 2 bước sau khi kết thúc giờ chơi',
    goal: 'Giúp trẻ biết tự cất gọn đồ chơi về vị trí quen thuộc cùng bố mẹ.',
    prepMaterials: ['Đồ chơi con vừa dùng', '1 chiếc giỏ đựng đồ chơi cố định'],
    parentInstruction:
      'Bắt đầu bằng việc bố mẹ và con thay phiên nhặt từng món bỏ vào giỏ, rồi đặt giỏ về kệ.',
    childPrompt: 'Mình cùng dọn đồ chơi gọn gàng nhé!',
    parentActionReminder: 'Ghi nhận từng bước thu dọn đồ chơi đã thực hiện cùng con.',
    linkedMaterialIds: [],
    options: [],
    guideSteps: [
      {
        id: 'collect',
        title: 'Nhặt đồ chơi bỏ vào giỏ',
        caption: 'Cùng bố mẹ nhặt quả bóng và ô tô thả gọn vào chiếc giỏ.',
        image: CARD_ILLUSTRATIONS.tidyCollect,
        alt: 'Nhặt đồ chơi vào giỏ',
      },
      {
        id: 'shelf',
        title: 'Đặt giỏ về góc quen',
        caption: 'Đặt chiếc giỏ ngay ngắn vào góc kệ đồ chơi như thường ngày.',
        image: CARD_ILLUSTRATIONS.tidyShelf,
        alt: 'Đặt giỏ về góc kệ',
      },
    ],
    guideCompletion: {
      id: 'done-tidy',
      title: 'Góc chơi gọn gàng quá!',
      caption: 'Hoan hô! Con đã thu dọn đồ chơi thật ngăn nắp.',
      image: CARD_ILLUSTRATIONS.tidyShelf,
      alt: 'Góc chơi gọn gàng',
    },
    subSteps: [
      { id: 'collect', label: 'Nhặt đồ chơi vào giỏ' },
      { id: 'shelf', label: 'Đặt giỏ về góc quen' },
    ],
  },
  {
    id: 'social-peekaboo',
    groupId: 'social-play',
    kind: 'turn-taking',
    turnInstructions: {
      object: 'Khăn chơi ú òa',
      image: CARD_ILLUSTRATIONS.peekabooChild,
      cue: 'Che mặt bằng khăn, hạ khăn để ú òa rồi đổi lượt',
      action: 'chơi ú òa theo lượt',
      observations: ['Con tự hạ khăn khi đến lượt', 'Con chờ bố mẹ mở khăn rồi đến lượt mình'],
    },
    badgeLabel: 'Luân phiên',
    title: 'Ú òa cùng bố mẹ',
    childTitle: 'Ú òa',
    childImage: CARD_ILLUSTRATIONS.peekabooChild,
    childPrepPrompt: 'Con lấy chiếc khăn chơi Ú òa luân phiên với bố mẹ nhé!',
    subtitle: 'Che khăn và mở ra cười vui luân phiên giữa hai người',
    goal: 'Tăng giao tiếp mắt, nụ cười chia sẻ cảm xúc và chờ lượt với người thân.',
    prepMaterials: ['1 chiếc khăn vải mỏng mềm', 'Ngồi đối diện nhau ngang tầm mắt'],
    parentInstruction:
      'Chọn người che khăn trước bên dưới, chơi luân phiên ngoài đời rồi bấm Đổi lượt sau mỗi lần mở khăn.',
    childPrompt: 'Ú òa đến lượt ai nào?',
    parentActionReminder: 'Ghi nhận nụ cười, ánh mắt hoặc cử chỉ tương tác của con khi chơi Ú òa.',
    linkedMaterialIds: [],
    options: [
      {
        id: 'child',
        label: 'Lượt con',
        parentLabel: 'Lượt con',
        nounPhrase: 'con',
        image: CARD_ILLUSTRATIONS.peekabooChild,
        alt: 'Lượt con chơi ú òa',
      },
      {
        id: 'parent',
        label: 'Lượt bố/mẹ',
        parentLabel: 'Lượt bố/mẹ',
        nounPhrase: 'bố/mẹ',
        image: CARD_ILLUSTRATIONS.peekabooParent,
        alt: 'Lượt bố mẹ chơi ú òa',
      },
    ],
  },
  {
    id: 'social-build-block',
    groupId: 'social-play',
    kind: 'turn-taking',
    turnInstructions: {
      object: 'Khối xếp tháp',
      image: CARD_ILLUSTRATIONS.towerChild,
      cue: 'Mỗi người đặt một khối lên tháp rồi đổi lượt',
      action: 'đặt khối lên tháp theo lượt',
      observations: [
        'Con tự đặt một khối khi đến lượt',
        'Con chờ bố mẹ đặt khối rồi đặt khối tiếp theo',
      ],
    },
    badgeLabel: 'Luân phiên',
    title: 'Cùng nhau xếp tháp đồ chơi',
    childTitle: 'Xếp tháp',
    childImage: CARD_ILLUSTRATIONS.towerChild,
    childPrepPrompt: 'Con và bố mẹ thay phiên nhau đặt từng khối lên tháp nhé!',
    subtitle: 'Thay phiên đặt từng khối gỗ/hộp để cùng xây một tòa tháp cao',
    goal: 'Rèn kỹ năng chờ tới lượt và hợp tác hoàn thành sản phẩm chung.',
    prepMaterials: ['4–6 khối gỗ hoặc cốc xếp chồng an toàn', 'Ngồi cạnh nhau bên bàn/thảm'],
    parentInstruction:
      'Mỗi người chỉ đặt 1 khối trong lượt của mình, sau đó bấm Đổi lượt để người kia đặt tiếp.',
    childPrompt: 'Tới lượt ai đặt khối lên tháp?',
    parentActionReminder:
      'Ghi nhận khả năng chờ lượt và phối hợp đặt khối của con khi chơi cùng bố mẹ.',
    linkedMaterialIds: [],
    options: [
      {
        id: 'child',
        label: 'Lượt con',
        parentLabel: 'Lượt con',
        nounPhrase: 'con',
        image: CARD_ILLUSTRATIONS.towerChild,
        alt: 'Lượt con đặt khối',
      },
      {
        id: 'parent',
        label: 'Lượt bố/mẹ',
        parentLabel: 'Lượt bố/mẹ',
        nounPhrase: 'bố/mẹ',
        image: CARD_ILLUSTRATIONS.towerParent,
        alt: 'Lượt bố mẹ đặt khối',
      },
    ],
  },
  {
    id: 'sensory-rest-choice',
    groupId: 'self-care',
    kind: 'need-choice',
    badgeLabel: 'Điều hòa giác quan',
    measurementMode: 'counts',
    measurementUnit: 'cơ hội',
    recommendedMinutes: 10,
    goalId: 'goal-sen-calm-notice',
    goalVersion: 1,
    title: 'Con chọn cách nghỉ',
    childTitle: 'Chọn cách nghỉ',
    childImage: CARD_ILLUSTRATIONS.mascotWithBall,
    childPrepPrompt: 'Khi thấy ồn hoặc mệt, con có thể chạm thẻ để báo bố mẹ nhé!',
    subtitle: 'Nhận biết nhu cầu nghỉ, cần giúp hoặc vào góc yên tĩnh an toàn',
    goal: 'Giúp con chủ động chọn tín hiệu nghỉ hoặc góc yên tĩnh khi quá tải giác quan.',
    prepMaterials: [
      'Một góc êm có gối mềm hoặc tai nghe chống ồn nếu có',
      'Thẻ hình Con muốn nghỉ đặt trong tầm mắt',
    ],
    parentInstruction:
      'Mọi lựa chọn của con đều hợp lệ, không có thẻ đúng hay sai. Bố mẹ tôn trọng và đáp ứng ngay khi con chọn.',
    childPrompt: 'Khi thấy mệt hoặc ồn quá, con chọn cách nào?',
    parentActionReminder:
      'Ghi nhận số cơ hội con bày tỏ nhu cầu nghỉ và mức hỗ trợ khi con sử dụng thẻ hoặc cử chỉ.',
    linkedMaterialIds: ['sol-sen-1', 'sol-sen-2'],
    options: [
      {
        id: 'rest-card',
        label: 'Nghỉ một chút',
        parentLabel: 'Thẻ Nghỉ một chút',
        nounPhrase: 'nghỉ một chút',
        image: CARD_ILLUSTRATIONS.mascotWithBall,
        alt: 'Thẻ hình nghỉ một chút',
      },
      {
        id: 'help-card',
        label: 'Cần giúp',
        parentLabel: 'Thẻ Cần giúp',
        nounPhrase: 'cần giúp',
        image: CARD_ILLUSTRATIONS.parentChildPlay,
        alt: 'Thẻ hình cần bố mẹ giúp',
      },
      {
        id: 'calm-corner',
        label: 'Vào góc yên tĩnh',
        parentLabel: 'Vào góc yên tĩnh',
        nounPhrase: 'vào góc yên tĩnh',
        image: CARD_ILLUSTRATIONS.tidyShelf,
        alt: 'Thẻ hình góc yên tĩnh',
      },
    ],
    needResponses: {
      'rest-card': 'Con muốn nghỉ một chút. Bố mẹ tôn trọng và chờ con thư giãn nhé.',
      'help-card': 'Con cần giúp. Bố mẹ ở ngay bên cạnh hỗ trợ con.',
      'calm-corner': 'Con chọn vào góc yên tĩnh. Mình giảm sáng, giảm ồn để con dễ chịu hơn.',
    },
  },
  {
    id: 'feeding-meal-needs',
    groupId: 'comm-language',
    kind: 'need-choice',
    badgeLabel: 'Bữa ăn thoải mái',
    measurementMode: 'counts',
    measurementUnit: 'cơ hội',
    recommendedMinutes: 15,
    goalId: 'goal-feeding-meal-comms',
    goalVersion: 1,
    title: 'Trong bữa ăn con muốn nói gì',
    childTitle: 'Nói điều con cần khi ăn',
    childImage: CARD_ILLUSTRATIONS.washClean,
    childPrepPrompt: 'Trong bữa ăn, con có thể chạm thẻ nói với bố mẹ bất cứ lúc nào!',
    subtitle: 'Bày tỏ tiếp tục, tạm nghỉ hoặc cần giúp trong bữa ăn không áp lực',
    goal: 'Đo số cơ hội con bày tỏ nhu cầu ăn uống; không chấm ăn nhiều hay hết đau.',
    prepMaterials: [
      'Đĩa thức ăn quen thuộc của con (có thể kèm 1 mẩu nhỏ món mới bên cạnh)',
      '3 thẻ nhu cầu: Tiếp tục, Nghỉ một chút, Cần giúp',
    ],
    parentInstruction:
      'Không chấm ăn nhiều hay ít và không ép ăn. Tôn trọng mọi lựa chọn tiếp tục, tạm nghỉ hoặc cần giúp của con.',
    childPrompt: 'Trong bữa ăn con muốn nói điều gì với bố mẹ?',
    parentActionReminder:
      'Chỉ ghi nhận việc con bày tỏ nhu cầu (tự làm hay có gợi ý), không dùng bữa ăn để chấm lượng thức ăn.',
    linkedMaterialIds: ['sol-gi-2'],
    options: [
      {
        id: 'continue-eat',
        label: 'Tiếp tục',
        parentLabel: 'Thẻ Tiếp tục',
        nounPhrase: 'tiếp tục ăn',
        image: CARD_ILLUSTRATIONS.washClean,
        alt: 'Thẻ hình tiếp tục',
      },
      {
        id: 'pause-meal',
        label: 'Nghỉ một chút',
        parentLabel: 'Thẻ Nghỉ một chút',
        nounPhrase: 'tạm nghỉ trong bữa',
        image: CARD_ILLUSTRATIONS.mascotWithBall,
        alt: 'Thẻ hình tạm nghỉ',
      },
      {
        id: 'need-help-meal',
        label: 'Cần giúp',
        parentLabel: 'Thẻ Cần giúp',
        nounPhrase: 'cần giúp',
        image: CARD_ILLUSTRATIONS.parentChildPlay,
        alt: 'Thẻ hình cần giúp',
      },
    ],
    needResponses: {
      'continue-eat': 'Con muốn tiếp tục. Bố mẹ giữ nhịp thoải mái cùng con nhé.',
      'pause-meal': 'Con muốn tạm nghỉ một chút. Bố mẹ tôn trọng và không ép con ăn thêm.',
      'need-help-meal': 'Con cần giúp. Bố mẹ sẵn sàng hỗ trợ con nhẹ nhàng.',
    },
  },
  {
    id: 'emotion-bedtime-sequence',
    groupId: 'self-care',
    kind: 'visual-sequence',
    badgeLabel: 'Chuỗi buổi tối',
    measurementMode: 'steps',
    measurementUnit: 'bước',
    recommendedMinutes: 15,
    goalId: 'goal-emo-bedtime-routine',
    goalVersion: 1,
    defaultStepSupport: 'not-done',
    title: 'Chuẩn bị đi ngủ',
    childTitle: 'Chuẩn bị đi ngủ',
    childImage: CARD_ILLUSTRATIONS.appMusic,
    childPrepPrompt: 'Con xếp thứ tự 3 bước chuẩn bị đi ngủ thật êm dịu nhé!',
    subtitle:
      'Tập xếp chuỗi hình ban ngày trên màn hình; buổi tối thực hành ngoài đời không màn hình',
    goal: 'Tách kết quả xếp chuỗi trên màn hình với từng bước thực hành ngoài đời do bố mẹ quan sát.',
    prepMaterials: [
      'Ban ngày: dùng màn hình để con làm quen thứ tự 3 thẻ bước đi ngủ',
      'Buổi tối: tắt màn hình 45 phút trước giờ ngủ, chỉ dùng thẻ giấy hoặc lời nhắc nhẹ',
    ],
    parentInstruction:
      'Cho con tập xếp chuỗi trên màn hình vào ban ngày. Khi ghi nhận buổi tối ngoài đời, bố mẹ xác nhận riêng từng bước thực tế con đã làm.',
    childPrompt: 'Chuỗi chuẩn bị đi ngủ gồm những bước nào?',
    parentActionReminder:
      'Phân biệt rõ kết quả xếp hình trên màn hình với từng bước thực tế ngoài đời buổi tối (tắt màn hình, tắm ấm, đọc sách & tắt đèn).',
    linkedMaterialIds: ['sol-emo-2'],
    options: [],
    sequenceSteps: [
      {
        id: 'screens-off',
        title: 'Tắt màn hình',
        caption: 'Cất TV, điện thoại trước ngủ',
        image: CARD_ILLUSTRATIONS.tidyShelf,
        alt: 'Minh họa tắt màn hình',
      },
      {
        id: 'warm-wash',
        title: 'Tắm ấm / Vệ sinh',
        caption: 'Rửa mặt, tắm ấm nhẹ nhàng',
        image: CARD_ILLUSTRATIONS.washWet,
        alt: 'Minh họa tắm ấm vệ sinh',
      },
      {
        id: 'story-lights',
        title: 'Đọc sách & Tắt đèn',
        caption: 'Đọc sách ngắn rồi tắt đèn dịu',
        image: CARD_ILLUSTRATIONS.appMusic,
        alt: 'Minh họa đọc sách và tắt đèn dịu',
      },
    ],
    subSteps: [
      { id: 'screens-off', label: 'Tắt màn hình trước ngủ' },
      { id: 'warm-wash', label: 'Tắm ấm / vệ sinh tối' },
      { id: 'story-lights', label: 'Đọc sách & tắt đèn dịu' },
    ],
  },
];

export function getActivityById(activityId: string): ActivityDefinition | undefined {
  return ACTIVITIES.find((item) => item.id === activityId);
}

export function getActivityByMaterialId(materialId: string): ActivityDefinition | undefined {
  return ACTIVITIES.find((item) => item.linkedMaterialIds.includes(materialId));
}

export function getActivityForTask(task: {
  activityId?: string;
  materialId: string;
}): ActivityDefinition | undefined {
  if (task.activityId) {
    return getActivityById(task.activityId);
  }
  return getActivityByMaterialId(task.materialId);
}

export function getSkillGroupById(groupId: SkillGroupId): SkillGroupDefinition | undefined {
  return SKILL_GROUPS.find((item) => item.id === groupId);
}

export function getSupportLevelLabel(level: SupportLevel): string {
  return SUPPORT_LEVEL_OPTIONS.find((opt) => opt.value === level)?.label ?? level;
}

export function formatCommunicationSummary(
  option: ActivityCardOption | undefined,
  modality: CommunicationModality,
  supportLevel: SupportLevel
): string {
  if (supportLevel === 'not-done') {
    return option ? `Chưa thực hiện (gợi ý ${option.nounPhrase})` : 'Chưa thực hiện buổi chơi';
  }

  if (!option) {
    return supportLevel === 'independent'
      ? 'Con tự bày tỏ lựa chọn'
      : 'Con bày tỏ lựa chọn (có gợi ý)';
  }

  const actionText =
    modality === 'point-real'
      ? `chỉ ${option.nounPhrase}`
      : modality === 'spoken'
        ? `nói ${option.nounPhrase}`
        : `chạm thẻ ${option.label}`;

  if (supportLevel === 'independent') {
    return `Con tự ${actionText}`;
  }
  return `Con ${actionText} (có gợi ý)`;
}

export function formatMatchPairSummary(
  option: ActivityCardOption | undefined,
  playMode: PlayMode,
  supportLevel: SupportLevel,
  retryCount: number
): string {
  if (supportLevel === 'not-done') {
    return 'Chưa thực hiện bài Tìm chiếc tất giống nhau';
  }

  const pairText = option ? `đôi ${option.nounPhrase}` : 'đôi tất';

  if (playMode === 'real-objects') {
    const baseReal = option ? `ghép ${pairText} bằng tất thật` : 'ghép đôi tất bằng tất thật';
    return supportLevel === 'independent' ? `Con tự ${baseReal}` : `Con ${baseReal} (có gợi ý)`;
  }

  const retryText = retryCount > 0 ? ` sau ${retryCount} lần thử lại` : '';
  if (supportLevel === 'independent') {
    return `Con tự ghép đúng ${pairText}${retryText}`;
  }
  return `Con ghép đúng ${pairText}${retryText} (có gợi ý)`;
}

export function formatObservedAction(action: string, support: SupportLevel): string {
  if (support === 'not-done') return `Chưa thực hiện: ${action}`;
  return support === 'independent' ? `Con tự ${action}` : `Con ${action} (có gợi ý)`;
}

export function deriveOverallStepSupportLevel(levels: SupportLevel[]): SupportLevel {
  if (levels.length === 0 || levels.every((lvl) => lvl === 'not-done')) {
    return 'not-done';
  }
  if (levels.every((lvl) => lvl === 'independent')) {
    return 'independent';
  }
  return 'prompted';
}

export function deriveFineMotorSupportLevel(
  peelLevel: SupportLevel,
  placeLevel: SupportLevel
): SupportLevel {
  return deriveOverallStepSupportLevel([peelLevel, placeLevel]);
}

export function formatMotorFineSummary(peelLevel: SupportLevel, placeLevel: SupportLevel): string {
  if (peelLevel === 'not-done' && placeLevel === 'not-done') {
    return 'Chưa thực hiện bài Dán hình vào ô (Tập tay - Tinh)';
  }
  if (peelLevel === 'prompted' && placeLevel === 'independent') {
    return 'Bố bóc sẵn một góc, con tự dán (Tập tay - Tinh)';
  }
  if (peelLevel === 'independent' && placeLevel === 'independent') {
    return 'Con tự bóc hình và tự dán vào ô (Tập tay - Tinh)';
  }
  if (peelLevel === 'prompted' && placeLevel === 'prompted') {
    return 'Con bóc hình và dán vào ô có gợi ý (Tập tay - Tinh)';
  }
  if (peelLevel === 'independent' && placeLevel === 'prompted') {
    return 'Con tự bóc hình, dán vào ô có gợi ý (Tập tay - Tinh)';
  }

  const peelText =
    peelLevel === 'independent'
      ? 'con tự bóc'
      : peelLevel === 'prompted'
        ? 'bố bóc sẵn một góc'
        : 'chưa bóc';
  const placeText =
    placeLevel === 'independent'
      ? 'con tự dán'
      : placeLevel === 'prompted'
        ? 'dán có gợi ý'
        : 'chưa dán';
  return `${peelText.charAt(0).toUpperCase()}${peelText.slice(1)}, ${placeText} (Tập tay - Tinh)`;
}

export function formatMotorGrossSummary(
  outcome: BallRollOutcome,
  supportLevel: SupportLevel,
  action: 'lăn' | 'ném' = 'lăn'
): string {
  if (action === 'ném') {
    if (supportLevel === 'not-done') return 'Chưa thực hiện bài Ném bóng mềm vào rổ';
    const result = outcome === 'reached-basket' ? 'vào rổ' : 'về phía rổ, bóng chưa vào rổ';
    return supportLevel === 'independent'
      ? `Con tự ném bóng ${result}`
      : `Con ném bóng ${result} (có gợi ý)`;
  }
  if (supportLevel === 'not-done') {
    return 'Chưa thực hiện bài Lăn bóng tới rổ (Tập lăn bóng - Thô)';
  }
  if (outcome === 'reached-basket') {
    return supportLevel === 'independent'
      ? 'Con tự lăn bóng tới rổ (Tập lăn bóng - Thô)'
      : 'Con lăn bóng tới rổ có gợi ý (Tập lăn bóng - Thô)';
  }
  return supportLevel === 'independent'
    ? 'Con tự lăn bóng về phía rổ, bóng chưa tới đích (Tập lăn bóng - Thô)'
    : 'Con lăn bóng về phía rổ có gợi ý, bóng chưa tới đích (Tập lăn bóng - Thô)';
}

export function formatStepSequenceSummary(
  activityTitle: string,
  stepSummaries: StepSupportSummary[]
): string {
  if (stepSummaries.every((step) => step.supportLevel === 'not-done')) {
    return `Chưa thực hiện bài ${activityTitle}`;
  }
  if (stepSummaries.every((step) => step.supportLevel === 'independent')) {
    return `Con tự làm cả ${stepSummaries.length} bước bài ${activityTitle}`;
  }
  return stepSummaries
    .map((step) => `${step.label}: ${getSupportLevelLabel(step.supportLevel)}`)
    .join(' • ');
}

export const TURN_OBSERVATION_SUGGESTIONS: string[] = [
  'Con lăn bóng lại cho mẹ sau một lần nhắc',
  'Con chờ tới lượt và tự lăn bóng sang cho bố/mẹ',
];

export function formatNeedChoiceSummary(
  option: ActivityCardOption | undefined,
  supportLevel: SupportLevel,
  activityTitle: string
): string {
  if (supportLevel === 'not-done') {
    return `Chưa thực hiện bài ${activityTitle}`;
  }
  const choiceText = option ? `bày tỏ “${option.label}”` : 'bày tỏ nhu cầu';
  return supportLevel === 'independent'
    ? `Con tự ${choiceText} (${activityTitle})`
    : `Con ${choiceText} có gợi ý (${activityTitle})`;
}

export function formatTurnTakingSummary(
  supportLevel: SupportLevel,
  observationText: string,
  activityTitle = 'Bóng đến lượt ai?',
  action = 'nhận và trao lượt lăn bóng'
): string {
  if (supportLevel === 'not-done') {
    return `Chưa thực hiện trò ${activityTitle} (Chơi cùng nhau - Luân phiên)`;
  }
  const trimmed = observationText.trim();
  if (trimmed) {
    return `${trimmed} (Chơi cùng nhau - Luân phiên)`;
  }
  if (supportLevel === 'independent') {
    return `Con tự ${action} cùng bố/mẹ (Chơi cùng nhau - Luân phiên)`;
  }
  return `Con ${action} có gợi ý (Chơi cùng nhau - Luân phiên)`;
}
