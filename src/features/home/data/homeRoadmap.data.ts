import type { HomeIllustrationKey, CardIllustrationKey } from './homeRoadmap.types';

export type HomeJourneyTarget = 'assessment' | 'materials' | 'schedule' | 'progress';

export interface HomeRoadmapStep {
  id: string;
  target: HomeJourneyTarget;
  stepLabel: string;
  title: string;
  subtitle: string;
  imageKey: HomeIllustrationKey;
  toneClass: string;
}

export interface HomeFeaturedVideoMeta {
  materialId: string;
  shortTitle: string;
  shortCue: string;
  cardKey: CardIllustrationKey;
  toneClass: string;
}

export const HOME_ROADMAP_STEPS: HomeRoadmapStep[] = [
  {
    id: 'step-profile',
    target: 'assessment',
    stepLabel: '1. Thông tin bé',
    title: '1. Thông tin bé',
    subtitle: 'Chỉ cần tên & năm sinh',
    imageKey: 'observe',
    toneClass: 'domain-communication',
  },
  {
    id: 'step-videos',
    target: 'materials',
    stepLabel: '2. Video bài giảng',
    title: '2. Video bài giảng',
    subtitle: 'Lọc theo vấn đề của con',
    imageKey: 'video',
    toneClass: 'domain-feeding-gi',
  },
  {
    id: 'step-quiz',
    target: 'materials',
    stepLabel: '3. Bài test ngắn',
    title: '3. Bài test ngắn',
    subtitle: 'Kiểm tra ngay sau video',
    imageKey: 'progress',
    toneClass: 'domain-emotion-sleep',
  },
  {
    id: 'step-roadmap',
    target: 'schedule',
    stepLabel: '4. Lên lộ trình',
    title: '4. Lên lộ trình',
    subtitle: 'Tự tạo lịch rèn luyện',
    imageKey: 'schedule',
    toneClass: 'domain-repetitive',
  },
];

export const HOME_FEATURED_VIDEOS: HomeFeaturedVideoMeta[] = [
  {
    materialId: 'sol-comm-1',
    shortTitle: 'Chờ ánh mắt 3 giây',
    shortCue: '3 lượt vui rồi chờ 3 giây',
    cardKey: 'parentChildPlay',
    toneClass: 'domain-communication',
  },
  {
    materialId: 'sol-gi-2',
    shortTitle: 'Làm quen món mới không ép',
    shortCue: '6 nấc SOS & khay ăn 80/20',
    cardKey: 'washClean',
    toneClass: 'domain-feeding-gi',
  },
  {
    materialId: 'sol-rep-1',
    shortTitle: 'Chuyển việc Bây giờ – Tiếp theo',
    shortCue: 'Báo trước 5p giúp con êm hơn',
    cardKey: 'tidyShelf',
    toneClass: 'domain-repetitive',
  },
  {
    materialId: 'sol-emo-2',
    shortTitle: 'Hạ nhiệt cơn căng thẳng',
    shortCue: 'An toàn, ít lời và góc bình tĩnh',
    cardKey: 'mascotWithBall',
    toneClass: 'domain-emotion-sleep',
  },
];
