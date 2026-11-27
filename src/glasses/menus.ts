// menus.ts - Native contextual menus (tap, then long press) per glasses screen.
// Order: page-specific actions first, then every screen (selecting the current one is a
// no-op), then Close last (the OS does not add a close row on device).
// The menu is part of the layout, so it is re-sent on every page create/rebuild.

import { MenuContainerProperty, MenuItemProperty } from '@evenrealities/even_hub_sdk';

import type { ViewKey } from './types';

/** Stable, non-zero item IDs shared by every menu. */
export const MENU_ID = {
  count: 1,
  strategy: 2,
  train: 3,
  stats: 4,
  settings: 5,
  undo: 10,
  newShoe: 11,
  close: 12,
} as const;

const NAV: Array<{ view: ViewKey; id: number; label: string }> = [
  { view: 'count', id: MENU_ID.count, label: 'Count' },
  { view: 'strategy', id: MENU_ID.strategy, label: 'Strategy' },
  { view: 'train', id: MENU_ID.train, label: 'Train' },
  { view: 'stats', id: MENU_ID.stats, label: 'Stats' },
  { view: 'settings', id: MENU_ID.settings, label: 'Settings' },
];

/** Menu item ID -> destination screen. */
export const MENU_ID_TO_VIEW: Record<number, ViewKey> = Object.fromEntries(
  NAV.map((n) => [n.id, n.view]),
) as Record<number, ViewKey>;

export function menuFor(current: ViewKey): MenuContainerProperty {
  const items: MenuItemProperty[] = [];
  // Page-specific actions first, then every screen, then Close last.
  if (current === 'count') {
    items.push(
      new MenuItemProperty({ itemName: 'Undo last', itemID: MENU_ID.undo }),
      new MenuItemProperty({ itemName: 'New shoe', itemID: MENU_ID.newShoe }),
    );
  }
  items.push(...NAV.map((n) => new MenuItemProperty({ itemName: n.label, itemID: n.id })));
  items.push(new MenuItemProperty({ itemName: 'Close', itemID: MENU_ID.close }));
  return new MenuContainerProperty({ menuItems: items });
}
