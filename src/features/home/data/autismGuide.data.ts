export const AUTISM_GUIDE_CHAPTERS = [
  {
    id: 'spectrum',
    title: 'Vì sao gọi là phổ?',
    paragraphs: [
      'Tự kỷ liên quan đến sự phát triển của não bộ. Mỗi trẻ có cách giao tiếp, chơi, cảm nhận âm thanh hoặc thích nghi với thay đổi khác nhau. Điểm mạnh và nhu cầu hỗ trợ của con cũng có thể thay đổi theo thời gian và hoàn cảnh.',
      'Khi quan sát, bố mẹ có thể ghi lại điều con thích, việc con tự làm được và tình huống con cần thêm trợ giúp. Những ghi chú cụ thể sẽ giúp gia đình và người chăm sóc hiểu con hơn.',
    ],
    example:
      'Con thích chơi xếp hình và có thể tập trung lâu, nhưng cần được báo trước khi cất đồ chơi để chuyển sang bữa ăn.',
  },
  {
    id: 'behavior',
    title: 'Quan sát trước khi phản ứng',
    paragraphs: [
      'Một hành vi có thể xuất hiện vì con khó diễn đạt nhu cầu, vì môi trường quá ồn hoặc vì con đang khó chịu. Hãy để ý điều gì xảy ra ngay trước đó, con đã phản ứng ra sao và điều gì giúp con dễ chịu hơn.',
      'Thử điều chỉnh một yếu tố trong môi trường rồi quan sát lại. Nếu hành vi thay đổi đột ngột hoặc con có vẻ đau, hãy kể điều đó với bác sĩ của con.',
    ],
    example:
      'Khi tiếng máy xay làm con bịt tai và rời bếp, thử tắt máy hoặc cho con sang chỗ yên hơn. Để ý xem con có muốn quay lại khi tiếng ồn đã dừng không.',
  },
  {
    id: 'communication',
    title: 'Giao tiếp theo cách của con',
    paragraphs: [
      'Lời nói là một trong nhiều cách để con bày tỏ. Con có thể nhìn về phía một món đồ, chỉ tay, dùng cử chỉ hoặc chọn hình. Bố mẹ có thể đáp lại tín hiệu đó và nói một câu ngắn gắn với việc đang diễn ra.',
      'Trong lúc chơi hoặc sinh hoạt, hãy đưa ra ít lựa chọn cùng lúc. Cho con thời gian để trả lời theo cách con thấy dễ nhất.',
    ],
    example:
      'Khi con muốn uống nước, đưa hai chiếc cốc và hỏi “Con chọn cốc nào?”. Nếu con chỉ vào cốc xanh, đưa cốc và nói “Cốc xanh”.',
  },
  {
    id: 'everyday',
    title: 'Đồng hành trong sinh hoạt',
    paragraphs: [
      'Bố mẹ có thể bắt đầu từ một hoạt động con thích, như xếp khối hoặc xem sách tranh. Cùng chơi vài lượt, chờ con đáp lại rồi làm tiếp nếu con vẫn muốn tham gia.',
      'Với các việc lặp lại như rửa tay hoặc cất đồ chơi, dùng hình hoặc lời ngắn để báo trước việc sắp tới. Điều chỉnh độ dài và số bước theo cách con đáp ứng hôm đó.',
    ],
    example:
      'Trước giờ ăn, cho con xem hai hình theo thứ tự “rửa tay” rồi “ăn cơm”. Chỉ vào từng hình khi đến bước đó.',
  },
  {
    id: 'support',
    title: 'Khi nào cần hỏi thêm?',
    paragraphs: [
      'Nếu bố mẹ băn khoăn về cách con chơi, học, giao tiếp hoặc tham gia sinh hoạt, có thể trao đổi với bác sĩ nhi hoặc người có chuyên môn về phát triển trẻ em. Hãy mô tả điều mình đã quan sát được và hỏi xem con có cần sàng lọc hoặc đánh giá thêm không.',
      'Nếu có thể, mang theo ví dụ ở nhà và ở lớp. Nêu cả điều con làm tốt, điều gây khó khăn và những cách hỗ trợ gia đình đã thử.',
    ],
    example:
      'Ghi ngày, hoàn cảnh và phản ứng của con trong vài tình huống cụ thể. Ví dụ, khi chơi ở nhà con thường đưa đồ vật cho bố mẹ, nhưng khi đến lớp con ít chủ động đưa đồ cho cô.',
  },
] as const;

export const AUTISM_GUIDE_REFERENCES = [
  {
    label: 'WHO — Tổng quan về tự kỷ',
    url: 'https://www.who.int/en/news-room/fact-sheets/detail/autism-spectrum-disorders',
  },
  {
    label: 'NICE CG170 — Hỗ trợ trẻ tự kỷ',
    url: 'https://www.nice.org.uk/guidance/cg170/chapter/Recommendations',
  },
  {
    label: 'CDC — Khi băn khoăn về phát triển của con',
    url: 'https://www.cdc.gov/act-early/families/concerned.html',
  },
] as const;
