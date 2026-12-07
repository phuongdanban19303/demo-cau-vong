import { APP_ILLUSTRATIONS, CARD_ILLUSTRATIONS, HOME_ILLUSTRATIONS } from '@/assets/illustrations';

export type AutismGuideAccent = 'sky' | 'peach' | 'mint' | 'lavender' | 'butter';

export interface AutismGuideMethod {
  name: string;
  focus: string;
  source: string;
}

export interface AutismGuideChapter {
  id: string;
  pageNumber: number;
  title: string;
  shortLabel: string;
  accent: AutismGuideAccent;
  illustration: string;
  milestones?: readonly { age: string; observation: string }[];
  methods?: readonly AutismGuideMethod[];
  paragraphs: readonly string[];
  nextStep?: string;
  example: string;
  evidenceNote: string;
}

export interface AutismGuideReference {
  id: string;
  badge: 'PDF' | 'Khoa học';
  label: string;
  description: string;
  url: string;
}

export const AUTISM_GUIDE_COVER_IMAGE = HOME_ILLUSTRATIONS.hero;

export const AUTISM_GUIDE_CHAPTERS: readonly AutismGuideChapter[] = [
  {
    id: 'spectrum',
    pageNumber: 1,
    title: 'Vì sao gọi là phổ?',
    shortLabel: 'Hiểu phổ tự kỷ',
    accent: 'sky',
    illustration: APP_ILLUSTRATIONS.mascot,
    paragraphs: [
      'Tự kỷ liên quan đến sự phát triển của não bộ. Mỗi trẻ có cách giao tiếp, chơi, cảm nhận âm thanh hoặc thích nghi với thay đổi khác nhau. Điểm mạnh và nhu cầu hỗ trợ của con cũng có thể thay đổi theo thời gian và hoàn cảnh.',
      'Khi quan sát, bố mẹ có thể ghi lại điều con thích, việc con tự làm được và tình huống con cần thêm trợ giúp. Những ghi chú cụ thể sẽ giúp gia đình và người chăm sóc hiểu con hơn.',
    ],
    example:
      'Con thích chơi xếp hình và có thể tập trung lâu, nhưng cần được báo trước khi cất đồ chơi để chuyển sang bữa ăn.',
    evidenceNote:
      'Cơ sở khoa học: WHO Fact Sheet & Quyết định 1862/QĐ-BYT về tính đa dạng của phổ.',
  },
  {
    id: 'early-signs',
    pageNumber: 2,
    title: 'Dấu hiệu sớm của phổ tự kỷ',
    shortLabel: 'Nhận biết sớm',
    accent: 'mint',
    illustration: CARD_ILLUSTRATIONS.parentChildPlay,
    milestones: [
      { age: '9 tháng', observation: 'Ít đáp lại khi được gọi tên.' },
      { age: '12 tháng', observation: 'Ít dùng cử chỉ, như vẫy tay chào.' },
      { age: '18 tháng', observation: 'Chưa chỉ tay để khoe điều con thấy thú vị.' },
      { age: '24 tháng', observation: 'Chưa tự nói cụm hai từ, như “thêm sữa”.' },
    ],
    paragraphs: [
      'Bố mẹ cũng có thể để ý cách con lặp lại một kiểu chơi hoặc phản ứng với âm thanh. Các dấu hiệu có thể có nhiều nguyên nhân. Chẩn đoán cần đánh giá chuyên môn.',
    ],
    nextStep:
      'Nếu lo lắng hoặc thấy con mất kỹ năng từng có, hãy đặt lịch khám nhi sớm. Mang ví dụ cụ thể và hỏi về sàng lọc phát triển. Nếu con ít đáp lại âm thanh, hỏi thêm về kiểm tra thính lực.',
    example:
      '“Con 18 tháng. Khi thấy xe chạy, con nhìn theo nhưng chưa chỉ tay để rủ bố mẹ cùng nhìn.” Ghi lại con đã làm gì và tình huống xảy ra lúc nào.',
    evidenceNote: 'Tham khảo CDC và Bệnh viện Nhi Trung ương theo các liên kết bên dưới.',
  },
  {
    id: 'behavior',
    pageNumber: 3,
    title: 'Quan sát trước khi phản ứng',
    shortLabel: 'Quan sát hành vi',
    accent: 'peach',
    illustration: HOME_ILLUSTRATIONS.observe,
    paragraphs: [
      'Một hành vi có thể xuất hiện vì con khó diễn đạt nhu cầu, vì môi trường quá ồn hoặc vì con đang khó chịu. Hãy để ý điều gì xảy ra ngay trước đó, con đã phản ứng ra sao và điều gì giúp con dễ chịu hơn.',
      'Thử điều chỉnh một yếu tố trong môi trường rồi quan sát lại. Nếu hành vi thay đổi đột ngột hoặc con có vẻ đau, hãy kể điều đó với bác sĩ của con.',
    ],
    example:
      'Khi tiếng máy xay làm con bịt tai và rời bếp, thử tắt máy hoặc cho con sang chỗ yên hơn. Để ý xem con có muốn quay lại khi tiếng ồn đã dừng không.',
    evidenceNote:
      'Cơ sở khoa học: Sổ tay OHSU khuyến nghị quan sát tiền đề - môi trường trước khi can thiệp.',
  },
  {
    id: 'communication',
    pageNumber: 4,
    title: 'Giao tiếp theo cách của con',
    shortLabel: 'Giao tiếp với con',
    accent: 'mint',
    illustration: HOME_ILLUSTRATIONS.video,
    paragraphs: [
      'Lời nói là một trong nhiều cách để con bày tỏ. Con có thể nhìn về phía một món đồ, chỉ tay, dùng cử chỉ hoặc chọn hình. Bố mẹ có thể đáp lại tín hiệu đó và nói một câu ngắn gắn với việc đang diễn ra.',
      'Trong lúc chơi hoặc sinh hoạt, hãy đưa ra ít lựa chọn cùng lúc. Cho con thời gian để trả lời theo cách con thấy dễ nhất.',
    ],
    example:
      'Khi con muốn uống nước, đưa hai chiếc cốc và hỏi “Con chọn cốc nào?”. Nếu con chỉ vào cốc xanh, đưa cốc và nói “Cốc xanh”.',
    evidenceNote:
      'Cơ sở khoa học: Quyết định 1862/QĐ-BYT & CDC khuyến khích đa kênh giao tiếp sớm.',
  },
  {
    id: 'everyday',
    pageNumber: 5,
    title: 'Đồng hành trong sinh hoạt',
    shortLabel: 'Sinh hoạt hằng ngày',
    accent: 'lavender',
    illustration: HOME_ILLUSTRATIONS.schedule,
    paragraphs: [
      'Bố mẹ có thể bắt đầu từ một hoạt động con thích, như xếp khối hoặc xem sách tranh. Cùng chơi vài lượt, chờ con đáp lại rồi làm tiếp nếu con vẫn muốn tham gia.',
      'Với các việc lặp lại như rửa tay hoặc cất đồ chơi, dùng hình hoặc lời ngắn để báo trước việc sắp tới. Điều chỉnh độ dài và số bước theo cách con đáp ứng hôm đó.',
    ],
    example:
      'Trước giờ ăn, cho con xem hai hình theo thứ tự “rửa tay” rồi “ăn cơm”. Chỉ vào từng hình khi đến bước đó.',
    evidenceNote:
      'Cơ sở khoa học: Sổ tay OHSU nhấn mạnh lịch trực quan và tương tác tự nhiên tại nhà.',
  },
  {
    id: 'support',
    pageNumber: 6,
    title: 'Khi nào cần hỏi thêm?',
    shortLabel: 'Trao đổi chuyên môn',
    accent: 'butter',
    illustration: HOME_ILLUSTRATIONS.progress,
    paragraphs: [
      'Nếu bố mẹ băn khoăn về cách con chơi, học, giao tiếp hoặc tham gia sinh hoạt, có thể trao đổi với bác sĩ nhi hoặc người có chuyên môn về phát triển trẻ em. Hãy mô tả điều mình đã quan sát được và hỏi xem con có cần sàng lọc hoặc đánh giá thêm không.',
      'Nếu có thể, mang theo ví dụ ở nhà và ở lớp. Nêu cả điều con làm tốt, điều gây khó khăn và những cách hỗ trợ gia đình đã thử.',
    ],
    example:
      'Ghi ngày, hoàn cảnh và phản ứng của con trong vài tình huống cụ thể. Ví dụ, khi chơi ở nhà con thường đưa đồ vật cho bố mẹ, nhưng khi đến lớp con ít chủ động đưa đồ cho cô.',
    evidenceNote:
      'Cơ sở khoa học: CDC & Bộ Y tế khuyến nghị theo dõi mốc phát triển và trao đổi sớm.',
  },
  {
    id: 'education-methods',
    pageNumber: 7,
    title: 'Phương pháp giáo dục trẻ',
    shortLabel: 'Phương pháp chuẩn',
    accent: 'lavender',
    illustration: HOME_ILLUSTRATIONS.hero,
    methods: [
      {
        name: 'NDBIs & ESDM (Can thiệp tự nhiên)',
        focus:
          'Lồng ghép kỹ thuật hành vi vào trò chơi và sinh hoạt hằng ngày theo hứng thú của trẻ, phụ huynh cùng tham gia trực tiếp.',
        source: 'Schreibman & Dawson (2015, PubMed 25737021) · AAP (2020)',
      },
      {
        name: 'ABA & PRT (Phân tích hành vi ứng dụng)',
        focus:
          'Chia nhỏ kỹ năng thành từng bước rõ ràng, củng cố tích cực hành vi phù hợp và khơi gợi động lực tự khởi xướng.',
        source: 'CDC Hoa Kỳ · Bộ Y tế QĐ 1862/QĐ-BYT',
      },
      {
        name: 'PECS & AAC (Giao tiếp qua tranh / cử chỉ)',
        focus:
          'Dùng thẻ hình, cử chỉ hoặc bảng chọn giúp trẻ chưa nói chủ động bày tỏ nhu cầu và giảm bực bội khi giao tiếp.',
        source: 'CDC · Bộ Y tế QĐ 1862/QĐ-BYT',
      },
      {
        name: 'TEACCH (Giáo dục có cấu trúc)',
        focus:
          'Sắp xếp góc học yên tĩnh, lịch trình hình ảnh Trước – Nay – Sau dễ đoán để trẻ bình tĩnh và tăng tính tự lập.',
        source: 'Sổ tay OHSU · CDC Educational Approaches',
      },
      {
        name: 'SLP & OT (Âm ngữ & Hoạt động trị liệu)',
        focus:
          'Phát triển ngôn ngữ hiểu – diễn đạt, chơi qua lượt, điều hòa giác quan và kỹ năng tự phục vụ trong sinh hoạt.',
        source: 'NIH/NICHD · AAP Pediatrics (2020)',
      },
    ],
    paragraphs: [
      'Không có một phương pháp duy nhất cho mọi trẻ. Các hướng dẫn y khoa khuyên kết hợp linh hoạt theo thế mạnh, độ tuổi và mục tiêu ưu tiên của từng gia đình.',
    ],
    example:
      'Sáng dùng lịch ảnh TEACCH chuẩn bị đi học, chiều chơi bóng gợi giao tiếp theo NDBI và để thẻ PECS ở bàn ăn cho con chọn món.',
    evidenceNote:
      'Cơ sở khoa học: Đồng thuận NDBI (PubMed 25737021), Báo cáo AAP Pediatrics (2020), CDC & Bộ Y tế QĐ 1862.',
  },
] as const;

