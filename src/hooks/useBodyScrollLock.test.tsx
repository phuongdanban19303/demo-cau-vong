import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useBodyScrollLock } from './useBodyScrollLock';

function ScrollLockHarness({ locked }: { locked: boolean }) {
  useBodyScrollLock(locked);
  return null;
}

describe('useBodyScrollLock', () => {
  afterEach(() => {
    document.documentElement.style.overflow = '';
    document.documentElement.style.overscrollBehavior = '';
    document.body.style.overflow = '';
    document.body.style.overscrollBehavior = '';
    document.body.style.paddingRight = '';
    vi.restoreAllMocks();
  });

  it('locks html and body scroll when active and restores original inline styles on release', () => {
    document.documentElement.style.overflow = 'auto';
    document.body.style.overflow = 'visible';
    document.body.style.paddingRight = '8px';

    const { rerender } = render(<ScrollLockHarness locked={true} />);

    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(document.documentElement.style.overscrollBehavior).toBe('none');
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.overscrollBehavior).toBe('none');

    rerender(<ScrollLockHarness locked={false} />);

    expect(document.documentElement.style.overflow).toBe('auto');
    expect(document.documentElement.style.overscrollBehavior).toBe('');
    expect(document.body.style.overflow).toBe('visible');
    expect(document.body.style.overscrollBehavior).toBe('');
    expect(document.body.style.paddingRight).toBe('8px');
  });

  it('keeps scroll locked across nested locks until the last lock unmounts', () => {
    const first = render(<ScrollLockHarness locked={true} />);
    const second = render(<ScrollLockHarness locked={true} />);

    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(document.body.style.overflow).toBe('hidden');

    second.unmount();

    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(document.body.style.overflow).toBe('hidden');

    first.unmount();

    expect(document.documentElement.style.overflow).toBe('');
    expect(document.body.style.overflow).toBe('');
  });

  it('compensates body paddingRight for visible vertical scrollbar width without shifting layout', () => {
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1024);
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1008);
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(700);
    vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(1600);
    document.body.style.paddingRight = '4px';

    const { unmount } = render(<ScrollLockHarness locked={true} />);

    expect(document.body.style.paddingRight).toBe('20px');

    unmount();

    expect(document.body.style.paddingRight).toBe('4px');
  });
});
