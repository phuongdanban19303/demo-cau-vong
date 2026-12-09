import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEMO_ACCOUNTS } from '../data/demoAccounts.data';
import { MobileWelcomeFlow } from './MobileWelcomeFlow';

function mockReducedMotion(matches: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('prefers-reduced-motion') ? matches : false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe('MobileWelcomeFlow', () => {
  beforeEach(() => {
    localStorage.clear();
    mockReducedMotion(false);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('keeps a held banner on screen and resumes the remaining time on release or cancel', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
    vi.stubGlobal(
      'PointerEvent',
      class extends MouseEvent {
        readonly pointerId = 1;
      }
    );
    render(<MobileWelcomeFlow onAuthenticated={vi.fn()} />);

    const firstImage = screen.getByRole('img', { name: /xếp khối và dùng thẻ hình/i });
    act(() => vi.advanceTimersByTime(1500));
    fireEvent.pointerDown(firstImage, { button: 0 });
    act(() => vi.advanceTimersByTime(15000));
    expect(firstImage).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Phổ tự kỷ là gì?' })).toBeInTheDocument();

    fireEvent.pointerUp(firstImage, { button: 0 });
    act(() => vi.advanceTimersByTime(2499));
    expect(screen.getByRole('heading', { name: 'Phổ tự kỷ là gì?' })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByRole('heading', { name: 'Cho bố mẹ có con tự kỷ' })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(4000));

    const lastCaption = screen.getByRole('heading', { name: 'Bắt đầu thế nào?' });
    fireEvent.pointerDown(lastCaption, { button: 0 });
    act(() => vi.advanceTimersByTime(8000));
    expect(lastCaption).toBeInTheDocument();
    fireEvent.pointerCancel(lastCaption);
    act(() => vi.advanceTimersByTime(4000));
    expect(screen.getByAltText(/Hiểu con từ hôm nay/i)).toBeInTheDocument();
  });

  it('explains autism, the app audience, and how to start before opening the slides', () => {
    vi.useFakeTimers();
    render(<MobileWelcomeFlow onAuthenticated={vi.fn()} />);

    expect(screen.getByRole('heading', { name: 'Phổ tự kỷ là gì?' })).toBeInTheDocument();
    expect(
      screen.getByText('Khác biệt phát triển, với nhu cầu hỗ trợ đa dạng.')
    ).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /xếp khối và dùng thẻ hình/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bỏ qua' })).toBeEnabled();
    expect(screen.queryByRole('button', { name: 'Tạo tài khoản' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Đăng nhập' })).not.toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(screen.getByRole('heading', { name: 'Cho bố mẹ có con tự kỷ' })).toBeInTheDocument();
    expect(screen.getByText('Hiểu con và tìm bài tập phù hợp.')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(screen.getByRole('img', { name: /hồ sơ, bài tập và lịch/i })).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(3999);
    });
    expect(screen.getByRole('heading', { name: 'Bắt đầu thế nào?' })).toBeInTheDocument();
    expect(screen.getByText('Tạo hồ sơ, chọn bài tập và theo dõi lịch.')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryByRole('button', { name: 'Bỏ qua' })).not.toBeInTheDocument();
    expect(screen.getByAltText(/Hiểu con từ hôm nay/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tạo tài khoản' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Đăng nhập' })).toBeEnabled();
  });

  it('skips directly to the slides and returns there from either account form', () => {
    vi.useFakeTimers();
    render(<MobileWelcomeFlow onAuthenticated={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
    expect(screen.getByAltText(/Hiểu con từ hôm nay/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Tạo tài khoản' }));
    expect(screen.getByText(/Bước 1\/3/i)).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(16000));
    expect(screen.getByText(/Bước 1\/3/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Quay lại' }));
    expect(screen.getByAltText(/Hiểu con từ hôm nay/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    expect(screen.getByLabelText(/Số điện thoại/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Quay lại' }));
    expect(screen.getByAltText(/Hiểu con từ hôm nay/i)).toBeInTheDocument();
  });

  it('offers the four information slides separately with auto-advance and dot navigation', () => {
    vi.useFakeTimers();
    render(<MobileWelcomeFlow onAuthenticated={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));

    expect(screen.getByAltText(/Hiểu con từ hôm nay/i)).toBeInTheDocument();
    const dots = screen.getAllByRole('tab');
    expect(dots).toHaveLength(4);
    expect(dots[0]).toHaveAttribute('aria-selected', 'true');

    // Auto-advance through slides 2, 3, 4, and loop back to 1
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(screen.getAllByRole('tab')[1]).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByAltText(/Chuyên gia y tế đồng hành/i)).toHaveAttribute(
      'src',
      expect.stringContaining('02-chuyen-gia-y-te.png')
    );

    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(screen.getAllByRole('tab')[2]).toHaveAttribute('aria-selected', 'true');

    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(screen.getAllByRole('tab')[3]).toHaveAttribute('aria-selected', 'true');

    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(screen.getAllByRole('tab')[0]).toHaveAttribute('aria-selected', 'true');

    // Manual dot tap selects target slide
    fireEvent.click(screen.getAllByRole('tab')[2]!);
    expect(screen.getAllByRole('tab')[2]).toHaveAttribute('aria-selected', 'true');

    expect(screen.getByRole('button', { name: 'Tạo tài khoản' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Đăng nhập' })).toBeInTheDocument();
  });

  it('opens the slides without autoplay when reduced motion is enabled', () => {
    vi.useFakeTimers();
    mockReducedMotion(true);
    render(<MobileWelcomeFlow onAuthenticated={vi.fn()} />);

    act(() => {
      vi.advanceTimersByTime(12000);
    });
    expect(screen.queryByRole('button', { name: 'Bỏ qua' })).not.toBeInTheDocument();
    const tabs = screen.getAllByRole('tab');
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(tabs[2]!);
    expect(tabs[2]).toHaveAttribute('aria-selected', 'true');
  });

  it('walks through 3-step registration (phone/pass -> parent info -> child info with age classification) and calls onAuthenticated', async () => {
    const onAuthenticated = vi.fn();
    render(<MobileWelcomeFlow onAuthenticated={onAuthenticated} />);

    fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
    fireEvent.click(screen.getByRole('button', { name: 'Tạo tài khoản' }));

    // Step 1: Phone & Password
    expect(screen.getByText(/Bước 1\/3/i)).toBeInTheDocument();
    expect(screen.getByTestId('auth-illustration-register-1')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Số điện thoại/i), { target: { value: '0933445566' } });
    fireEvent.change(screen.getByLabelText(/^Mật khẩu$/i), { target: { value: 'abc12345' } });
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục/i }));

    // Step 2: Parent Info
    expect(screen.getByText(/Bước 2\/3/i)).toBeInTheDocument();
    expect(screen.getByTestId('auth-illustration-register-2')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Họ và tên bố\/mẹ/i), {
      target: { value: 'Mẹ Thu Hà' },
    });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'thuha@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục/i }));

    // Step 3: Child Info & live age-group classification + reactive writing mascot
    expect(screen.getByText(/Bước 3\/3/i)).toBeInTheDocument();
    const mascotEl = screen.getByTestId('auth-illustration-register-3');
    expect(mascotEl).toBeInTheDocument();
    expect(mascotEl).toHaveAttribute('data-write-pulse', '0');

    fireEvent.change(screen.getByLabelText(/Tên gọi ở nhà của bé/i), {
      target: { value: 'Bé Kem' },
    });
    expect(Number(mascotEl.getAttribute('data-write-pulse'))).toBeGreaterThan(0);

    fireEvent.change(screen.getByLabelText(/Ngày sinh của bé/i), {
      target: { value: '2021-06-15' },
    });

    expect(screen.getByText(/Từ 4 đến dưới 6 tuổi/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Hoàn tất đăng ký & tạo hồ sơ con/i }));
    expect(screen.getByRole('alert')).toHaveTextContent('Vui lòng nhập tên thật của con.');
    expect(onAuthenticated).not.toHaveBeenCalled();
    const prevPulse = Number(mascotEl.getAttribute('data-write-pulse'));
    fireEvent.change(screen.getByLabelText(/Tên thật của con/i), {
      target: { value: '  Nguyễn Minh Anh  ' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Bé gái/i }));
    expect(Number(mascotEl.getAttribute('data-write-pulse'))).toBeGreaterThan(prevPulse);

    fireEvent.click(screen.getByRole('button', { name: /Hoàn tất đăng ký & tạo hồ sơ con/i }));

    await vi.waitFor(() => {
      expect(onAuthenticated).toHaveBeenCalledTimes(1);
    });
    expect(onAuthenticated.mock.calls[0]?.[0]).toMatchObject({
      isNewRegistration: true,
      isDemo: false,
      account: {
        phone: '0933445566',
        parent: { name: 'Mẹ Thu Hà', email: 'thuha@example.com' },
        child: {
          name: 'Bé Kem',
          fullName: 'Nguyễn Minh Anh',
          birthDate: '2021-06-15',
          ageGroup: '4-6',
          gender: 'girl',
        },
      },
    });
  });

  it('shows phone/password login with 2 demo accounts displayed below and signs in with demo credentials', async () => {
    const onAuthenticated = vi.fn();
    render(<MobileWelcomeFlow onAuthenticated={onAuthenticated} />);

    fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
    fireEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));

    // Displays 2 demo accounts' phone & password below the login inputs
    const demo1 = DEMO_ACCOUNTS[0]!;
    const demo2 = DEMO_ACCOUNTS[1]!;
    expect(screen.getByText(new RegExp(demo1.phone))).toBeInTheDocument();
    expect(screen.getByText(new RegExp(demo2.phone))).toBeInTheDocument();
    expect(screen.getAllByText(new RegExp(demo1.password)).length).toBeGreaterThanOrEqual(2);

    // Type demo1 credentials manually and submit
    fireEvent.change(screen.getByLabelText(/Số điện thoại/i), { target: { value: demo1.phone } });
    fireEvent.change(screen.getByLabelText(/^Mật khẩu$/i), { target: { value: demo1.password } });
    fireEvent.click(screen.getByRole('button', { name: /^Đăng nhập$/i }));

    await vi.waitFor(() => {
      expect(onAuthenticated).toHaveBeenCalledTimes(1);
    });
    expect(onAuthenticated.mock.calls[0]?.[0]).toMatchObject({
      isNewRegistration: false,
      isDemo: true,
      session: { accountId: demo1.id },
    });
  });

  it('registers an 8-year-old child without showing an age-group error and blocks age 9', async () => {
    const now = new Date();
    const eightYearsAgo = `${now.getFullYear() - 8}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const nineYearsAgo = `${now.getFullYear() - 9}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const onAuthenticated = vi.fn();

    render(<MobileWelcomeFlow onAuthenticated={onAuthenticated} />);
    fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
    fireEvent.click(screen.getByRole('button', { name: 'Tạo tài khoản' }));

    fireEvent.change(screen.getByLabelText(/Số điện thoại/i), { target: { value: '0933888999' } });
    fireEvent.change(screen.getByLabelText(/^Mật khẩu$/i), { target: { value: 'abc12345' } });
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục/i }));

    fireEvent.change(screen.getByLabelText(/Họ và tên bố\/mẹ/i), {
      target: { value: 'Mẹ Mai' },
    });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'mai@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục/i }));

    fireEvent.change(screen.getByLabelText(/Tên thật của con/i), {
      target: { value: 'Trần Hoàng An' },
    });
    fireEvent.change(screen.getByLabelText(/Tên gọi ở nhà của bé/i), {
      target: { value: 'Bé An' },
    });

    const birthInput = screen.getByLabelText(/Ngày sinh của bé/i);
    fireEvent.change(birthInput, { target: { value: nineYearsAgo } });
    fireEvent.click(screen.getByRole('button', { name: /Hoàn tất đăng ký & tạo hồ sơ con/i }));
    expect(screen.getAllByRole('alert').length).toBeGreaterThanOrEqual(1);
    expect(onAuthenticated).not.toHaveBeenCalled();

    fireEvent.change(birthInput, { target: { value: eightYearsAgo } });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Hoàn tất đăng ký & tạo hồ sơ con/i }));

    await vi.waitFor(() => {
      expect(onAuthenticated).toHaveBeenCalledTimes(1);
    });
    expect(onAuthenticated.mock.calls[0]?.[0]).toMatchObject({
      isNewRegistration: true,
      account: {
        child: {
          name: 'Bé An',
          birthDate: eightYearsAgo,
        },
      },
    });
  });
});
