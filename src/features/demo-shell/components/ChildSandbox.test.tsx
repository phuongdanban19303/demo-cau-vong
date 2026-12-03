import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/App';
import { GUEST_WORKSPACE, getFamilyWorkspaceKey } from '@/services/familyWorkspace';

describe('Child Mode Memory Sandbox before activation', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('runs Child Mode in an isolated in-memory sandbox before plan activation without persisting stars, drawings, need requests, or pending sessions', () => {
    render(<App />);

    // Enter Child Mode from discovery Home
    fireEvent.click(screen.getByRole('button', { name: /Vào Góc của con/i }));
    expect(screen.getByText(/Trải nghiệm mẫu/i)).toBeInTheDocument();
    expect(screen.getByText(/Không lưu vào hồ sơ/i)).toBeInTheDocument();

    // Earn a star in a self-play game
    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu trò: Ghép chữ theo hình/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Bóng$/i }));
    expect(screen.getAllByText(/1 sao/i).length).toBeGreaterThanOrEqual(1);
    fireEvent.click(screen.getByRole('button', { name: /Về Góc của con/i }));

    // Trigger a Quick Need request inside sandbox
    fireEvent.click(screen.getByRole('button', { name: /Con cần…/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chọn thẻ: Nghỉ/i }));
    fireEvent.click(screen.getByRole('button', { name: /Quay lại tiếp tục/i }));

    // Exit sandbox back to parent discovery screen
    fireEvent.click(screen.getByRole('button', { name: /Dành cho bố mẹ/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Mở$/i }));

    // Should return to discovery parent tabs, and guest storage must NOT contain sandbox data
    expect(screen.getByRole('button', { name: /^Trang chủ$/i })).toBeInTheDocument();
    const guestRaw = localStorage.getItem(getFamilyWorkspaceKey(GUEST_WORKSPACE));
    if (guestRaw) {
      const parsed = JSON.parse(guestRaw);
      expect(parsed.stars).toBe(0);
      expect(parsed.needRequests).toEqual([]);
      expect(parsed.pendingSessions).toEqual([]);
      expect(parsed.activityLogs).toEqual([]);
      expect(parsed.tasks).toEqual([]);
    }

    // Re-entering sandbox starts fresh at 0 stars
    fireEvent.click(screen.getByRole('button', { name: /Vào Góc của con/i }));
    expect(screen.getAllByText(/^0\s*sao$/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText(/^1\s*sao$/i)).not.toBeInTheDocument();
  });
});
