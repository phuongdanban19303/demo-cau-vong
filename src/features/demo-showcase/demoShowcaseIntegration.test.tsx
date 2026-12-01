import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/App';

function openParentMode() {
  fireEvent.click(screen.getByRole('button', { name: /Góc bố mẹ/i }));
}

describe('End-to-End 6 Family Support Features & 3 Showcase Scenarios', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('Feature 1: lets child open "Con cần…" from home and pause/stop an active practice session without stars or PIN', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Góc của con/i }));

    // 1-tap Quick Need from Child Home
    fireEvent.click(screen.getByRole('button', { name: /Con cần…/i }));
    expect(screen.getByRole('dialog', { name: /Con cần…/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Chọn thẻ: Nghỉ/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Chọn thẻ: Ồn quá/i })).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: /Đóng/i })[0]!);

    // Start a child interactive practice session
    const playCards = screen.getAllByRole('button', { name: /Chơi ngay:/i });
    fireEvent.click(playCards[0]!);
    fireEvent.click(screen.getByRole('button', { name: /^Bắt đầu$/i }));

    // Tap "Con cần…" -> "Nghỉ" pauses the session cleanly
    fireEvent.click(screen.getByRole('button', { name: /Con cần…/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chọn thẻ: Nghỉ/i }));
    expect(screen.getByText(/Không sao đâu, mình nghỉ một chút nhé!/i)).toBeInTheDocument();

    // Resume keeps current session, then "Con cần…" -> "Dừng" ends gracefully for parent review
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục chơi/i }));
    fireEvent.click(screen.getByRole('button', { name: /Con cần…/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chọn thẻ: Dừng/i }));
    expect(screen.getByRole('region', { name: /Hoàn thành lượt chơi/i })).toBeInTheDocument();
  });

  it('Feature 1 + Star Game: pausing a KidGame preserves earned stars and resumes the current round', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Góc của con/i }));

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu trò: Ghép chữ theo hình/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Bóng$/i }));
    expect(screen.getAllByText(/1 sao/i).length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('button', { name: /Con cần…/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chọn thẻ: Nghỉ/i }));
    expect(screen.getByText(/Sao con kiếm được vẫn được giữ nguyên/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Chơi tiếp/i }));
    expect(screen.getAllByText(/1 sao/i).length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('button', { name: /Con cần…/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chọn thẻ: Dừng/i }));
    expect(
      screen.getByRole('heading', { name: /Hôm nay con muốn chơi gì\?/i })
    ).toBeInTheDocument();
  });

  it('Features 2, 3, 6 + Scenario B: vacuum noise quick need -> parent SOS -> 1 ABC log -> selective Grandparent view', () => {
    render(<App />);
    openParentMode();

    // Load Scenario B showcase data
    fireEvent.click(screen.getByRole('button', { name: /Dữ liệu minh họa/i }));
    const vacuumBtn = screen
      .getByText(/Con bịt tai khi máy hút bụi bật/i)
      .closest('.demo-showcase-item')!;
    fireEvent.click(
      within(vacuumBtn as HTMLElement).getByRole('button', { name: /Mở dữ liệu minh họa/i })
    );

    // Child role: opens "Con cần…" -> sees "Ồn quá" prioritized -> picks "Sang góc yên tĩnh"
    fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/i }));
    fireEvent.click(screen.getByRole('button', { name: /Con cần…/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chọn thẻ: Ồn quá/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sang góc yên tĩnh/i }));
    expect(screen.getByText(/Mình sang góc yên tĩnh hoặc phòng bên nhé/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Quay lại tiếp tục/i }));

    // Back to Parent Mode
    fireEvent.click(screen.getByRole('button', { name: /Dành cho bố mẹ/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Mở$/i }));

    // Opening and closing SOS does NOT create any ABC incident
    fireEvent.click(screen.getByRole('button', { name: /SOS khẩn cấp/i }));
    const sosDialog = screen.getByRole('dialog', { name: /Hỗ trợ an toàn SOS/i });
    expect(
      within(sosDialog).getByText(/Khi bịt tai, con thường thích người lớn lùi lại/i)
    ).toBeInTheDocument();
    expect(within(sosDialog).getByText(/115/i)).toBeInTheDocument();
    fireEvent.click(within(sosDialog).getAllByRole('button', { name: /Đóng/i })[0]!);

    // Reopen SOS -> "Con đã an toàn" -> "Ghi sự việc ABC" -> save once -> still 1 ABC
    fireEvent.click(screen.getByRole('button', { name: /SOS khẩn cấp/i }));
    fireEvent.click(screen.getByRole('button', { name: /Con đã an toàn/i }));
    fireEvent.click(screen.getByRole('button', { name: /Ghi sự việc ABC/i }));

    fireEvent.change(screen.getByLabelText(/Bối cảnh sự việc/i), {
      target: { value: 'Phòng khách khi bật máy hút bụi' },
    });
    fireEvent.change(screen.getByLabelText(/Trước đó có gì\?/i), {
      target: { value: 'Máy hút bụi vừa bật lên' },
    });
    fireEvent.change(screen.getByLabelText(/Con đã làm gì\?/i), {
      target: { value: 'Con bịt tai, ngồi xuống thảm' },
    });
    fireEvent.change(screen.getByLabelText(/Sau đó xảy ra gì\?/i), {
      target: { value: 'Con dịu lại sau 4 phút ở góc yên tĩnh' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Lưu sự việc ABC/i }));
    expect(screen.getByText(/Nhật ký ABC ngoài buổi tập \(1\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Hôm nay có 1 sự việc ABC đã ghi/i)).toBeInTheDocument();

    // Open Hồ sơ Hiểu Con: add a shared item and unshare the vacuum hint item
    fireEvent.click(screen.getByRole('button', { name: /^Hồ sơ Hiểu Con$/i }));
    fireEvent.change(screen.getByLabelText(/Nội dung mục hồ sơ/i), {
      target: { value: 'Báo trước 3 giây trước khi bật máy hút bụi' },
    });
    fireEvent.click(screen.getByLabelText(/Chia sẻ mục này cho ông bà xem/i));
    fireEvent.click(screen.getByRole('button', { name: /Thêm vào Hồ sơ Hiểu Con/i }));

    fireEvent.click(
      screen.getByLabelText(/Chia sẻ cho ông bà: Tiếng máy hút bụi đột ngột dễ làm con bịt tai/i)
    );

    // Open Cho ông bà xem
    fireEvent.click(screen.getByRole('button', { name: /Cho ông bà xem \/ Bản in/i }));
    expect(screen.getByText(/Báo trước 3 giây trước khi bật máy hút bụi/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/Tiếng máy hút bụi đột ngột dễ làm con bịt tai/i)
    ).not.toBeInTheDocument();
    // ABC incident details MUST remain hidden from grandparent view
    expect(screen.queryByText(/Máy hút bụi vừa bật lên/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Phòng khách khi bật máy hút bụi/i)).not.toBeInTheDocument();
  });

  it('Features 4 & Showcase A, C + Non-destructive Demo Mode: promotes humming note, keeps echolalia neutral, and restores real family data on exit', () => {
    render(<App />);
    openParentMode();

    // Real family data BEFORE loading showcase
    fireEvent.click(screen.getByRole('button', { name: /^Hồ sơ Hiểu Con$/i }));
    fireEvent.change(screen.getByLabelText(/Nội dung mục hồ sơ/i), {
      target: { value: 'Dữ liệu thật: Con rất thích xếp lego màu xanh' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Thêm vào Hồ sơ Hiểu Con/i }));
    expect(screen.getByText(/Dữ liệu thật: Con rất thích xếp lego màu xanh/i)).toBeInTheDocument();

    // Enter Scenario A showcase
    fireEvent.click(screen.getByRole('button', { name: /Dữ liệu minh họa/i }));
    const hummingCard = screen.getByText(/Con ngân nga khi vui/i).closest('.demo-showcase-item')!;
    fireEvent.click(
      within(hummingCard as HTMLElement).getByRole('button', { name: /Mở dữ liệu minh họa/i })
    );
    expect(screen.getByText(/Chế độ Dữ liệu minh họa:/i)).toBeInTheDocument();

    // Open Nhật ký ABC -> promote humming note to Sở thích
    fireEvent.click(screen.getByRole('button', { name: /Nhật ký ABC/i }));
    expect(screen.getByText(/Ư ư là lá/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Đưa vào Hồ sơ Hiểu Con/i }));
    fireEvent.click(screen.getByRole('button', { name: /Xác nhận đưa vào hồ sơ/i }));

    fireEvent.click(screen.getByRole('button', { name: /^Hồ sơ Hiểu Con$/i }));
    expect(screen.getByText(/Con thích Ư ư là lá/i)).toBeInTheDocument();

    // Switch to Scenario C (echolalia)
    const echolaliaCard = screen
      .getByText(/Con nhắc lại “Con uống nước không\?”/i)
      .closest('.demo-showcase-item')!;
    fireEvent.click(
      within(echolaliaCard as HTMLElement).getByRole('button', { name: /Mở dữ liệu minh họa/i })
    );
    fireEvent.click(screen.getByRole('button', { name: /Nhật ký ABC/i }));
    expect(screen.getAllByText(/Con uống nước không\?/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Con từ chối/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Chưa rõ ý/i).length).toBeGreaterThanOrEqual(1);

    // Exit showcase mode -> original real family data MUST be restored intact
    fireEvent.click(screen.getAllByRole('button', { name: /Thoát dữ liệu minh họa/i })[0]!);
    fireEvent.click(screen.getByRole('button', { name: /^Hồ sơ Hiểu Con$/i }));
    expect(screen.getByText(/Dữ liệu thật: Con rất thích xếp lego màu xanh/i)).toBeInTheDocument();
    expect(screen.queryByText(/Con thích Ư ư là lá/i)).not.toBeInTheDocument();
  });

  it('Feature 5: supports "Xem tivi -> Đi tắm" transition between Child Mode and Parent Mode with extension & cue note', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-28T10:00:00Z'));

    render(<App />);
    openParentMode();

    // Parent sets up Xem tivi -> Đi tắm right inside Lịch tập
    fireEvent.click(screen.getByRole('button', { name: /^Lịch tập$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Mẫu: Xem tivi → Đi tắm/i }));
    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu hẹn giờ Bây giờ → Tiếp theo/i }));

    // Child sees both big cards and requests "Thêm một chút"
    fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/i }));
    const nowNextRegion = screen.getByRole('region', {
      name: /^Bây giờ và Tiếp theo$/i,
    });
    expect(within(nowNextRegion).getByText('Xem tivi')).toBeInTheDocument();
    expect(within(nowNextRegion).getByText('Đi tắm')).toBeInTheDocument();

    fireEvent.click(within(nowNextRegion).getByRole('button', { name: /Thêm một chút/i }));
    expect(screen.getByText(/Con vừa xin thêm một chút thời gian/i)).toBeInTheDocument();

    // Parent extends +2 phút (cancels old alert cleanly) & notes helpful cue before transitioning
    fireEvent.click(screen.getByRole('button', { name: /Dành cho bố mẹ/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Mở$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Lịch tập$/i }));

    expect(screen.getByText(/Con vừa bấm: Thêm một chút/i)).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    fireEvent.click(screen.getByRole('button', { name: /Gia hạn \+2 phút/i }));
    fireEvent.change(
      screen.getByPlaceholderText(/Ví dụ: Chỉ thẻ Đi tắm trước 1 phút và cho thêm 2 phút/i),
      { target: { value: 'Hẹn thêm 2 phút và chỉ hình nước ấm giúp con vui vẻ chuyển việc' } }
    );
    fireEvent.click(screen.getByRole('button', { name: /Cùng con chuyển sang việc tiếp theo/i }));
    expect(
      screen.getByText(/Ghi chú hữu ích đã lưu: Hẹn thêm 2 phút và chỉ hình nước ấm/i)
    ).toBeInTheDocument();
  });
});
