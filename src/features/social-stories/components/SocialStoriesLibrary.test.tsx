import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SOCIAL_STORIES } from '../data/socialStories.data';
import { SocialStoriesLibrary } from './SocialStoriesLibrary';
import { SocialStoryReader } from './SocialStoryReader';

vi.mock('@/utils/vietnameseSpeech', () => ({
  speakVietnamese: vi.fn(),
  stopVietnameseSpeech: vi.fn(),
}));

describe('SocialStoriesLibrary & SocialStoryReader', () => {
  it('supports static fallback reader mode with personalized childName and page navigation', () => {
    const onCompleteStory = vi.fn();
    const onClose = vi.fn();
    const baseStory = SOCIAL_STORIES[0];
    if (!baseStory) {
      throw new Error('Expected at least one social story fixture');
    }
    const staticFixture = {
      ...baseStory,
      id: 'static-demo',
      title: 'Câu chuyện tĩnh mẫu',
      practiceVideoSrc: undefined,
      practiceStageBg: undefined,
      practiceChapters: undefined,
      pages: baseStory.pages.slice(0, 4),
    };

    render(
      <SocialStoryReader
        story={staticFixture}
        childName="Gia Bảo"
        onClose={onClose}
        onComplete={onCompleteStory}
      />
    );

    const dialog = screen.getByRole('dialog', {
      name: /Đọc truyện xã hội: Câu chuyện tĩnh mẫu/i,
    });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText(/Trang 1 \/ 4/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/Gia Bảo/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Trang tiếp/i }));
    expect(screen.getByText(/Trang 2 \/ 4/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Trang tiếp/i }));
    expect(screen.getByText(/Trang 3 \/ 4/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Trang tiếp/i }));
    expect(screen.getByText(/Trang 4 \/ 4/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Hoàn thành truyện/i }));
    expect(onCompleteStory).toHaveBeenCalledWith('static-demo');
    expect(screen.getByText(/Gia Bảo đã đọc xong câu chuyện!/i)).toBeInTheDocument();
  });

  it('replaces reading flow with practice video player for Khi con đi cắt tóc and marks completed', () => {
    const pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => undefined);
    const onCompleteStory = vi.fn();
    render(
      <SocialStoriesLibrary
        childName="Gia Bảo"
        completedStoryIds={[]}
        onCompleteStory={onCompleteStory}
      />
    );

    const haircutCard = screen
      .getByRole('heading', { name: 'Khi con đi cắt tóc' })
      .closest('article');
    expect(haircutCard).not.toBeNull();
    const cardScope = within(haircutCard as HTMLElement);

    expect(cardScope.getByText(/Video thực hành • 3 phút/i)).toBeInTheDocument();
    expect(cardScope.queryByRole('button', { name: /Đọc cùng con/i })).not.toBeInTheDocument();

    fireEvent.click(cardScope.getByRole('button', { name: /^Xem video thực hành$/i }));

    const dialog = screen.getByRole('dialog', {
      name: /Video thực hành cùng con: Khi con đi cắt tóc/i,
    });
    expect(dialog).toBeInTheDocument();

    const video = dialog.querySelector('video');
    expect(video).not.toBeNull();
    expect(video).toHaveAttribute('src', expect.stringContaining('videos/khi-con-di-cat-toc.mp4'));
    expect(within(dialog).getByTestId('practice-stage-backdrop')).toBeInTheDocument();
    expect(within(dialog).queryByText(/Trang 1 \/ 5/i)).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: /Đọc to/i })).not.toBeInTheDocument();

    // Jump directly to step 3 (Chú ong -> 63s) via 3D star chapter strip
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockImplementation(() => Promise.resolve());
    fireEvent.click(within(dialog).getByRole('button', { name: /Chú ong/i }));
    expect(video?.currentTime).toBe(63);
    playSpy.mockRestore();

    fireEvent.click(within(dialog).getByRole('button', { name: /Hoàn thành thực hành/i }));
    expect(onCompleteStory).toHaveBeenCalledWith('haircut');
    expect(within(dialog).getByText(/Gia Bảo đã xem và thực hành xong!/i)).toBeInTheDocument();
    pauseSpy.mockRestore();
  });

  it('replaces static reader with 3D video stage, bedtime tips, and 5 star chapters for Đến giờ đi ngủ', () => {
    const pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => undefined);
    const onCompleteStory = vi.fn();
    render(
      <SocialStoriesLibrary
        childName="Bé An"
        completedStoryIds={[]}
        onCompleteStory={onCompleteStory}
      />
    );

    const bedtimeCard = screen.getByRole('heading', { name: 'Đến giờ đi ngủ' }).closest('article');
    expect(bedtimeCard).not.toBeNull();
    const cardScope = within(bedtimeCard as HTMLElement);

    expect(cardScope.getByText(/Video thực hành • 3 phút/i)).toBeInTheDocument();
    expect(cardScope.queryByRole('button', { name: /Đọc cùng con/i })).not.toBeInTheDocument();

    // Open parent prep tip modal -> shows bedtime-specific guidance (not haircut)
    fireEvent.click(
      cardScope.getByRole('button', { name: /Mẹo bố mẹ cho truyện Đến giờ đi ngủ/i })
    );
    expect(screen.getByText(/Mẹo thực hành: Đến giờ đi ngủ/i)).toBeInTheDocument();
    expect(screen.getByText(/Thở Bụng Mây/i)).toBeInTheDocument();
    expect(screen.queryByText(/đi cắt tóc thật/i)).not.toBeInTheDocument();

    // Launch practice video directly from modal
    fireEvent.click(screen.getByRole('button', { name: /Xem video thực hành cùng Bé An/i }));

    const dialog = screen.getByRole('dialog', {
      name: /Video thực hành cùng con: Đến giờ đi ngủ/i,
    });
    expect(dialog).toBeInTheDocument();

    const video = dialog.querySelector('video');
    expect(video).not.toBeNull();
    expect(video).toHaveAttribute('src', expect.stringContaining('videos/den-gio-di-ngu.mp4'));
    expect(within(dialog).getByTestId('practice-stage-backdrop')).toBeInTheDocument();
    expect(within(dialog).queryByText(/Trang 1 \/ 5/i)).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: /Đọc to/i })).not.toBeInTheDocument();

    // Jump across all 5 floating 3D star chapters
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockImplementation(() => Promise.resolve());
    const expectedChapters = [
      { label: /Cất đồ/i, time: 27 },
      { label: /Đánh răng/i, time: 51 },
      { label: /Áo mềm/i, time: 77 },
      { label: /Thở mây/i, time: 100 },
      { label: /Điều ước/i, time: 129 },
    ];
    for (const chapter of expectedChapters) {
      const btn = within(dialog).getByRole('button', { name: chapter.label });
      fireEvent.click(btn);
      expect(video?.currentTime).toBe(chapter.time);
      expect(btn).toHaveAttribute('aria-pressed', 'true');
    }
    playSpy.mockRestore();

    fireEvent.click(within(dialog).getByRole('button', { name: /Hoàn thành thực hành/i }));
    expect(onCompleteStory).toHaveBeenCalledWith('bedtime');
    expect(within(dialog).getByText(/Bé An đã xem và thực hành xong!/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/5 ngôi sao “Đến giờ đi ngủ”/i)).toBeInTheDocument();
    pauseSpy.mockRestore();
  });

  it('replaces static reader with 2-way interactive practice video and 4 stars for Khi nghe tiếng ồn lớn', () => {
    const pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => undefined);
    const onCompleteStory = vi.fn();
    render(
      <SocialStoriesLibrary
        childName="Bé An"
        completedStoryIds={[]}
        onCompleteStory={onCompleteStory}
      />
    );

    const noiseCard = screen
      .getByRole('heading', { name: 'Khi nghe tiếng ồn lớn' })
      .closest('article');
    expect(noiseCard).not.toBeNull();
    const cardScope = within(noiseCard as HTMLElement);

    expect(cardScope.getByText(/Video thực hành • 2–3 phút/i)).toBeInTheDocument();
    expect(cardScope.queryByRole('button', { name: /Đọc cùng con/i })).not.toBeInTheDocument();

    // Parent tip modal shows loud-noise 2-way practice tips (not haircut tips)
    fireEvent.click(
      cardScope.getByRole('button', { name: /Mẹo bố mẹ cho truyện Khi nghe tiếng ồn lớn/i })
    );
    expect(screen.getByText(/Mẹo thực hành: Khi nghe tiếng ồn lớn/i)).toBeInTheDocument();
    expect(screen.getByText(/Chơi trò “Nắm tay là dừng ồn!”:/i)).toBeInTheDocument();
    expect(screen.queryByText(/trước khi đi cắt tóc thật/i)).not.toBeInTheDocument();

    // Launch practice video directly from tip modal
    fireEvent.click(screen.getByRole('button', { name: /Xem video thực hành cùng Bé An/i }));

    const dialog = screen.getByRole('dialog', {
      name: /Video thực hành cùng con: Khi nghe tiếng ồn lớn/i,
    });
    expect(dialog).toBeInTheDocument();

    const video = dialog.querySelector('video');
    expect(video).not.toBeNull();
    expect(video).toHaveAttribute(
      'src',
      expect.stringContaining('videos/khi-nghe-tieng-on-lon.mp4')
    );
    expect(within(dialog).getByTestId('practice-stage-backdrop')).toBeInTheDocument();
    expect(within(dialog).queryByText(/Trang 1 \/ 4/i)).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: /Đọc to/i })).not.toBeInTheDocument();

    const chapterGroup = within(dialog).getByRole('group', {
      name: /Chọn nhanh 4 ngôi sao thực hành/i,
    });
    expect(within(chapterGroup).getAllByRole('button')).toHaveLength(4);

    // Jump directly to each of the 4 two-way practice stars
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockImplementation(() => Promise.resolve());
    fireEvent.click(within(chapterGroup).getByRole('button', { name: /Nghe ồn/i }));
    expect(video?.currentTime).toBe(13);
    fireEvent.click(within(chapterGroup).getByRole('button', { name: /Che tai/i }));
    expect(video?.currentTime).toBe(45);
    fireEvent.click(within(chapterGroup).getByRole('button', { name: /Báo bố mẹ/i }));
    expect(video?.currentTime).toBe(76);
    fireEvent.click(within(chapterGroup).getByRole('button', { name: /Thở êm/i }));
    expect(video?.currentTime).toBe(104);
    playSpy.mockRestore();

    expect(within(dialog).getByText(/chạm 4 ngôi sao phía trên/i)).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: /Hoàn thành thực hành/i }));
    expect(onCompleteStory).toHaveBeenCalledWith('loud-noise');
    expect(within(dialog).getByText(/Bé An đã xem và thực hành xong!/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/4 ngôi sao “Khi nghe tiếng ồn lớn”/i)).toBeInTheDocument();
    pauseSpy.mockRestore();
  });

  it('filters to Xã hội and replaces static reader with 3D playground stage, two-way tips, and 4 star chapters for Chờ đến lượt chơi', () => {
    const pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => undefined);
    const onCompleteStory = vi.fn();
    render(
      <SocialStoriesLibrary
        childName="Gia Bảo"
        completedStoryIds={[]}
        onCompleteStory={onCompleteStory}
      />
    );

    expect(screen.getByText(/^Video Truyện Xã Hội$/i)).toBeInTheDocument();
    expect(screen.getByText(/Đã xem 0\/4 video/i)).toBeInTheDocument();
    expect(screen.queryByText(/4–5 tranh/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Đã đọc 0\/4 truyện/i)).not.toBeInTheDocument();

    // Filter to Xã hội (1 story: Chờ đến lượt chơi)
    fireEvent.click(screen.getByRole('tab', { name: 'Xã hội' }));
    expect(screen.queryByText('Khi con đi cắt tóc')).not.toBeInTheDocument();

    const waitCard = screen.getByRole('heading', { name: 'Chờ đến lượt chơi' }).closest('article');
    expect(waitCard).not.toBeNull();
    const cardScope = within(waitCard as HTMLElement);

    expect(cardScope.getByText(/Video thực hành • 2–3 phút/i)).toBeInTheDocument();
    expect(cardScope.queryByRole('button', { name: /Đọc cùng con/i })).not.toBeInTheDocument();
    expect(cardScope.getByRole('button', { name: /^Xem video thực hành$/i })).toBeInTheDocument();

    // Open parent tip modal -> shows wait-turn specific 2-way tips
    fireEvent.click(
      cardScope.getByRole('button', { name: /Mẹo bố mẹ cho truyện Chờ đến lượt chơi/i })
    );
    expect(screen.getByText(/Mẹo thực hành: Chờ đến lượt chơi/i)).toBeInTheDocument();
    expect(screen.getByText(/đập tay \(high-five\) ăn mừng/i)).toBeInTheDocument();
    expect(screen.queryByText(/trước khi đi cắt tóc thật/i)).not.toBeInTheDocument();

    // Launch practice video directly from modal
    fireEvent.click(screen.getByRole('button', { name: /Xem video thực hành cùng Gia Bảo/i }));

    const dialog = screen.getByRole('dialog', {
      name: /Video thực hành cùng con: Chờ đến lượt chơi/i,
    });
    expect(dialog).toBeInTheDocument();

    const video = dialog.querySelector('video');
    expect(video).not.toBeNull();
    expect(video).toHaveAttribute('src', expect.stringContaining('videos/cho-den-luot-choi.mp4'));
    expect(within(dialog).getByTestId('practice-stage-backdrop')).toBeInTheDocument();
    expect(within(dialog).queryByText(/Trang 1 \/ 4/i)).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: /Đọc to/i })).not.toBeInTheDocument();

    const chapterGroup = within(dialog).getByRole('group', {
      name: /Chọn nhanh 4 ngôi sao thực hành/i,
    });
    expect(within(chapterGroup).getAllByRole('button')).toHaveLength(4);
    expect(within(dialog).getByText(/chạm 4 ngôi sao phía trên/i)).toBeInTheDocument();

    // Jump across all 4 floating 3D star chapters
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockImplementation(() => Promise.resolve());
    const expectedChapters = [
      { label: /Quan sát/i, time: 12 },
      { label: /Đứng chờ/i, time: 45 },
      { label: /Đếm 1-2-3/i, time: 74 },
      { label: /Đến lượt/i, time: 105 },
    ];
    for (const chapter of expectedChapters) {
      const btn = within(chapterGroup).getByRole('button', { name: chapter.label });
      fireEvent.click(btn);
      expect(video?.currentTime).toBe(chapter.time);
      expect(btn).toHaveAttribute('aria-pressed', 'true');
    }
    playSpy.mockRestore();

    fireEvent.click(within(dialog).getByRole('button', { name: /Hoàn thành thực hành/i }));
    expect(onCompleteStory).toHaveBeenCalledWith('wait-turn');
    expect(within(dialog).getByText(/Gia Bảo đã xem và thực hành xong!/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/4 ngôi sao “Chờ đến lượt chơi”/i)).toBeInTheDocument();
    pauseSpy.mockRestore();
  });

  it('renders 3D cinema hero icon and streamlined 3D parent tips modal without star chapter strip', () => {
    const pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => undefined);

    const { container } = render(
      <SocialStoriesLibrary childName="Bé Bi" completedStoryIds={['haircut', 'bedtime']} />
    );

    // Hero shows updated video wording & 3D Zdog icon
    expect(screen.getByText(/^Video Truyện Xã Hội$/i)).toBeInTheDocument();
    expect(screen.getByText(/Đã xem 2\/4 video/i)).toBeInTheDocument();
    expect(screen.getByText(/Xem video và thực hành cùng con/i)).toBeInTheDocument();
    expect(container.querySelector('svg[data-zdog-icon="social-video-stage"]')).not.toBeNull();

    // Open 3D Parent Tips modal for haircut
    const haircutCard = screen
      .getByRole('heading', { name: 'Khi con đi cắt tóc' })
      .closest('article');
    expect(haircutCard).not.toBeNull();
    fireEvent.click(
      within(haircutCard as HTMLElement).getByRole('button', {
        name: /Mẹo bố mẹ cho truyện Khi con đi cắt tóc/i,
      })
    );

    const tipDialog = screen.getByRole('dialog', {
      name: /Mẹo thực hành: Khi con đi cắt tóc/i,
    });
    expect(tipDialog).toBeInTheDocument();
    expect(within(tipDialog).getByTestId('parent-tip-3d-haircut')).toBeInTheDocument();
    expect(within(tipDialog).getAllByTestId('parent-tip-step-card')).toHaveLength(3);
    expect(within(tipDialog).queryByText(/Nhịp ngôi sao trong video/i)).not.toBeInTheDocument();
    expect(
      within(tipDialog).queryByRole('group', { name: /Mở nhanh nhịp thực hành trong video/i })
    ).not.toBeInTheDocument();

    // Launch practice video cleanly from the 3D CTA button
    fireEvent.click(
      within(tipDialog).getByRole('button', { name: /Xem video thực hành cùng Bé Bi/i })
    );

    const videoDialog = screen.getByRole('dialog', {
      name: /Video thực hành cùng con: Khi con đi cắt tóc/i,
    });
    expect(videoDialog).toBeInTheDocument();

    pauseSpy.mockRestore();
  });
});
