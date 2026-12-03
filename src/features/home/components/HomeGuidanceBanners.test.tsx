import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { HomeGuidanceBanners } from '@/features/home/components/HomeGuidanceBanners';

describe('HomeGuidanceBanners', () => {
  it('shows all five updated banners with matching descriptions and actions', () => {
    const actions = {
      onUnderstand: vi.fn(),
      onCommunication: vi.fn(),
      onHealth: vi.fn(),
      onOrientation: vi.fn(),
      onCompanion: vi.fn(),
    };
    render(<HomeGuidanceBanners {...actions} autoRotate={false} />);

    const region = screen.getByRole('region', { name: 'Chủ đề đồng hành' });
    expect(within(region).getAllByRole('img')).toHaveLength(1);
    expect(
      screen.getByRole('button', { name: 'Xem banner: Hiểu hành vi của con' })
    ).toHaveAttribute('aria-pressed', 'true');
    const controls = within(screen.getByRole('group', { name: 'Chọn banner đồng hành' }));
    expect(controls.getAllByRole('button')).toHaveLength(5);

    const topics = [
      [
        'Hiểu hành vi của con',
        'Yếu tố khởi phát, biểu hiện và cách hỗ trợ',
        '01-hieu-hanh-vi',
        actions.onUnderstand,
      ],
      [
        'Hỗ trợ giao tiếp',
        'Chơi tương tác, cử chỉ và thẻ hình AAC',
        '02-ho-tro-giao-tiep',
        actions.onCommunication,
      ],
      [
        'Chăm sóc sức khỏe',
        'Giấc ngủ, dinh dưỡng và thăm khám',
        '03-cham-soc-suc-khoe',
        actions.onHealth,
      ],
      [
        'Hiểu về phổ tự kỷ',
        'Hiểu khác biệt, lắng nghe và đồng hành',
        '04-hieu-ve-pho-tu-ky',
        actions.onOrientation,
      ],
      [
        'Đồng hành cùng con',
        'Học liệu theo độ tuổi và nhu cầu của con',
        '05-dong-hanh-cung-con',
        actions.onCompanion,
      ],
    ] as const;

    for (const [title, summary, image, action] of topics) {
      const dot = controls.getByRole('button', { name: `Xem banner: ${title}` });
      fireEvent.click(dot);
      expect(dot).toHaveAttribute('aria-pressed', 'true');
      expect(action).not.toHaveBeenCalled();

      const banner = screen.getByRole('button', { name: `Tìm hiểu: ${title}` });
      expect(banner).toHaveAccessibleDescription(expect.stringContaining(`${title}. ${summary}.`));
      expect(within(banner).getByRole('img')).toHaveAttribute(
        'src',
        expect.stringContaining(`home-guidance-v3/${image}.webp`)
      );
      fireEvent.click(banner);
      expect(action).toHaveBeenCalledOnce();
    }
  });

  it('changes topic on a horizontal swipe without opening content, and leaves vertical or cancelled gestures alone', () => {
    const onUnderstand = vi.fn();
    const onCommunication = vi.fn();
    const onHealth = vi.fn();
    render(
      <HomeGuidanceBanners
        onUnderstand={onUnderstand}
        onCommunication={onCommunication}
        onHealth={onHealth}
        onOrientation={vi.fn()}
        onCompanion={vi.fn()}
      />
    );
    const banner = screen.getByRole('button', { name: 'Tìm hiểu: Hiểu hành vi của con' });
    fireEvent.touchStart(banner, { touches: [{ clientX: 250, clientY: 100 }] });
    fireEvent.touchEnd(banner, { changedTouches: [{ clientX: 130, clientY: 105 }] });
    expect(screen.getByAltText(/^Hỗ trợ giao tiếp/)).toBeInTheDocument();
    fireEvent.click(banner, { detail: 1 });
    expect(onCommunication).not.toHaveBeenCalled();

    // A fresh tap after swiping opens the new topic, rather than being discarded.
    fireEvent.touchStart(banner, { touches: [{ clientX: 200, clientY: 100 }] });
    fireEvent.touchEnd(banner, { changedTouches: [{ clientX: 200, clientY: 100 }] });
    fireEvent.click(banner, { detail: 1 });
    expect(onCommunication).toHaveBeenCalledOnce();
    expect(banner).toHaveAccessibleDescription(
      'Hỗ trợ giao tiếp. Chơi tương tác, cử chỉ và thẻ hình AAC. Mẹ và con cùng chơi với thẻ hình.'
    );

    fireEvent.touchStart(banner, { touches: [{ clientX: 220, clientY: 100 }] });
    fireEvent.touchEnd(banner, { changedTouches: [{ clientX: 130, clientY: 300 }] });
    expect(screen.getByAltText(/^Hỗ trợ giao tiếp/)).toBeInTheDocument();

    fireEvent.touchStart(banner, { touches: [{ clientX: 250, clientY: 100 }] });
    fireEvent.touchCancel(banner);
    fireEvent.touchEnd(banner, { changedTouches: [{ clientX: 100, clientY: 105 }] });
    expect(screen.getByAltText(/^Hỗ trợ giao tiếp/)).toBeInTheDocument();

    fireEvent.touchStart(banner, { touches: [{ clientX: 100, clientY: 100 }] });
    fireEvent.touchEnd(banner, { changedTouches: [{ clientX: 250, clientY: 105 }] });
    expect(screen.getByAltText(/^Hiểu hành vi của con/)).toBeInTheDocument();
    expect(onUnderstand).not.toHaveBeenCalled();
    expect(onHealth).not.toHaveBeenCalled();
  });
});
