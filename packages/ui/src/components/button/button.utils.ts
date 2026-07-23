const warnedMessages = new Set<string>();

/**
 * Dev-only guard that warns when a Button is icon-only (renders an `aria-hidden`
 * icon with no visible text) but has no accessible name. Such a button is
 * announced as an unnamed "button" by assistive technologies (axe `button-name`).
 *
 * The fix is additive: consumers should pass `aria-label` (or `aria-labelledby`),
 * both of which already forward to the underlying element.
 *
 * No-op in production. Deduplicated so it never spams the console.
 */
export const warnIfMissingAccessibleName = ({
  hasIcon,
  hasChildren,
  ariaLabel,
  ariaLabelledby,
  title,
}: {
  hasIcon: boolean;
  hasChildren: boolean;
  ariaLabel?: unknown;
  ariaLabelledby?: unknown;
  title?: unknown;
}) => {
  if (process.env.NODE_ENV === 'production') {
    return;
  }

  const hasAccessibleName = Boolean(ariaLabel) || Boolean(ariaLabelledby) || Boolean(title);

  if (hasIcon && !hasChildren && !hasAccessibleName) {
    const message =
      '@westpac/ui Button: an icon-only button has no accessible name. ' +
      'The icon is `aria-hidden`, so screen readers announce an unnamed button. ' +
      'Pass `aria-label` (or `aria-labelledby`) to describe the button, e.g. `<Button iconBefore={SearchIcon} aria-label="Search" />`.';

    if (!warnedMessages.has(message)) {
      warnedMessages.add(message);
      // eslint-disable-next-line no-console
      console.warn(message);
    }
  }
};

export const getIconSize = (size: string | object) => {
  const iconSizeMap: Record<string, string> = {
    small: 'xsmall',
    medium: 'small',
    large: 'small',
    xlarge: 'medium',
  };

  if (typeof size === 'string') {
    return iconSizeMap[size];
  } else {
    return Object.entries(size).reduce((acc, [key, val]) => ({ ...acc, [key]: iconSizeMap[val as string] }), {});
  }
};
