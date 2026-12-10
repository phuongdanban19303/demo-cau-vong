import bedtimeCover from '@/assets/illustrations/social-stories/bedtime.webp';
import haircutStageBg from '@/assets/illustrations/social-stories/haircut-stage-bg.webp';
import haircutCover from '@/assets/illustrations/social-stories/haircut.webp';
import loudNoiseCover from '@/assets/illustrations/social-stories/loud-noise.webp';
import waitTurnCover from '@/assets/illustrations/social-stories/wait-turn.webp';
import type { SocialStory } from '../types/socialStory.types';

export const SOCIAL_STORIES: SocialStory[] = [
  {
    id: 'haircut',
    title: 'Khi con đi cắt tóc',
    shortSummary: 'Làm quen ghế xoay, khăn choàng êm và tiếng tông-đơ nhỏ.',
    category: 'sensory',
    categoryLabel: 'Giác quan',
    durationLabel: '3 phút',
    coverImage: haircutCover,
    accentTone: 'mint',
    practiceVideoSrc: `${import.meta.env.BASE_URL}videos/khi-con-di-cat-toc.mp4`,
    practiceStageBg: haircutStageBg,
    practiceChapters: [
      { id: 'greet', icon: '👋', label: 'Chào chú', timeSeconds: 22 },
      { id: 'cape', icon: '⭐', label: 'Áo sao', timeSeconds: 43 },
      { id: 'bee', icon: '🐝', label: 'Chú ong', timeSeconds: 63 },
      { id: 'count', icon: '🖐️', label: '1-2-3', timeSeconds: 105 },
      { id: 'fresh', icon: '✨', label: 'Tóc mát', timeSeconds: 133 },
    ],
    parentPrepTip:
      'Mở video xem và chơi cùng con trước khi đi cắt tóc 15–30 phút; bố mẹ có thể bấm Tạm dừng ở các nhịp “Chơi cùng An!” để tập thêm cùng con.',
    pages: [
      {
        id: 'haircut-1',
        stepLabel: 'Bước 1 • Chuẩn bị',
        title: 'Tóc dài rồi, mình đi cắt cho mát nhé',
        textTemplate:
          'Khi tóc dài chạm tai hoặc trán, {childName} sẽ đi cùng bố mẹ tới tiệm cắt tóc sáng sủa.',
        cueBadge: 'Bố mẹ luôn ở ngay bên cạnh',
        accentTone: 'mint',
      },
      {
        id: 'haircut-2',
        stepLabel: 'Bước 2 • Lên ghế',
        title: 'Ngồi ghế êm và khoác áo choàng sao',
        textTemplate:
          '{childName} ngồi lên chiếc ghế xoay thật êm và khoác chiếc áo choàng mềm để tóc không rơi vào áo.',
        cueBadge: 'Áo choàng mềm và nhẹ',
        accentTone: 'sky',
      },
      {
        id: 'haircut-3',
        stepLabel: 'Bước 3 • Âm thanh',
        title: 'Tiếng tông-đơ nhỏ như chú ong vo ve',
        textTemplate:
          'Chiếc tông-đơ phát ra tiếng rì rì nhỏ. Nếu hơi nhột ở gáy, {childName} có thể giơ tay ra hiệu để nghỉ 10 giây.',
        cueBadge: 'Có thể xin nghỉ bất cứ lúc nào',
        accentTone: 'lavender',
      },
      {
        id: 'haircut-4',
        stepLabel: 'Bước 4 • Giữ yên',
        title: 'Giữ đầu thẳng và đếm chậm cùng bố mẹ',
        textTemplate:
          '{childName} giữ đầu yên trong lúc bố mẹ cùng đếm chậm 1, 2, 3 để cô chú cắt thật nhanh và an toàn.',
        cueBadge: 'Đếm chậm 1 – 2 – 3',
        accentTone: 'peach',
      },
      {
        id: 'haircut-5',
        stepLabel: 'Bước 5 • Hoàn thành',
        title: 'Soi gương mái tóc gọn gàng',
        textTemplate:
          'Cắt tóc xong rồi! {childName} phủi sạch tóc, soi gương thật mát mẻ và cùng bố mẹ về nhà nghỉ ngơi.',
        cueBadge: 'Mát mẻ và thật gọn gàng',
        accentTone: 'mint',
      },
    ],
  },
  {
    id: 'bedtime',
    title: 'Đến giờ đi ngủ',
    shortSummary: 'Cất đồ chơi, đánh răng và lên giường thật êm dịu.',
    category: 'routine',
    categoryLabel: 'Sinh hoạt',
    durationLabel: '2 phút',
    coverImage: bedtimeCover,
    accentTone: 'lavender',
    parentPrepTip:
      'Đọc truyện khi đã giảm ánh sáng trong phòng khoảng 20 phút trước giờ đi ngủ để tạo nhịp chuyển tiếp êm ái.',
    pages: [
      {
        id: 'bedtime-1',
        stepLabel: 'Bước 1 • Báo hiệu',
        title: 'Trời tối rồi, đèn phòng chuyển màu ấm',
        textTemplate:
          'Khi mặt trăng lên cao, phòng ngủ bật ánh đèn vàng dịu. Đây là lúc {childName} chuẩn bị đi ngủ.',
        cueBadge: 'Ánh sáng dịu mắt',
        accentTone: 'lavender',
      },
      {
        id: 'bedtime-2',
        stepLabel: 'Bước 2 • Cất đồ',
        title: 'Đồ chơi cũng về giỏ đi ngủ',
        textTemplate:
          '{childName} cất đồ chơi vào giỏ để sáng mai thức dậy chúng mình lại chơi tiếp cùng nhau.',
        cueBadge: 'Hẹn đồ chơi sáng mai nhé',
        accentTone: 'peach',
      },
      {
        id: 'bedtime-3',
        stepLabel: 'Bước 3 • Vệ sinh',
        title: 'Đánh răng sạch và mặc đồ ngủ mềm',
        textTemplate: '{childName} đánh răng sạch bóng rồi mặc bộ đồ ngủ thật mềm mại và dễ chịu.',
        cueBadge: 'Răng sạch, áo mềm',
        accentTone: 'mint',
      },
      {
        id: 'bedtime-4',
        stepLabel: 'Bước 4 • Thư giãn',
        title: 'Đắp chăn ấm và nghe bố mẹ kể chuyện',
        textTemplate:
          '{childName} ôm thú bông, đắp chăn êm và nghe giọng bố mẹ kể chuyện thật nhỏ nhẹ.',
        cueBadge: 'An toàn và ấm áp',
        accentTone: 'sky',
      },
      {
        id: 'bedtime-5',
        stepLabel: 'Bước 5 • Ngủ ngon',
        title: 'Nhắm mắt nghỉ ngơi để ngày mai thật khỏe',
        textTemplate:
          'Giấc ngủ giúp cơ thể {childName} lớn nhanh và tràn đầy năng lượng. Chúc {childName} ngủ thật ngon!',
        cueBadge: 'Ngủ ngon nhé',
        accentTone: 'lavender',
      },
    ],
  },
  {
    id: 'loud-noise',
    title: 'Khi nghe tiếng ồn lớn',
    shortSummary: 'Biết cách bảo vệ tai và tìm góc yên tĩnh an toàn.',
    category: 'sensory',
    categoryLabel: 'Giác quan',
    durationLabel: '2 phút',
    coverImage: loudNoiseCover,
    accentTone: 'sky',
    parentPrepTip:
      'Tập cùng con động tác bịt tai hoặc đeo tai nghe chống ồn lúc đang bình tĩnh để con nhớ cách dùng khi gặp tiếng ồn thật.',
    pages: [
      {
        id: 'loud-noise-1',
        stepLabel: 'Bước 1 • Nhận biết',
        title: 'Đôi khi xung quanh có tiếng ồn bất ngờ',
        textTemplate:
          'Ở ngoài đường hay ở nhà đôi lúc có tiếng còi xe hoặc máy xay khá to. Tai {childName} thấy khó chịu là điều rất bình thường.',
        cueBadge: 'Cảm giác của con được lắng nghe',
        accentTone: 'sky',
      },
      {
        id: 'loud-noise-2',
        stepLabel: 'Bước 2 • Bảo vệ tai',
        title: 'Con có thể che tai hoặc đeo tai nghe êm',
        textTemplate:
          'Khi thấy ồn, {childName} có thể dùng hai bàn tay che tai nhẹ nhàng hoặc đeo chiếc tai nghe chống ồn quen thuộc.',
        cueBadge: 'Che tai hoặc đeo tai nghe',
        accentTone: 'mint',
      },
      {
        id: 'loud-noise-3',
        stepLabel: 'Bước 3 • Ra hiệu',
        title: 'Báo cho bố mẹ biết con cần yên tĩnh',
        textTemplate:
          '{childName} có thể nắm tay bố mẹ, nói “ồn quá” hoặc chỉ vào thẻ hình để bố mẹ đưa con ra chỗ yên tĩnh hơn.',
        cueBadge: 'Nắm tay hoặc chỉ thẻ',
        accentTone: 'lavender',
      },
      {
        id: 'loud-noise-4',
        stepLabel: 'Bước 4 • Bình tĩnh lại',
        title: 'Thở chậm ở góc êm, tiếng ồn sẽ qua thôi',
        textTemplate:
          'Ở góc yên tĩnh, {childName} hít vào thật êm rồi thở ra chậm rãi cùng bố mẹ. Một lát sau tai con sẽ dễ chịu ngay.',
        cueBadge: 'Hít êm – thở chậm',
        accentTone: 'peach',
      },
    ],
  },
  {
    id: 'wait-turn',
    title: 'Chờ đến lượt chơi',
    shortSummary: 'Đứng chờ nhẹ nhàng và đếm 1-2-3 khi chơi cùng bạn.',
    category: 'social',
    categoryLabel: 'Xã hội',
    durationLabel: '2 phút',
    coverImage: waitTurnCover,
    accentTone: 'peach',
    parentPrepTip:
      'Đọc trước khi ra công viên hoặc khu vui chơi. Khi chờ thật, bố mẹ có thể cùng con đếm ngón tay 1-2-3 để con thấy thời gian trôi rõ ràng.',
    pages: [
      {
        id: 'wait-turn-1',
        stepLabel: 'Bước 1 • Quan sát',
        title: 'Nhiều bạn cùng thích chiếc cầu trượt',
        textTemplate:
          'Ở sân chơi, cả {childName} và các bạn khác đều rất thích trượt cầu trượt. Mỗi bạn sẽ chơi lần lượt từng người một.',
        cueBadge: 'Ai cũng sẽ có lượt',
        accentTone: 'peach',
      },
      {
        id: 'wait-turn-2',
        stepLabel: 'Bước 2 • Đứng chờ',
        title: 'Đứng vào vị trí chờ thật bình tĩnh',
        textTemplate:
          'Trong lúc bạn đang trượt, {childName} đứng ngay ngắn ở điểm chờ và giữ tay thật êm bên người.',
        cueBadge: 'Tay êm, chân đứng gọn',
        accentTone: 'mint',
      },
      {
        id: 'wait-turn-3',
        stepLabel: 'Bước 3 • Đếm nhịp',
        title: 'Cùng đếm 1 – 2 – 3 trong lúc chờ',
        textTemplate:
          '{childName} có thể đếm thầm 1, 2, 3 trên ngón tay hoặc nhìn bạn trượt xuống thật vui.',
        cueBadge: 'Đếm 1 – 2 – 3 thật dễ',
        accentTone: 'sky',
      },
      {
        id: 'wait-turn-4',
        stepLabel: 'Bước 4 • Đến lượt con',
        title: 'Bạn trượt xong rồi, đến lượt của con!',
        textTemplate:
          'Bây giờ là lượt của {childName}! Chờ đến lượt giúp cả {childName} và các bạn đều chơi an toàn và vui vẻ.',
        cueBadge: 'Đến lượt con rồi!',
        accentTone: 'lavender',
      },
    ],
  },
];
