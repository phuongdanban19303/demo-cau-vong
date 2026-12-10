import type { StudyTopicId } from '@/features/solutions';
import type { PathClusterTone, PathMascotKey, PathNodeGlyph } from '../types/learningPath.types';

export interface PathTopicVisual {
  id: StudyTopicId;
  shortTitle: string;
  tone: PathClusterTone;
  mascotKey: PathMascotKey;
  glyph: PathNodeGlyph;
  defaultOrder: number;
}

export const PATH_TOPIC_VISUALS: Record<StudyTopicId, PathTopicVisual> = {
  communication: {
    id: 'communication',
    shortTitle: 'Kết nối',
    tone: 'sky',
    mascotKey: 'connect',
    glyph: 'eye-heart',
    defaultOrder: 1,
  },
  'receptive-language': {
    id: 'receptive-language',
    shortTitle: 'Hiểu lời',
    tone: 'mint',
    mascotKey: 'language',
    glyph: 'ear-wave',
    defaultOrder: 2,
  },
  'expressive-speech': {
    id: 'expressive-speech',
    shortTitle: 'Tập nói',
    tone: 'butter',
    mascotKey: 'language',
    glyph: 'speech-star',
    defaultOrder: 3,
  },
  'visual-cognition': {
    id: 'visual-cognition',
    shortTitle: 'Nhận thức',
    tone: 'lavender',
    mascotKey: 'explore',
    glyph: 'puzzle-pair',
    defaultOrder: 4,
  },
  repetitive: {
    id: 'repetitive',
    shortTitle: 'Linh hoạt',
    tone: 'peach',
    mascotKey: 'explore',
    glyph: 'flex-leaf',
    defaultOrder: 5,
  },
  sensory: {
    id: 'sensory',
    shortTitle: 'Giác quan',
    tone: 'sky',
    mascotKey: 'calm',
    glyph: 'sensory-cloud',
    defaultOrder: 6,
  },
  'feeding-gi': {
    id: 'feeding-gi',
    shortTitle: 'Ăn uống',
    tone: 'mint',
    mascotKey: 'explore',
    glyph: 'bowl-smile',
    defaultOrder: 7,
  },
  'emotion-sleep': {
    id: 'emotion-sleep',
    shortTitle: 'Cảm xúc',
    tone: 'lavender',
    mascotKey: 'calm',
    glyph: 'moon-calm',
    defaultOrder: 8,
  },
  'loud-force': {
    id: 'loud-force',
    shortTitle: 'Nhẹ nhàng',
    tone: 'butter',
    mascotKey: 'connect',
    glyph: 'sound-feather',
    defaultOrder: 9,
  },
  'self-injury': {
    id: 'self-injury',
    shortTitle: 'An toàn',
    tone: 'peach',
    mascotKey: 'calm',
    glyph: 'shield-hug',
    defaultOrder: 10,
  },
};

const LESSON_SHORT_LABELS: Record<string, string> = {
  'lesson-attention-sharing': 'Chú ý chung',
  'lesson-express-wants': 'Bày tỏ ý muốn',
  'lesson-conversation-turns': 'Chờ lượt nói',
  'lesson-greeting-initiation': 'Chào & vẫy tay',
  'lesson-respond-when-called': 'Nghe gọi tên',
  'lesson-follow-instructions': 'Làm theo lệnh',
  'lesson-understand-answer-questions': 'Hiểu câu hỏi',
  'lesson-understand-first-then': 'Trước & Sau',
  'lesson-imitate-sounds-play': 'Bắt chước âm',
  'lesson-single-words': 'Nói từ đơn',
  'lesson-phrases-short-sentences': 'Ghép câu ngắn',
  'lesson-retell-recent-event': 'Kể việc vừa làm',
  'lesson-transition-prep': 'Đổi hoạt động',
  'lesson-expand-play': 'Mở rộng chơi',
  'lesson-respectful-stim-support': 'Hành vi lặp',
  'lesson-flexible-daily-changes': 'Thay đổi nhỏ',
  'lesson-recognize-match-pairs': 'Ghép đôi hình',
  'lesson-sort-familiar-groups': 'Phân loại đồ',
  'lesson-find-hidden-memory': 'Tìm & nhớ đồ',
  'lesson-visual-daily-sequence': 'Trình tự tranh',
  'lesson-notice-sensory-overload': 'Quá tải giác quan',
  'lesson-choose-regulation-activity': 'Điều hòa nhẹ',
  'lesson-tactile-desensitization': 'Dịu xúc giác',
  'lesson-create-calm-corner': 'Góc bình tĩnh',
  'lesson-introduce-new-foods': 'Làm quen món',
  'lesson-track-eating-digestion': 'Theo dõi ăn',
  'lesson-food-chaining-steps': 'Nối chuỗi món',
  'lesson-calm-mealtime-routine': 'Ngồi ăn vui',
  'lesson-signal-needs-break': 'Báo xin nghỉ',
  'lesson-support-during-overload': 'Dịu quá tải',
  'lesson-build-sleep-routine': 'Nếp ngủ ngon',
  'lesson-prepare-unfamiliar-places': 'Đến nơi lạ',
  'lesson-adjust-voice-volume': 'Giọng vừa phải',
  'lesson-gentle-touch-ask': 'Chạm nhẹ tay',
  'lesson-heavy-work-regulation': 'Vận động lực',
  'lesson-ask-share-not-grab': 'Xin & chờ lượt',
  'lesson-spot-early-signs': 'Dấu hiệu sớm',
  'lesson-keep-immediate-safety': 'Giữ an toàn',
  'lesson-check-hidden-pain-needs': 'Tìm đau ẩn',
  'lesson-safe-sensory-replacement': 'Xả căng thẳng',
};

export function getShortLessonLabel(lessonId: string, fullTitle: string): string {
  const mapped = LESSON_SHORT_LABELS[lessonId];
  if (mapped) {
    return mapped;
  }
  const words = fullTitle.trim().split(/\s+/);
  return words.slice(0, 4).join(' ');
}
