import { OsEventTypeList } from '@evenrealities/even_hub_sdk';
import type { EvenAppBridge, EvenHubEvent } from '@evenrealities/even_hub_sdk';
import { appStore } from '../app/store';
import { MENU_ID, MENU_ID_TO_VIEW } from './menus';
import type { Router } from './router';

const SCROLL_COOLDOWN_MS = 300;
const DOUBLE_CLICK_COOLDOWN_MS = 300;
let lastScrollTime = 0;
let lastDoubleClickTime = 0;

function resolveEventType(event: EvenHubEvent): number | undefined {
	return event.textEvent?.eventType ?? event.sysEvent?.eventType ?? event.listEvent?.eventType;
}

function isScrollEvent(type: number | undefined): boolean {
	return type === OsEventTypeList.SCROLL_TOP_EVENT || type === OsEventTypeList.SCROLL_BOTTOM_EVENT;
}

function isDoubleClickEvent(type: number | undefined): boolean {
	return type === OsEventTypeList.DOUBLE_CLICK_EVENT;
}

function handleMenuSelection(itemID: number, router: Router, bridge: EvenAppBridge): void {
	if (itemID === MENU_ID.close) {
		void bridge.shutDownPageContainer(1).catch((error) => {
			console.error('[GlassesEvents] shutDownPageContainer failed', error);
		});
		return;
	}
	const view = MENU_ID_TO_VIEW[itemID];
	if (view) {
		appStore.setTab(view);
		router.reset(view);
		return;
	}
	if (itemID === MENU_ID.undo) {
		appStore.undoLastCount();
		return;
	}
	if (itemID === MENU_ID.newShoe) {
		appStore.resetCount();
	}
}

export function initEventDispatcher(bridge: EvenAppBridge, router: Router): void {
	bridge.onEvenHubEvent((event) => {
		try {
			// Menu selections carry no textEvent/sysEvent type: handle them first so the
			// views never mistake them for a tap.
			const menuItemID = event.menuItemClickEvent?.itemID;
			if (menuItemID !== undefined) {
				handleMenuSelection(menuItemID, router, bridge);
				return;
			}

			const type = resolveEventType(event);
			const now = Date.now();
			if (isScrollEvent(type)) {
				if (now - lastScrollTime < SCROLL_COOLDOWN_MS) return;
				lastScrollTime = now;
			}
			if (isDoubleClickEvent(type)) {
				if (now - lastDoubleClickTime < DOUBLE_CLICK_COOLDOWN_MS) return;
				lastDoubleClickTime = now;
				// Root-page double tap is the system exit confirmation (required by review).
				void bridge.shutDownPageContainer(1).catch((error) => {
					console.error('[GlassesEvents] shutDownPageContainer failed', error);
				});
				return;
			}
			router.currentView.handleEvent(event);
		} catch (error) {
			console.error('[GlassesEvents] handler threw', error);
		}
	});
}
