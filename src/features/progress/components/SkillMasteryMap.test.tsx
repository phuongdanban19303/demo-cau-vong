import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { buildSkillMasterySummary } from '../services/skillMastery';
import { SkillMasteryMap } from './SkillMasteryMap';

describe('SkillMasteryMap', () => {
  it('renders interactive 5-skill radar chart with genuine positive, negative, and initial-baseline states', () => {
    const onReassess = vi.fn();
    const summary = buildSkillMasterySummary({
      activityLogs: [
        // Communication drops: 100% -> 30% (-70%)
        {
          id: 'log-1',
          activityId: 'act-1',
          activityTitle: 'Chỉ thẻ nhu cầu',
          groupId: 'comm-language',
          groupTitle: 'Giao tiếp',
          summaryText: 'Bé làm tốt',
          completedAt: '2026-11-12T08:00:00.000Z',
          supportLevel: 'independent',
          source: 'roadmap',
        },
        {
          id: 'log-2',
          activityId: 'act-2',
          activityTitle: 'Chỉ thẻ nhu cầu',
          groupId: 'comm-language',
          groupTitle: 'Giao tiếp',
          summaryText: 'Hôm nay mệt',
          completedAt: '2026-12-09T08:00:00.000Z',
          supportLevel: 'not-done',
          source: 'roadmap',
        },
        // Sensory improves: 30% -> 100% (+70%)
        {
          id: 'log-3',
          activityId: 'act-3',
          activityTitle: 'Hít thở bình tĩnh',
          groupId: 'cognition',
          groupTitle: 'Giác quan',
          summaryText: 'Còn khó',
          completedAt: '2026-11-12T09:00:00.000Z',
          supportLevel: 'not-done',
          source: 'roadmap',
        },
        {
          id: 'log-4',
          activityId: 'act-4',
          activityTitle: 'Hít thở bình tĩnh',
          groupId: 'cognition',
          groupTitle: 'Giác quan',
          summaryText: 'Rất bình tĩnh',
          completedAt: '2026-12-09T09:00:00.000Z',
          supportLevel: 'independent',
          source: 'roadmap',
        },
      ],
      tasks: [],
      dailyCheckIns: [],
      completedSocialStoryIds: ['haircut'],
      roadmapStartDate: '2026-11-10',
      now: new Date('2026-12-10T10:00:00.000Z'),
    });

    render(<SkillMasteryMap childName="Bé Mít" summary={summary} onReassess={onReassess} />);

    expect(screen.getByText('Biểu đồ 5 nhóm kỹ năng')).toBeInTheDocument();
    expect(screen.getByText('Chi tiết tiến bộ từng lĩnh vực')).toBeInTheDocument();
    expect(
      screen.getByRole('group', { name: /Biểu đồ mạng nhện 5 nhóm kỹ năng của Bé Mít/i })
    ).toBeInTheDocument();

    expect(screen.getByText('-70%')).toBeInTheDocument();
    expect(screen.getByText('+70%')).toBeInTheDocument();
    expect(screen.getByText('Cần hỗ trợ thêm')).toBeInTheDocument();
    expect(screen.getByText('Vững hơn rõ')).toBeInTheDocument();
    expect(screen.getByText('Mốc đầu')).toBeInTheDocument();

    // Hovering a radar vertex highlights the branch & updates the spotlight bar without blocking the chart
    const commVertex = screen.getByRole('button', { name: /Giao tiếp & Nhu cầu/i });
    fireEvent.mouseEnter(commVertex);
    expect(screen.getByText(/Giao tiếp & Nhu cầu:/i)).toBeInTheDocument();
    expect(screen.getByRole('tooltip', { hidden: true })).toHaveAttribute('aria-hidden', 'true');

    // Hovering the spotlight bar opens the full detail tooltip downward
    const spotlightBtn = screen.getByText(/Giao tiếp & Nhu cầu:/i).closest('button');
    expect(spotlightBtn).not.toBeNull();
    fireEvent.mouseEnter(spotlightBtn!);
    expect(screen.getByRole('tooltip')).toHaveAttribute('aria-hidden', 'false');

    expect(screen.getByText(/Đã tròn 4 tuần đồng hành cùng Bé Mít!/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Đánh giá lại 4 tuần/i }));
    expect(onReassess).toHaveBeenCalledTimes(1);
  });
});
