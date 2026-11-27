import type { EvenHubEvent } from '@evenrealities/even_hub_sdk';
import { appStore } from '../../../app/store';
import { accuracy, overallAccuracy, totalHands } from '../../../domain/stats';
import type { HudLayoutDescriptor, View, ViewKey } from '../../types';
import { alignRow, centerLine } from '../../utils';
import { BODY_INNER_WIDTH, buildFooter, buildHeader, rootLayout } from '../shared-shell';

const LAYOUT = rootLayout('stats');
const MIN_ATTEMPTS = 3;
const WEAKEST_COUNT = 3;

/** Strategy keys use "10" for tens; the HUD shows T like the rest of the trainer. */
function shortLabel(value: string): string {
	return value.replace(/10/g, 'T');
}

function weakestSpots(): string[] {
	const { trainStats } = appStore.getState();
	return Object.entries(trainStats)
		.map(([key, stat]) => ({ key, stat, attempts: stat.correct + stat.incorrect }))
		.filter((e) => e.attempts >= MIN_ATTEMPTS && accuracy(e.stat) < 1)
		.sort((a, b) => accuracy(a.stat) - accuracy(b.stat) || b.attempts - a.attempts)
		.slice(0, WEAKEST_COUNT)
		.map(({ key, stat, attempts }) => {
			const [entry = '', vs = ''] = key.split('_');
			return alignRow(
				`${shortLabel(entry)} vs ${shortLabel(vs)}`,
				`${Math.round(accuracy(stat) * 100)}%  (${stat.correct}/${attempts})`,
				BODY_INNER_WIDTH,
			);
		});
}

export class StatsView implements View {
	readonly key: ViewKey = 'stats';

	layout(): HudLayoutDescriptor {
		return LAYOUT;
	}

	contents(): Record<string, string> {
		const { trainStats } = appStore.getState();
		const hands = totalHands(trainStats);

		let body: string;
		if (hands === 0) {
			body = ['', centerLine('No hands trained yet', BODY_INNER_WIDTH), '', centerLine('Open Train to start', BODY_INNER_WIDTH)].join(
				'\n',
			);
		} else {
			const overall = Math.round(overallAccuracy(trainStats) * 100);
			const weakest = weakestSpots();
			body = [
				alignRow('Accuracy', `${overall}%`, BODY_INNER_WIDTH),
				alignRow('Hands trained', String(hands), BODY_INNER_WIDTH),
				'',
				'Weakest spots',
				...(weakest.length > 0 ? weakest : [`Need ${MIN_ATTEMPTS}+ tries per hand`]),
			].join('\n');
		}

		return {
			shield: '',
			header: buildHeader(),
			body,
			footer: buildFooter('stats'),
		};
	}

	handleEvent(_event: EvenHubEvent): void {
		// Read-only screen; navigation lives in the contextual menu.
	}
}
