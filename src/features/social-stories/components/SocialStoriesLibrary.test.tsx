import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SocialStoriesLibrary } from './SocialStoriesLibrary';

vi.mock('@/utils/vietnameseSpeech', () => ({
  speakVietnamese: vi.fn(),
  stopVietnameseSpeech: vi.fn(),
}));

describe('SocialStoriesLibrary & SocialStoryReader', () => {
  it('filters stories by category, opens parent tip modal, reads all pages with personalized childName and marks completed', () => {
    const onCompleteStory = vi.fn();
    render(
      <SocialStoriesLibrary
        childName="Gia Bảo"
        completedStoryIds={[]}
        onCompleteStory={onCompleteStory}
      />
    );

    expect(screen.getByText(/Đã đọc 0\/4 truyện/i)).toBeInTheDocument();

    // Filter to Xã hội (1 story: Chờ đến lượt chơi)
    fireEvent.click(screen.getByRole('tab', { name: 'Xã hội' }));
    expect(screen.getByText('Chờ đến lượt chơi')).toBeInTheDocument();
    expect(screen.queryByText('Khi con đi cắt tóc')).not.toBeInTheDocument();

    // Open parent tip modal
    fireEvent.click(
      screen.getByRole('button', { name: /Mẹo bố mẹ cho truyện Chờ đến lượt chơi/i })
    );
    expect(screen.getByText(/Mẹo đọc: Chờ đến lượt chơi/i)).toBeInTheDocument();

    // Start reading directly from modal
    fireEvent.click(screen.getByRole('button', { name: /Mở đọc ngay cùng Gia Bảo/i }));
    const dialog = screen.getByRole('dialog', { name: /Đọc truyện xã hội: Chờ đến lượt chơi/i });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText(/Trang 1 \/ 4/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/Gia Bảo/)).toBeInTheDocument();

    // Step through all 4 pages
    fireEvent.click(screen.getByRole('button', { name: /Trang tiếp/i }));
    expect(screen.getByText(/Trang 2 \/ 4/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Trang tiếp/i }));
    expect(screen.getByText(/Trang 3 \/ 4/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Trang tiếp/i }));
    expect(screen.getByText(/Trang 4 \/ 4/i)).toBeInTheDocument();

    // Complete story
    fireEvent.click(screen.getByRole('button', { name: /Hoàn thành truyện/i }));
    expect(onCompleteStory).toHaveBeenCalledWith('wait-turn');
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
});
