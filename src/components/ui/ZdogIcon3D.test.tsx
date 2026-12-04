import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CategoryIcon } from './CategoryIcon';
import { ChildGenderProvider } from './ChildGenderContext';
import { GenderParentNavIcon } from './GenderParentIcons';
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

  it('switches parent nav & category icons between boy and girl palettes', () => {
    const { container, rerender } = render(
      <ChildGenderProvider gender="boy">
        <GenderParentNavIcon id="home" gender="boy" active />
        <CategoryIcon name="communication" />
      </ChildGenderProvider>
    );
    expect(container.querySelector('.gender-nav-icon.is-active')).not.toBeNull();
    expect(container.innerHTML).toContain('#0284c7');

    rerender(
      <ChildGenderProvider gender="girl">
        <GenderParentNavIcon id="home" gender="girl" active />
        <CategoryIcon name="communication" />
      </ChildGenderProvider>
    );
    expect(container.innerHTML).toContain('#d96b98');
  });
});
