import { HUD_BORDER_RADIUS, HUD_HEIGHT, HUD_WIDTH } from '../constants';
import { menuFor } from '../menus';
import type { HudLayoutDescriptor, HudTextDescriptor } from '../types';
import { centerLine } from '../utils';

/** Header/footer are chrome: dimmed so the readings dominate. */
export const CHROME_BRIGHTNESS = 2;

// The shield is a ghost event-capture container; its geometry is intentional - do not change it.
function shield(): HudTextDescriptor {
	return {
		containerID: 0,
		containerName: 'shield',
		xPosition: 0,
		yPosition: 0,
		width: 0,
		height: HUD_HEIGHT,
		isEventCapture: 1,
		zOrderIndex: 0,
	};
}

function header(zOrderIndex: number): HudTextDescriptor {
	return {
		containerID: 1,
		containerName: 'header',
		xPosition: 12,
		yPosition: 0,
		width: HUD_WIDTH - 24,
		height: 38,
		paddingLength: 4,
		zOrderIndex,
		textColor: CHROME_BRIGHTNESS,
	};
}

function footer(zOrderIndex: number): HudTextDescriptor {
	return {
		containerID: 3,
		containerName: 'footer',
		xPosition: 10,
		yPosition: 256,
		width: HUD_WIDTH - 20,
		height: 34,
		paddingLength: 2,
		zOrderIndex,
		textColor: CHROME_BRIGHTNESS,
	};
}

const BODY = {
	xPosition: 0,
	yPosition: 36,
	width: HUD_WIDTH,
	height: 219,
	paddingLength: 14,
};

export const BODY_INNER_WIDTH = HUD_WIDTH - 2 * 14 - 2; // 546px

export type RootViewKey = 'count' | 'train' | 'strategy' | 'stats' | 'settings';

/**
 * Root layout, one per screen. The menu differs per screen, and a menu only changes on
 * rebuild, so each screen has its own layout key. Stacking: shield < body < header < footer.
 */
export function rootLayout(view: RootViewKey): HudLayoutDescriptor {
	return {
		key: `root-${view}`,
		textDescriptors: [
			shield(),
			{
				containerID: 2,
				containerName: 'body',
				...BODY,
				borderWidth: 1,
				borderColor: 13,
				borderRadius: HUD_BORDER_RADIUS,
				zOrderIndex: 1,
			},
			header(2),
			footer(3),
		],
		menu: menuFor(view),
	};
}

/** Count: dim labels under bright values, two overlapping containers (values on top). */
export function countLayout(): HudLayoutDescriptor {
	return {
		key: 'root-count',
		textDescriptors: [
			shield(),
			{
				containerID: 2,
				containerName: 'body',
				...BODY,
				borderWidth: 1,
				borderColor: 13,
				borderRadius: HUD_BORDER_RADIUS,
				zOrderIndex: 1,
				textColor: 2,
			},
			{
				containerID: 4,
				containerName: 'values',
				...BODY,
				paddingLength: 15, // body padding + border so values line up with labels
				borderWidth: 0,
				zOrderIndex: 2,
				textColor: 4,
			},
			header(3),
			footer(4),
		],
		menu: menuFor('count'),
	};
}

/** Boot / error layout: no menu, nothing to navigate yet. */
export const STATUS_LAYOUT: HudLayoutDescriptor = {
	key: 'root-status',
	textDescriptors: [
		shield(),
		{
			containerID: 2,
			containerName: 'body',
			...BODY,
			borderWidth: 1,
			borderColor: 13,
			borderRadius: HUD_BORDER_RADIUS,
			zOrderIndex: 1,
		},
		header(2),
		footer(3),
	],
};

const TAB_LABELS: Record<RootViewKey, string> = {
	count: 'Count',
	train: 'Train',
	strategy: 'Strategy',
	stats: 'Stats',
	settings: 'Settings',
};

export function buildHeader(): string {
	return centerLine('♠ Blackjack', BODY_INNER_WIDTH);
}

export function buildFooter(active: RootViewKey): string {
	const tabs: RootViewKey[] = ['count', 'strategy', 'train', 'stats', 'settings'];
	return tabs.map((t) => (t === active ? `[${TAB_LABELS[t]}]` : ` ${TAB_LABELS[t]} `)).join('   ');
}
