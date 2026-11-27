import type { EvenHubEvent } from '@evenrealities/even_hub_sdk';
import { OsEventTypeList } from '@evenrealities/even_hub_sdk';
import { appStore } from '../../../app/store';
import { computeTrueCount, suggestedUnits } from '../../../domain/count';
import type { HudLayoutDescriptor, View, ViewKey } from '../../types';
import { alignRow } from '../../utils';
import { BODY_INNER_WIDTH, buildFooter, buildHeader, countLayout } from '../shared-shell';

function fwDigits(str: string): string {
	return str.replace(/[0-9]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) + 0xFEE0));
}

const LAYOUT = countLayout();

export class CountView implements View {
	readonly key: ViewKey = 'count';

	enter(): void {
		// no-op
	}

	layout(): HudLayoutDescriptor {
		return LAYOUT;
	}

	contents(): Record<string, string> {
		const state = appStore.getState();
		const { runningCount, discardedCards, settings } = state;
		const trueCount = computeTrueCount(runningCount, discardedCards, settings.deckCount);
		const sign = (n: number) => (n > 0 ? `+${n}` : String(n));
		const totalCards = settings.deckCount * 52;
		const remainingCards = Math.max(0, totalCards - discardedCards);
		const decksRemaining = (remainingCards / 52).toFixed(1);

		// Labels (dim) and values (bright) are separate overlapping containers, line for line.
		const value = (v: string) => alignRow('', fwDigits(v), BODY_INNER_WIDTH);

		return {
			shield: '',
			header: buildHeader(),
			body: ['Running count', 'True count', '', 'Suggested unit', '', 'Decks remaining', 'Cards dealt'].join('\n'),
			values: [
				value(sign(runningCount)),
				value(sign(trueCount)),
				'',
				value(String(suggestedUnits(trueCount))),
				'',
				value(decksRemaining),
				value(String(discardedCards)),
			].join('\n'),
			footer: buildFooter('count'),
		};
	}

	handleEvent(event: EvenHubEvent): void {
		const type = event.textEvent?.eventType ?? event.sysEvent?.eventType ?? event.listEvent?.eventType;
		const { runningCount } = appStore.getState();

		if (type === OsEventTypeList.SCROLL_TOP_EVENT) {
			appStore.recordCard(runningCount + 1);
			return;
		}

		if (type === OsEventTypeList.SCROLL_BOTTOM_EVENT) {
			appStore.recordCard(runningCount - 1);
			return;
		}

		if (type === OsEventTypeList.CLICK_EVENT || type === undefined) {
			// Neutral card: count unchanged, but the card is accounted for.
			appStore.recordCard(runningCount);
		}
	}
}
