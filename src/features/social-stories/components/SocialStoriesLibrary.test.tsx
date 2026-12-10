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
});
