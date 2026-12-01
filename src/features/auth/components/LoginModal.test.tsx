import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../hooks/AuthProvider';
import { LoginModal } from './LoginModal';

describe('LoginModal', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders 3 role choices, credential inputs, and quick 1-tap demo buttons', () => {
    render(
      <AuthProvider>
        <LoginModal isOpen={true} onClose={vi.fn()} />
      </AuthProvider>
    );

    expect(screen.getByRole('dialog', { name: /Đăng nhập App Cầu Vồng/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Phụ huynh$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Giáo viên$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Chuyên gia$/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Số điện thoại hoặc Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Mật khẩu$/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Vào nhanh Phụ huynh/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Vào nhanh Giáo viên/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Vào nhanh Chuyên gia/i })).toBeInTheDocument();
  });

  it('shows validation errors on invalid submission and supports password visibility toggle', () => {
    const onClose = vi.fn();
    render(
      <AuthProvider>
        <LoginModal isOpen={true} onClose={onClose} />
      </AuthProvider>
    );

    const passwordInput = screen.getByLabelText(/^Mật khẩu$/i) as HTMLInputElement;
    expect(passwordInput.type).toBe('password');
    fireEvent.click(screen.getByRole('button', { name: /Hiện mật khẩu/i }));
    expect(passwordInput.type).toBe('text');

    fireEvent.click(screen.getByRole('button', { name: /^Đăng nhập$/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/số điện thoại hoặc email/i);
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/Số điện thoại hoặc Email/i), {
      target: { value: '0901234567' },
    });
    fireEvent.change(passwordInput, { target: { value: 'wrongpass' } });
    fireEvent.click(screen.getByRole('button', { name: /^Đăng nhập$/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/chưa chính xác/i);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('logs in via credentials form for selected role and via 1-tap demo button', () => {
    const onClose = vi.fn();
    render(
      <AuthProvider>
        <LoginModal isOpen={true} onClose={onClose} />
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /^Giáo viên$/i }));
    fireEvent.change(screen.getByLabelText(/Số điện thoại hoặc Email/i), {
      target: { value: 'giaovien@cauvong.vn' },
    });
    fireEvent.change(screen.getByLabelText(/^Mật khẩu$/i), {
      target: { value: 'cauvong123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Đăng nhập$/i }));

    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Vào nhanh Chuyên gia/i }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
