import type { AbcIncidentRecord, VocalNoteRecord } from '@/features/family-records';
import { toLocalDateKey } from '@/features/family-records';
import { resolveNowNextImage, type NowNextPlan } from '@/features/now-next';
import type { QuickNeedCardId } from '@/features/quick-need';
import { getDefaultWarningMilestonesSeconds } from '@/features/rewards';
import {
  createDefaultUnderstandingProfile,
  type UnderstandingProfile,
} from '@/features/understanding-profile';
import type { DemoScenarioId } from '../types/showcase.types';

export interface ShowcaseScenarioSeed {
  quickNeedPriorityIds: QuickNeedCardId[];
  nowNextPlan: NowNextPlan;
  abcIncidents: AbcIncidentRecord[];
  vocalNotes: VocalNoteRecord[];
  confirmedNoIncidentDates: string[];
  understandingProfile: UnderstandingProfile;
}

/**
 * Builds isolated showcase seed data labeled clearly for presenter walkthroughs
 * without touching saved real family data (handled via parent backup snapshot).
 */
export function buildShowcaseScenarioSeed(scenarioId: DemoScenarioId): ShowcaseScenarioSeed {
  const now = Date.now();
  const isoNow = new Date(now).toISOString();
  const todayKey = toLocalDateKey(isoNow);
  const baseProfile: UnderstandingProfile = {
    ...createDefaultUnderstandingProfile(),
    childNickname: 'Bi (Minh họa)',
  };

  const tvBathPlan: NowNextPlan = {
    id: `now-next-demo-${now}`,
    nowLabel: 'Xem tivi',
    nowImage: resolveNowNextImage('Xem tivi'),
    nextLabel: 'Đi tắm',
    nextImage: resolveNowNextImage('Đi tắm'),
    durationMinutes: 2,
    warningMilestonesSeconds: getDefaultWarningMilestonesSeconds(2),
    voiceEnabled: false,
    startedAt: now,
    expiresAt: now + 2 * 60_000,
    shownMilestones: [],
    status: 'active',
    helpfulCueNote: 'Cho con xem đồng hồ trước 1 phút rồi nắm tay đi tắm cùng nhau',
    lastUpdatedAt: isoNow,
  };

  if (scenarioId === 'scenario-a-humming') {
    return {
      quickNeedPriorityIds: ['rest', 'too-loud'],
      nowNextPlan: tvBathPlan,
      abcIncidents: [],
      vocalNotes: [
        {
          id: 'demo-vocal-humming',
          occurredAt: isoNow,
          loggedAt: isoNow,
          kind: 'sound',
          utteranceOrSound: 'Ư ư là lá (ngân nga nhịp đều khi xếp hàng xe ô tô)',
          context: 'Chơi tự do trên thảm phòng khách (Dữ liệu minh họa)',
          expressionOrGesture: 'Con mỉm cười, mắt nhìn theo hàng xe, vai thả lỏng',
          adultResponse: 'Bố mẹ ngồi cạnh quan sát yên lặng, mỉm cười hưởng ứng với con',
          aftermath: 'Con tiếp tục xếp hết 5 chiếc xe một cách vui vẻ',
          caregiverTag: 'happy',
          childReaction: 'accepted',
        },
      ],
      confirmedNoIncidentDates: [todayKey],
      understandingProfile: baseProfile,
    };
  }

  if (scenarioId === 'scenario-b-vacuum') {
    const profile: UnderstandingProfile = {
      ...baseProfile,
      items: [
        ...baseProfile.items,
        {
          id: 'demo-prof-vacuum-hint',
          section: 'triggers',
          text: 'Tiếng máy hút bụi đột ngột dễ làm con bịt tai và giật mình',
          shareWithGrandparents: true,
          useInSos: false,
        },
        {
          id: 'demo-prof-vacuum-sos',
          section: 'avoid',
          text: 'Khi bịt tai, con thường thích người lớn lùi lại và tắt nguồn ồn',
          shareWithGrandparents: true,
          useInSos: true,
        },
      ],
    };
    return {
      quickNeedPriorityIds: ['too-loud', 'rest'],
      nowNextPlan: tvBathPlan,
      abcIncidents: [],
      vocalNotes: [],
      confirmedNoIncidentDates: [],
      understandingProfile: profile,
    };
  }

  if (scenarioId === 'scenario-c-echolalia') {
    return {
      quickNeedPriorityIds: ['rest', 'help'],
      nowNextPlan: tvBathPlan,
      abcIncidents: [],
      vocalNotes: [
        {
          id: 'demo-vocal-echolalia',
          occurredAt: isoNow,
          loggedAt: isoNow,
          kind: 'repeated-phrase',
          utteranceOrSound: 'Con uống nước không?',
          context:
            'Trước bữa phụ buổi chiều, con đi qua bàn và nhìn cốc nước lọc (Dữ liệu minh họa)',
          expressionOrGesture: 'Nhìn cốc nước rồi nhìn về phía mẹ',
          adultResponse: 'Mẹ đặt nhẹ cốc nước gần con và hỏi chậm rãi một lựa chọn',
          aftermath: 'Con lắc đầu quay đi, chưa muốn uống lúc này',
          caregiverTag: 'unclear',
          childReaction: 'refused',
        },
      ],
      confirmedNoIncidentDates: [],
      understandingProfile: baseProfile,
    };
  }

  return {
    quickNeedPriorityIds: ['rest', 'stop'],
    nowNextPlan: tvBathPlan,
    abcIncidents: [],
    vocalNotes: [],
    confirmedNoIncidentDates: [],
    understandingProfile: baseProfile,
  };
}
