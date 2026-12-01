import type { QuickNeedCard, QuickNeedCardId } from '../types/quickNeed.types';

export const DEFAULT_QUICK_NEED_PRIORITY: QuickNeedCardId[] = ['rest', 'too-loud'];

export const QUICK_NEED_CARDS: QuickNeedCard[] = [
  {
    id: 'rest',
    label: 'Nghỉ',
    shortCue: 'Con muốn nghỉ một chút',
    adultGuide: 'Tạm dừng hoạt động và âm thanh, giữ nguyên bước hiện tại để con nghỉ ngơi.',
    accentColor: '#0284c7',
    softBg: '#f0f9ff',
  },
  {
    id: 'stop',
    label: 'Dừng',
    shortCue: 'Con muốn dừng buổi này',
    adultGuide: 'Kết thúc nhẹ nhàng và ghi nhận phần con đã tham gia cùng bố mẹ.',
    accentColor: '#d97706',
    softBg: '#fffbeb',
  },
  {
    id: 'help',
    label: 'Giúp con',
    shortCue: 'Con cần người lớn hỗ trợ',
    adultGuide: 'Lại gần ngang tầm mắt, giữ giọng nhẹ và hỏi xem con cần hỗ trợ bước nào.',
    accentColor: '#059669',
    softBg: '#ecfdf5',
  },
  {
    id: 'pain',
    label: 'Đau',
    shortCue: 'Con thấy đau hoặc khó chịu',
    adultGuide:
      'Con hãy chỉ chỗ đau cho bố mẹ hoặc người lớn kiểm tra giúp con (không dùng thay khám y tế).',
    accentColor: '#dc2626',
    softBg: '#fef2f2',
  },
  {
    id: 'too-loud',
    label: 'Ồn quá',
    shortCue: 'Âm thanh đang hơi to với con',
    adultGuide: 'Tắt nguồn âm thanh ngoài đời ngay và để con chọn ở lại hoặc sang góc yên tĩnh.',
    accentColor: '#7c3aed',
    softBg: '#f5f3ff',
  },
];

export function normalizePriorityIds(ids: QuickNeedCardId[]): QuickNeedCardId[] {
  const valid = ids.filter(
    (id, idx) => QUICK_NEED_CARDS.some((card) => card.id === id) && ids.indexOf(id) === idx
  );
  if (valid.length === 0) {
    return DEFAULT_QUICK_NEED_PRIORITY;
  }
  return valid.slice(0, 2);
}

export function sortQuickNeedCards(priorityIds: QuickNeedCardId[]): {
  priorityCards: QuickNeedCard[];
  otherCards: QuickNeedCard[];
} {
  const normalized = normalizePriorityIds(priorityIds);
  const priorityCards = normalized
    .map((id) => QUICK_NEED_CARDS.find((card) => card.id === id))
    .filter((card): card is QuickNeedCard => Boolean(card));
  const otherCards = QUICK_NEED_CARDS.filter((card) => !normalized.includes(card.id));
  return { priorityCards, otherCards };
}
