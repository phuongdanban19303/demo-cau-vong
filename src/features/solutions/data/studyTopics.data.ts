import { PROBLEM_DOMAINS } from '@/features/assessment';
import type { StudyTopicId } from '../types/solution.types';

export interface StudyTopicOption {
  id: StudyTopicId;
  shortTitle: string;
  description: string;
}

const BASE_TOPICS: Record<string, StudyTopicOption> = Object.fromEntries(
  PROBLEM_DOMAINS.map((domain) => [
    domain.id,
    {
      id: domain.id,
      shortTitle: domain.shortTitle,
      description: domain.parentBenefit,
    },
  ])
);

export const STUDY_TOPICS: StudyTopicOption[] = [
  BASE_TOPICS['communication']!,
  {
    id: 'receptive-language',
    shortTitle: 'Hiểu lời & Làm theo',
    description: 'Quay đầu khi nghe tên, làm theo lệnh 1–3 bước và trả lời câu hỏi ngắn.',
  },
  {
    id: 'expressive-speech',
    shortTitle: 'Tập nói & Diễn đạt',
    description: 'Bắt chước âm, nói từ đơn, ghép cụm 2–3 từ, nói câu 3–5 từ và kể chuyện.',
  },
  BASE_TOPICS['repetitive']!,
  {
    id: 'visual-cognition',
    shortTitle: 'Nhận thức trực quan',
    description: 'Nhận biết, so sánh và ghép đôi đồ vật, thẻ hình giống nhau.',
  },
  BASE_TOPICS['sensory']!,
  BASE_TOPICS['feeding-gi']!,
  BASE_TOPICS['emotion-sleep']!,
  BASE_TOPICS['loud-force']!,
  BASE_TOPICS['self-injury']!,
];
