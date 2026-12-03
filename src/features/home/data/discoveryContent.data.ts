export interface DiscoveryKnowledgeArticle {
  id: string;
  title: string;
  shortTag: string;
  readTime: string;
  shortSummary: string;
  sourceLabel: string;
  disclaimerNote: string;
  paragraphs: string[];
  keyTakeaways: string[];
}

export const DISCOVERY_KNOWLEDGE_ARTICLES: DiscoveryKnowledgeArticle[] = [
  {
    id: 'guide-daily-rhythm',
    title: 'Nhịp 5–8 phút mỗi ngày',
    shortTag: 'App Cầu Vồng',
    readTime: '2 phút đọc',
    shortSummary: 'Cách bắt đầu ngắn, đều và không tạo áp lực cho con.',
    sourceLabel: 'Hướng dẫn thực hành App Cầu Vồng',
    disclaimerNote: 'Gợi ý sinh hoạt tại nhà, linh hoạt điều chỉnh theo nhịp gia đình.',
    paragraphs: [
      'Trẻ học tốt nhất khi tâm trạng thoải mái và thời lượng đủ ngắn trước khi mệt. Một lượt 5–8 phút hiệu quả hơn nhiều so với ép ngồi 30 phút.',
      'Hãy ưu tiên ghép bài tập vào đúng nếp sinh hoạt có sẵn như sau giờ tắm, sau ăn sáng hoặc lúc chơi tự do buổi chiều.',
    ],
    keyTakeaways: [
      'Dừng khi con còn hứng thú hoặc ra dấu hiệu mệt.',
      'Khen cụ thể ngay hành động nhỏ vừa làm được.',
    ],
  },
  {
    id: 'guide-visual-tools',
    title: 'Thẻ hình & Đồng hồ màu ở nhà',
    shortTag: 'App Cầu Vồng',
    readTime: '2 phút đọc',
    shortSummary: 'Giúp con nhìn trước điều sắp diễn ra để giảm lo âu.',
    sourceLabel: 'Hướng dẫn trực quan TEACCH · App Cầu Vồng',
    disclaimerNote: 'Áp dụng hỗ trợ giao tiếp và chuyển việc hằng ngày tại nhà.',
    paragraphs: [
      'Khi nghe quá nhiều lời giải thích dài, trẻ dễ quá tải và phản kháng. Đặt 2 thẻ tranh Bây giờ – Tiếp theo giúp con thấy rõ bước tiếp theo.',
      'Trước khi đổi việc 5 phút hoặc 1 phút, báo nhẹ và chỉ vào đồng hồ đếm lùi để chuyển cảnh êm ái hơn.',
    ],
    keyTakeaways: [
      'Ít lời ngắn gọn + 1 thẻ hình rõ.',
      'Báo trước khi kết thúc hoạt động con thích.',
    ],
  },
  {
    id: 'guide-gradual-sharing',
    title: 'Chia sẻ từng phần theo nhu cầu',
    shortTag: 'App Cầu Vồng',
    readTime: '2 phút đọc',
    shortSummary: 'Dữ liệu chỉ dùng gợi ý học liệu hoặc tạo lịch khi bạn sẵn sàng.',
    sourceLabel: 'Triết lý đồng hành App Cầu Vồng',
    disclaimerNote:
      'Ứng dụng không thu thập dữ liệu máy chủ; toàn bộ lưu trên trình duyệt của bạn.',
    paragraphs: [
      'Bạn luôn có thể xem hết học liệu và dùng thử Góc của con ở chế độ mẫu mà chưa cần điền biểu mẫu nào.',
      'Khi muốn lọc bài sát hơn hoặc tạo lịch 4 tuần linh hoạt cho gia đình, bạn có thể hoàn tất dần 4 phần trong mục Hiểu con.',
    ],
    keyTakeaways: [
      'Có thể lưu nháp bất kỳ lúc nào và quay lại sửa.',
      'Lịch 4 tuần chỉ kích hoạt khi bạn xem trước và bấm xác nhận.',
    ],
  },
  {
    id: 'who-autism-overview',
    title: 'Hiểu đúng về phổ tự kỷ (WHO)',
    shortTag: 'WHO tham khảo',
    readTime: '3 phút đọc',
    shortSummary: 'Tổng quan khoa học dễ hiểu từ Tổ chức Y tế Thế giới.',
    sourceLabel: 'Tổ chức Y tế Thế giới (WHO) · Tờ thông tin Phổ tự kỷ',
    disclaimerNote:
      'Chỉ mang tính tham khảo giáo dục, không thay thế thăm khám hay đánh giá chuyên môn y khoa.',
    paragraphs: [
      'Theo WHO, rối loạn phổ tự kỷ là nhóm đặc điểm phát triển thần kinh đa dạng, chủ yếu liên quan đến cách giao tiếp xã hội, xử lý giác quan và sở thích hoặc thói quen lặp lại.',
      'Mỗi trẻ có điểm mạnh và mức hỗ trợ cần thiết khác nhau; hỗ trợ sớm từ môi trường gia đình thân thiện, kiên nhẫn và phối hợp chuyên gia y tế-giáo dục giúp cải thiện rõ chất lượng sống của trẻ.',
    ],
    keyTakeaways: [
      'Tự kỷ là một phổ rộng — mỗi trẻ mang nét riêng và tốc độ phát triển riêng.',
      'Nếu có băn khoăn về phát triển, hãy trao đổi với bác sĩ nhi hoặc chuyên gia phát triển.',
    ],
  },
];
