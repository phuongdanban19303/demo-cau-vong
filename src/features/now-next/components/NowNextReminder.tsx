import { useEffect, useRef } from 'react';
import { Bell } from 'lucide-react';
import { pickUnshownCrossedMilestone } from '@/features/rewards';
import { speakVietnamese } from '@/utils/vietnameseSpeech';
import { useTransitionCountdown } from '../hooks/useTransitionCountdown';
import type { NowNextPlan } from '../types/nowNext.types';

interface NowNextReminderProps {
  plan: NowNextPlan;
  onMarkShown: (planId: string, milestones: number[]) => void;
  muted?: boolean;
}

export function NowNextReminder({ plan, onMarkShown, muted = false }: NowNextReminderProps) {
  const remainingMs = useTransitionCountdown(plan);
  const lastAnnouncement = useRef('');
  const seconds = remainingMs === null ? null : Math.ceil(remainingMs / 1000);
  useEffect(() => {
    if (seconds === null || seconds === 0) return;
    const crossed = pickUnshownCrossedMilestone(
      plan.warningMilestonesSeconds,
      plan.shownMilestones,
      seconds * 1000
    );
    if (!crossed) return;
    const key = plan.id + '-' + crossed.milestone;
    if (lastAnnouncement.current === key) return;
    lastAnnouncement.current = key;
    onMarkShown(plan.id, crossed.newlyConsumed);
    if (plan.voiceEnabled && !muted) {
      speakVietnamese(`Còn ${seconds} giây nữa mình chuyển sang ${plan.nextLabel} nhé.`, {
        enabled: true,
      });
    }
  }, [seconds, plan, onMarkShown, muted]);

  if (seconds === null || (seconds > 0 && plan.shownMilestones.length === 0)) return null;
  return (
    <div role="status" className="pre-expiry-banner no-print">
      <Bell size={17} aria-hidden="true" />
      <span>
        {seconds === 0
          ? `Đến giờ chuyển sang ${plan.nextLabel}.`
          : `Còn ${seconds} giây nữa mình chuyển sang ${plan.nextLabel} nhé.`}
      </span>
    </div>
  );
}