export const AUTISM_GUIDE_REFERENCES: readonly AutismGuideReference[] = [
  {
    id: 'cdc-early-signs',
    badge: 'Khoa học',
    label: 'CDC — Dấu hiệu phổ tự kỷ',
    description: 'Ví dụ về giao tiếp, cách chơi và phản ứng giác quan theo tuổi.',
    url: 'https://www.cdc.gov/autism/signs-symptoms/index.html',
  },
  {
    id: 'nch-early-signs',
    badge: 'Khoa học',
    label: 'Bệnh viện Nhi Trung ương — Phát hiện sớm',
    description: 'Những dấu hiệu cần lưu ý để đưa trẻ đi khám và đánh giá.',
    url: 'https://benhviennhitrunguong.gov.vn/to-chuc-tap-huan-sang-loc-phat-hien-som-chuan-doan-can-thiep-tre-co-roi-loan-pho-tu-ky-cho-can-bo-cong-tac-xa-hoi.html',
  },
  {
    id: 'moh-1862-pdf',
    badge: 'PDF',
    label: 'Bộ Y tế (QĐ 1862/QĐ-BYT) — Hướng dẫn chẩn đoán và can thiệp trẻ có rối loạn phổ tự kỷ',
    description: 'Tài liệu hướng dẫn chuyên môn chính thức của Bộ Y tế Việt Nam (PDF).',
    url: 'https://file.medinet.gov.vn/%2Fdata%2Fsoytehcm%5Ctrungtamytehocmon%5Cattachments%2F2022_7%2Fquyet-dinh-1862-qd-byt-2022-huong-dan-chan-doan-va-can-thiep-tre-co-roi-loan-ph_187202210.pdf',
  },
  {
    id: 'ohsu-handbook-pdf',
    badge: 'PDF',
    label: 'Sổ tay điều trị rối loạn phổ tự kỷ (OHSU — Bản tiếng Việt)',
    description: 'Tài liệu hướng dẫn thực hành chăm sóc và hỗ trợ trẻ dành cho gia đình (PDF).',
    url: 'https://www.ohsu.edu/sites/default/files/2021-02/ASD-Handbook-Vietnamese-Translation.pdf',
  },
  {
    id: 'cdc-milestone-booklet-pdf',
    badge: 'PDF',
    label: 'CDC — Milestone Moments Booklet (Sổ tay mốc phát triển PDF)',
    description: 'Sổ tay chính thức từ CDC Hoa Kỳ giúp gia đình theo dõi phát triển sớm.',
    url: 'https://stacks.cdc.gov/view/cdc/112314/cdc_112314_DS1.pdf',
  },
  {
    id: 'who-fact-sheet',
    badge: 'Khoa học',
    label: 'WHO — Tổng quan khoa học về phổ tự kỷ',
    description: 'Tổng hợp bằng chứng nghiên cứu cập nhật từ Tổ chức Y tế Thế giới.',
    url: 'https://www.who.int/en/news-room/fact-sheets/detail/autism-spectrum-disorders',
  },
  {
    id: 'ndbi-consensus-2015',
    badge: 'Khoa học',
    label: 'Schreibman & Dawson (2015) — Can thiệp phát triển hành vi tự nhiên (NDBIs)',
    description:
      'Bài tổng quan được bình duyệt công nhận khung NDBIs (ESDM, PRT, JASPER) trên Tạp chí JADD (PubMed).',
    url: 'https://pubmed.ncbi.nlm.nih.gov/25737021/',
  },
  {
    id: 'aap-2020-report',
    badge: 'Khoa học',
    label: 'Hyman et al., AAP Pediatrics (2020) — Sàng lọc, đánh giá và can thiệp trẻ tự kỷ',
    description:
      'Báo cáo lâm sàng của Viện Hàn lâm Nhi khoa Hoa Kỳ (AAP) khuyến nghị các phương pháp dựa trên bằng chứng (PubMed).',
    url: 'https://pubmed.ncbi.nlm.nih.gov/31843857/',
  },
] as const;
