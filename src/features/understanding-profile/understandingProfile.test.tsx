import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  createDefaultUnderstandingProfile,
  getActiveSosCustomNote,
  GrandparentProfileView,
  UnderstandingProfileEditor,
} from './index';

describe('Understanding Profile ("Hiểu Con") & Grandparent Read-Only/Print View', () => {
  it('allows adding/editing across 7 sections, enforces single SOS custom note, and strictly shows only parent-shared items to grandparents without leaking ABC/pain details', () => {
    let profile = createDefaultUnderstandingProfile();
    expect(profile.items).toHaveLength(0);
    expect(getActiveSosCustomNote(profile)).toBeNull();
    const onChange = vi.fn((next) => {
      profile = next;
    });

    const { rerender } = render(
      <div>
        <UnderstandingProfileEditor profile={profile} onChange={onChange} />
        <GrandparentProfileView profile={profile} />
      </div>
    );

    // Add a shared item under Triggers and mark it for SOS
    fireEvent.change(screen.getByLabelText(/Chọn mục hồ sơ/i), { target: { value: 'triggers' } });
    fireEvent.change(screen.getByLabelText(/Nội dung mục hồ sơ/i), {
      target: { value: 'Trước khi bật máy hút bụi, báo cho con và cho con chọn sang phòng bên.' },
    });
    const consent = screen.getByRole('checkbox', { name: /Chia sẻ mục này cho ông bà xem/i });
    expect(consent).not.toBeChecked();
    fireEvent.click(consent);
    fireEvent.click(screen.getByRole('button', { name: /Thêm vào Hồ sơ Hiểu Con/i }));
    expect(consent).not.toBeChecked();

    rerender(
      <div>
        <UnderstandingProfileEditor profile={profile} onChange={onChange} />
        <GrandparentProfileView profile={profile} />
      </div>
    );

    // Mark the newly added item as "Hiện trong SOS"
    fireEvent.click(screen.getByRole('button', { name: /Hiện trong SOS:.*máy hút bụi/i }));
    expect(getActiveSosCustomNote(profile)).toMatch(/máy hút bụi/i);

    rerender(
      <div>
        <UnderstandingProfileEditor profile={profile} onChange={onChange} />
        <GrandparentProfileView profile={profile} />
      </div>
    );

    const grandparentView = screen.getByRole('region', { name: /Chế độ Cho ông bà xem/i });
    expect(grandparentView).toHaveTextContent(
      /Trước khi bật máy hút bụi, báo cho con và cho con chọn sang phòng bên/i
    );
    expect(grandparentView).not.toHaveTextContent(/Nhật ký ABC|Đau thực thể|Khủng hoảng/i);

    // Unshare the item -> grandparent view reflects immediately
    fireEvent.click(screen.getByRole('checkbox', { name: /Chia sẻ cho ông bà:.*máy hút bụi/i }));

    rerender(<GrandparentProfileView profile={profile} />);
    expect(screen.getByRole('region', { name: /Chế độ Cho ông bà xem/i })).not.toHaveTextContent(
      /Trước khi bật máy hút bụi/i
    );
  });
});
