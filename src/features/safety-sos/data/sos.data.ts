import type { SosStepItem } from '../types/sos.types';

export const SOS_SAFE_STEPS: SosStepItem[] = [
  {
    id: 'sos-1',
    title: 'Bước 1 — Ưu tiên an toàn',
    action: 'Dọn vật sắc nhọn hoặc đồ dễ vỡ xung quanh nếu có thể làm an toàn.',
  },
  {
    id: 'sos-2',
    title: 'Bước 2 — Giảm ánh sáng & tiếng ồn',
    action: 'Tắt TV/nhạc, giảm ánh sáng gắt và tránh nhiều người vây quanh.',
  },
  {
    id: 'sos-3',
    title: 'Bước 3 — Ít lời & giữ khoảng cách',
    action: 'Không quát mắng, không ghì siết; cho con khoảng trống an toàn và quan sát.',
  },
  {
    id: 'sos-4',
    title: 'Bước 4 — Trấn an khi con dịu lại',
    action:
      'Khi nhịp thở dịu dần, nói thật ngắn bằng giọng trầm (ví dụ: "Mẹ ở đây", "An toàn rồi").',
  },
];

export const SOS_EMERGENCY_GUIDANCE = {
  title: 'Khi có nguy cơ mất an toàn nghiêm trọng',
  detail:
    'Nếu có nguy cơ chấn thương nghiêm trọng hoặc người chăm sóc không thể giữ an toàn cho trẻ và mọi người xung quanh, hãy tìm trợ giúp khẩn cấp ngay.',
  phoneHint: 'Gọi cấp cứu y tế tại địa phương (115) hoặc liên hệ người hỗ trợ gần nhất.',
} as const;
