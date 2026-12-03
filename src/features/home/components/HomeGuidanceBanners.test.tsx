import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { HomeGuidanceBanners } from '@/features/home/components/HomeGuidanceBanners';

describe('HomeGuidanceBanners', () => {
  it('lets parents select all three illustrated topics and opens the matching existing flow', () => {
    const onUnderstand = vi.fn();
    const onCommunication = vi.fn();
    const onHealth = vi.fn();
    render(
      <HomeGuidanceBanners
        onUnderstand={onUnderstand}
        onCommunication={onCommunication}
        onHealth={onHealth}
      />
    );

    const region = screen.getByRole('region', { name: 'Chủ đề đồng hành' });
    expect(within(region).getAllByRole('img')).toHaveLength(1);
    expect(
      screen.getByRole('button', { name: 'Tìm hiểu: Hiểu hành vi của con' })
    ).toHaveAccessibleDescription(
      'Hiểu hành vi của con. Yếu tố khởi phát, biểu hiện của trẻ, nhu cầu hỗ trợ. Mẹ giúp bé tìm không gian yên tĩnh.'
    );
    expect(screen.getByAltText(/^Hiểu hành vi của con/)).toHaveAttribute(
      'src',
      expect.stringContaining('01-hieu-hanh-vi.png')
    );
    expect(
      screen.getByRole('button', { name: 'Xem banner: Hiểu hành vi của con' })
    ).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Tìm hiểu: Hiểu hành vi của con' }));
    expect(onUnderstand).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole('button', { name: 'Xem banner: Hỗ trợ giao tiếp' }));
    expect(onCommunication).not.toHaveBeenCalled();
    expect(screen.getByAltText(/^Hỗ trợ giao tiếp/)).toHaveAttribute(
      'src',
      expect.stringContaining('02-ho-tro-giao-tiep.png')
    );
    fireEvent.click(screen.getByRole('button', { name: 'Tìm hiểu: Hỗ trợ giao tiếp' }));
    expect(onCommunication).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole('button', { name: 'Xem banner: Chăm sóc sức khỏe' }));
    expect(onHealth).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Xem banner: Chăm sóc sức khỏe' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByAltText(/^Chăm sóc sức khỏe/)).toHaveAttribute(
      'src',
      expect.stringContaining('03-cham-soc-suc-khoe.png')
    );
    fireEvent.click(screen.getByRole('button', { name: 'Tìm hiểu: Chăm sóc sức khỏe' }));
    expect(onHealth).toHaveBeenCalledOnce();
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
      'Hỗ trợ giao tiếp. Chơi tương tác, cử chỉ, thẻ hình AAC. Mẹ cùng bé dùng thẻ hình để bày tỏ lựa chọn.'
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
