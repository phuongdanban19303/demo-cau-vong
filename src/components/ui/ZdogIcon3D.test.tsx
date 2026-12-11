import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChildGenderProvider } from './ChildGenderContext';
import { MascotAvatar } from './MascotAvatar';
import { ZdogIcon3D } from './ZdogIcon3D';

describe('ZdogIcon3D & ChildGender theme icons', () => {
  it('renders genuine Zdog 3D SVG geometry for boy and girl icons', () => {
    const { container, rerender } = render(<ZdogIcon3D name="boy-robot-cat" size={64} />);
    const boySvg = container.querySelector('svg[data-zdog-icon="boy-robot-cat"]');
    expect(boySvg).not.toBeNull();
    expect(boySvg?.querySelectorAll('path').length).toBeGreaterThan(3);

    rerender(<ZdogIcon3D name="girl-elsa" size={64} />);
    const girlSvg = container.querySelector('svg[data-zdog-icon="girl-elsa"]');
    expect(girlSvg).not.toBeNull();
    expect(girlSvg?.querySelectorAll('path').length).toBeGreaterThan(3);
  });

  it('renders genuine Zdog 3D geometry for daily check-in icons', () => {
    const names = [
      'checkin-food',
      'checkin-sleep',
      'checkin-urination',
      'checkin-bowel',
      'checkin-mood',
      'checkin-history',
    ] as const;

    for (const name of names) {
      const { container, unmount } = render(<ZdogIcon3D name={name} size={48} />);
      const svg = container.querySelector(`svg[data-zdog-icon="${name}"]`);
      expect(svg).not.toBeNull();
      expect(svg?.querySelectorAll('path').length).toBeGreaterThan(2);
      unmount();
    }
  });

  it('renders genuine Zdog 3D geometry for study-corner and social-video-stage icons', () => {
    const { container, rerender } = render(<ZdogIcon3D name="study-corner" size={56} />);
    const svg = container.querySelector('svg[data-zdog-icon="study-corner"]');
    expect(svg).not.toBeNull();
    expect(svg?.querySelectorAll('path').length).toBeGreaterThan(3);

    rerender(<ZdogIcon3D name="social-video-stage" size={64} />);
    const videoSvg = container.querySelector('svg[data-zdog-icon="social-video-stage"]');
    expect(videoSvg).not.toBeNull();
    expect(videoSvg?.querySelectorAll('path').length).toBeGreaterThan(3);
  });

  it('switches MascotAvatar 3D character based on ChildGenderProvider', () => {
    const { rerender } = render(
      <ChildGenderProvider gender="boy">
        <MascotAvatar size={48} />
      </ChildGenderProvider>
    );
    expect(screen.getByTestId('mascot-avatar-boy')).toBeInTheDocument();

    rerender(
      <ChildGenderProvider gender="girl">
        <MascotAvatar size={48} />
      </ChildGenderProvider>
    );
    expect(screen.getByTestId('mascot-avatar-girl')).toBeInTheDocument();
  });
});
