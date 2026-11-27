import type { EvenHubEvent } from '@evenrealities/even_hub_sdk';
import { appStore } from '../../../app/store';
import type { HudLayoutDescriptor, View, ViewKey } from '../../types';
import { alignRow, centerLine } from '../../utils';
import { BODY_INNER_WIDTH, buildFooter, buildHeader, rootLayout } from '../shared-shell';

const LAYOUT = rootLayout('settings');

export class SettingsView implements View {
	readonly key: ViewKey = 'settings';

	layout(): HudLayoutDescriptor {
		return LAYOUT;
	}

	/** Read-only rules card; settings are edited on the phone. */
	contents(): Record<string, string> {
		const { settings } = appStore.getState();
		const yesNo = (v: boolean) => (v ? 'Yes' : 'No');
		return {
			shield: '',
			header: buildHeader(),
			body: [
				alignRow('Decks', String(settings.deckCount), BODY_INNER_WIDTH),
				alignRow('Dealer on soft 17', settings.dealerHitsOnSoft17 ? 'Hits' : 'Stands', BODY_INNER_WIDTH),
				alignRow('Double after split', yesNo(settings.allowDoubleAfterSplit), BODY_INNER_WIDTH),
				alignRow('Weak-spot training', settings.trainingMode ? `On (<${settings.trainingThreshold}%)` : 'Off', BODY_INNER_WIDTH),
				'',
				centerLine('Change these on your phone', BODY_INNER_WIDTH),
			].join('\n'),
			footer: buildFooter('settings'),
		};
	}

	handleEvent(_event: EvenHubEvent): void {
		// Read-only screen; navigation lives in the contextual menu.
	}
}
