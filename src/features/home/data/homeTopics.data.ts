import type { HomeTopicId } from '@/types/parentJourney';

export interface HomeTopicResearchLink {
  label: string;
  url: string;
}

export interface HomeTopicSectionItem {
  title: string;
  description: string;
}

export interface HomeTopicDetail {
  id: HomeTopicId;
  shortTitle: string;
  shortSubtitle: string;
  modalTitle: string;
  badgeText: string;
  tone: 'warning' | 'info' | 'success';
  leadSummary: string;
  steps: HomeTopicSectionItem[];
  researchLinks: HomeTopicResearchLink[];
  disclaimer: string;
}

export const HOME_TOPIC_DETAILS: readonly HomeTopicDetail[] = [
  {
    id: 'behavior',
    shortTitle: 'Hiểu hành vi của con',
    shortSubtitle: 'Nguyên nhân → Hành vi → Hỗ trợ',
    modalTitle: 'Nguyên nhân & Hành vi khó khăn của trẻ',
    badgeText: 'Hiểu hành vi',
    tone: 'warning',
    leadSummary:
      'Hành vi khó khăn thường là tín hiệu khi con quá tải giác quan, mệt mỏi hoặc chưa có cách diễn đạt.',
    steps: [
      {
        title: '1. Yếu tố khởi phát (Nguyên nhân)',
        description:
          'Tiếng ồn/ánh sáng gắt, đói hoặc đau nhẹ, thay đổi lịch đột ngột, hoặc chưa tìm được từ/thẻ để nói.',
      },
      {
        title: '2. Biểu hiện hành vi khó khăn',
        description:
          'Trẻ có thể che tai, la hét, ném đồ, lặp lại động tác hoặc thu mình để tự bảo vệ trước kích thích.',
      },
      {
        title: '3. Cách hỗ trợ dịu nhẹ',
        description:
          'Giảm tiếng ồn/ánh sáng, đưa 1 thẻ hình lựa chọn rõ ràng và cho con khoảng lặng an toàn trước khi hướng dẫn.',
      },
    ],
    researchLinks: [
      {
        label: 'Tìm hiểu NICE CG170 (Mục 1.4: Hiểu bối cảnh hành vi)',
        url: 'https://www.nice.org.uk/guidance/cg170/chapter/Recommendations',
      },
      {
        label: 'Tìm nghiên cứu hành vi & giác quan trên Google',
        url: 'https://www.google.com/search?q=NICE+CG170+autism+behavior+sensory+triggers+support',
      },
    ],
    disclaimer:
      'Thông tin giáo dục giúp quan sát bối cảnh tại nhà, không thay thế đánh giá y khoa.',
  },
  {
    id: 'communication',
    shortTitle: 'Hỗ trợ giao tiếp chuẩn y khoa',
    shortSubtitle: 'Chơi tương tác, cử chỉ & thẻ AAC',
    modalTitle: 'Phương pháp can thiệp giao tiếp chuẩn y khoa',
    badgeText: 'Chuẩn y khoa',
    tone: 'info',
    leadSummary:
      'Can thiệp giao tiếp tự nhiên qua chơi, cử chỉ và thẻ hình AAC giúp trẻ bày tỏ nhu cầu rõ ràng và giảm căng thẳng.',
    steps: [
      {
        title: 'Chơi tương tác cùng người chăm sóc (NICE CG170 1.3.1)',
        description:
          'Ngồi ngang tầm mắt, bắt nhịp theo món đồ con thích và chơi luân phiên 3–5 lượt ngắn.',
      },
      {
        title: 'Giao tiếp tăng cường & thay thế — AAC (ASHA)',
        description:
          'Dùng cử chỉ, chỉ tay và thẻ hình trực quan để con chọn món ăn, đồ chơi hoặc xin nghỉ ngay.',
      },
      {
        title: 'Mẫu câu ngắn gắn với ngữ cảnh thực',
        description:
          'Nói cụm 1–3 từ rõ ràng đúng lúc con chạm vào đồ vật, tránh hỏi dồn nhiều câu liên tiếp.',
      },
    ],
    researchLinks: [
      {
        label: 'Nghiên cứu giao tiếp sớm & AAC trên Google Scholar',
        url: 'https://scholar.google.com/scholar?q=autism+early+communication+AAC+parent+mediated+intervention',
      },
      {
        label: 'Tra cứu khuyến nghị NICE CG170 trên Google',
        url: 'https://www.google.com/search?q=NICE+CG170+parent+mediated+social+communication+autism',
      },
      {
        label: 'Tài liệu ASHA về Giao tiếp AAC',
        url: 'https://www.asha.org/practice-portal/professional-issues/augmentative-and-alternative-communication/',
      },
    ],
    disclaimer:
      'Dựa trên khuyến nghị quốc tế (NICE CG170, ASHA AAC) cho phụ huynh đồng hành tại nhà.',
  },
  {
    id: 'health',
    shortTitle: 'Chăm sóc sức khỏe cho con',
    shortSubtitle: 'Giấc ngủ, dinh dưỡng & thăm khám',
    modalTitle: 'Phương pháp chăm sóc sức khỏe toàn diện',
    badgeText: 'Sức khỏe',
    tone: 'success',
    leadSummary:
      'Giấc ngủ ổn định, dinh dưỡng phù hợp giác quan và kiểm tra sức khỏe định kỳ là nền tảng để con học tốt.',
    steps: [
      {
        title: 'Nếp ngủ êm dịu mỗi tối',
        description:
          'Giữ giờ ngủ cố định, tắt màn hình và giảm ánh sáng/tiếng ồn trước giờ ngủ 30 phút.',
      },
      {
        title: 'Dinh dưỡng & tôn trọng kén ăn',
        description:
          'Đặt món mới nhỏ cạnh món quen để con nhìn và ngửi dần, không ép ăn gây sợ hãi.',
      },
      {
        title: 'Khám sức khỏe & theo dõi thể chất',
        description:
          'Khi hành vi thay đổi đột ngột, kiểm tra tai mũi họng, răng miệng, tiêu hóa hoặc giấc ngủ cùng bác sĩ nhi.',
      },
    ],
    researchLinks: [
      {
        label: 'NICE CG170 (Mục 1.7: Giấc ngủ & sức khỏe đồng diễn)',
        url: 'https://www.nice.org.uk/guidance/cg170/chapter/Recommendations',
      },
      {
        label: 'Tìm hướng dẫn chăm sóc giấc ngủ & dinh dưỡng trên Google',
        url: 'https://www.google.com/search?q=autism+sleep+nutrition+pediatric+care+guidelines',
      },
    ],
    disclaimer:
      'Chỉ mang tính tham khảo chăm sóc hằng ngày; luôn trao đổi bác sĩ nhi khi có dấu hiệu bất thường.',
  },
];

