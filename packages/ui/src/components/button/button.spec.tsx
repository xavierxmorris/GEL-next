import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';

import { ArrowLeftIcon, ArrowRightIcon } from '../icon/index.js';

import { Button } from './button.component.js';
import { getIconSize } from './button.utils.js';

describe('Button', () => {
  const user = userEvent.setup();
  it('renders the component', () => {
    const { container } = render(<Button tag="a" href="link" look="primary" />);
    expect(container).toBeInTheDocument();
  });

  it('renders an iconBefore when passed', () => {
    render(<Button iconBefore={ArrowRightIcon} />);
    expect(screen.getByRole('img', { hidden: true })).toBeInTheDocument();
  });

  it('renders an iconAfter when passed', () => {
    render(<Button iconAfter={ArrowLeftIcon} />);
    expect(screen.getByRole('img', { hidden: true })).toBeInTheDocument();
  });

  it('renders as an a tag', () => {
    render(
      <Button tag="a" href="#">
        Link
      </Button>,
    );
    expect(screen.getByRole('link', { name: 'Link' })).toBeInTheDocument();
  });

  it('exposes an accessible name for an icon-only button via aria-label', () => {
    render(<Button iconBefore={ArrowRightIcon} aria-label="Menu" />);
    expect(screen.getByRole('button', { name: 'Menu' })).toBeInTheDocument();
  });

  it('exposes an accessible name for an icon-only button via aria-labelledby', () => {
    render(
      <>
        <span id="btn-label">Open menu</span>
        <Button iconBefore={ArrowRightIcon} aria-labelledby="btn-label" />
      </>,
    );
    expect(screen.getByRole('button', { name: 'Open menu' })).toBeInTheDocument();
  });

  it('calls the onClick', async () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Button Click</Button>);
    act(() => {
      user.click(screen.getByRole('button', { name: 'Button Click' }));
    });
    await waitFor(() => {
      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });
});

describe('Button accessible-name dev warning', () => {
  let warnSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.resetModules();
    warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    warnSpy.mockRestore();
  });

  it('warns when an icon-only button has no accessible name', async () => {
    const { Button: FreshButton } = await import('./button.component.js');
    render(<FreshButton iconBefore={ArrowRightIcon} />);
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('no accessible name'));
  });

  it('does not warn when an icon-only button has an aria-label', async () => {
    const { Button: FreshButton } = await import('./button.component.js');
    render(<FreshButton iconBefore={ArrowRightIcon} aria-label="Menu" />);
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('does not warn when a button has visible text children', async () => {
    const { Button: FreshButton } = await import('./button.component.js');
    render(<FreshButton iconBefore={ArrowRightIcon}>Menu</FreshButton>);
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('does not warn for a text-only button', async () => {
    const { Button: FreshButton } = await import('./button.component.js');
    render(<FreshButton>Save</FreshButton>);
    expect(warnSpy).not.toHaveBeenCalled();
  });
});

describe('Button utils', () => {
  it('maps the correct icon size for a given button size', () => {
    const size = getIconSize('medium');
    expect(size).toBe('small');
  });

  it('maps the correct responsive icon sizes for responsive button sizing', () => {
    const size = getIconSize({
      initial: 'small',
      md: 'large',
      lg: 'xlarge',
    });
    expect(size).toStrictEqual({ initial: 'xsmall', md: 'small', lg: 'medium' });
  });
});
