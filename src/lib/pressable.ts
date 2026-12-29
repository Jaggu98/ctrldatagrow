import type { KeyboardEvent } from 'react';

/** Make a whole card work like a button for mouse, keyboard and screen readers. */
export const pressable = (onPress: () => void, label: string) => ({
  role: 'button',
  tabIndex: 0,
  'aria-label': label,
  onClick: onPress,
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    onPress();
  },
});
