import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/App';

const stateKey = 'app-cau-vong-demo-state-v3';

describe('Family views on a shared device', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('isolates family data, resets just the example, and restores the original after reload', () => {
    localStorage.setItem(stateKey, JSON.stringify({ activeMode: 'parent', stars: 47 }));
    const view = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Dữ liệu minh họa/ }));
    fireEvent.click(screen.getAllByRole('button', { name: /Mở dữ liệu minh họa/ })[0]!);
    expect(screen.queryByText('47 sao')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Thoát dữ liệu minh họa/ })).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: /^Reset$/ }));
    view.unmount();
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Thoát dữ liệu minh họa/ }));
    expect(screen.getByText('47 sao')).toBeInTheDocument();
  });

  it('offers only the shared sheet until a caregiver explicitly returns to parent mode', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Góc bố mẹ/ }));
    fireEvent.click(screen.getByRole('button', { name: /^Cho ông bà xem$/ }));
    expect(screen.getByRole('region', { name: /Cho ông bà xem/ })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Nhật ký ABC|Reset|SOS khẩn cấp/ })
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Góc bố mẹ/ }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Mở' }));
    expect(screen.getByRole('button', { name: /Nhật ký ABC/ })).toBeInTheDocument();
  });

  it('prints from a standalone card sheet without mounting private parent content', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Góc bố mẹ/ }));
    fireEvent.click(screen.getByRole('button', { name: /^Hồ sơ Hiểu Con$/ }));
    fireEvent.click(screen.getByRole('button', { name: /Bản in thẻ/ }));
    expect(screen.getByRole('dialog', { name: /Bản in bộ thẻ/ })).toBeInTheDocument();
    expect(screen.queryByLabelText(/Nội dung mục hồ sơ/)).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Đóng' }));
    expect(screen.getByLabelText(/Nội dung mục hồ sơ/)).toBeInTheDocument();
  });
});
