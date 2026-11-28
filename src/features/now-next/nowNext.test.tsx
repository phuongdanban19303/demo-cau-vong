import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createDefaultNowNextPlan, NowNextChildCard, NowNextParentManager } from './index';

describe('Now → Next Transition ("Bây giờ → Tiếp theo")', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-28T10:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('sets up "Xem tivi → Đi tắm", handles child "Thêm một chút" without duplicate warnings, and lets parent adjust or transition with cue notes', () => {
    const speakMock = vi.fn();
    Object.defineProperty(window, 'speechSynthesis', {
      value: { speak: speakMock, cancel: vi.fn() },
      configurable: true,
    });

    let plan = createDefaultNowNextPlan();
    const updatePlan = vi.fn((next) => {
      plan = next;
    });

    const { rerender } = render(
      <div>
        <NowNextParentManager plan={plan} activities={[]} onChangePlan={updatePlan} />
        <NowNextChildCard plan={plan} onUpdatePlan={updatePlan} />
      </div>
    );

    // Parent applies preset "Xem tivi → Đi tắm" with 1-minute countdown and 30s/10s warning
    fireEvent.click(screen.getByRole('button', { name: /Mẫu: Xem tivi → Đi tắm/i }));
    rerender(
      <div>
        <NowNextParentManager plan={plan} activities={[]} onChangePlan={updatePlan} />
        <NowNextChildCard plan={plan} onUpdatePlan={updatePlan} />
      </div>
    );
    fireEvent.change(screen.getByLabelText(/Số phút đếm ngược/i), { target: { value: '1' } });
    rerender(
      <div>
        <NowNextParentManager plan={plan} activities={[]} onChangePlan={updatePlan} />
        <NowNextChildCard plan={plan} onUpdatePlan={updatePlan} />
      </div>
    );
    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu hẹn giờ Bây giờ → Tiếp theo/i }));

    expect(plan.nowLabel).toBe('Xem tivi');
    expect(plan.nextLabel).toBe('Đi tắm');
    expect(plan.status).toBe('active');

    rerender(
      <div>
        <NowNextParentManager plan={plan} activities={[]} onChangePlan={updatePlan} />
        <NowNextChildCard plan={plan} onUpdatePlan={updatePlan} />
      </div>
    );

    // Child sees ordered Bây giờ → Tiếp theo cards
    const childRegion = screen.getByRole('region', { name: /Bây giờ và Tiếp theo/i });
    expect(within(childRegion).getByText(/^Bây giờ$/i)).toBeInTheDocument();
    expect(within(childRegion).getByText(/^Tiếp theo$/i)).toBeInTheDocument();

    // Advance 30s -> triggers 30s pre-warning once
    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(screen.getByRole('status')).toHaveTextContent(/Còn 30 giây.*Đi tắm/i);

    // Child clicks "Thêm một chút"
    fireEvent.click(screen.getByRole('button', { name: /Thêm một chút/i }));
    expect(plan.status).toBe('child-requested-more');

    rerender(
      <div>
        <NowNextParentManager plan={plan} activities={[]} onChangePlan={updatePlan} />
        <NowNextChildCard plan={plan} onUpdatePlan={updatePlan} />
      </div>
    );

    // Parent adds +2 minutes -> clears old warning so it doesn't double-fire
    fireEvent.click(screen.getByRole('button', { name: /Gia hạn \+2 phút/i }));
    expect(plan.status).toBe('active');
    expect(plan.shownMilestones).toEqual([]);

    rerender(
      <div>
        <NowNextParentManager plan={plan} activities={[]} onChangePlan={updatePlan} />
        <NowNextChildCard plan={plan} onUpdatePlan={updatePlan} />
      </div>
    );
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    // Parent records helpful cue note and transitions to Tiếp theo
    fireEvent.change(screen.getByLabelText(/Cách báo nào đã giúp lần này/i), {
      target: { value: 'Đưa thẻ Đi tắm và cho thêm 2 phút rất hiệu quả' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Cùng con chuyển sang việc tiếp theo/i }));
    expect(plan.status).toBe('transitioned');
    expect(plan.nowLabel).toBe('Đi tắm');
    expect(plan.helpfulCueNote).toMatch(/Đưa thẻ Đi tắm/i);
  });
});
