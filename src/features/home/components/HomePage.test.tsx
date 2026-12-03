import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { HomePage } from './HomePage';

describe('HomePage discovery 6 blocks', () => {
  it('opens the existing understanding, communication and learning flows from the compact top banners', () => {
    const onOpenUnderstand = vi.fn();
    const onSelectTopic = vi.fn();
    const onExploreMaterials = vi.fn();
    render(
      <HomePage
        hasStartedRoadmap={false}
        onOpenUnderstand={onOpenUnderstand}
        onSelectTopic={onSelectTopic}
        onExploreMaterials={onExploreMaterials}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Tìm hiểu: Hiểu hành vi của con' }));
    expect(onOpenUnderstand).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: 'Xem banner: Hỗ trợ giao tiếp' }));
    fireEvent.click(screen.getByRole('button', { name: 'Tìm hiểu: Hỗ trợ giao tiếp' }));
    expect(onSelectTopic).toHaveBeenCalledWith('communication');
    fireEvent.click(screen.getByRole('button', { name: 'Xem banner: Chăm sóc sức khỏe' }));
    fireEvent.click(screen.getByRole('button', { name: 'Tìm hiểu: Chăm sóc sức khỏe' }));
    expect(onExploreMaterials).toHaveBeenCalledOnce();
    expect(screen.getByRole('region', { name: 'Học liệu khởi đầu' })).toBeInTheDocument();
  });

  it('renders 2D Hero, dynamic readiness card (no fake %), 4 starter materials, 7 topic chips, >=3 knowledge articles, and hides Tiếp tục học when empty', () => {
    render(
      <HomePage
        hasStartedRoadmap={false}
        viewedMaterialIds={[]}
        onExploreMaterials={vi.fn()}
        onOpenUnderstand={vi.fn()}
        onEnterChildMode={vi.fn()}
      />
    );

    // Block 1: Hero 2D
    expect(screen.getByRole('heading', { name: /^Đồng hành cùng con$/i })).toBeInTheDocument();
    expect(screen.getByText(/Tìm hiểu, học thử, chia sẻ dần/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Khám phá học liệu/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Chia sẻ về con/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Vào Góc của con/i })).toBeInTheDocument();

    // Block 2: Dynamic readiness card (no fake %)
    expect(screen.getByText(/Chưa có thông tin cá nhân hóa|0\/4 phần/i)).toBeInTheDocument();
    expect(screen.queryByText(/%/)).not.toBeInTheDocument();

    // Block 3: 4 starter materials + Xem tất cả
    const starterRegion = screen.getByRole('region', { name: /Học liệu khởi đầu/i });
    expect(within(starterRegion).getAllByRole('button', { name: /Xem bài/i })).toHaveLength(4);
    expect(within(starterRegion).getByRole('button', { name: /Xem tất cả/i })).toBeInTheDocument();

    // Block 4: 7 topic chips rendered in compact responsive strip
    const topicsRegion = screen.getByRole('region', { name: /Chủ đề bố mẹ hay gặp/i });
    const topicButtons = within(topicsRegion).getAllByRole('button');
    expect(topicButtons).toHaveLength(7);
    expect(topicsRegion.querySelector('.home-topic-chips')).not.toBeNull();
    expect(topicButtons[0]).toHaveClass('home-topic-chip');

    // Block 5: Hiểu về đồng hành (>= 3 compact article cards in grid including WHO)
    const articlesRegion = screen.getByRole('region', { name: /Hiểu về đồng hành/i });
    expect(articlesRegion.querySelector('.home-articles-grid')).not.toBeNull();
    const articleButtons = within(articlesRegion).getAllByRole('button', { name: /Đọc bài/i });
    expect(articleButtons.length).toBeGreaterThanOrEqual(3);
    expect(articleButtons[0]).toHaveClass('home-article-card__btn');
    expect(articlesRegion.querySelector('.home-article-card--who')).not.toBeNull();
    expect(within(articlesRegion).getAllByText(/WHO/i).length).toBeGreaterThanOrEqual(1);

    // Block 6: Tiếp tục học hidden when empty
    expect(screen.queryByRole('region', { name: /Tiếp tục học/i })).not.toBeInTheDocument();
  });

  it('opens knowledge article modal with Đã đọc state, renders Tiếp tục học sorted by lastOpenedAt descending, and invokes topic/starter callbacks', () => {
    const onSelectTopic = vi.fn();
    const onOpenMaterial = vi.fn();

    render(
      <HomePage
        hasStartedRoadmap={false}
        viewedMaterialIds={['sol-comm-1', 'sol-gi-2']}
        completedVideoIds={['sol-gi-2']}
        materialLastOpenedAt={{
          'sol-comm-1': '2026-12-03T08:00:00Z',
          'sol-gi-2': '2026-12-03T10:00:00Z',
        }}
        onExploreMaterials={vi.fn()}
        onSelectTopic={onSelectTopic}
        onOpenUnderstand={vi.fn()}
        onOpenMaterial={onOpenMaterial}
        onEnterChildMode={vi.fn()}
      />
    );

    // Tiếp tục học ordered most recently opened first (sol-gi-2 before sol-comm-1)
    const resumeRegion = screen.getByRole('region', { name: /Tiếp tục học/i });
    const resumeButtons = within(resumeRegion).getAllByRole('button', { name: /Mở lại/i });
    expect(resumeButtons).toHaveLength(2);
    expect(resumeRegion.textContent?.indexOf('Làm quen món mới 6 nấc SOS')).toBeLessThan(
      resumeRegion.textContent?.indexOf('Chơi 3 lượt, đợi ánh mắt') ?? 9999
    );

    fireEvent.click(resumeButtons[0]!);
    expect(onOpenMaterial).toHaveBeenCalledWith('sol-gi-2');

    // Topic chip passes ProblemId directly
    fireEvent.click(screen.getByRole('button', { name: /Ăn uống & Tiêu hóa/i }));
    expect(onSelectTopic).toHaveBeenCalledWith('feeding-gi');

    // Knowledge article modal -> Đã đọc
    fireEvent.click(screen.getAllByRole('button', { name: /Đọc bài/i })[0]!);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Đánh dấu đã đọc/i }));
    expect(screen.getAllByText(/^Đã đọc$/i).length).toBeGreaterThanOrEqual(1);
    fireEvent.click(screen.getByRole('button', { name: /^Đóng$/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('omits duplicate topbar logo when embedded inside ParentMobileShell with showTopbar={false}', () => {
    render(
      <HomePage
        showTopbar={false}
        hasStartedRoadmap={false}
        onExploreMaterials={vi.fn()}
        onOpenUnderstand={vi.fn()}
        onEnterChildMode={vi.fn()}
      />
    );

    expect(screen.queryByRole('img', { name: /Linh vật App Cầu Vồng/i })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^Đồng hành cùng con$/i })).toBeInTheDocument();
  });
});