export interface OrientationPillar {
  id: string;
  title: string;
  summary: string;
  tone: 'sky' | 'peach' | 'mint';
}

export const AUTISM_ORIENTATION_CARDS: readonly OrientationPillar[] = [
  {
    id: 'spectrum',
    title: 'Tự kỷ là phổ đa dạng',
    summary: 'Mỗi con có cách cảm nhận, điểm mạnh và nhịp tiến bộ riêng.',
    tone: 'sky',
  },
  {
    id: 'communication-intent',
    title: 'Hành vi là lời nhắn của con',
    summary: 'Hiểu điều khiến con quá tải giúp bố mẹ hỗ trợ đúng lúc.',
    tone: 'peach',
  },
  {
    id: 'daily-companion',
    title: 'Đồng hành ngắn mỗi ngày',
    summary: '5–8 phút chơi tương tác đều đặn hiệu quả hơn ép học dài.',
    tone: 'mint',
  },
];

export interface WhyRainbowItem {
  id: string;
  title: string;
  summary: string;
}

export const WHY_CHOOSE_RAINBOW: readonly WhyRainbowItem[] = [
  {
    id: 'age-fit',
    title: 'Phân loại theo tuổi & hồ sơ con',
    summary: 'Gợi ý sát nhóm 2–4, 4–6, 6–8 tuổi và mức giao tiếp thực tế.',
  },
  {
    id: 'sensory-safe',
    title: 'Dịu giác quan, ít chữ',
    summary: 'Minh họa 2D pastel, không nhấp nháy gắt, thân thiện cho bé.',
  },
  {
    id: 'dual-space',
    title: 'Tách riêng Góc bố mẹ & Góc của con',
    summary: 'Con chơi an toàn không quảng cáo; bố mẹ theo dõi lịch & tiến bộ.',
  },
  {
    id: 'evidence-based',
    title: 'Nền tảng tham khảo chuẩn y khoa',
    summary: 'Tổng hợp nguyên lý từ WHO, NICE CG170 và ASHA AAC.',
  },
];
