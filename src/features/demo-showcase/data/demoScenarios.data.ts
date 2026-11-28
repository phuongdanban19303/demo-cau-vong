import type { DemoScenarioDefinition } from '../types/showcase.types';

export const DEMO_SCENARIOS: DemoScenarioDefinition[] = [
  {
    id: 'scenario-a-humming',
    badgeLabel: 'Tình huống A · Dữ liệu minh họa',
    title: 'Con ngân nga khi vui',
    roleFocus: 'Bố mẹ',
    summary:
      'Con mỉm cười, ngân nga trong lúc xếp chiếc xe yêu thích. Bố mẹ ghi “Âm và lời của con” và đưa “Con thích ngân nga khi chơi xe” vào mục Sở thích.',
    walkthroughSteps: [
      'Mở Nhật ký → bấm “Ghi Âm và lời của con” (hoặc dùng mẫu sẵn có).',
      'Chọn nhận xét “Con có vẻ vui” rồi bấm “Đưa vào Hồ sơ Hiểu Con” (Sở thích).',
      'Kiểm tra Hồ sơ Hiểu Con có sở thích mới và không xuất hiện cảnh báo hay yêu cầu ngừng phát âm.',
    ],
  },
  {
    id: 'scenario-b-vacuum',
    badgeLabel: 'Tình huống B · Dữ liệu minh họa',
    title: 'Con bịt tai khi máy hút bụi bật',
    roleFocus: 'Bố mẹ & Ông bà',
    summary:
      'Trẻ mở “Con cần…” chọn “Ồn quá” và chọn ở lại hoặc sang góc yên tĩnh. Bố mẹ mở SOS → “Con đã an toàn” → ghi ABC → chia sẻ 1 câu riêng cho Ông bà xem mà không lộ bản ghi ABC.',
    walkthroughSteps: [
      'Ở Góc con, mở “Con cần…” → chạm “Ồn quá” → chọn “Sang góc yên tĩnh”.',
      'Sang Góc bố mẹ → bấm SOS → bấm “Con đã an toàn” → “Ghi sự việc ABC”.',
      'Trong Hồ sơ Hiểu Con, chia sẻ câu “Trước khi bật máy hút bụi, báo cho con và cho con chọn sang phòng bên.” rồi mở “Cho ông bà xem” xác nhận không thấy bản ghi ABC.',
    ],
  },
  {
    id: 'scenario-c-echolalia',
    badgeLabel: 'Tình huống C · Dữ liệu minh họa',
    title: 'Con nhắc lại “Con uống nước không?”',
    roleFocus: 'Bố mẹ',
    summary:
      'Con nhìn cốc nước và lặp câu đã nghe. Bố mẹ ghi nguyên văn, cử chỉ nhìn cốc và phản ứng thực tế (kể cả khi trẻ từ chối hoặc chưa rõ ý).',
    walkthroughSteps: [
      'Trong Nhật ký “Âm và lời của con”, nhập nguyên văn “Con uống nước không?” và cử chỉ “Nhìn cốc nước”.',
      'Ghi phản ứng thực tế sau khi đưa cốc nước (“Con từ chối” hoặc “Chưa rõ ý”).',
      'Xác nhận một lần quan sát không bị biến thành quy tắc cứng về ý định của con.',
    ],
  },
  {
    id: 'scenario-now-next-tv-bath',
    badgeLabel: 'Chức năng 5 · Dữ liệu minh họa',
    title: 'Chuyển việc: Xem tivi → Đi tắm',
    roleFocus: 'Trẻ & Bố mẹ',
    summary:
      'Bố mẹ hẹn giờ “Xem tivi → Đi tắm”, Góc con hiện báo trước, con xin “Thêm một chút”, bố mẹ gia hạn hoặc cùng con chuyển sang “Đi tắm”.',
    walkthroughSteps: [
      'Kiểm tra Góc con thấy hai thẻ lớn “Bây giờ: Xem tivi” → “Tiếp theo: Đi tắm”.',
      'Con bấm “Thêm một chút” khi cần thêm thời gian.',
      'Ở Góc bố mẹ, gia hạn +2 phút (hủy cảnh báo cũ) hoặc bấm “Cùng con chuyển sang việc tiếp theo” và lưu cách báo hữu ích.',
    ],
  },
];
